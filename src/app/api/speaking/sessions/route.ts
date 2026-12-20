import { withTask } from "@/lib/task-server";
import { plan } from "@/lib/study";
import { withUserDb } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { getDb, mapSpeakingMessageRow, mapSpeakingSessionRow } from "@/lib/db";
import { callLLM, extractJSON, hasConfiguredActiveProvider } from "@/lib/llm";
import type { SpeakingMode } from "@/lib/types";
import { FREE_CHAT_TOPIC, getCEFRLevel, getLivePersona, practiceTeacher, matchScenarioByTopic } from "@/lib/speaking-presets";

export const dynamic = "force-dynamic";

const MODE_LABELS: Record<SpeakingMode, string> = {
  daily_vocab: "今日词汇激活对话",
  ielts_part1: "雅思口语 Part 1 · 日常问答",
  ielts_part2: "雅思口语 Part 2 · 话题陈述",
  ielts_part3: "雅思口语 Part 3 · 深度追问",
  free: "自由场景对话",
};

function buildFallbackOpener(
  mode: SpeakingMode,
  topic: string,
  targetWords: string[],
): { opener: string; openerZh: string } {
  const firstWord = targetWords[0] ?? "sustainable";

  if (mode === "ielts_part1") {
    return {
      opener: `Good afternoon! Welcome to IELTS Speaking Part 1. Let's start with a warm-up about ${topic}: how has technology changed the way you organize your daily routine?`,
      openerZh: `下午好！欢迎来到雅思口语 Part 1。我们先从「${topic}」聊起：科技如何改变了你安排日常生活的方式？`,
    };
  }
  if (mode === "ielts_part2") {
    return {
      opener: `Let's practice IELTS Speaking Part 2. Your cue card topic is: "Describe a positive change in your city or workplace related to ${topic}." You should say what the change was, how it happened, and why it mattered. Take a breath and share your thoughts whenever you're ready!`,
      openerZh: `我们来练雅思 Part 2 话题卡：「描述一个与 ${topic} 相关的积极变化」。试着说明是什么变化、如何发生以及为什么重要，准备好就可以开始说！`,
    };
  }
  if (mode === "ielts_part3") {
    return {
      opener: `Now let's move into IELTS Part 3 discussion on ${topic}. Many people argue that individual choices aren't enough to solve large-scale challenges without strong government policies. What's your take on that?`,
      openerZh: `现在进入雅思 Part 3 深度探讨（${topic}）。很多人认为如果没有强有力的政府政策，仅靠个人选择不足以解决宏观挑战，你怎么看？`,
    };
  }
  if (mode === "daily_vocab") {
    const distinctSecond =
      targetWords.find((w) => w.toLowerCase() !== firstWord.toLowerCase()) ??
      (firstWord.toLowerCase() === "sustainable" ? "mitigate" : "sustainable");
    return {
      opener: `Hey! Ready to put today's vocabulary into real conversation? Let's chat about ${topic}. What's one trend in modern life or your city that you find most interesting right now? Try weaving "${firstWord}" or "${distinctSecond}" naturally into your answer!`,
      openerZh: `嗨！准备好把今天学的词用进真实对话了吗？我们聊聊 ${topic}：在现代生活或你的城市里，有什么趋势让你最有感触？试着在回答里自然用上 "${firstWord}" 或 "${distinctSecond}"！`,
    };
  }
  return {
    opener: `Hi there! Let's have a natural English conversation about ${topic}. What's been on your mind about this lately?`,
    openerZh: `你好！我们来用英语自然聊聊「${topic}」吧，你最近对这个话题有什么想法？`,
  };
}

