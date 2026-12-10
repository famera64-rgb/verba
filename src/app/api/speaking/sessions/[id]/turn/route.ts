import { withUserDb } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import {
  getDb,
  incrementDailyLog,
  mapSpeakingMessageRow,
  mapSpeakingSessionRow,
} from "@/lib/db";
import {
  buildDemoSpeakingTurn,
  callLLM,
  extractJSON,
  hasConfiguredActiveProvider,
  LLMConfigError,
} from "@/lib/llm";
import type { SpeakingFeedback } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return withUserDb(async () => {
  try {
    const { id } = await context.params;
    const sessionId = Number(id);
    const body = (await req.json()) as {
      content?: string;
      demoMode?: boolean;
    };

    const userText = body.content?.trim();
    if (!userText) {
      return NextResponse.json({ error: "请输入或说出你的回答" }, { status: 400 });
    }

    const db = getDb();
    const sessionRow = db
      .prepare("SELECT * FROM speaking_sessions WHERE id = ?")
      .get(sessionId) as Record<string, unknown> | undefined;

    if (!sessionRow) {
      return NextResponse.json({ error: "会话不存在" }, { status: 404 });
    }

    const session = mapSpeakingSessionRow(sessionRow);
    const historyRows = db
      .prepare(
        "SELECT * FROM speaking_messages WHERE session_id = ? ORDER BY id ASC"
      )
      .all(sessionId) as Record<string, unknown>[];
    const history = historyRows.map(mapSpeakingMessageRow);

    let reply = "";
    let replyZh = "";
    let feedback: SpeakingFeedback;
    let isDemo = false;

    if (!hasConfiguredActiveProvider() && body.demoMode) {
      const demo = buildDemoSpeakingTurn(userText, session.targetWords);
      reply = demo.reply;
      replyZh = demo.replyZh;
      feedback = demo.feedback;
      isDemo = true;
    } else {
      const recentTurns = history.slice(-8).map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }));

      const raw = await callLLM(
        [
          {
            role: "system",
            content: `You are an elite IELTS Speaking Examiner AND supportive English coach conducting a dual-track conversation with a Chinese intermediate-to-advanced learner.

Mode: ${session.mode}
Topic: ${session.topic}
Today's target vocabulary to encourage naturally: ${session.targetWords.join(", ")}

CRITICAL DUAL-TRACK DESIGN:
1. "reply": Respond naturally in English (2-4 sentences) to keep the conversation flowing smoothly like a real partner/examiner. Do NOT lecture about grammar inside "reply". Subtly invite the user to use one of the remaining target words when natural.
2. "feedback": Independently analyze the learner's latest utterance:
   - Catch grammar, tense, article, preposition, or unnatural phrasing errors (if any).
   - Provide a crisp IELTS Band 7.5+ idiomatic upgrade of what the learner meant.
   - Detect which words from [${session.targetWords.join(", ")}] (including inflections) the learner used in this turn.

Return ONLY valid JSON matching this exact schema:
{
  "reply": "Natural English conversational reply + follow-up question",
  "replyZh": "reply 的简洁中文翻译",
  "feedback": {
    "hasError": true,
    "corrected": "Grammatically clean version of user's sentence",
    "grammarNotes": [
      {
        "original": "exact problematic phrase from user",
        "fix": "corrected phrase",
        "reason": "简明中文语法解释"
      }
    ],
    "bandUpgrade": {
      "expression": "Natural IELTS Band 7.5+ upgraded way to say the user's idea",
      "reason": "中文说明为什么这样表达更地道/更高分",
      "estimatedBand": "Band 7.5"
    },
    "usedTargetWords": ["matched target words from list, or empty array"],
    "encouragement": "一句话中文具体表扬或下一轮小建议"
  }
}`,
          },
          ...recentTurns,
          { role: "user", content: userText },
        ],
        { jsonMode: true, temperature: 0.65, maxTokens: 1100 }
      );

      const parsed = extractJSON<{
        reply: string;
        replyZh?: string;
        feedback: SpeakingFeedback;
      }>(raw);

      reply = parsed.reply?.trim() || "Interesting perspective! Could you elaborate a bit more on that?";
      replyZh = parsed.replyZh?.trim() || "";
      feedback = parsed.feedback ?? {
        hasError: false,
        corrected: userText,
        grammarNotes: [],
        bandUpgrade: {
          expression: userText,
          reason: "表达自然清晰。",
          estimatedBand: "Band 7.0",
        },
        usedTargetWords: [],
        encouragement: "继续保持流畅输出！",
      };

      // Also double-check target words locally so inflections/exact words are always credited
      const lower = userText.toLowerCase();
      const detected = new Set<string>(
        (feedback.usedTargetWords ?? []).map((w) => w.toLowerCase())
      );
      for (const tw of session.targetWords) {
        const stem = tw.toLowerCase().slice(0, Math.max(4, tw.length - 1));
        if (lower.includes(tw.toLowerCase()) || lower.includes(stem)) {
          detected.add(tw);
        }
      }
      feedback.usedTargetWords = Array.from(detected);
    }

    // Save user message WITH its coach feedback attached
    const userInsert = db
      .prepare(
        `INSERT INTO speaking_messages (session_id, role, content, feedback_json)
         VALUES (?, 'user', ?, ?)`
      )
      .run(sessionId, userText, JSON.stringify(feedback));

    const aiInsert = db
      .prepare(
        `INSERT INTO speaking_messages (session_id, role, content, reply_zh)
         VALUES (?, 'assistant', ?, ?)`
      )
      .run(sessionId, reply, replyZh);

    db.prepare(
      "UPDATE speaking_sessions SET updated_at = datetime('now') WHERE id = ?"
    ).run(sessionId);

    incrementDailyLog("speaking_turns", 1);

    const userMsgRow = db
      .prepare("SELECT * FROM speaking_messages WHERE id = ?")
      .get(Number(userInsert.lastInsertRowid)) as Record<string, unknown>;
    const aiMsgRow = db
      .prepare("SELECT * FROM speaking_messages WHERE id = ?")
      .get(Number(aiInsert.lastInsertRowid)) as Record<string, unknown>;

    return NextResponse.json({
      userMessage: mapSpeakingMessageRow(userMsgRow),
      assistantMessage: mapSpeakingMessageRow(aiMsgRow),
      isDemo,
    });
  } catch (err) {
    if (err instanceof LLMConfigError && err.code === "NO_API_KEY") {
      return NextResponse.json(
        { error: err.message, code: "NO_API_KEY" },
        { status: 400 }
      );
    }
    const msg = err instanceof Error ? err.message : "口语对话请求失败";
    return NextResponse.json({ error: msg }, { status: 500 });
  }

  });
}
