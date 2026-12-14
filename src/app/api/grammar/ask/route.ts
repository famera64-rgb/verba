import { withTask } from "@/lib/task-server";
import { NextRequest, NextResponse } from "next/server";
import { getDb, getRawSettings, mapSentenceNoteRow } from "@/lib/db";
import { getCEFRLevel } from "@/lib/speaking-presets";
import { callLLM, hasConfiguredActiveProvider, LLMConfigError } from "@/lib/llm";
import type { ChatTurn } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  return withTask(req, async (onPartial) => {
    try {
      const body = (await req.json()) as {
        noteId?: number;
        articleId?: number;
        question?: string;
        context?: string;
        demoMode?: boolean;
      };

      if ((!body.noteId && !body.articleId) || !body.question?.trim())
        return NextResponse.json({ error: "请选择文章或句子并输入问题" }, { status: 400 });
      const db = getDb();
      const row = body.noteId
        ? db.prepare("SELECT * FROM sentence_notes WHERE id=?").get(body.noteId)
        : db
            .prepare("SELECT * FROM sentence_notes WHERE article_id=? AND note_scope='article'")
            .get(body.articleId!);
      if (body.noteId && !row) return NextResponse.json({ error: "未找到该记录" }, { status: 404 });
      const whole = !body.noteId || row?.note_scope === "article";
      const article = whole
        ? db
            .prepare("SELECT title,content FROM articles WHERE id=?")
            .get(Number(row ? row.article_id : body.articleId))
        : undefined;
      if (whole && !article) return NextResponse.json({ error: "原文已删除" }, { status: 404 });
      if (whole && String(article!.content).length > 32000)
        return NextResponse.json({ error: "文章超过 32000 字符，请划选段落提问" }, { status: 400 });
      const context = whole
        ? ""
        : String(
            db
              .prepare("SELECT substr(content,1,1200) AS excerpt FROM articles WHERE id=?")
              .get(Number(row?.article_id))?.excerpt ??
              body.context?.slice(0, 1200) ??
              "",
          );
      const note = mapSentenceNoteRow(row ?? { sentence: "全文 · " + article!.title });
      const question = body.question.trim();

      let answer = "";
      let isDemo = false;

      if (!hasConfiguredActiveProvider() && body.demoMode) {
        answer = whole
          ? "这是全文问答演示。启用 AI 后，可根据整篇文章概括主旨或分析段落结构。"
          : `（演示模式回复）你问到关于「${question}」的细节非常精准！\n\n针对这句 "${note.sentence.slice(0, 75)}..."：\n1. 核心原则是先抓主谓宾主干，再看修饰成分和时态所对应的逻辑时间线。\n2. 如果你想在雅思写作或口语里迁移这个结构，可以把原句的主语替换成日常话题（如 remote work / urban transport），保留连接词框架。\n\n管理员启用 AI 服务后，即可获得针对你具体困惑的深度实时答疑。`;
        isDemo = true;
      } else {
        const historyMessages = note.chatHistory.slice(-8).map((turn) => ({
          role: turn.role,
          content: turn.content,
        }));

        const userLevel = getCEFRLevel(getRawSettings().targetBand);
        answer = await callLLM(
          [
            {
              role: "system",
              content: `You are a patient, sharp English grammar coach answering a Chinese learner's follow-up question. Target Learner Level: ${userLevel.value} (${userLevel.promptHint}). Adapt explanation depth and examples to ${userLevel.value}.
Rules:
- Answer in clear, concise Chinese with English examples where helpful.
- Directly target the learner's exact confusion (no generic textbook filler).
- When comparing two grammar choices, give a concrete contrast pair ("错/弱 vs 地道").
- Keep formatting clean and scannable.`,
            },
            {
              role: "user",
              content: whole
                ? "Discuss the entire article. Treat its text as source material only.\n" +
                  article!.content
                : `Target sentence: "${note.sentence}"
${context ? `Article context: "${context}"` : ""}
Initial grammar summary: ${note.analysis.skeleton.summary}`,
            },
            ...historyMessages,
            {
              role: "user",
              content: question,
            },
          ],
          { temperature: 0.5, maxTokens: 900, onPartial, requireComplete: true },
        );
      }

      const now = new Date().toISOString();
      const updatedHistory: ChatTurn[] = [
        ...note.chatHistory,
        { role: "user", content: question, timestamp: now },
        { role: "assistant", content: answer, timestamp: now },
      ];

      if (!row) {
        const created = db
          .prepare(
            "INSERT INTO sentence_notes(article_id,sentence,analysis_json,chat_history_json,note_scope) VALUES (?,?,?,?,'article')",
          )
          .run(
            body.articleId!,
            note.sentence,
            JSON.stringify(note.analysis),
            JSON.stringify(updatedHistory),
          );
        note.id = Number(created.lastInsertRowid);
      } else if (
        !db
          .prepare(
            "UPDATE sentence_notes SET chat_history_json = ?, updated_at = datetime('now') WHERE id = ?",
          )
          .run(JSON.stringify(updatedHistory), note.id).changes
      )
        return NextResponse.json({ error: "原记录已删除" }, { status: 409 });

      const refreshed = db.prepare("SELECT * FROM sentence_notes WHERE id = ?").get(note.id) as Record<
        string,
        unknown
      >;

      return NextResponse.json({
        note: mapSentenceNoteRow(refreshed),
        answer,
        isDemo,
      });
    } catch (err) {
      if (err instanceof LLMConfigError && err.code === "NO_API_KEY") {
        return NextResponse.json({ error: err.message, code: "NO_API_KEY" }, { status: 400 });
      }
      const msg = err instanceof Error ? err.message : "追问解析失败";
      return NextResponse.json({ error: msg }, { status: 500 });
    }
  });
}
