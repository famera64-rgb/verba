import { withUserDb } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import {
  addWordToWordbook,
  getActiveWordbook,
  getDb,
  listWordbooks,
  setActiveWordbook,
} from "@/lib/db";
import { catalog } from "@/lib/wordbook-catalog";
import { catalogWords, lookupEcdict } from "@/lib/ecdict";

export const dynamic = "force-dynamic";

interface ParsedImportWord {
  word: string;
  meaningZh?: string;
  phonetic?: string;
  partOfSpeech?: string;
  meaningEn?: string;
  band?: string;
  topic?: string;
}

function parseImportContent(raw: string): ParsedImportWord[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  // Try JSON array first
  if (trimmed.startsWith("[")) {
    try {
      const arr = JSON.parse(trimmed) as unknown[];
      const items: ParsedImportWord[] = [];
      for (const el of arr) {
        if (typeof el === "string" && el.trim()) {
          items.push({ word: el.trim().toLowerCase() });
        } else if (el && typeof el === "object") {
          const obj = el as Record<string, unknown>;
          const w = String(obj.word ?? "").trim().toLowerCase();
          if (w) {
            items.push({
              word: w,
              meaningZh: obj.meaningZh ? String(obj.meaningZh) : obj.meaning ? String(obj.meaning) : undefined,
              phonetic: obj.phonetic ? String(obj.phonetic) : undefined,
              partOfSpeech: obj.partOfSpeech ? String(obj.partOfSpeech) : obj.pos ? String(obj.pos) : undefined,
              meaningEn: obj.meaningEn ? String(obj.meaningEn) : undefined,
              band: obj.band ? String(obj.band) : undefined,
              topic: obj.topic ? String(obj.topic) : undefined,
            });
          }
        }
      }
      return items;
    } catch {
      // fall through to line parser
    }
  }

  // Line-based parser: supports "word", "word,释义", "word\t释义", "word - 释义"
  const lines = trimmed.split(/\r?\n/);
  const result: ParsedImportWord[] = [];
  const seen = new Set<string>();

  for (const line of lines) {
    const clean = line.trim();
    if (!clean || clean.startsWith("#")) continue;

    let word = "";
    let meaningZh = "";
    let phonetic = "";

    if (clean.includes("\t")) {
      const parts = clean.split("\t").map((s) => s.trim());
      word = parts[0] ?? "";
      meaningZh = parts[1] ?? "";
      phonetic = parts[2] ?? "";
    } else if (clean.includes(",") || clean.includes("，")) {
      const parts = clean.split(/[,，]/).map((s) => s.trim());
      word = parts[0] ?? "";
      meaningZh = parts.slice(1).join("，");
    } else if (clean.includes(" - ")) {
      const [w, ...rest] = clean.split(" - ");
      word = w.trim();
      meaningZh = rest.join(" - ").trim();
    } else {
      const tokens = clean.split(/\s+/);
      word = tokens[0] ?? "";
      if (tokens.length > 1) {
        meaningZh = tokens.slice(1).join(" ");
      }
    }

    const normalized = word.replace(/^[^a-zA-Z]+|[^a-zA-Z-]+$/g, "").toLowerCase();
    if (!normalized || normalized.length < 2 || seen.has(normalized)) continue;
    seen.add(normalized);
    result.push({
      word: normalized,
      meaningZh: meaningZh || undefined,
      phonetic: phonetic || undefined,
    });
  }

  return result;
}

