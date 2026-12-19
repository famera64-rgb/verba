import {checkTurn,StaleTurn,type TurnRequest} from "@/lib/turn-receipt";
import {repairTurn} from "@/lib/turn-repair";
import { usableReply, saveTurn, cleanFeedback, generateTurn } from "@/lib/speaking-turn";
import { dynamicSpeech, warmSpeech } from "@/lib/dynamic-speech";
import { currentOwner } from "@/lib/db";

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
      const body = (await req.json()) as TurnRequest;
      const userText=body.content?.trim()??"";
      if (!body.repair && !userText) return NextResponse.json({error:"请输入或说出你的回答"},{status:400});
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
      if(body.repair)return await repairTurn(session,body);
      const {record,replay}=checkTurn(sessionId,body);
      if(replay)return NextResponse.json(replay);
      const persona=getPersonaById(session.personaId);
      const cefr=getCEFRLevel(session.cefrLevel);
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
      const repeating = !!fixed || !!(isPractice && body.voiceInput && reference &&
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
        const validHistory=history.filter(m=>m.role==="user" || usableReply(m.content));
        const context=validHistory.slice(-12);
        // Keep the opening topic and compact, verified vocabulary progress alongside recent turns.
        const used=new Set(history.flatMap(m=>m.feedback?.usedTargetWords??[]));
        const recentTurns = context.map((m) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        }));

        const hasTargetWords = session.mode === "daily_vocab" && session.targetWords.length > 0;
        const chat = !matchedPreset;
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
              isPractice && repeating
                ? `${persona.stylePrompt}
Topic: ${session.topic}. Respond to the learner's point first. Keep the same topic. Do not restart greetings.
Target vocabulary: ${session.targetWords.join(", ")}.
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

Respond to the latest point first. Never restart the conversation or force vocabulary. Ask for clarification if speech is unclear.
Opening context: ${JSON.stringify(validHistory.find(m=>m.role==="assistant" && m!==history[0])?.content.slice(0,360))}
Previously used target words: ${JSON.stringify([...used].slice(-30))}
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
        ],prepare,isPractice,body.voiceInput===true,record,session.targetWords);
        if (typeof result !== "string") return NextResponse.json(result, {headers:{
          "Server-Timing": "english;dur="+englishMs+", reply;dur="+Math.round(performance.now()-start),
        }});
        const parsed=extractJSON<{reply:string;replyZh?:string;feedback?:SpeakingFeedback}>(result);
        reply=parsed.reply.trim();
        replyZh=parsed.replyZh?.trim()??"";
        const rawFeedback=parsed.feedback;
        feedback=cleanFeedback(rawFeedback??{} as SpeakingFeedback,userText,session.targetWords);
        if(!rawFeedback || !feedback.corrected.trim() || !Array.isArray(rawFeedback.grammarNotes) ||
           rawFeedback.grammarNotes.length!==feedback.grammarNotes.length || (rawFeedback.hasError&&!feedback.grammarNotes.length))
          feedback.analysisMode="incomplete";
      }
      delete feedback.reading;
      feedback.analysisMode=repeating?"repeat":feedback.analysisMode??"expression";
      if (!repeating && !isDemo && (!feedback.corrected?.trim() || !Array.isArray(feedback.grammarNotes)))
        feedback.analysisMode="incomplete";
      if (body.voiceInput) {
        const standard=repeating && reference ? reference : userText;
        feedback.reading = {
          reference:standard, match:compareReading(standard,userText,session.cefrLevel).percent, step: fixed ? step+1 : undefined, attempts:[],
        };
      }
      return NextResponse.json({
        ...saveTurn(sessionId, userText, { reply, replyZh }, feedback,undefined,record),
        isDemo,
        scriptCompleted,
      });
    } catch (err) {
      if(err instanceof StaleTurn)return NextResponse.json({error:"会话进度已变化，请核对记录",code:"STALE_TURN"},{status:409});
      if (err instanceof LLMConfigError && err.code === "NO_API_KEY") {
        return NextResponse.json({ error: err.message, code: "NO_API_KEY" }, { status: 400 });
      }
      const msg = err instanceof Error ? err.message : "口语对话请求失败";
      return NextResponse.json({ error: msg }, { status: 500 });
    }
  });
}
