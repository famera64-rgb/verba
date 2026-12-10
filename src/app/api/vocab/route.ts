import { withUserDb } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import {
  addWordToWordbook,
  getActiveWordbook,
  getDb,
  getPublicSettings,
  getTodayDateStr,
  mapWordRow,
} from "@/lib/db";
import { callLLM, extractJSON, hasConfiguredActiveProvider } from "@/lib/llm";
import type { WordExample } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  return withUserDb(async () => {
  try {
    const db = getDb();
    const { searchParams } = new URL(req.url);
    const topic = searchParams.get("topic");
    const status = searchParams.get("status");
    const q = searchParams.get("q")?.trim();
    const mode = searchParams.get("mode"); // 'today_queue'
    const wordbookParam = searchParams.get("wordbookId"); // 'active' | 'all' | '<id>'

    const activeBook = getActiveWordbook(db);
    let filterBookId: number | null = null;
    if (wordbookParam === "all") {
      filterBookId = null;
    } else if (wordbookParam && wordbookParam !== "active") {
      const parsed = Number(wordbookParam);
      if (!Number.isNaN(parsed) && parsed > 0) filterBookId = parsed;
    } else if (activeBook && activeBook.totalWords > 0) {
      filterBookId = activeBook.id;
    }

    if (mode === "today_queue") {
      const today = getTodayDateStr();
      const settings = getPublicSettings();
      const dailyGoal = Math.max(1, settings.dailyWordGoal || 10);
      const extra = Math.max(0, Number(searchParams.get("extra") ?? 0) || 0);
      const unlimited = searchParams.get("unlimited") === "1";
      const targetLimit = unlimited ? 100 : dailyGoal + extra;

      const todayStudiedCount = filterBookId
        ? (
            db
              .prepare(
                `SELECT COUNT(*) as c FROM words w
                 INNER JOIN wordbook_words ww ON w.id = ww.word_id
                 WHERE ww.wordbook_id = ? AND w.studied_today_date = ?`
              )
              .get(filterBookId, today) as { c: number }
          ).c
        : (
            db
              .prepare("SELECT COUNT(*) as c FROM words WHERE studied_today_date = ?")
              .get(today) as { c: number }
          ).c;

      // Strictly follow Word List order (id ASC):
      // - Skip mastered words
      // - Skip words already marked fuzzy today (scheduled for tomorrow)
      // - Put unstudied words before today's 'learning' words so refreshes never replay already-reviewed words first
      const rows = filterBookId
        ? (db
            .prepare(
              `SELECT w.* FROM words w
               INNER JOIN wordbook_words ww ON w.id = ww.word_id
               WHERE ww.wordbook_id = ?
                 AND w.status != 'mastered'
                 AND NOT (w.studied_today_date = ? AND w.status = 'fuzzy')
               ORDER BY
                 CASE WHEN w.studied_today_date = ? THEN 1 ELSE 0 END,
                 w.id ASC
               LIMIT ?`
            )
            .all(filterBookId, today, today, targetLimit) as Record<string, unknown>[])
        : (db
            .prepare(
              `SELECT * FROM words
               WHERE status != 'mastered'
                 AND NOT (studied_today_date = ? AND status = 'fuzzy')
               ORDER BY
                 CASE WHEN studied_today_date = ? THEN 1 ELSE 0 END,
                 id ASC
               LIMIT ?`
            )
            .all(today, today, targetLimit) as Record<string, unknown>[]);

      return NextResponse.json({
        words: rows.map(mapWordRow),
        activeWordbook: activeBook,
        dailyGoal,
        todayStudiedCount,
      });
    }

    const conditions: string[] = [];
    const params: (string | number)[] = [];
    let joinSql = "";

    if (filterBookId) {
      joinSql = "INNER JOIN wordbook_words ww ON w.id = ww.word_id";
      conditions.push("ww.wordbook_id = ?");
      params.push(filterBookId);
    }

    if (topic && topic !== "All") {
      conditions.push("w.topic = ?");
      params.push(topic);
    }
    if (status && status !== "all") {
      if (status === "today") {
        conditions.push("w.studied_today_date = ?");
        params.push(getTodayDateStr());
      } else {
        conditions.push("w.status = ?");
        params.push(status);
      }
    }
    if (q) {
      conditions.push(
        "(LOWER(w.word) LIKE LOWER(?) OR w.meaning_zh LIKE ? OR LOWER(w.meaning_en) LIKE LOWER(?))"
      );
      params.push(`%${q}%`, `%${q}%`, `%${q}%`);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const rows = db
      .prepare(`SELECT w.* FROM words w ${joinSql} ${where} ORDER BY w.is_custom DESC, w.id ASC`)
      .all(...params) as Record<string, unknown>[];

    const topics = (
      filterBookId
        ? (db
            .prepare(
              `SELECT DISTINCT w.topic FROM words w
               INNER JOIN wordbook_words ww ON w.id = ww.word_id
               WHERE ww.wordbook_id = ?
               ORDER BY w.topic ASC`
            )
            .all(filterBookId) as { topic: string }[])
        : (db
            .prepare("SELECT DISTINCT topic FROM words ORDER BY topic ASC")
            .all() as { topic: string }[])
    ).map((r) => r.topic);

    return NextResponse.json({
      words: rows.map(mapWordRow),
      topics,
      activeWordbook: activeBook,
    });
  } catch (err) {
    console.error("GET /api/vocab error:", err);
    return NextResponse.json({ error: "加载词库失败" }, { status: 500 });
  }

  });
}

