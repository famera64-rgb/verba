import { withTask } from "@/lib/task-server";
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
import { getCEFRLevel, getPersonaById, matchScenarioByTopic } from "@/lib/speaking-presets";
import type { SpeakingFeedback } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return withTask(req, async () => {
    try {
      const { id } = await context.params;
      const sessionId = Number(id);
      const body = (await req.json()) as {
        content?: string;
        demoMode?: boolean;
        cefrLevel?: string;
        personaId?: string;
        practiceMode?: "practice" | "free";
      };

      const userText = body.content?.trim();
      if (!userText) {
        return NextResponse.json({ error: "请输入或说出你的回答" }, { status: 400 });
      }

      const persona = getPersonaById(body.personaId);
      const cefr = getCEFRLevel(body.cefrLevel);
      const isPractice = body.practiceMode === "practice";

      const db = getDb();
      const sessionRow = db
        .prepare("SELECT * FROM speaking_sessions WHERE id = ?")
        .get(sessionId) as Record<string, unknown> | undefined;

      if (!sessionRow) {
        return NextResponse.json({ error: "会话不存在" }, { status: 404 });
      }

      const session = mapSpeakingSessionRow(sessionRow);
      if(session.practiceMode==="live")return NextResponse.json({error:"请在 Live 中继续练习"},{status:409})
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
      let scriptCompleted = false;

      const matchedPreset =
        isPractice && session.mode === "free"
          ? matchScenarioByTopic(session.topic)
          : undefined;

      if (matchedPreset && matchedPreset.script.length > 0) {
        const userTurnCount = history.filter((m) => m.role === "user").length;
        const nextIdx = userTurnCount + 1;
        if (nextIdx < matchedPreset.script.length) {
          const nextTurn = matchedPreset.script[nextIdx];
          reply = nextTurn.ai;
          replyZh = nextTurn.aiZh;
          feedback = {
            hasError: false,
            corrected: userText,
            grammarNotes: [],
            bandUpgrade: {
              expression: nextTurn.user,
              expressionZh: nextTurn.userZh,
              reason: "",
              estimatedBand: cefr.value,
            },
            nativeAlternatives: [],
            suggestedReply: nextTurn.user,
            suggestedReplyZh: nextTurn.userZh,
            usedTargetWords: [],
            encouragement: "",
          };
        } else {
          scriptCompleted = true;
          reply = "Fantastic job! You've completed all 10 turns of this scenario smoothly.";
          replyZh = "太棒了！你已经流畅完成了本场景的全部 10 轮跟读练习。";
          feedback = {
            hasError: false,
            corrected: userText,
            grammarNotes: [],
            bandUpgrade: {
              expression: "",
              expressionZh: "",
              reason: "",
              estimatedBand: cefr.value,
            },
            nativeAlternatives: [],
            suggestedReply: "",
            suggestedReplyZh: "",
            usedTargetWords: [],
            encouragement: "",
          };
        }
      } else if (!hasConfiguredActiveProvider() && body.demoMode) {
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

        const hasTargetWords =
          session.mode === "daily_vocab" && session.targetWords.length > 0;
        const raw = await callLLM(
          [
            {
              role: "system",
              content: `${persona.stylePrompt}
You are conducting a dual-track spoken English conversation with a Chinese learner.

Learner Target Level: ${cefr.value} (${cefr.promptHint})
${cefr.strictRules}
Mode: ${session.mode} | Practice Read-Aloud Mode: ${isPractice ? "ON" : "OFF"}
Scenario / Topic: ${session.topic}
${hasTargetWords ? `Target vocabulary to activate naturally: ${session.targetWords.join(", ")}` : "No forced target vocabulary — keep words 100% natural for the learner's CEFR level."}

CRITICAL DUAL-TRACK DESIGN:
1. "reply": Respond naturally in English (${cefr.replyLimit}) strictly following ${cefr.value} rules and ending with ONE clear, natural follow-up question to keep the conversation flowing. Do NOT lecture about grammar inside "reply".
2. "feedback": Independently analyze ONLY the learner's latest utterance ("${userText.replace(/"/g, "'")}"):
   - Catch grammar, tense, article, preposition, or unnatural phrasing errors ONLY if they actually exist in this latest utterance. NEVER invent errors or quote previous turns. If there are no errors, return grammarNotes: [].
   - Provide a crisp ${cefr.value} idiomatic upgrade ("bandUpgrade") WITH Chinese translation ("expressionZh").
   - Provide 2 natural "nativeAlternatives" (each with "en" and "zh" Chinese translation).
   - ${isPractice ? `IMPORTANT (Practice Mode ON): Provide "suggestedReply" (${cefr.suggestedReplyLimit}) and "suggestedReplyZh". "suggestedReply" MUST directly answer the exact follow-up question you just asked in "reply", matching ${cefr.value} difficulty and the "${session.topic}" scenario. NEVER repeat or paraphrase what the learner just said!` : 'Leave suggestedReply and suggestedReplyZh as empty strings.'}
   - ${hasTargetWords ? `Detect which words from [${session.targetWords.join(", ")}] (including inflections) the learner used in this turn.` : 'Return usedTargetWords as an empty array [].'}

Return ONLY valid JSON matching this exact schema:
{
  "reply": "Natural English conversational reply (${cefr.replyLimit}) + 1 clear follow-up question",
  "replyZh": "reply 的简洁中文翻译",
  "feedback": {
    "hasError": true,
    "corrected": "Grammatically clean version of user's latest sentence",
    "grammarNotes": [
      {
        "original": "exact problematic phrase verbatim from user's latest sentence",
        "fix": "corrected phrase",
        "reason": "简明中文语法解释（1句话）"
      }
    ],
    "bandUpgrade": {
      "expression": "Natural ${cefr.value} upgraded way to say the user's idea",
      "expressionZh": "地道表达的中文翻译",
      "reason": "简明中文说明（1句话）",
      "estimatedBand": "${cefr.value}"
    },
    "nativeAlternatives": [
      { "en": "Alternative natural phrasing 1", "zh": "中文翻译 1" },
      { "en": "Alternative natural phrasing 2", "zh": "中文翻译 2" }
    ],
    "suggestedReply": "${isPractice ? `Direct answer to your reply's question (${cefr.suggestedReplyLimit})` : ""}",
    "suggestedReplyZh": "${isPractice ? "示范回复的中文翻译" : ""}",
    "usedTargetWords": [],
    "encouragement": "一句话中文具体表扬或下一轮小建议"
  }
}`,
            },
            ...recentTurns,
            { role: "user", content: userText },
          ],
          { jsonMode: true, temperature: cefr.temperature, maxTokens: 2600 }
        );

        let parsed: {
          reply?: string;
          replyZh?: string;
          feedback?: SpeakingFeedback;
        } = {};
        try {
          parsed = extractJSON<{
            reply?: string;
            replyZh?: string;
            feedback?: SpeakingFeedback;
          }>(raw);
        } catch {
          // Rescue fields via regex if the LLM produced slightly malformed JSON
          const replyMatch = raw.match(/"reply"\s*:\s*"((?:[^"\\]|\\.)*)"/);
          const replyZhMatch = raw.match(/"replyZh"\s*:\s*"((?:[^"\\]|\\.)*)"/);
          parsed = {
            reply: replyMatch
              ? replyMatch[1].replace(/\\"/g, '"').replace(/\\n/g, "\n")
              : raw.replace(/```[\s\S]*?```/g, "").replace(/[{}"]/g, "").trim(),
            replyZh: replyZhMatch
              ? replyZhMatch[1].replace(/\\"/g, '"').replace(/\\n/g, "\n")
              : "",
          };
        }

        reply =
          parsed.reply?.trim() ||
          "I'm doing great, thanks for asking! What would you like to talk about today?";
        replyZh =
          parsed.replyZh?.trim() ||
          (parsed.reply ? "" : "我很好，谢谢关心！今天你想聊点什么？");
        feedback = parsed.feedback ?? {
          hasError: false,
          corrected: userText,
          grammarNotes: [],
          bandUpgrade: {
            expression: userText,
            expressionZh: "",
            reason: "表达自然清晰。",
            estimatedBand: cefr.value,
          },
          nativeAlternatives: [],
          usedTargetWords: [],
          encouragement: "继续保持流畅输出！",
        };

        // Anti-hallucination guard: filter out any grammarNote whose `original`
        // does not actually appear in this turn's `userText` (prevents LLM inventing/quoting past turns).
        if (Array.isArray(feedback.grammarNotes) && feedback.grammarNotes.length > 0) {
          const norm = (s: string) =>
            s
              .toLowerCase()
              .replace(/[^a-z0-9'\s]/g, " ")
              .replace(/\s+/g, " ")
              .trim();
          const normUser = norm(userText);
          feedback.grammarNotes = feedback.grammarNotes.filter((note) => {
            const orig = norm(note?.original ?? "");
            return orig.length > 0 && normUser.includes(orig);
          });
          if (feedback.grammarNotes.length === 0) {
            feedback.hasError = false;
          }
        }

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
        "UPDATE speaking_sessions SET review_json=NULL, updated_at = datetime('now') WHERE id = ?"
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
        scriptCompleted,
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
