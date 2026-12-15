import { cleanupRecordings } from "@/lib/recordings";
import { withUserDb } from "@/lib/auth";
import { calls } from "@/lib/live-settings";
import { NextRequest, NextResponse } from "next/server";
import { getDb, currentOwner, mapSpeakingMessageRow, mapSpeakingSessionRow } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  return withUserDb(async () => {
    const { id } = await context.params;
    const db = getDb();
    const sessionRow = db.prepare("SELECT * FROM speaking_sessions WHERE id = ?").get(Number(id)) as
      Record<string, unknown> | undefined;

    if (!sessionRow) {
      return NextResponse.json({ error: "会话不存在" }, { status: 404 });
    }

    const requested = _req.nextUrl.searchParams.get("coach");
    const pending = requested?.split(",").map(Number).filter(Number.isSafeInteger).slice(0, 32);
    if (requested && !pending?.length)
      return NextResponse.json({ error: "无效的消息编号" }, { status: 400 });
    const msgRows = db
      .prepare(
        "SELECT * FROM speaking_messages WHERE session_id = ? " +
          (pending ? "AND id IN (" + pending.map(() => "?").join(",") + ") " : "") +
          "ORDER BY COALESCE(live_order,id),id",
      )
      .all(Number(id), ...(pending ?? [])) as Record<string, unknown>[];
    const jobs = db
      .prepare("SELECT target,state,started FROM background_tasks WHERE kind='coach' AND started>?")
      .all(Date.now() - 300000);
    const states = new Map(jobs.map((j) => [Number(j.target), j.state]));
    const messages = msgRows.map((row) => {
      const message = mapSpeakingMessageRow(row);
      if (message.role === "user" && (message.feedback?.analysisMode==="waiting" || (!message.feedback && states.has(message.id)))) {
        message.coachState = states.get(message.id) === "running" ? "pending" : "failed";
      }
      return message;
    });
    if (pending) return NextResponse.json({ messages });

    return NextResponse.json({
      session: mapSpeakingSessionRow(sessionRow),
      messages,
    });
  });
}

export async function DELETE(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  return withUserDb(async () => {
    const { id } = await context.params;
    const sessionId = Number(id);
    const db = getDb();

    if (calls.get(currentOwner())?.session === sessionId)
      return NextResponse.json({ error: "请先结束 Live 通话。" }, { status: 409 });
    db.prepare("DELETE FROM speaking_sessions WHERE id = ?").run(sessionId);
    cleanupRecordings();
    return NextResponse.json({ ok: true });
  });
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  return withUserDb(async () => {
    const { id } = await context.params;
    const body = (await req.json().catch(() => ({}))) as { title?: string };
    const title = (body.title || "").trim();
    if (!title) {
      return NextResponse.json({ error: "标题不能为空" }, { status: 400 });
    }
    const db = getDb();
    db.prepare("UPDATE speaking_sessions SET title = ?, updated_at = datetime('now') WHERE id = ?").run(
      title.slice(0, 80),
      Number(id),
    );
    return NextResponse.json({ ok: true, title: title.slice(0, 80) });
  });
}