export async function POST(req: NextRequest) {
  return withUserDb(async () => {
  try {
    const db = getDb();
    const body = (await req.json()) as {
      word?: string;
      meaningZh?: string;
      meaningEn?: string;
      phonetic?: string;
      partOfSpeech?: string;
      topic?: string;
      band?: string;
      collocations?: string[];
      examples?: WordExample[];
      synonyms?: string[];
      autoFillWithAI?: boolean;
      wordbookId?: number;
    };

    const word = body.word?.trim().toLowerCase();
    if (!word) {
      return NextResponse.json({ error: "请输入英文单词" }, { status: 400 });
    }

    const targetBookId = body.wordbookId ?? getActiveWordbook(db)?.id ?? null;

    // Check duplicate
    const existing = db
      .prepare("SELECT * FROM words WHERE LOWER(word) = LOWER(?)")
      .get(word) as Record<string, unknown> | undefined;
    if (existing) {
      if (targetBookId) {
        addWordToWordbook(targetBookId, Number(existing.id), db);
      }
      return NextResponse.json({
        word: mapWordRow(existing),
        alreadyExists: true,
      });
    }

    let phonetic = body.phonetic?.trim() ?? "";
    let partOfSpeech = body.partOfSpeech?.trim() ?? "";
    let meaningZh = body.meaningZh?.trim() ?? "";
    let meaningEn = body.meaningEn?.trim() ?? "";
    let topic = body.topic?.trim() || "Custom";
    let band = body.band?.trim() || "Band 7.0";
    let collocations = body.collocations ?? [];
    let examples = body.examples ?? [];
    let synonyms = body.synonyms ?? [];

    if (
      (body.autoFillWithAI || !meaningZh) &&
      hasConfiguredActiveProvider()
    ) {
      try {
        const raw = await callLLM(
          [
            {
              role: "system",
              content:
                "You are an IELTS vocabulary lexicographer. Return ONLY valid JSON with no markdown.",
            },
            {
              role: "user",
              content: `Provide IELTS dictionary metadata for the English word "${word}".
Return JSON with exact keys:
{
  "phonetic": "/.../",
  "partOfSpeech": "v. / n. / adj.",
  "meaningZh": "简洁准确的中文释义",
  "meaningEn": "clear concise English definition",
  "topic": "one of Environment, Technology, Education, Society, Economy, General",
  "band": "Band 6.5 / Band 7.0 / Band 7.5 / Band 8.0",
  "collocations": ["collocation 1（简明中文释义）", "collocation 2（简明中文释义）", "collocation 3（简明中文释义）"],
  "examples": [
    {"en": "IELTS-level sentence 1", "zh": "中文翻译1", "context": "IELTS Writing Task 2"},
    {"en": "IELTS-level sentence 2", "zh": "中文翻译2", "context": "IELTS Speaking Part 3"}
  ],
  "synonyms": ["synonym1", "synonym2"]
}`,
            },
          ],
          { jsonMode: true, temperature: 0.3, maxTokens: 700 }
        );
        const aiData = extractJSON<{
          phonetic?: string;
          partOfSpeech?: string;
          meaningZh?: string;
          meaningEn?: string;
          topic?: string;
          band?: string;
          collocations?: string[];
          examples?: WordExample[];
          synonyms?: string[];
        }>(raw);

        phonetic = phonetic || aiData.phonetic || "";
        partOfSpeech = partOfSpeech || aiData.partOfSpeech || "";
        meaningZh = meaningZh || aiData.meaningZh || "";
        meaningEn = meaningEn || aiData.meaningEn || "";
        topic = body.topic?.trim() || aiData.topic || "Custom";
        band = body.band?.trim() || aiData.band || "Band 7.0";
        if (collocations.length === 0 && Array.isArray(aiData.collocations)) {
          collocations = aiData.collocations;
        }
        if (examples.length === 0 && Array.isArray(aiData.examples)) {
          examples = aiData.examples;
        }
        if (synonyms.length === 0 && Array.isArray(aiData.synonyms)) {
          synonyms = aiData.synonyms;
        }
      } catch (e) {
        console.warn("AI auto-fill skipped:", e);
      }
    }

    if (!meaningZh) {
      meaningZh = "待补充释义（配置 API Key 后可自动补全）";
    }

    const res = db
      .prepare(
        `INSERT INTO words (
          word, phonetic, part_of_speech, meaning_zh, meaning_en,
          topic, band, collocations_json, examples_json, synonyms_json,
          status, is_custom
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', 1)`
      )
      .run(
        word,
        phonetic,
        partOfSpeech,
        meaningZh,
        meaningEn,
        topic,
        band,
        JSON.stringify(collocations),
        JSON.stringify(examples),
        JSON.stringify(synonyms)
      );

    const newWordId = Number(res.lastInsertRowid);
    if (targetBookId) {
      addWordToWordbook(targetBookId, newWordId, db);
    }

    const created = db
      .prepare("SELECT * FROM words WHERE id = ?")
      .get(newWordId) as Record<string, unknown>;

    return NextResponse.json({ word: mapWordRow(created) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/vocab error:", err);
    return NextResponse.json({ error: "添加单词失败" }, { status: 500 });
  }

  });
}
