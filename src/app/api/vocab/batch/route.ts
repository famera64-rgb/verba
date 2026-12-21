import { withUserDb } from "@/lib/auth";
import { changeMemory, StudyConflict } from "@/lib/study";
import { getDb, addWordToWordbook, getTodayDateStr } from "@/lib/db";
export function POST(req: Request) {
  return withUserDb(async () => {
    const body = await req.json().catch(() => null);
    if (body?.action === "mastered" || body?.action === "fuzzy") {
      try {
        changeMemory(body.targets, { ...body, rating: body.action });
        return Response.json({ ok: true });
      } catch (error) {
        if (!(error instanceof StudyConflict)) return Response.json({ error: "暂时无法确认保存" }, { status: 503 });
        return Response.json({ error: error.message === "retry"
          ? "请先完成今天的错词复练，本次未修改"
          : "所选单词已变化，本次未修改，请刷新核对" }, { status: 409 });
      }
    }
    const ids: number[] = body?.ids;
    if (
      !Array.isArray(ids) ||
      !ids.length ||
      ids.length > 200 ||
      ids.some((id) => !Number.isSafeInteger(id) || id < 1) ||
      new Set(ids).size !== ids.length ||
      !["copy", "remove"].includes(body.action)
    )
      return Response.json({ error: "请选择 1–200 个单词" }, { status: 400 });
    const db = getDb();
    db.exec("BEGIN IMMEDIATE");
    try {
      const { action, bookId } = body;
      if (action === "copy" || action === "remove") {
        if (
          !Number.isSafeInteger(bookId) ||
          !db.prepare("SELECT id FROM wordbooks WHERE id=?").get(bookId)
        )
          throw Error();
      }
      const word = db.prepare("SELECT * FROM words WHERE id=?");
      const remove = db.prepare("DELETE FROM wordbook_words WHERE word_id=? AND wordbook_id=?");
      for (const id of ids) {
        const row = word.get(id);
        if (!row) throw Error();
        if (action === "copy") addWordToWordbook(bookId, id, db);
        else if (action === "remove") {
          if (!remove.run(id, bookId).changes) throw Error();
        }
      }
      if (action !== "copy") {
        const day = getTodayDateStr();
        const row = db.prepare("SELECT value FROM study_days WHERE day=?").get(day);
        if (row) {
          const data = JSON.parse(String(row.value));
          data.version++;
          db.prepare("UPDATE study_days SET value=? WHERE day=?").run(JSON.stringify(data), day);
        }
      }
      db.exec("COMMIT");
      return Response.json({ ok: true });
    } catch {
      db.exec("ROLLBACK");
      return Response.json({ error: "单词或词书已变化，本次未修改，请刷新核对" }, { status: 409 });
    }
  });
}
