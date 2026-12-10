import { withUserDb } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import {
  getDb,
  getTodayDateStr,
  incrementDailyLog,
  mapArticleRow,
} from "@/lib/db";
import {
  buildDemoArticle,
  callLLM,
  extractJSON,
  hasConfiguredActiveProvider,
  LLMConfigError,
} from "@/lib/llm";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  return withUserDb(async () => {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      words?: string[];
      topic?: string;
      band?: string;
      style?: string;
      demoMode?: boolean;
    };

    const db = getDb();
    let targetWords = (body.words ?? []).map((w) => w.trim()).filter(Boolean);

    if (targetWords.length === 0) {
      const today = getTodayDateStr();
      const studiedToday = db
        .prepare("SELECT word FROM words WHERE studied_today_date = ? LIMIT 8")
        .all(today) as { word: string }[];

      if (studiedToday.length > 0) {
        targetWords = studiedToday.map((r) => r.word);
      } else {
        const fallback = db
          .prepare("SELECT word FROM words WHERE status != 'mastered' ORDER BY id ASC LIMIT 6")
          .all() as { word: string }[];
        targetWords = fallback.map((r) => r.word);
      }
    }

    const topic = body.topic?.trim() || "Technology, Society & Sustainability";
    const band = body.band?.trim() || "Band 7.5";
    const style = body.style?.trim() || "IELTS Academic Reading / Editorial Essay";

    if (!hasConfiguredActiveProvider() && body.demoMode) {
      const demo = buildDemoArticle(targetWords, topic, band);
      const res = db
        .prepare(
          `INSERT INTO articles (title, content, topic, band, target_words_json, source_type)
           VALUES (?, ?, ?, ?, ?, 'ai')`
        )
        .run(
          demo.title,
          demo.content,
          topic,
          band,
          JSON.stringify(targetWords)
        );
      incrementDailyLog("articles_read", 1);
      const created = db
        .prepare("SELECT * FROM articles WHERE id = ?")
        .get(Number(res.lastInsertRowid)) as Record<string, unknown>;
      return NextResponse.json({
        article: mapArticleRow(created),
        isDemo: true,
      });
    }

    const raw = await callLLM(
      [
        {
          role: "system",
          content:
            "You are an expert IELTS Academic reading author and English coach. Write natural, cohesive, thought-provoking English passages that seamlessly weave every target word into authentic context. Return ONLY valid JSON.",
        },
        {
          role: "user",
          content: `Write a cohesive English passage (~240-300 words, 3 paragraphs) in the style of "${style}" at ${band} level.
Topic direction: ${topic}
Target vocabulary to naturally include (use the exact word or close inflection of ALL of them): ${targetWords.join(", ")}

Guidelines:
- Include varied IELTS-grade grammar structures (relative clauses, participle clauses, concession clauses, parallel structures) so the learner can study grammar in context.
- Keep sentences crisp, natural, and idiomatic — never forced.
- Separate paragraphs with double newlines (\\n\\n).

Return ONLY JSON:
{
  "title": "compelling academic/editorial English title",
  "content": "paragraph 1\\n\\nparagraph 2\\n\\nparagraph 3"
}`,
        },
      ],
      { jsonMode: true, temperature: 0.75, maxTokens: 1200 }
    );

    const parsed = extractJSON<{ title: string; content: string }>(raw);
    const res = db
      .prepare(
        `INSERT INTO articles (title, content, topic, band, target_words_json, source_type)
         VALUES (?, ?, ?, ?, ?, 'ai')`
      )
      .run(
        parsed.title?.trim() || `${topic} (${band})`,
        parsed.content?.trim() || "",
        topic,
        band,
        JSON.stringify(targetWords)
      );

    incrementDailyLog("articles_read", 1);

    const created = db
      .prepare("SELECT * FROM articles WHERE id = ?")
      .get(Number(res.lastInsertRowid)) as Record<string, unknown>;

    return NextResponse.json({ article: mapArticleRow(created) }, { status: 201 });
  } catch (err) {
    if (err instanceof LLMConfigError && err.code === "NO_API_KEY") {
      return NextResponse.json(
        { error: err.message, code: "NO_API_KEY" },
        { status: 400 }
      );
    }
    const msg = err instanceof Error ? err.message : "生成短文失败";
    return NextResponse.json({ error: msg }, { status: 500 });
  }

  });
}
