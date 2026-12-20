import { createHash, randomUUID } from "node:crypto";
import { after, NextRequest, NextResponse } from "next/server";
import { getDb } from "./db";
import { withUserDb } from "./auth";
import { counted } from "./module-usage";
import { taskKind } from "./tasks";

// Requests run in the existing Next.js server. Never resubmit an ambiguous model call.
export function expireTasks() {
  const db = getDb();
  db.prepare("UPDATE background_tasks SET state='unknown' WHERE state='running' AND started < ?").run(
    Date.now() - 5 * 60_000,
  );
  db.prepare("DELETE FROM background_tasks WHERE started < ?").run(Date.now() - 7 * 86400_000);
}

export function withTask(
  req: NextRequest,
  run: (progress?: (text: string) => void) => Promise<Response>,
) {
  return withUserDb(async () => {
    const body = await req
      .clone()
      .json()
      .catch(() => null);
    const path = req.nextUrl.pathname;
    const kind = taskKind(path, body ?? {});
    if (!body || typeof body !== "object")
      return NextResponse.json({ error: "无效请求" }, { status: 400 });
    if (!kind) return run();
    const db = getDb();
    const id = req.headers.get("X-Task-Id") ?? randomUUID();
    if (!/^[a-zA-Z0-9-]{16,80}$/.test(id))
      return NextResponse.json({ error: "任务编号无效" }, { status: 400 });
    const session = path.split("/")[4];
    const articleThread =
      kind === "followup" && !body.noteId && Number.isSafeInteger(body.articleId)
        ? db
            .prepare("SELECT id FROM sentence_notes WHERE article_id=? AND note_scope='article'")
            .get(body.articleId)?.id
        : null;
    const resource =
      kind === "translation"
        ? ["translation", Number(body.articleId)]
        : kind === "turn"
          ? "turn:" + session
          : kind === "qa" && body.uid
            ? "thread:" + body.uid
            : kind === "followup"
              ? body.noteId || articleThread
                ? "thread:note_" + (body.noteId || articleThread)
                : "thread:article_" + body.articleId
              : kind === "analysis"
                ? [kind, body.articleId, body.sentence]
                : kind;
    const scope = createHash("sha256").update(JSON.stringify(resource)).digest("hex");
    expireTasks();
    const claim = db
      .prepare(
        "INSERT OR IGNORE INTO background_tasks(id, kind, scope, state, started) VALUES(?,?,?,'running',?)",
      )
      .run(id, kind, scope, Date.now());
    if (!claim.changes)
      return NextResponse.json(
        { error: "任务已提交，请查看进度或历史记录", code: "TASK_EXISTS" },
        { status: 409 },
      );

    const finish = db.prepare("UPDATE background_tasks SET state=?, target=? WHERE id=?");
    const execute = async (progress?: (text: string) => void) => {
      try {
        const res = await counted(kind,()=>run(progress));
        if (!res.ok) {
          finish.run("failed", null, id);
        } else {
          const data = await res.clone().json();
          const target =
            data.article?.id ??
            data.wordbookId ??
            data.uid ??
            data.session?.id ??
            data.note?.id ??
            session;
          finish.run(target ? "done" : "unknown", target ? String(target) : null, id);
        }
        return res;
      } catch (error) {
        finish.run("unknown", null, id);
        throw error;
      }
    };
    if (kind !== "followup" || req.headers.get("accept") !== "application/x-ndjson") return execute();
    // Keep the task and its database commit independent of the reader connection.
    let connected = true;
    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        function emit(event: unknown) {
          if (!connected) return;
          try {
            controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
          } catch {
            connected = false;
          }
        }
        let offset = 0;
        const work = execute((text) => {
          const delta = text.slice(offset);
          offset = text.length;
          if (delta) emit({ delta });
        })
          .then(async (res) => emit({ result: await res.json(), status: res.status }))
          .catch(() =>
            emit({ status: 503, result: { code: "TASK_UNKNOWN", error: "请查看历史记录确认结果" } }),
          )
          .finally(() => {
            if (connected) controller.close();
          });
        after(() => work);
      },
      cancel() {
        connected = false;
      },
    });
    return new Response(stream, {
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "no-store, no-transform",
        "X-Accel-Buffering": "no",
      },
    });
  });
}
