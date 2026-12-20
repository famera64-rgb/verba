import {DatabaseSync} from "node:sqlite";
import {createHash} from "node:crypto";
import {existsSync, mkdirSync} from "node:fs";
import path from "node:path";
import type {Clip} from "./speech-library";

export const sceneFile = (root:string) => path.join(root,"tts-fixed","qwen-v1.sqlite");
const digest = (bytes:Buffer) => createHash("sha256").update(bytes).digest("hex");

export function openScenes(root:string, writable=false) {
  const file = sceneFile(root);
  if (!writable && !existsSync(file)) return null;
  if (writable) mkdirSync(path.dirname(file),{recursive:true});
  const db = new DatabaseSync(file,{readOnly:!writable});
  db.exec("PRAGMA busy_timeout=3000");
  if (writable) db.exec(`
    CREATE TABLE IF NOT EXISTS scene_audio (
      clip_key TEXT PRIMARY KEY,
      teacher TEXT NOT NULL,
      voice TEXT NOT NULL,
      transcript TEXT NOT NULL,
      audio BLOB NOT NULL CHECK(length(audio)>=800),
      sha256 TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(voice,transcript)
    ) STRICT;
  `);
  return db;
}

export function sceneAudio(db:DatabaseSync,clip:Clip) {
  const row = db.prepare("SELECT audio,sha256 FROM scene_audio WHERE clip_key=? AND voice=? AND transcript=?")
    .get(clip.key,clip.voice,clip.text);
  if (!(row?.audio instanceof Uint8Array)) return null;
  const audio = Buffer.from(row.audio);
  return row.sha256===digest(audio) ? audio : null;
}

export function storeScene(db:DatabaseSync,clip:Clip,audio:Buffer) {
  db.prepare(`INSERT INTO scene_audio(clip_key,teacher,voice,transcript,audio,sha256)
    VALUES(?,?,?,?,?,?) ON CONFLICT(clip_key) DO UPDATE SET
    audio=excluded.audio,sha256=excluded.sha256,created_at=CURRENT_TIMESTAMP`)
    .run(clip.key,clip.teacher,clip.voice,clip.text,audio,digest(audio));
}
