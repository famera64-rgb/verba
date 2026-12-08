import { NextRequest, NextResponse } from "next/server";
import { getDb, getTodayDateStr, mapWordRow } from "@/lib/db";
import { callLLM, extractJSON, hasConfiguredActiveProvider } from "@/lib/llm";
import type { WordExample } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const db = getDb();
    const { searchParams } = new URL(req.url);
    const topic = searchParams.get("topic");
    const status = searchParams.get("status");
    const q = searchParams.get("q")?.trim();
    const mode = searchParams.get("mode"); // 'today_queue'

    if (mode === "today_queue") {
      const today = getTodayDateStr();
      const nowIso = new Date().toISOString();
      const rows = db
        .prepare(
          `SELECT * FROM words
           WHERE status != 'mastered'
              OR studied_today_date = ?
              OR (next_review_at IS NOT NULL AND next_review_at <= ?)
           ORDER BY
             CASE WHEN studied_today_date = ? THEN 2
                  WHEN next_review_at IS NOT NULL AND next_review_at <= ? THEN 0
                  WHEN status = 'learning' OR status = 'fuzzy' THEN 1
                  ELSE 1 END,
             id ASC
           LIMIT 20`
        )
        .all(today, nowIso, today, nowIso) as Record<string, unknown>[];
      return NextResponse.json({ words: rows.map(mapWordRow) });
    }

    const conditions: string[] = [];
    const params: (string | number)[] = [];

    if (topic && topic !== "All") {
      conditions.push("topic = ?");
      params.push(topic);
    }
    if (status && status !== "all") {
      if (status === "today") {
        conditions.push("studied_today_date = ?");
        params.push(getTodayDateStr());
      } else {
        conditions.push("status = ?");
        params.push(status);
      }
    }
    if (q) {
      conditions.push(
        "(LOWER(word) LIKE LOWER(?) OR meaning_zh LIKE ? OR LOWER(meaning_en) LIKE LOWER(?))"
      );
      params.push(`%${q}%`, `%${q}%`, `%${q}%`);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const rows = db
      .prepare(`SELECT * FROM words ${where} ORDER BY is_custom DESC, id ASC`)
      .all(...params) as Record<string, unknown>[];

    const topics = (
      db
        .prepare("SELECT DISTINCT topic FROM words ORDER BY topic ASC")
        .all() as { topic: string }[]
    ).map((r) => r.topic);

    return NextResponse.json({
      words: rows.map(mapWordRow),
      topics,
    });
  } catch (err) {
    console.error("GET /api/vocab error:", err);
    return NextResponse.json({ error: "加载词库失败" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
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
    };

    const word = body.word?.trim().toLowerCase();
    if (!word) {
      return NextResponse.json({ error: "请输入英文单词" }, { status: 400 });
    }

    // Check duplicate
    const existing = db
      .prepare("SELECT * FROM words WHERE LOWER(word) = LOWER(?)")
      .get(word) as Record<string, unknown> | undefined;
    if (existing) {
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
  "collocations": ["collocation 1", "collocation 2", "collocation 3"],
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

    const created = db
      .prepare("SELECT * FROM words WHERE id = ?")
      .get(Number(res.lastInsertRowid)) as Record<string, unknown>;

    return NextResponse.json({ word: mapWordRow(created) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/vocab error:", err);
    return NextResponse.json({ error: "添加单词失败" }, { status: 500 });
  }
}
