import { NextRequest, NextResponse } from "next/server";
import { withUserDb } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { expireTasks } from "@/lib/task-server";

export async function GET() {
  return withUserDb(async () => {
    expireTasks();
    const tasks = getDb()
      .prepare(
        "SELECT id, kind, state, target FROM background_tasks WHERE seen=0 ORDER BY started DESC LIMIT 100",
      )
      .all();
    return NextResponse.json(
      { tasks },
      { headers: { "Cache-Control": "no-store" } },
    );
  });
}

export async function PATCH(req: NextRequest) {
  return withUserDb(async () => {
    const body = await req.json().catch(() => null);
    if (
      !Array.isArray(body?.ids) ||
      body.ids.length > 100 ||
      body.ids.some((x: unknown) => typeof x !== "string")
    )
      return NextResponse.json({ error: "任务列表无效" }, { status: 400 });
    const ack = getDb().prepare(
      "UPDATE background_tasks SET seen=1 WHERE id=? AND state!='running'",
    );
    for (const id of body.ids) ack.run(id);
    return NextResponse.json({ ok: true });
  });
}
