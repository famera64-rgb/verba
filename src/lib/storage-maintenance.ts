import fs from "node:fs/promises";
import path from "node:path";
import { DB_DIR } from "./db";

export const speechCache = path.join(DB_DIR, "tts-cache");
const day = 86400000;
const budget = 256 * 1024 * 1024;
let checking = false;
let nextCheck = 0;

// Only synthesized speech is disposable. User recordings follow message ownership.
export async function trimSpeechCache() {
  if (checking || Date.now() < nextCheck) return;
  checking = true;
  try {
    const dir = await fs.lstat(speechCache);
    if (!dir.isDirectory()) return;
    const files = [];
    for (const entry of await fs.readdir(speechCache, { withFileTypes: true })) {
      if (!entry.isFile() || !/^([a-f0-9]{64})\.mp3$/.test(entry.name)) continue;
      const file = path.join(speechCache, entry.name);
      const stat = await fs.lstat(file).catch(() => null);
      if (stat?.isFile()) files.push({ file, mtime: stat.mtimeMs, size: stat.size });
    }
    let total = 0;
    for (const { file, mtime, size } of files.sort((a, b) => b.mtime - a.mtime)) {
      if (mtime < Date.now() - 30 * day || total + size > budget) {
        const current = await fs.lstat(file).catch(() => null);
        if (current?.isFile() && current.mtimeMs === mtime) await fs.unlink(file);
      } else total += size;
    }
    nextCheck = Date.now() + 3600000;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") console.warn("Speech cache cleanup deferred");
  } finally {
    checking = false;
  }
}

export async function recoverTemporaryStorage() {
  // A crash can leave private uploads. Remove only known, expired staging files.
  const entries = await fs.readdir(DB_DIR, { withFileTypes: true }).catch(() => []);
  for (const entry of entries) {
    if (!entry.isDirectory() || !/^\.restore-[a-zA-Z0-9]{6}$/.test(entry.name)) continue;
    const folder = path.join(DB_DIR, entry.name);
    try {
      const stat = await fs.lstat(folder);
      if (!stat.isDirectory() || stat.mtimeMs > Date.now() - day) continue;
      for (const file of await fs.readdir(folder, { withFileTypes: true })) {
        if (file.isFile() && /^(upload|\d+)$/.test(file.name))
          await fs.unlink(path.join(folder, file.name));
      }
      await fs.rmdir(folder);
    } catch {
      console.warn("Backup staging cleanup deferred");
    }
  }
}
