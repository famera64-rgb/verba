// node --experimental-strip-types scripts/vocab-audit.mjs
// No personal databases, network calls, or speech generation.
import { DatabaseSync } from "node:sqlite";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { SEED_VOCAB } from "../src/lib/seed-vocab.ts";
import { catalog } from "../src/lib/wordbook-catalog.ts";

const data = process.env.VERBA_DATA_DIR || "data";
const db = new DatabaseSync(process.env.VERBA_ECDICT_PATH || "data/ecdict.db", { readOnly: true });
const read = name => JSON.parse(readFileSync(new URL("../src/lib/" + name + ".json", import.meta.url), "utf8"));
const lists = read("ngsl-1.2");
const pilot = read("learning-sample");
const levels = read("word-levels");
// The mixed preview is not a twelfth source list.
const books = new Map(catalog.filter(b => b.tag !== "pilot").map(({ tag }) => [tag, new Set(lists[tag] ?? [])]));
const all = new Set();
for (const { word, tag } of db.prepare("SELECT word, tag FROM stardict WHERE tag != '' AND translation != '' AND word NOT LIKE '% %'").all()) {
  for (const key of tag.toLowerCase().split(" ")) books.get(key)?.add(word.toLowerCase());
}
for (const words of books.values()) for (const word of words) all.add(word);
const cache = join(data, "tts-cache");
const files = new Set(existsSync(cache) ? readdirSync(cache) : []);
const cached = (voice, word) => files.has(createHash("sha256").update(voice + ":" + word).digest("hex") + ".mp3");
const examples = new Set(SEED_VOCAB.filter(w => w.examples.some(e => e.en && e.zh)).map(w => w.word.toLowerCase()));
// Index an in-memory copy of the relevant columns, never mutate the source.
const rows = new Map();
for (const row of db.prepare("SELECT word, phonetic, translation, bnc FROM stardict WHERE tag != '' OR sw IN (SELECT value FROM json_each(?))").all(JSON.stringify([...all]))) {
  const key = row.word.toLowerCase();
  if (all.has(key) && (!rows.has(key) || row.word === key)) rows.set(key, row);
}
function coverage(words) {
  const count = fn => [...words].filter(fn).length;
  return {
    words: words.size, zh: count(w => rows.get(w)?.translation?.trim()),
    ipa: count(w => rows.get(w)?.phonetic?.trim()), levels: count(w => Object.hasOwn(levels, w)),
    bnc: count(w => rows.get(w)?.bnc > 0), seedExamples: count(w => examples.has(w)),
    sample: count(w => Object.hasOwn(pilot, w)),
    usCache: count(w => cached("en-US-AvaMultilingualNeural", w)),
    ukCache: count(w => cached("en-GB-LibbyNeural", w)),
  };
}
console.table(Object.fromEntries([...books, ["unique", all]].map(([key, words]) => [key, coverage(words)])));
db.close();
