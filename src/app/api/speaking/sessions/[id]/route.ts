import fs from "node:fs";
import path from "node:path";
import { withUserDb } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import {
  getDb,
  mapSpeakingMessageRow,
  mapSpeakingSessionRow,
} from "@/lib/db";

export const dynamic = "force-dynamic";

const AUDIO_DIR = path.join(process.cwd(), "data", "user-audio");

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return withUserDb(async () => {
    const { id } = await context.params;
    const db = getDb();
    const sessionRow = db
      .prepare("SELECT * FROM speaking_sessions WHERE id = ?")
      .get(Number(id)) as Record<string, unknown> | undefined;

    if (!sessionRow) {
      return NextResponse.json({ error: "会话不存在" }, { status: 404 });
    }

    const msgRows = db
      .prepare(
        "SELECT * FROM speaking_messages WHERE session_id = ? ORDER BY id ASC"
      )
      .all(Number(id)) as Record<string, unknown>[];

    return NextResponse.json({
      session: mapSpeakingSessionRow(sessionRow),
      messages: msgRows.map(mapSpeakingMessageRow),
    });
  });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return withUserDb(async () => {
    const { id } = await context.params;
    const sessionId = Number(id);
    const db = getDb();

    // Cascade-delete user audio files on disk to avoid orphaned files
    const audioRows = db
      .prepare("SELECT audio_url FROM speaking_messages WHERE session_id = ? AND audio_url IS NOT NULL")
      .all(sessionId) as Array<{ audio_url?: string }>;
    for (const row of audioRows) {
      const url = row.audio_url || "";
      const match = url.match(/file=([a-zA-Z0-9_-]+\.(?:webm|m4a|ogg))/);
      if (match) {
        const fullPath = path.join(AUDIO_DIR, match[1]);
        try {
          if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
        } catch {
          // ignore disk unlink error
        }
      }
    }

    db.prepare("DELETE FROM speaking_sessions WHERE id = ?").run(sessionId);
    return NextResponse.json({ ok: true });
  });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return withUserDb(async () => {
    const { id } = await context.params;
    const body = (await req.json().catch(() => ({}))) as { title?: string };
    const title = (body.title || "").trim();
    if (!title) {
      return NextResponse.json({ error: "标题不能为空" }, { status: 400 });
    }
    const db = getDb();
    db.prepare(
      "UPDATE speaking_sessions SET title = ?, updated_at = datetime('now') WHERE id = ?"
    ).run(title.slice(0, 80), Number(id));
    return NextResponse.json({ ok: true, title: title.slice(0, 80) });
  });
}
