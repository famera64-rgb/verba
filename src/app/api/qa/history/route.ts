import { withTask } from "@/lib/task-server";
import { NextRequest, NextResponse } from "next/server";
import { withUserDb } from "@/lib/auth";
import { getDb, mapSentenceNoteRow } from "@/lib/db";
import { callLLM, hasConfiguredActiveProvider, LLMConfigError } from "@/lib/llm";
import type { ChatTurn } from "@/lib/types";

export const dynamic = "force-dynamic";

export interface UnifiedQAItem {
  articleId?: number | null;
  wholeArticle?: boolean;
  uid: string; // "qa_12" | "note_5"
  kind: "qa" | "reading";
  rawId: number;
  title: string;
  selectedText: string;
  contextSentence: string;
  sourcePage: string;
  turns: ChatTurn[];
  createdAt: string;
  updatedAt: string;
}

export async function GET(request: NextRequest) {
  return withUserDb(async () => {
    const db = getDb();
    const q = (request.nextUrl.searchParams.get("q") || "").trim().toLowerCase();

    const params = request.nextUrl.searchParams;
    const uid = params.get("uid");
    const kind = params.get("kind") || "all";
    const offset = Math.max(0, Number.parseInt(params.get("offset") || "0", 10) || 0);
    const limit = params.has("offset") ? 30 : 200;
    const rows = db.prepare(`
      SELECT * FROM (
        SELECT 'qa_' || id AS uid, 'qa' AS kind, id, coalesce(updated_at, created_at) AS stamp
        FROM qa_history WHERE (? = '' OR instr(lower(coalesce(thread_title,'') || char(10) ||
          selected_text || char(10) || context_sentence || char(10) || question || char(10) || answer), ?) > 0)
        UNION ALL
        SELECT 'note_' || id, 'reading', id, updated_at FROM sentence_notes
        WHERE (? = '' OR instr(lower(coalesce(thread_title,'') || char(10) || sentence || char(10) ||
          analysis_json || char(10) || chat_history_json), ?) > 0)
      ) WHERE (? IS NULL OR uid = ?) AND (? = 'all' OR kind = ?)
      ORDER BY datetime(stamp) DESC, id DESC, kind LIMIT ? OFFSET ?
    `).all(q, q, q, q, uid, uid, kind, kind, limit + 1, offset);
    const page = rows.slice(0, limit);
    function load(table: "qa_history" | "sentence_notes", source: string) {
      const ids = page.filter(r => r.kind === source).map(r => Number(r.id));
      if (!ids.length) return [];
      return db.prepare("SELECT * FROM " + table + " WHERE id IN (" + ids.map(() => "?").join(",") + ")").all(...ids);
    }
    const qaRows = load("qa_history", "qa");
    const qaItems: UnifiedQAItem[] = qaRows.map((row) => {
      const selected = String(row.selected_text ?? "");
      const question = String(row.question ?? "");
      const answer = String(row.answer ?? "");
      const createdAt = String(row.created_at ?? "");
      let turns: ChatTurn[] = [];
      try {
        const parsed = JSON.parse(answer);
        if (Array.isArray(parsed)) {
          turns = parsed as ChatTurn[];
        }
      } catch {
        // plain text answer
      }
      if (turns.length === 0) {
        turns = [
          { role: "user", content: question, timestamp: createdAt },
          { role: "assistant", content: answer, timestamp: createdAt },
        ];
      }
      return {
        uid: `qa_${Number(row.id)}`,
        kind: "qa",
        rawId: Number(row.id),
        title: String(row.thread_title || "") || selected || question.slice(0, 40),
        selectedText: selected,
        contextSentence: String(row.context_sentence ?? ""),
        sourcePage: String(row.source_page ?? "") || "自由提问",
        turns,
        createdAt,
        updatedAt: String(row.updated_at || createdAt),
      };
    });

    const noteRows = load("sentence_notes", "reading");
    const readingItems: UnifiedQAItem[] = noteRows.map((row) => {
      const note = mapSentenceNoteRow(row);
      const initialSummary = [
        note.analysis.translation ? `**译文**：${note.analysis.translation}` : "",
        note.analysis.skeleton?.summary
          ? `**核心结构**：${note.analysis.skeleton.summary}`
          : "",
      ]
        .filter(Boolean)
        .join("\n\n");

      const turns: ChatTurn[] = note.wholeArticle ? note.chatHistory : [
        {
          role: "user",
          content: `解析句子：${note.sentence}`,
          timestamp: note.createdAt,
        },
        ...(initialSummary
          ? [{ role: "assistant" as const, content: initialSummary, timestamp: note.createdAt }]
          : []),
        ...note.chatHistory,
      ];

      return {
        uid: `note_${note.id}`,
        kind: "reading",
        articleId: note.articleId,
        wholeArticle: note.wholeArticle,
        rawId: note.id,
        title: row.thread_title ? String(row.thread_title) : note.sentence.slice(0, 48),
        selectedText: note.sentence,
        contextSentence: "",
        sourcePage: "阅读解析",
        turns,
        createdAt: note.createdAt,
        updatedAt: note.updatedAt || note.createdAt,
      };
    });

    const byId = new Map([...qaItems, ...readingItems].map(item => [item.uid, item]));
    return NextResponse.json({ items: page.map(row => byId.get(String(row.uid))), hasMore: rows.length > limit });
  });
}

