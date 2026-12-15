import { saveTurn, cleanFeedback, generateTurn } from "@/lib/speaking-turn";
import { dynamicSpeech, warmSpeech } from "@/lib/dynamic-speech";
import { currentOwner } from "@/lib/db";
import { FREE_CHAT_TOPIC } from "@/lib/speaking-presets";
import { compareReading } from "@/lib/read-aloud";
import { withTask } from "@/lib/task-server";
import { NextRequest, NextResponse } from "next/server";
import { getDb, mapSpeakingMessageRow, mapSpeakingSessionRow } from "@/lib/db";
import {
  buildDemoSpeakingTurn,
  extractJSON,
  hasConfiguredActiveProvider,
  LLMConfigError,
} from "@/lib/llm";
import { getCEFRLevel, getPersonaById, matchScenarioByTopic } from "@/lib/speaking-presets";
import type { SpeakingFeedback } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  return withTask(req, async () => {
    try {
      const { id } = await context.params;
      const sessionId = Number(id);
      const body = (await req.json()) as {
        content?: string;
        step?: number;
        reference?: string;
        voiceInput?: boolean;
        demoMode?: boolean;
        autoSpeak?: boolean;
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

      const db = getDb();
      const sessionRow = db.prepare("SELECT * FROM speaking_sessions WHERE id = ?").get(sessionId) as
        Record<string, unknown> | undefined;

      if (!sessionRow) {
        return NextResponse.json({ error: "会话不存在" }, { status: 404 });
      }

      const session = mapSpeakingSessionRow(sessionRow);
      const isPractice = session.practiceMode === "practice";
      if (session.practiceMode === "live")
        return NextResponse.json({ error: "请在 Live 中继续练习" }, { status: 409 });
      const historyRows = db
        .prepare("SELECT * FROM speaking_messages WHERE session_id = ? ORDER BY id ASC")
        .all(sessionId) as Record<string, unknown>[];
      const history = historyRows.map(mapSpeakingMessageRow);

      let reply = "";
      let replyZh = "";
      let feedback: SpeakingFeedback;
      let isDemo = false;
      let scriptCompleted = false;

      const matchedPreset =
        isPractice && session.mode === "free" ? matchScenarioByTopic(session.topic) : undefined;

      const users = history.filter(m=>m.role==="user");
      const previous = users.at(-1)?.feedback;
      const step = previous?.reading?.step ?? users.length;
      const fixed = matchedPreset?.script[step];
      const reference = fixed?.user || previous?.suggestedReply || body.reference?.slice(0,1200);
      const repeating = !!fixed || !!(isPractice && session.mode==="free" && body.voiceInput && reference &&
        compareReading(reference,userText,session.cefrLevel).pass);
      if (matchedPreset && matchedPreset.script.length > 0) {
        if (!fixed || body.step !== step) return NextResponse.json({error:"进度已变化，请重新打开练习"},{status:409});
        if (!body.voiceInput || !compareReading(fixed.user,userText,session.cefrLevel).pass)
          return NextResponse.json({error:"请按照参考句重新跟读"},{status:422});
        const nextIdx = step + 1;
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

        const hasTargetWords = session.mode === "daily_vocab" && session.targetWords.length > 0;
        const chat = session.mode === "free" && session.topic === FREE_CHAT_TOPIC;
        const owner = currentOwner();
        const start = performance.now();
        let englishMs = 0;
        const prepare = chat && body.autoSpeak === true ? (text: string) => {
          englishMs = Math.round(performance.now()-start);
          void dynamicSpeech(owner, persona.voice, text,true).catch(()=>{});
        } : undefined;
        if (prepare) warmSpeech(owner,persona.voice);
        const result = await generateTurn(sessionId, userText, chat && !isPractice, cefr.temperature, [
          {
            role: "system",
            content:
              chat && isPractice && repeating
                ? `${persona.stylePrompt}
Conduct a natural English conversation at ${cefr.value}. ${cefr.strictRules}
Reply to the latest utterance in English (${cefr.replyLimit}), ending with one follow-up question.
Return ONLY JSON {"reply":"English reply","replyZh":"简洁中文翻译","feedback":{"suggestedReply":"A natural first-person answer to your NEW question (${cefr.suggestedReplyLimit})","suggestedReplyZh":"示范回答的中文翻译"}}.`
                : `${persona.stylePrompt}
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
   - ${isPractice ? `IMPORTANT (Practice Mode ON): Provide "suggestedReply" (${cefr.suggestedReplyLimit}) and "suggestedReplyZh". "suggestedReply" MUST directly answer the exact follow-up question you just asked in "reply", matching ${cefr.value} difficulty and the "${session.topic}" scenario. NEVER repeat or paraphrase what the learner just said!` : "Leave suggestedReply and suggestedReplyZh as empty strings."}
   - ${hasTargetWords ? `Detect which words from [${session.targetWords.join(", ")}] (including inflections) the learner used in this turn.` : "Return usedTargetWords as an empty array []."}

Return ONLY valid JSON. Emit reply first, then replyZh, then feedback, in this exact order:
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
        ],prepare,chat && isPractice,body.voiceInput===true);
        if (typeof result !== "string") return NextResponse.json(result, {headers:{
          "Server-Timing": "english;dur="+englishMs+", reply;dur="+Math.round(performance.now()-start),
        }});
        const raw = result;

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
              : raw
                  .replace(/```[\s\S]*?```/g, "")
                  .replace(/[{}"]/g, "")
                  .trim(),
            replyZh: replyZhMatch ? replyZhMatch[1].replace(/\\"/g, '"').replace(/\\n/g, "\n") : "",
          };
        }

        reply =
          parsed.reply?.trim() ||
          "I'm doing great, thanks for asking! What would you like to talk about today?";
        replyZh = parsed.replyZh?.trim() || (parsed.reply ? "" : "我很好，谢谢关心！今天你想聊点什么？");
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

        if (chat && isPractice) {
          if (!feedback.suggestedReply?.trim() || !parsed.reply?.trim())
            throw Error("未能生成跟读示范，请重试");
          if (!repeating) feedback=cleanFeedback(feedback,userText,session.targetWords);
          else feedback = {
            hasError: false,
            corrected: userText,
            grammarNotes: [],
            bandUpgrade: { expression: "", reason: "", estimatedBand: cefr.value },
            usedTargetWords: [],
            encouragement: "",
            suggestedReply: feedback.suggestedReply,
            suggestedReplyZh: feedback.suggestedReplyZh,
          };
        } else feedback = cleanFeedback(feedback, userText, session.targetWords);
      }
      delete feedback.reading;
      feedback.analysisMode=repeating?"repeat":"expression";
      if (!repeating && !isDemo && (!feedback.corrected?.trim() || !Array.isArray(feedback.grammarNotes)))
        feedback.analysisMode="incomplete";
      if (body.voiceInput) {
        const standard=repeating && reference ? reference : userText;
        feedback.reading = {
          reference:standard, match:compareReading(standard,userText,session.cefrLevel).percent, step: fixed ? step+1 : undefined, attempts:[],
        };
      }
      return NextResponse.json({
        ...saveTurn(sessionId, userText, { reply, replyZh }, feedback),
        isDemo,
        scriptCompleted,
      });
    } catch (err) {
      if (err instanceof LLMConfigError && err.code === "NO_API_KEY") {
        return NextResponse.json({ error: err.message, code: "NO_API_KEY" }, { status: 400 });
      }
      const msg = err instanceof Error ? err.message : "口语对话请求失败";
      return NextResponse.json({ error: msg }, { status: 500 });
    }
  });
}