export async function POST(req: NextRequest) {
  return withUserDb(async () => {
  try {
    const db = getDb();
    const body = (await req.json()) as {
      bookName?: string;
      description?: string;
      level?: string;
      targetWordbookId?: number;
      rawContent?: string;
      presetTag?: string;
      setActive?: boolean;
    };

    let parsed: ParsedImportWord[] = [];
    if (body.presetTag) {
      const book = catalog.find(item => item.tag === body.presetTag);
      if (!book) return NextResponse.json({ error: "未知词书" }, { status: 400 });
      body.bookName = book.name;
      body.level = book.level;
      body.description = book.desc;
      const ecdictWords = catalogWords(book.tag);
      parsed = ecdictWords.map((e) => ({
        word: e.word.toLowerCase(),
        meaningZh: e.meaningZh,
        meaningEn: e.meaningEn,
        phonetic: e.phonetic,
        partOfSpeech: e.partOfSpeech,
        band: "source" in book ? book.level : e.band,
        topic: book.level,
      }));
      if (parsed.length === 0) {
        return NextResponse.json(
          { error: "本地词典未就绪或词条不完整，未导入词书" },
          { status: 400 }
        );
      }
    } else {
      parsed = parseImportContent(body.rawContent ?? "");
    }

    if (parsed.length === 0) {
      return NextResponse.json(
        { error: "未解析到有效英文单词，请检查格式（每行一个词，或 单词,释义）" },
        { status: 400 }
      );
    }

    let wordbookId = body.targetWordbookId;
    let insertedCount = 0;
    let linkedExistingCount = 0;


    const insertWord = db.prepare(`
      INSERT INTO words (
        word, phonetic, part_of_speech, meaning_zh, meaning_en,
        topic, band, collocations_json, examples_json, synonyms_json,
        status, is_custom
      ) VALUES (?, ?, ?, ?, ?, ?, ?, '[]', '[]', '[]', 'new', 1)
    `);

    db.exec("BEGIN IMMEDIATE");
    try {
      if (!wordbookId) {
        const name = body.bookName?.trim() || `导入单词书 (${new Date().toLocaleDateString()})`;
        const res = db
          .prepare(
            `INSERT INTO wordbooks (name, description, source_type, level, is_active)
             VALUES (?, ?, 'imported', ?, 0)`
          )
          .run(
            name,
            body.description?.trim() || `通过本地词表导入，共 ${parsed.length} 词。`,
            body.level?.trim() || "Custom"
          );
        wordbookId = Number(res.lastInsertRowid);
        if (body.presetTag) {
          const book = catalog.find(item => item.tag === body.presetTag);
          db.prepare("UPDATE wordbooks SET catalog_tag=?, catalog_version=? WHERE id=?")
            .run(body.presetTag, book?.tag === "pilot" ? "pilot-1" : book && "source" in book ? "1.2" : "ecdict-tags-v1", wordbookId);
        }
      }
      const ids = new Map<string, number>();
      for (const row of db.prepare("SELECT id, word FROM words ORDER BY id DESC").all() as { word: string; id: number }[]) {
        ids.set(String(row.word).toLowerCase(), Number(row.id));
      }
      for (const item of parsed) {
        const existing = ids.get(item.word.toLowerCase());
        let wordId: number;
        if (existing) {
          wordId = existing;
          linkedExistingCount++;
        } else {
          // Auto-enrich missing phonetic/meaning from local 400k ECDICT (0 token)
          const enriched =
            !item.meaningZh || !item.phonetic ? lookupEcdict(item.word) : null;
          const r = insertWord.run(
            item.word,
            item.phonetic || enriched?.phonetic || "",
            item.partOfSpeech || enriched?.partOfSpeech || "",
            item.meaningZh ||
              enriched?.meaningZh ||
              "待补充释义（可在词卡中生成例句或查词补全）",
            item.meaningEn || enriched?.meaningEn || "",
            item.topic ?? "Imported",
            item.band ?? enriched?.band ?? body.level ?? "Band 7.0"
          );
          wordId = Number(r.lastInsertRowid);
          ids.set(item.word.toLowerCase(), wordId);
          insertedCount++;
        }
        addWordToWordbook(wordbookId, wordId, db);
      }
      db.exec("COMMIT");
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }

    if (body.setActive !== false) {
      setActiveWordbook(wordbookId, db);
    }

    const wordbooks = listWordbooks(db);
    const activeWordbook = getActiveWordbook(db);

    return NextResponse.json(
      {
        wordbookId,
        totalProcessed: parsed.length,
        insertedCount,
        linkedExistingCount,
        wordbooks,
        activeWordbook,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/wordbooks/import error:", err);
    return NextResponse.json({ error: "导入单词书失败" }, { status: 500 });
  }

  });
}
