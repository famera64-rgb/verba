import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { currentOwner, DB_DIR, getDb } from "./db";

const root = path.join(DB_DIR, "user-audio");
const prefix = "/api/speaking/audio?file=";
const keyPattern = /^(?:\d{10,16}-[a-f0-9]{12}|[a-f0-9]{32})\.(webm|ogg|m4a)$/;
const location = (uid: number) => path.join(root, String(uid));
const maxBytes = 2 * 1024 * 1024;

export function audioKey(url: unknown) {
  if (typeof url !== "string" || !url.startsWith(prefix)) return null;
  const key = url.slice(prefix.length);
  return keyPattern.test(key) ? key : null;
}
function linked(db: DatabaseSync, url: string) {
  return !!db
    .prepare("SELECT 1 FROM speaking_messages WHERE role='user' AND audio_url=? LIMIT 1")
    .get(url);
}

function regular(file: string) {
  const stat = fs.lstatSync(file, { throwIfNoEntry: false });
  return !!stat?.isFile() && stat.size > 0 && stat.size <= maxBytes;
}

// Existing message rows are the ownership index. Never adopt a path supplied by an import.
export function restorableRecordings() {
  const db = getDb(),
    dir = location(currentOwner());
  const links = new Map<number, string>();
  for (const row of db
    .prepare("SELECT id,audio_url FROM speaking_messages WHERE role='user' AND audio_url IS NOT NULL")
    .all()) {
    const key = audioKey(row.audio_url);
    if (key && regular(path.join(dir, key))) links.set(Number(row.id), String(row.audio_url));
  }
  return links;
}

// A transactional outbox survives process exit between message deletion and file removal.
function sweep(db: DatabaseSync, uid: number) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const forget = db.prepare("DELETE FROM audio_cleanup WHERE url=?");
    for (const row of db.prepare("SELECT url FROM audio_cleanup").all()) {
      const key = audioKey(row.url);
      try {
        if (key && !linked(db, String(row.url)))
          fs.rmSync(path.join(location(uid), key), { force: true });
        forget.run(row.url);
      } catch {
        console.warn("Recording cleanup deferred", uid);
      }
    }
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}
export function cleanupRecordings() {
  try {
    sweep(getDb(), currentOwner());
  } catch {
    console.warn("Recording cleanup deferred");
  }
}

// Run before accepting requests. Read only existing stores; never seed or create user DBs here.
export function migrateLegacyAudio() {
  if (!fs.existsSync(root)) return;
  const users = path.join(DB_DIR, "users");
  const stores = new Map([[1, path.join(DB_DIR, "verba.db")]]);
  if (fs.existsSync(users))
    for (const name of fs.readdirSync(users)) {
      const m = /^user_([1-9]\d*)\.db$/.exec(name);
      if (m && Number(m[1]) > 1) stores.set(Number(m[1]), path.join(users, name));
    }
  const shared = fs.readdirSync(root).filter((name) => keyPattern.test(name));
  const owners = new Map<string, number>();
  for (const [uid, file] of stores) {
    if (!fs.existsSync(file)) continue;
    const db = new DatabaseSync(file);
    try {
      if (db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='audio_cleanup'").get())
        sweep(db, uid);
      if (
        !shared.length ||
        !db
          .prepare("PRAGMA table_info(speaking_messages)")
          .all()
          .some((c) => c.name === "audio_url")
      )
        continue;
      for (const row of db
        .prepare(
          "SELECT DISTINCT audio_url FROM speaking_messages WHERE role='user' AND audio_url IS NOT NULL",
        )
        .all()) {
        const key = audioKey(row.audio_url);
        if (key) owners.set(key, owners.has(key) ? 0 : uid);
      }
    } finally {
      db.close();
    }
  }
  let skipped = 0;
  for (const key of shared) {
    const uid = owners.get(key),
      from = path.join(root, key);
    if (!uid || !regular(from)) {
      // An ambiguous file must not become claimable after one account deletes its reference.
      if (regular(from)) {
        const offline = path.join(root, "unassigned");
        fs.mkdirSync(offline, { recursive: true, mode: 0o700 });
        const dest = path.join(offline, key);
        if (!fs.existsSync(dest)) fs.renameSync(from, dest);
      }
      skipped++;
      continue;
    }
    const dir = location(uid),
      to = path.join(dir, key);
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    if (fs.existsSync(to)) {
      skipped++;
      continue;
    }
    fs.renameSync(from, to);
  }
  if (skipped) console.warn("Unmatched or ambiguous legacy recordings retained offline:", skipped);
}

export function recordingSource(file: string) {
  if (!keyPattern.test(file) || !linked(getDb(), prefix + file)) return null;
  const target = path.join(location(currentOwner()), file);
  if (!regular(target)) return null;
  return { target, size: fs.statSync(target).size };
}

export function readRecording(file: string) {
  const source = recordingSource(file);
  if (!source) return null;
  return {
    data: fs.readFileSync(source.target),
    type: file.endsWith(".m4a") ? "audio/mp4" : file.endsWith(".ogg") ? "audio/ogg" : "audio/webm",
  };
}

export class RecordingError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}

