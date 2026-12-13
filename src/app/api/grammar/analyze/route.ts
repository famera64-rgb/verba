import { withTask } from "@/lib/task-server";
import { NextRequest, NextResponse } from "next/server";
import {
  getDb,
  getRawSettings,
  incrementDailyLog,
  mapSentenceNoteRow,
} from "@/lib/db";
import {
  buildDemoSentenceAnalysis,
  callLLM,
  extractJSON,
  hasConfiguredActiveProvider,
  LLMConfigError,
} from "@/lib/llm";
import { getCEFRLevel } from '@/lib/speaking-presets';
import type { SentenceAnalysis } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  return withTask(req, async () => {
  try {
    const body = (await req.json()) as {
      articleId?: number | null;
      sentence?: string;
      context?: string;
      forceRefresh?: boolean;
      demoMode?: boolean;
    };

    const sentence = body.sentence?.trim();
    if (!sentence) {
      return NextResponse.json({ error: "请选择一个英文句子" }, { status: 400 });
    }

    const db = getDb();

    // Check existing cached note for this article + sentence
    if (!body.forceRefresh) {
      const existing = body.articleId
        ? (db
            .prepare(
              "SELECT * FROM sentence_notes WHERE note_scope IS NULL AND article_id = ? AND sentence = ? LIMIT 1"
            )
            .get(body.articleId, sentence) as Record<string, unknown> | undefined)
        : (db
            .prepare("SELECT * FROM sentence_notes WHERE note_scope IS NULL AND sentence = ? LIMIT 1")
            .get(sentence) as Record<string, unknown> | undefined);

      if (existing) {
        return NextResponse.json({ note: mapSentenceNoteRow(existing), cached: true });
      }
    }

    let analysis: SentenceAnalysis;
    let isDemo = false;

    if (!hasConfiguredActiveProvider() && body.demoMode) {
      analysis = buildDemoSentenceAnalysis(sentence);
      isDemo = true;
    } else {
      const userLevel = getCEFRLevel(getRawSettings().targetBand);
      const raw = await callLLM(
        [
          {
            role: "system",
            content:
              `You are an elite English grammar mentor for Chinese learners. Target Learner Level: ${userLevel.value} (${userLevel.promptHint}). Tailor your grammar explanations, terminology depth, and practical takeaways specifically for a ${userLevel.value} learner. Return ONLY valid JSON.`,
          },
          {
            role: "user",
            content: `Analyze this target sentence in context:
Sentence: "${sentence}"
${body.context ? `Surrounding article context:\n"${body.context.slice(0, 1200)}"` : ""}

Return ONLY valid JSON with this exact schema:
{
  "translation": "准确、地道的中文翻译",
  "skeleton": {
    "subject": "主语（英文原文片段）",
    "verb": "核心谓语动词（英文原文片段）",
    "objectOrComplement": "核心宾语或表语（英文原文片段）",
    "summary": "用一句话讲清本句的骨架逻辑（中文）"
  },
  "clauses": [
    {
      "segment": "句子切片片段（英文原文）",
      "role": "成分标签（如：时间状语从句 / 主句 / 定语从句 / 分词状语）",
      "explanation": "该部分在句中的语法功能与修饰关系（中文）"
    }
  ],
  "grammarPoints": [
    {
      "title": "语法点名称（中英结合）",
      "level": "Band 6.5 / Band 7.0 / Band 7.5 / Band 8.0",
      "explanation": "通俗精准的语法原理解析（中文）",
      "ieltsTip": "如何在雅思写作或口语中仿写活用这个结构（含简短仿写提示）"
    }
  ],
  "keyPhrases": [
    {
      "phrase": "地道词伙或表达",
      "meaning": "中文含义与语境用法"
    }
  ]
}`,
          },
        ],
        { jsonMode: true, temperature: 0.35, maxTokens: 1400 }
      );
      analysis = extractJSON<SentenceAnalysis>(raw);
    }

    // Upsert into sentence_notes
    const existing = body.articleId
      ? (db
          .prepare(
            "SELECT id FROM sentence_notes WHERE note_scope IS NULL AND article_id = ? AND sentence = ? LIMIT 1"
          )
          .get(body.articleId, sentence) as { id: number } | undefined)
      : undefined;

    let noteId: number;
    if (existing) {
      db.prepare(
        "UPDATE sentence_notes SET analysis_json = ?, updated_at = datetime('now') WHERE id = ?"
      ).run(JSON.stringify(analysis), existing.id);
      noteId = existing.id;
    } else {
      const res = db
        .prepare(
          `INSERT INTO sentence_notes (article_id, sentence, analysis_json, chat_history_json)
           VALUES (?, ?, ?, '[]')`
        )
        .run(body.articleId ?? null, sentence, JSON.stringify(analysis));
      noteId = Number(res.lastInsertRowid);
    }

    incrementDailyLog("sentences_analyzed", 1);

    const saved = db
      .prepare("SELECT * FROM sentence_notes WHERE id = ?")
      .get(noteId) as Record<string, unknown>;

    return NextResponse.json({
      note: mapSentenceNoteRow(saved),
      isDemo,
    });
  } catch (err) {
    if (err instanceof LLMConfigError && err.code === "NO_API_KEY") {
      return NextResponse.json(
        { error: err.message, code: "NO_API_KEY" },
        { status: 400 }
      );
    }
    const msg = err instanceof Error ? err.message : "句子语法解析失败";
    return NextResponse.json({ error: msg }, { status: 500 });
  }

  });
}
