import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { buffer } from "node:stream/consumers";
import { Zip, ZipPassThrough } from "fflate";
import { openPromise } from "yauzl";
import { currentOwner, DB_DIR } from "./db";
import {
  audioKey,
  prepareRecording,
  recordingSource,
  RecordingError,
  recordingExtension,
} from "./recordings";

const mib = 1024 * 1024;
const configured = Number(process.env.VERBA_BACKUP_MAX_MIB ?? 1024);
export const zipLimit =
  Number.isInteger(configured) && configured >= 1 && configured <= 2048 ? configured * mib : 1024 * mib;
export const jsonLimit = 64 * mib;
const maxFiles = 4098;
type Row = Record<string, unknown>;
function bound(size: number, limit: number) {
  if (size > limit) throw new RecordingError("备份超过 " + limit / mib + " MiB 上限", 413);
}
function hash(bytes: Uint8Array) {
  return createHash("sha256").update(bytes).digest("hex");
}

export function pack(data: { speaking_messages: Row[] }) {
  const files: { name: string; size: number; target: string }[] = [];
  for (const row of data.speaking_messages) {
    if (row.audio_url == null) continue;
    const key = audioKey(row.audio_url);
    const clip = key && row.role === "user" && recordingSource(key);
    if (!clip || !key)
      throw new RecordingError("有录音缺失，无法完整备份。可先导出 JSON 保存文字。", 409);
    const name = "audio/" + row.id + "." + key.split(".").pop();
    if (files.length >= maxFiles - 2) throw new RecordingError("最多支持 4096 条录音", 413);
    files.push({ name, ...clip });
    row.audio_url = name;
  }
  const json = Buffer.from(JSON.stringify(data));
  bound(json.length, jsonLimit);
  const entries = [...files, { name: "data.json", size: json.length, target: "" }];
  const manifest = {
    format: "verba",
    version: 1,
    files: entries.map(({ name, size }) => ({ name, size, sha256: "0".repeat(64) })),
  };
  // Stored ZIP32 with ASCII names: local header, data descriptor, central header and end record.
  const cost = (name: string, size: number) => 30 + 16 + 46 + 2 * name.length + size;
  const size =
    22 +
    cost("manifest.json", Buffer.byteLength(JSON.stringify(manifest))) +
    entries.reduce((n, e) => n + cost(e.name, e.size), 0);
  bound(size, zipLimit);
  return {
    size,
    stream() {
      let i = 0;
      const zip = new Zip();
      return new ReadableStream<Uint8Array>({
        start(controller) {
          zip.ondata = (err, bytes, final) => {
            if (err) throw err;
            controller.enqueue(bytes);
            if (final) controller.close();
          };
        },
        async pull() {
          const item = entries[i];
          const bytes = item
            ? item.target
              ? await fs.readFile(item.target)
              : json
            : Buffer.from(JSON.stringify(manifest));
          if (item) {
            if (
              bytes.length !== item.size ||
              (item.target && !item.name.endsWith("." + recordingExtension(bytes)))
            )
              throw Error("Recording changed");
            manifest.files[i++].sha256 = hash(bytes);
          }
          const entry = new ZipPassThrough(item?.name ?? "manifest.json");
          zip.add(entry);
          entry.push(bytes, true);
          if (!item) zip.end();
        },
        cancel() {
          zip.terminate();
        },
      });
    },
  };
}

type Clip = ReturnType<typeof prepareRecording>;
const importing = new Set<number>();
export async function readBackup(req: Request, preview: boolean) {
  const zip = req.headers.get("content-type")?.split(";")[0] === "application/zip";
  const limit = zip ? zipLimit : jsonLimit;
  bound(Number(req.headers.get("content-length")), limit);
  const uid = currentOwner();
  if (importing.has(uid) || importing.size >= 2)
    throw new RecordingError("已有恢复任务，请稍后再试", 409);
  importing.add(uid);
  let dir = "";
  const dispose = async () => {
    importing.delete(uid);
    if (dir)
      await fs
        .rm(dir, { recursive: true, force: true })
        .catch(() => console.warn("Backup cleanup deferred"));
  };
  try {
    const reader = req.body?.getReader();
    if (!reader) throw Error("Empty backup");
    dir = await fs.mkdtemp(path.join(DB_DIR, ".restore-"));
    const input = path.join(dir, "upload");
    const file = await fs.open(input, "wx", 0o600);
    let size = 0;
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        bound((size += value.length), limit);
        await file.writeFile(value);
      }
    } finally {
      await file.close();
      await reader.cancel();
    }
    if (!zip) return { body: JSON.parse(await fs.readFile(input, "utf8")), clips: null, dispose };
    return { ...(await unpack(input, dir, preview)), dispose };
  } catch (error) {
    await dispose();
    throw error;
  }
}

async function unpack(input: string, dir: string, preview: boolean) {
  const archive = await openPromise(input, {
    lazyEntries: true,
    autoClose: false,
    strictFileNames: true,
  });
  const files = new Map<string, { size: number; sha256: string }>();
  const audio = new Map<string, Clip>();
  let body,
    manifest,
    total = 0;
  try {
    for await (const entry of archive.eachEntry()) {
      const { fileName: name, uncompressedSize: size } = entry;
      if (
        entry.isEncrypted() ||
        entry.compressionMethod !== 0 ||
        !size ||
        size !== entry.compressedSize ||
        files.has(name) ||
        files.size >= maxFiles ||
        !/^(?:manifest\.json|data\.json|audio\/[1-9]\d*\.(?:webm|ogg|m4a))$/.test(name)
      )
        throw Error("Invalid ZIP entry");
      bound((total += size), zipLimit);
      bound(size, name === "data.json" ? jsonLimit : 2 * mib);
      const bytes = await buffer(await archive.openReadStreamPromise(entry));
      if (bytes.length !== size) throw Error("Truncated file");
      files.set(name, { size, sha256: hash(bytes) });
      if (name === "manifest.json") manifest = JSON.parse(bytes.toString("utf8"));
      else if (name === "data.json") body = JSON.parse(bytes.toString("utf8"));
      else {
        const ext = recordingExtension(bytes);
        if (!name.endsWith("." + ext)) throw Error("Invalid recording format");
        const target = path.join(dir, String(audio.size));
        if (!preview) await fs.writeFile(target, bytes, { flag: "wx", mode: 0o600, flush: true });
        audio.set(name, prepareRecording(target, ext));
      }
    }
  } finally {
    archive.close();
  }
  files.delete("manifest.json");
  if (
    manifest?.format !== "verba" ||
    manifest.version !== 1 ||
    !Array.isArray(manifest.files) ||
    manifest.files.length !== files.size
  )
    throw Error("Invalid manifest");
  for (const { name, size, sha256 } of manifest.files) {
    const info = files.get(name);
    if (!info || info.size !== size || info.sha256 !== sha256) throw Error("Invalid checksum");
    files.delete(name);
  }
  if (body?.version !== 2 || !Array.isArray(body.speaking_messages)) throw Error("Invalid payload");
  const clips: Clip[] = [];
  for (const row of body.speaking_messages) {
    if (row.audio_url == null) continue;
    const name = row.audio_url,
      clip = audio.get(name);
    if (
      !clip ||
      row.role !== "user" ||
      !Number.isSafeInteger(row.id) ||
      !name.startsWith("audio/" + row.id + ".")
    )
      throw Error("Invalid audio link");
    audio.delete(name);
    row.audio_url = clip.url;
    clips.push(clip);
  }
  if (audio.size) throw Error("Unused audio");
  return { body, clips };
}