export async function POST(request: NextRequest) {
  return withTask(request, async () => {
    try {
      const body = (await request.json()) as {
        // Archive mode (from GlobalSelectionPopover)
        selectedText?: string;
        contextSentence?: string;
        question?: string;
        answer?: string;
        sourcePage?: string;
        // Interactive AI Chat mode (from AI 问答 page)
        askAI?: boolean;
        demo?: boolean;
        uid?: string;
      };

      const db = getDb();

      // Mode 1: Direct AI Q&A or Follow-up
      if (body.askAI) {
        const question = (body.question || "").trim();
        if (!question) {
          return NextResponse.json({ error: "请输入你的问题" }, { status: 400 });
        }

        const demo = process.env.NODE_ENV === "development" && process.env.VERBA_LOCAL_ONLY === "true" && body.demo;
        const answerQuestion: typeof callLLM = demo ? async () => {
          await new Promise(resolve => setTimeout(resolve, 900));
          return "**本地演示 · 词汇辨析**\n\n**affect** 常作动词，强调产生影响。\nRain can affect our plans.\n雨天可能影响我们的计划。\n\n**effect** 常作名词，表示产生的结果。\nThe new rule had an immediate effect.\n新规定立刻见效了。";
        } : callLLM;
        if (!demo && !hasConfiguredActiveProvider()) {
          return NextResponse.json(
            { error: "AI 服务暂未启用，请联系管理员" },
            { status: 400 }
          );
        }

        const now = new Date().toISOString();

        // Follow-up on an existing reading sentence_note
        if (body.uid?.startsWith("note_")) {
          const noteId = Number(body.uid.replace("note_", ""));
          const row = db
            .prepare("SELECT * FROM sentence_notes WHERE id = ?")
            .get(noteId) as Record<string, unknown> | undefined;
          if (!row) {
            return NextResponse.json({ error: "未找到该阅读记录" }, { status: 404 });
          }
          const note = mapSentenceNoteRow(row);
          const historyMsgs = note.chatHistory.slice(-8).map((t) => ({
            role: t.role,
            content: t.content,
          }));
          const answer = await answerQuestion(
            [
              {
                role: "system",
                content:
                  "You are a clear, sharp English tutor for Chinese learners. Answer concisely in Chinese with natural English examples.",
              },
              {
                role: "user",
                content: note.wholeArticle ? "Article context: "+(db.prepare("SELECT content FROM articles WHERE id=?").get(note.articleId)?.content??"Original removed") : `Target sentence: "${note.sentence}"\nSummary: ${note.analysis.skeleton.summary}`,
              },
              ...historyMsgs,
              { role: "user", content: question },
            ],
            { temperature: 0.55, maxTokens: 1000 }
          );
          const updated: ChatTurn[] = [
            ...note.chatHistory,
            { role: "user", content: question, timestamp: now },
            { role: "assistant", content: answer, timestamp: now },
          ];
          db.prepare(
            "UPDATE sentence_notes SET chat_history_json = ?, updated_at = datetime('now') WHERE id = ?"
          ).run(JSON.stringify(updated), noteId);
          return NextResponse.json({ uid: body.uid, answer });
        }

        // Follow-up on an existing qa_history item
        if (body.uid?.startsWith("qa_")) {
          const qaId = Number(body.uid.replace("qa_", ""));
          const row = db
            .prepare("SELECT * FROM qa_history WHERE id = ?")
            .get(qaId) as Record<string, unknown> | undefined;
          if (!row) {
            return NextResponse.json({ error: "未找到该问答记录" }, { status: 404 });
          }
          let prevTurns: ChatTurn[] = [];
          const rawAnswer = String(row.answer ?? "");
          try {
            const parsed = JSON.parse(rawAnswer);
            if (Array.isArray(parsed)) prevTurns = parsed as ChatTurn[];
          } catch {
            prevTurns = [
              { role: "user", content: String(row.question ?? ""), timestamp: String(row.created_at ?? now) },
              { role: "assistant", content: rawAnswer, timestamp: String(row.created_at ?? now) },
            ];
          }
          const answer = await answerQuestion(
            [
              {
                role: "system",
                content:
                  "You are a clear, sharp English learning assistant for Chinese learners. Answer concisely in Chinese with practical English examples.",
              },
              ...prevTurns.slice(-8).map((t) => ({ role: t.role, content: t.content })),
              { role: "user", content: question },
            ],
            { temperature: 0.55, maxTokens: 1000 }
          );
          const nextTurns: ChatTurn[] = [
            ...prevTurns,
            { role: "user", content: question, timestamp: now },
            { role: "assistant", content: answer, timestamp: now },
          ];
          db.prepare("UPDATE qa_history SET answer = ?, updated_at = datetime('now') WHERE id = ?").run(
            JSON.stringify(nextTurns),
            qaId
          );
          return NextResponse.json({ uid: body.uid, answer });
        }

        // Brand-new standalone AI Q&A conversation
        const answer = await answerQuestion(
          [
            {
              role: "system",
              content:
                "You are Verba AI, a sharp, friendly English learning assistant (vocabulary, grammar, writing, translation, nuances) for Chinese learners. Answer clearly in Chinese with crisp English examples.",
            },
            { role: "user", content: question },
          ],
          { temperature: 0.6, maxTokens: 1100 }
        );
        const turns: ChatTurn[] = [
          { role: "user", content: question, timestamp: now },
          { role: "assistant", content: answer, timestamp: now },
        ];
        const result = db
          .prepare(
            `INSERT INTO qa_history (selected_text, context_sentence, question, answer, source_page)
             VALUES (?, '', ?, ?, '自由提问')`
          )
          .run(question.slice(0, 40), question, JSON.stringify(turns));

        return NextResponse.json({
          uid: `qa_${Number(result.lastInsertRowid)}`,
          answer,
        });
      }

      // Mode 2: Archive from GlobalSelectionPopover
      const question = (body.question || "").trim();
      const answer = (body.answer || "").trim();
      if (!question || !answer) {
        return NextResponse.json({ error: "问题和回答不能为空" }, { status: 400 });
      }
      const result = db
        .prepare(
          `INSERT INTO qa_history (selected_text, context_sentence, question, answer, source_page)
           VALUES (?, ?, ?, ?, ?)`
        )
        .run(
          (body.selectedText || "").trim(),
          (body.contextSentence || "").trim(),
          question,
          answer,
          (body.sourcePage || "全站浮窗").trim()
        );

      return NextResponse.json({ uid: `qa_${Number(result.lastInsertRowid)}` });
    } catch (err) {
      if (err instanceof LLMConfigError) {
        return NextResponse.json({ error: err.message }, { status: 400 });
      }
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "问答请求失败" },
        { status: 500 }
      );
    }
  });
}

