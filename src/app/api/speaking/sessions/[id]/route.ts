import { withUserDb } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import {
  getDb,
  mapSpeakingMessageRow,
  mapSpeakingSessionRow,
} from "@/lib/db";

export const dynamic = "force-dynamic";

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
  const db = getDb();
  db.prepare("DELETE FROM speaking_sessions WHERE id = ?").run(Number(id));
  return NextResponse.json({ ok: true });

  });
}
