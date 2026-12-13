import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const ECDICT_PATH = process.env.VERBA_ECDICT_PATH || path.join(process.cwd(), "data", "ecdict.db");

declare global {
  var __verbaEcdictDb: DatabaseSync | null | undefined;
  var __verbaCatalogCounts: Record<string, number> | undefined;
}

function getEcdictDb(): DatabaseSync | null {
  if (global.__verbaEcdictDb !== undefined) {
    return global.__verbaEcdictDb;
  }
  if (!fs.existsSync(ECDICT_PATH)) {
    global.__verbaEcdictDb = null;
    return null;
  }
  try {
    const db = new DatabaseSync(ECDICT_PATH, { readOnly: true });
    global.__verbaEcdictDb = db;
    return db;
  } catch {
    global.__verbaEcdictDb = null;
    return null;
  }
}

export interface EcdictEntry {
  word: string;
  phonetic: string;
  partOfSpeech: string;
  meaningZh: string;
  meaningEn: string;
  collocations: string[];
  band: string;
  tags: string[];
  source: "ecdict";
}

const TAG_MAP: Record<string, string> = {
  ielts: "IELTS",
  toefl: "TOEFL",
  gre: "GRE",
  cet6: "CET-6",
  cet4: "CET-4",
  ky: "考研",
  gk: "高考",
  zk: "中考",
};

function formatRow(row: Record<string, unknown>): EcdictEntry {
  const rawPhonetic = String(row.phonetic ?? "").trim();
  const phonetic = rawPhonetic
    ? rawPhonetic.startsWith("/")
      ? rawPhonetic
      : `/${rawPhonetic}/`
    : "";

  const rawZh = String(row.translation ?? "")
    .replace(/\\n/g, "\n")
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);

  // Extract first part of speech from translation like "n. ..." or "v. ..."
  let partOfSpeech = "";
  if (rawZh[0]) {
    const m = rawZh[0].match(/^([a-z]+\.)\s*/i);
    if (m) partOfSpeech = m[1];
  }

  const rawEn = String(row.definition ?? "")
    .replace(/\\n/g, "\n")
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);

  const rawTags = String(row.tag ?? "")
    .split(/\s+/)
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);

  const prettyTags = rawTags.map((t) => TAG_MAP[t] ?? t.toUpperCase());
  const band =
    prettyTags.find((t) => ["IELTS", "TOEFL", "GRE", "CET-6", "CET-4"].includes(t)) ??
    (Number(row.collins ?? 0) >= 3 ? "Collins " + row.collins + "★" : "ECDICT");

  return {
    word: String(row.word ?? ""),
    phonetic,
    partOfSpeech,
    meaningZh: rawZh.slice(0, 3).join("；"),
    meaningEn: rawEn[0] ?? "",
    collocations: [],
    band,
    tags: prettyTags,
    source: "ecdict",
  };
}

export function lookupEcdict(rawWord: string, exactOnly = false): EcdictEntry | null {
  const db = getEcdictDb();
  if (!db) return null;

  const sw = rawWord.trim().toLowerCase();
  if (!sw) return null;

  const stmt = db.prepare("SELECT * FROM stardict WHERE sw = ? LIMIT 1");
  let row = stmt.get(sw) as Record<string, unknown> | undefined;

  // Simple inflection fallback if exact form not found
  if (!row && !exactOnly) {
    const candidates: string[] = [];
    if (sw.endsWith("ies") && sw.length > 4) candidates.push(sw.slice(0, -3) + "y");
    if (sw.endsWith("es") && sw.length > 3) candidates.push(sw.slice(0, -2));
    if (sw.endsWith("s") && sw.length > 3) candidates.push(sw.slice(0, -1));
    if (sw.endsWith("ied") && sw.length > 4) candidates.push(sw.slice(0, -3) + "y");
    if (sw.endsWith("ed") && sw.length > 3) {
      candidates.push(sw.slice(0, -2), sw.slice(0, -1));
    }
    if (sw.endsWith("ing") && sw.length > 4) {
      candidates.push(sw.slice(0, -3), sw.slice(0, -3) + "e");
    }
    for (const c of candidates) {
      row = stmt.get(c) as Record<string, unknown> | undefined;
      if (row) break;
    }
  }

  return row ? formatRow(row) : null;
}

export function searchEcdict(rawQuery: string, limit = 8): EcdictEntry[] {
  const db = getEcdictDb();
  if (!db) return [];

  const q = rawQuery.trim().toLowerCase();
  if (!q || !/^[a-z][a-z' -]*$/i.test(q)) return [];

  const rows = db
    .prepare(
      `SELECT * FROM stardict
       WHERE sw >= ? AND sw < ?
       ORDER BY
         CASE WHEN sw = ? THEN 0 ELSE 1 END,
         collins DESC,
         oxford DESC,
         CASE WHEN bnc > 0 THEN bnc ELSE 999999 END ASC,
         LENGTH(sw) ASC
       LIMIT ?`
    )
    .all(q, q + "\uffff", q, limit) as Record<string, unknown>[];

  return rows.map(formatRow);
}

export function getExamWordsFromEcdict(tag: string, limit = 6000): EcdictEntry[] {
  const db = getEcdictDb();
  if (!db) return [];

  const cleanTag = tag.trim().toLowerCase();
  if (!cleanTag) return [];

  const rows = db
    .prepare(
      `SELECT * FROM stardict
       WHERE (' ' || LOWER(tag) || ' ') LIKE ?
         AND translation != ''
         AND word NOT LIKE '% %'
       ORDER BY
         collins DESC,
         oxford DESC,
         CASE WHEN bnc > 0 THEN bnc ELSE 999999 END ASC,
         sw ASC
       LIMIT ?`
    )
    .all(`% ${cleanTag} %`, limit) as Record<string, unknown>[];

  return rows.map(formatRow);
}

export function getExamTagCounts(tags: string[]): Record<string, number> {
  if (global.__verbaCatalogCounts) {
    return global.__verbaCatalogCounts;
  }
  const db = getEcdictDb();
  const result: Record<string, number> = {};
  if (!db) return result;

  const stmt = db.prepare(
    `SELECT COUNT(*) as c FROM stardict
     WHERE (' ' || LOWER(tag) || ' ') LIKE ?
       AND translation != ''
       AND word NOT LIKE '% %'`
  );
  for (const tag of tags) {
    const row = stmt.get(`% ${tag.toLowerCase()} %`) as { c: number } | undefined;
    result[tag] = Number(row?.c ?? 0);
  }
  global.__verbaCatalogCounts = result;
  return result;
}

const EXCHANGE_LABELS: Record<string, string> = {
  p: "过去式",
  d: "过去分词",
  i: "现在分词",
  "3": "三单",
  s: "复数",
  r: "比较级",
  t: "最高级",
};

export interface WordInflection {
  label: string;
  form: string;
}

export function getWordInflections(rawWord: string): WordInflection[] {
  const db = getEcdictDb();
  if (!db) return [];
  const sw = rawWord.trim().toLowerCase();
  if (!sw || sw.includes(" ")) return [];

  const row = db
    .prepare("SELECT exchange FROM stardict WHERE sw = ? LIMIT 1")
    .get(sw) as { exchange?: string } | undefined;

  const raw = String(row?.exchange ?? "").trim();
  if (!raw) return [];

  const result: WordInflection[] = [];
  for (const part of raw.split("/")) {
    const [code, form] = part.split(":");
    const label = EXCHANGE_LABELS[code];
    if (label && form && form.trim()) {
      result.push({ label, form: form.trim() });
    }
  }
  return result;
}
