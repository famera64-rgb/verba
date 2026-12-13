import { createHash } from "node:crypto";
import { zipSync, unzipSync } from "fflate";
import {
  audioKey,
  prepareRecording,
  readRecording,
  RecordingError,
  recordingExtension,
} from "./recordings";

const limit = 64 * 1024 * 1024;
const maxFiles = 4098;
type Row = Record<string, unknown>;
type Files = Record<string, Uint8Array>;
function bound(size: number, count = 0) {
  if (size > limit || count > maxFiles)
    throw new RecordingError("备份超过 64 MiB 或 4096 条录音上限", 413);
}
function hash(bytes: Uint8Array) {
  return createHash("sha256").update(bytes).digest("hex");
}
export function pack(data: { speaking_messages: Row[] }) {
  const files: Files = {};
  let total = 0,
    count = 0;
  for (const row of data.speaking_messages) {
    if (row.audio_url == null) continue;
    const key = audioKey(row.audio_url);
    const clip = key && row.role === "user" && readRecording(key);
    if (!clip) throw new RecordingError("有录音缺失，无法完成完整备份。可先导出 JSON 保存文字。", 409);
    const name = "audio/" + row.id + "." + recordingExtension(clip.data);
    bound((total += clip.data.length), ++count + 2);
    files[name] = clip.data;
    row.audio_url = name;
  }
  files["data.json"] = Buffer.from(JSON.stringify(data));
  bound(total + files["data.json"].length);
  const manifest = {
    format: "verba",
    version: 1,
    files: Object.entries(files).map(([name, bytes]) => ({
      name,
      size: bytes.length,
      sha256: hash(bytes),
    })),
  };
  files["manifest.json"] = Buffer.from(JSON.stringify(manifest));
  const result = zipSync(files, { level: 0 });
  bound(result.length);
  return result;
}

function unpack(input: Buffer) {
  const names = new Set<string>();
  let total = 0;
  // Only accept our stored ZIP entries. Check before allocation, never extract to supplied paths.
  const files = unzipSync(input, {
    filter: ({ name, size, originalSize, compression }) => {
      if (
        compression !== 0 ||
        size !== originalSize ||
        !size ||
        names.has(name) ||
        !/^(?:manifest\.json|data\.json|audio\/[1-9]\d*\.(?:webm|ogg|m4a))$/.test(name)
      )
        throw Error("Invalid entry");
      names.add(name);
      bound((total += size), names.size);
      return true;
    },
  });
  const decode = (name: string) =>
    JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(files[name]));
  const manifest = decode("manifest.json");
  names.delete("manifest.json");
  if (
    manifest.format !== "verba" ||
    manifest.version !== 1 ||
    !Array.isArray(manifest.files) ||
    manifest.files.length !== names.size
  )
    throw Error("Invalid manifest");
  for (const { name, size, sha256 } of manifest.files) {
    if (!names.delete(name) || files[name].length !== size || hash(files[name]) !== sha256)
      throw Error("Invalid checksum");
  }
  const body = decode("data.json");
  if (body.version !== 2 || !Array.isArray(body.speaking_messages)) throw Error("Invalid payload");
  const clips = [];
  for (const row of body.speaking_messages) {
    if (row.audio_url == null) continue;
    const name = row.audio_url;
    if (
      row.role !== "user" ||
      !Number.isSafeInteger(row.id) ||
      typeof name !== "string" ||
      !name.startsWith("audio/" + row.id + ".") ||
      !files[name]
    )
      throw Error("Invalid audio link");
    const clip = prepareRecording(
      Buffer.from(files[name].buffer, files[name].byteOffset, files[name].byteLength),
      name.split(".").pop()!,
    );
    delete files[name];
    row.audio_url = clip.url;
    clips.push(clip);
  }
  if (Object.keys(files).length !== 2) throw Error("Unused audio");
  return { body, clips };
}
export async function readBackup(req: Request) {
  const reader = req.body?.getReader();
  if (!reader) throw Error("Empty backup");
  let size = 0;
  const chunks: Uint8Array[] = [];
  try {
    bound(Number(req.headers.get("content-length")));
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      bound((size += value.length));
      chunks.push(value);
    }
  } finally {
    await reader.cancel();
  }
  const input = Buffer.concat(chunks, size);
  return req.headers.get("content-type")?.split(";")[0] === "application/zip"
    ? unpack(input)
    : { body: JSON.parse(input.toString("utf8")), clips: null };
}