function buildPersonaGreeting(personaName: string, mode: SpeakingMode): { content: string; zh: string } {
  if (mode === "ielts_part1" || mode === "ielts_part2" || mode === "ielts_part3") {
    return {
      content: `Good to see you! I'm ${personaName}, and I'll be your speaking partner today.`,
      zh: `你好！我是 ${personaName}，今天由我陪你进行雅思口语练习。`,
    };
  }
  if (mode === "daily_vocab") {
    return {
      content: `Hey! I'm ${personaName}. Ready to bring your new words into real conversation?`,
      zh: `嗨！我是 ${personaName}，准备好把今天学的词用进真实对话了吗？`,
    };
  }
  return {
    content: `Hi there! I'm ${personaName}. Great to see you today!`,
    zh: `你好！我是 ${personaName}，很高兴今天见到你！`,
  };
}

export async function GET() {
  return withUserDb(async () => {
    try {
      const db = getDb();
      const rows = db
        .prepare(
          `SELECT s.*, (SELECT COUNT(*) FROM speaking_messages m WHERE m.session_id = s.id) as message_count
         FROM speaking_sessions s
         ORDER BY s.updated_at DESC LIMIT 30`,
        )
        .all() as Record<string, unknown>[];

      return NextResponse.json({
        sessions: rows.map(mapSpeakingSessionRow),
      });
    } catch (err) {
      console.error("GET /api/speaking/sessions error:", err);
      return NextResponse.json({ error: "加载口语记录失败" }, { status: 500 });
    }
  });
}

