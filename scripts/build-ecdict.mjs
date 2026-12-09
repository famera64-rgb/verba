import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { DatabaseSync } from "node:sqlite";

const DATA_DIR = path.join(process.cwd(), "data");
const CSV_PATH = path.join(DATA_DIR, "ecdict.csv");
const DB_PATH = path.join(DATA_DIR, "ecdict.db");

function parseCsvLine(line) {
  const fields = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      fields.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  fields.push(cur);
  return fields;
}

async function main() {
  if (!fs.existsSync(CSV_PATH)) {
    console.error("Missing data/ecdict.csv");
    process.exit(1);
  }
  if (fs.existsSync(DB_PATH)) {
    fs.unlinkSync(DB_PATH);
  }

  const db = new DatabaseSync(DB_PATH);
  db.exec(`
    PRAGMA synchronous = OFF;
    PRAGMA journal_mode = MEMORY;
    CREATE TABLE stardict (
      word TEXT PRIMARY KEY,
      sw TEXT NOT NULL,
      phonetic TEXT NOT NULL DEFAULT '',
      definition TEXT NOT NULL DEFAULT '',
      translation TEXT NOT NULL DEFAULT '',
      pos TEXT NOT NULL DEFAULT '',
      collins INTEGER NOT NULL DEFAULT 0,
      oxford INTEGER NOT NULL DEFAULT 0,
      tag TEXT NOT NULL DEFAULT '',
      bnc INTEGER NOT NULL DEFAULT 0,
      frq INTEGER NOT NULL DEFAULT 0,
      exchange TEXT NOT NULL DEFAULT ''
    );
  `);

  const insert = db.prepare(`
    INSERT OR IGNORE INTO stardict (
      word, sw, phonetic, definition, translation, pos, collins, oxford, tag, bnc, frq, exchange
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const rl = readline.createInterface({
    input: fs.createReadStream(CSV_PATH, { encoding: "utf-8" }),
    crlfDelay: Infinity,
  });

  let isHeader = true;
  let count = 0;
  db.exec("BEGIN");

  for await (const line of rl) {
    if (isHeader) {
      isHeader = false;
      continue;
    }
    if (!line) continue;
    const cols = parseCsvLine(line);
    const word = (cols[0] ?? "").trim();
    const translation = (cols[3] ?? "").trim();
    if (!word || !translation) continue;

    // Keep all tagged exam words, collins/oxford words, frequency words, or standard English words <= 32 chars
    const sw = word.toLowerCase();
    const phonetic = (cols[1] ?? "").trim();
    const definition = (cols[2] ?? "").trim();
    const pos = (cols[4] ?? "").trim();
    const collins = Number(cols[5]) || 0;
    const oxford = Number(cols[6]) || 0;
    const tag = (cols[7] ?? "").trim();
    const bnc = Number(cols[8]) || 0;
    const frq = Number(cols[9]) || 0;
    const exchange = (cols[10] ?? "").trim();

    // Filter out obscure multi-word junk without frequency/tags to keep DB lean & fast (~120k-180k clean entries)
    if (word.includes(" ") && !tag && !collins && !oxford && !bnc && !frq) {
      continue;
    }

    insert.run(word, sw, phonetic, definition, translation, pos, collins, oxford, tag, bnc, frq, exchange);
    count++;

    if (count % 50000 === 0) {
      db.exec("COMMIT");
      db.exec("BEGIN");
      console.log(`Imported ${count} words...`);
    }
  }

  db.exec("COMMIT");
  console.log(`Creating indexes for ${count} words...`);
  db.exec(`
    CREATE INDEX idx_stardict_sw ON stardict(sw);
    CREATE INDEX idx_stardict_tag ON stardict(tag);
  `);
  db.close();

  // Remove raw CSV to save ~63MB disk space
  fs.unlinkSync(CSV_PATH);
  const sizeMb = (fs.statSync(DB_PATH).size / (1024 * 1024)).toFixed(1);
  console.log(`Done! Built data/ecdict.db with ${count} entries (${sizeMb} MB).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
