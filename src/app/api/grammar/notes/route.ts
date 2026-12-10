import { withUserDb } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { getDb, mapSentenceNoteRow } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  return withUserDb(async () => {
  try {
    const db = getDb();
    const { searchParams } = new URL(req.url);
    const bookmarkedOnly = searchParams.get("bookmarked") === "1";

    const sql = bookmarkedOnly
      ? `SELECT sn.*, a.title as article_title
         FROM sentence_notes sn
         LEFT JOIN articles a ON sn.article_id = a.id
         WHERE sn.is_bookmarked = 1
         ORDER BY sn.updated_at DESC`
      : `SELECT sn.*, a.title as article_title
         FROM sentence_notes sn
         LEFT JOIN articles a ON sn.article_id = a.id
         ORDER BY sn.updated_at DESC LIMIT 50`;

    const rows = db.prepare(sql).all() as Record<string, unknown>[];
    return NextResponse.json({ notes: rows.map(mapSentenceNoteRow) });
  } catch (err) {
    console.error("GET /api/grammar/notes error:", err);
    return NextResponse.json({ error: "加载难句本失败" }, { status: 500 });
  }

  });
}

export async function PATCH(req: NextRequest) {
  return withUserDb(async () => {
  try {
    const body = (await req.json()) as { noteId?: number; isBookmarked?: boolean };
    if (!body.noteId) {
      return NextResponse.json({ error: "缺少 noteId" }, { status: 400 });
    }
    const db = getDb();
    db.prepare(
      "UPDATE sentence_notes SET is_bookmarked = ?, updated_at = datetime('now') WHERE id = ?"
    ).run(body.isBookmarked ? 1 : 0, body.noteId);

    const row = db
      .prepare("SELECT * FROM sentence_notes WHERE id = ?")
      .get(body.noteId) as Record<string, unknown> | undefined;

    if (!row) {
      return NextResponse.json({ error: "笔记不存在" }, { status: 404 });
    }
    return NextResponse.json({ note: mapSentenceNoteRow(row) });
  } catch (err) {
    console.error("PATCH /api/grammar/notes error:", err);
    return NextResponse.json({ error: "更新收藏状态失败" }, { status: 500 });
  }

  });
}