export async function POST(req: NextRequest) {
  return withTask(req, async () => {
    try {
      const body = (await req.json().catch(() => ({}))) as {
        mode?: SpeakingMode;
        topic?: string;
        targetWords?: string[];
        articleId?: number | null;
        practiceMode?: string;
        cefrLevel?: string;
        personaId?: string;
        articleTitle?: string;
      };

      const db = getDb();
      const mode: SpeakingMode = body.mode ?? "daily_vocab";

      let targetWords =
        mode === "free" ? [] : (body.targetWords ?? []).map((w) => w.trim()).filter(Boolean);
      if (mode === "daily_vocab" && !body.articleId && body.targetWords === undefined)
        targetWords = plan()
          .candidates.slice(0, 6)
          .map((w) => w.word);
      let articleSnippet = "";
      if (body.articleId) {
        const art = db
          .prepare("SELECT title, content, target_words_json FROM articles WHERE id = ?")
          .get(body.articleId) as
          { title: string; content: string; target_words_json: string } | undefined;
        if (art) {
          articleSnippet = `${art.title}: ${art.content.slice(0, 500)}`;
          if (mode === "daily_vocab" && targetWords.length === 0) {
            try {
              targetWords = JSON.parse(art.target_words_json) as string[];
            } catch {
              // ignore
            }
          }
        }
      }

      const topic =
        body.topic?.trim() ||
        body.articleTitle?.trim() ||
        (mode === "daily_vocab"
          ? "Modern Life & Today's Vocabulary"
          : mode === "ielts_part1"
            ? "Work, Study & Daily Habits"
            : mode === "ielts_part2"
              ? "A Meaningful Technological or Urban Change"
              : mode === "ielts_part3"
                ? "Technology, Environment & Future Society"
                : "Everyday Real-World English");

      const title = `${MODE_LABELS[mode]} · ${topic}`;

      const live=body.practiceMode==="live";
      const persona = live ? getLivePersona(body.personaId) : practiceTeacher(body.personaId);
      let opener = "";
      let openerZh = "";
      let prompt:string|null=null;

      const matchedPreset = mode === "free" ? matchScenarioByTopic(topic) : undefined;
      const isFreeChat = topic === FREE_CHAT_TOPIC;

      if (matchedPreset) {
        // Curated CEFR-calibrated preset scenario: 0 LLM latency, 0 token cost, 100% TTS cache hit
        opener = matchedPreset.opener;
        openerZh = matchedPreset.openerZh;
      } else if (isFreeChat) {
        opener =
          "What's on your mind today? We can chat about your day, a movie you watched, or anything you'd like to practice!";
        openerZh = "今天想聊点什么呢？我们可以聊聊你的一天、最近看过的电影，或者任何你想练习的话题！";
      } else if (!live && hasConfiguredActiveProvider()) {
        try {
          const raw = await callLLM(
            [
              {
                role: "system",
                content:
                  "You are a warm, articulate IELTS speaking examiner and conversation coach. Start the session with one crisp, engaging English opening question (2-3 sentences max). Return ONLY valid JSON.",
              },
              {
                role: "user",
                content: `Mode: ${mode} (${MODE_LABELS[mode]})
Topic: ${topic}
Target words the learner wants to practice: ${targetWords.join(", ")}
${articleSnippet ? `Related reading passage: ${articleSnippet}` : ""}

Return JSON:
{
  "opener": "Natural English opening question/prompt (concise, warm, inviting)",
  "openerZh": "对应的简洁中文翻译提示"${body.practiceMode==="free"?"":`,
  "suggestedReply": "One natural short first-person answer to your opening question at ${getCEFRLevel(body.cefrLevel).value} level",
  "suggestedReplyZh": "示范回答的中文翻译"`}
}`,
              },
            ],
            { jsonMode: true, temperature: 0.75, maxTokens: 320 },
          );
          const parsed = extractJSON<{ opener: string; openerZh: string; suggestedReply?:string; suggestedReplyZh?:string }>(raw);
          opener = parsed.opener?.trim() ?? "";
          openerZh = parsed.openerZh?.trim() ?? "";
          if(typeof parsed.suggestedReply==="string" && parsed.suggestedReply.trim() && body.practiceMode!=="free"){
            prompt=JSON.stringify({suggestedReply:parsed.suggestedReply.trim(),
              suggestedReplyZh:typeof parsed.suggestedReplyZh==="string"?parsed.suggestedReplyZh.trim():""});
          }
        } catch {
          console.warn("[speaking.opener] incomplete");
        }
        if(!opener)return NextResponse.json({error:"开场问题暂未生成，请重试"},{status:502});
      }

      if (!opener) {
        const fb = buildFallbackOpener(mode, topic, targetWords);
        opener = fb.opener;
        openerZh = fb.openerZh;
      }

      const res = db
        .prepare(
          `INSERT INTO speaking_sessions (title, mode, topic, target_words_json, article_id, persona_id, cefr_level, practice_mode)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          title,
          mode,
          topic,
          JSON.stringify(targetWords),
          body.articleId ?? null,
          persona.id,
          String((body as Record<string, unknown>).cefrLevel || "B2"),
          live ? "live" : body.practiceMode === "free" ? "free" : "practice",
        );

      const sessionId = Number(res.lastInsertRowid);
      if(!live){
      if (!matchedPreset) {
        const greeting = buildPersonaGreeting(persona.name, mode);
        db.prepare(
          `INSERT INTO speaking_messages (session_id, role, content, reply_zh)
         VALUES (?, 'assistant', ?, ?)`,
        ).run(sessionId, greeting.content, greeting.zh);
      }

      db.prepare(
        `INSERT INTO speaking_messages (session_id, role, content, reply_zh,feedback_json)
       VALUES (?, 'assistant', ?, ?,?)`,
      ).run(sessionId, opener, openerZh,prompt);

      }
      const sessionRow = db
        .prepare("SELECT * FROM speaking_sessions WHERE id = ?")
        .get(sessionId) as Record<string, unknown>;
      const msgRows = db
        .prepare("SELECT * FROM speaking_messages WHERE session_id = ? ORDER BY id ASC")
        .all(sessionId) as Record<string, unknown>[];

      return NextResponse.json(
        {
          session: mapSpeakingSessionRow(sessionRow),
          messages: msgRows.map(mapSpeakingMessageRow),
        },
        { status: 201 },
      );
    } catch (err) {
      console.error("POST /api/speaking/sessions error:", err);
      return NextResponse.json({ error: "创建口语会话失败" }, { status: 500 });
    }
  });
}