export async function DELETE(request: NextRequest) {
  return withUserDb(async () => {
    const uid = request.nextUrl.searchParams.get("uid") || "";
    const db = getDb();
    if (uid.startsWith("qa_")) {
      db.prepare("DELETE FROM qa_history WHERE id = ?").run(Number(uid.replace("qa_", "")));
    } else if (uid.startsWith("note_")) {
      db.prepare("DELETE FROM sentence_notes WHERE id = ?").run(Number(uid.replace("note_", "")));
    }
    return NextResponse.json({ ok: true });
  });
}


export async function PATCH(request: NextRequest) {
  return withUserDb(async () => {
    const body = (await request.json().catch(() => ({}))) as {
      uid?: string;
      title?: string;
    };
    const uid = (body.uid || "").trim();
    const title = (body.title || "").trim();
    if (!/^(qa|note)_\d+$/.test(uid) || !title) {
      return NextResponse.json({ error: "缺少 uid 或标题" }, { status: 400 });
    }
    const db = getDb();
    if (uid.startsWith("qa_")) {
      db.prepare("UPDATE qa_history SET thread_title = ? WHERE id = ?").run(
        title.slice(0, 80),
        Number(uid.replace("qa_", ""))
      );
    } else if (uid.startsWith("note_")) {
      db.prepare(
        "UPDATE sentence_notes SET thread_title = ?, updated_at = datetime('now') WHERE id = ?"
      ).run(title.slice(0, 80), Number(uid.replace("note_", "")));
    }
    if (!db.prepare("SELECT changes() AS n").get()?.n) return NextResponse.json({ error: "记录已移除" }, { status: 404 });
    return NextResponse.json({ ok: true, title: title.slice(0, 80) });
  });
}