export function recordingExtension(bytes: Buffer, type?: string) {
  if (!bytes.length || bytes.length > maxBytes) throw new RecordingError("录音大小异常");
  const ext =
    (type === undefined || type === "audio/webm") && bytes.subarray(0, 4).toString("hex") === "1a45dfa3"
      ? "webm"
      : (type === undefined || type === "audio/mp4") && bytes.subarray(4, 8).toString() === "ftyp"
        ? "m4a"
        : (type === undefined || type === "audio/ogg") && bytes.subarray(0, 4).toString() === "OggS"
          ? "ogg"
          : null;
  if (!ext) throw new RecordingError("不支持的录音格式", 415);

  return ext;
}

export function prepareRecording(source: Buffer | string, ext: string) {
  if (!["webm", "ogg", "m4a"].includes(ext)) throw new RecordingError("不支持的录音格式");
  const name = crypto.randomBytes(16).toString("hex") + "." + ext;
  const url = prefix + name,
    dir = location(currentOwner());
  return {
    url,
    write() {
      if (!getDb().prepare("SELECT 1 FROM audio_cleanup WHERE url=?").get(url))
        throw new RecordingError("录音正在更新，请重试", 409);
      fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
      if (typeof source === "string") {
        const target = path.join(dir, name);
        if (fs.existsSync(target)) throw new RecordingError("录音地址冲突，请重试", 409);
        fs.renameSync(source, target);
      } else fs.writeFileSync(path.join(dir, name), source, { flag: "wx", mode: 0o600, flush: true });
    },
  };
}

export async function saveRecording(file: Blob, messageId: number, turn?:string) {
  if (!Number.isSafeInteger(messageId) || messageId <= 0 || !file.size)
    throw new RecordingError("缺少录音或消息");
  if (file.size > maxBytes) throw new RecordingError("单条录音不能超过 2MB", 413);
  const bytes = Buffer.from(await file.arrayBuffer());
  const type = file.type.split(";")[0].toLowerCase();
  const ext = recordingExtension(bytes, type);
  const db = getDb();
  if(turn){
    const match=db.prepare("SELECT audio_url FROM speaking_messages m JOIN speaking_receipts r ON m.id=r.user_id WHERE m.id=? AND r.token=?").get(messageId,turn);
    if(!match)throw new RecordingError("消息已变化，请核对录音",409);
    if(match.audio_url)return String(match.audio_url);
  }
  if (!db.prepare("SELECT 1 FROM speaking_messages WHERE id=? AND role='user'").get(messageId))
    throw new RecordingError("未找到对应的口语消息", 404);
  const { url, write } = prepareRecording(bytes, ext);
  // Reserve cleanup before writing. A crash cannot leave an untracked recording.
  db.prepare("INSERT INTO audio_cleanup(url) VALUES(?)").run(url);
  try {
    db.exec("BEGIN IMMEDIATE");
    try {
      write();
      const result = db
        .prepare("UPDATE speaking_messages SET audio_url=? WHERE id=? AND role='user'")
        .run(url, messageId);
      if (!result.changes) throw new RecordingError("未找到对应的口语消息", 404);
      db.exec("COMMIT");
      return url;
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  } finally {
    cleanupRecordings();
  }
}
