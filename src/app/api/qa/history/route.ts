import { NextRequest, NextResponse } from "next/server";
import { withUserDb } from "@/lib/auth";
import { getDb } from "@/lib/db";
import type { QANote } from "@/lib/types";

export const dynamic = "force-dynamic";

function mapQARow(row: Record<string, unknown>): QANote {
  return {
    id: Number(row.id),
    selectedText: String(row.selected_text ?? ""),
    contextSentence: String(row.context_sentence ?? ""),
    question: String(row.question ?? ""),
    answer: String(row.answer ?? ""),
    sourcePage: String(row.source_page ?? ""),
    createdAt: String(row.created_at ?? ""),
  };
}

export async function GET(request: NextRequest) {
  return withUserDb(async () => {
    const db = getDb();
    const q = (request.nextUrl.searchParams.get("q") || "").trim();
    const rows = q
      ? (db
          .prepare(
            `SELECT * FROM qa_history
             WHERE selected_text LIKE ? OR question LIKE ? OR answer LIKE ? OR context_sentence LIKE ?
             ORDER BY id DESC LIMIT 100`
          )
          .all(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`) as Record<string, unknown>[])
      : (db
          .prepare("SELECT * FROM qa_history ORDER BY id DESC LIMIT 100")
          .all() as Record<string, unknown>[]);

    return NextResponse.json({ notes: rows.map(mapQARow) });
  });
}

export async function POST(request: NextRequest) {
  return withUserDb(async () => {
    const body = (await request.json()) as {
      selectedText?: string;
      contextSentence?: string;
      question?: string;
      answer?: string;
      sourcePage?: string;
    };

    const question = (body.question || "").trim();
    const answer = (body.answer || "").trim();
    if (!question || !answer) {
      return NextResponse.json({ error: "问题和回答不能为空" }, { status: 400 });
    }

    const db = getDb();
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
        (body.sourcePage || "").trim()
      );

    const row = db
      .prepare("SELECT * FROM qa_history WHERE id = ?")
      .get(Number(result.lastInsertRowid)) as Record<string, unknown>;

    return NextResponse.json({ note: mapQARow(row) });
  });
}

export async function DELETE(request: NextRequest) {
  return withUserDb(async () => {
    const id = Number(request.nextUrl.searchParams.get("id"));
    if (!id) {
      return NextResponse.json({ error: "缺少 id" }, { status: 400 });
    }
    const db = getDb();
    db.prepare("DELETE FROM qa_history WHERE id = ?").run(id);
    return NextResponse.json({ ok: true });
  });
}
