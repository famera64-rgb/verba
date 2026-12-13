import { withUserDb } from "@/lib/auth";
import { getDb, mapWordRow, computeSM2, addWordToWordbook, getTodayDateStr } from "@/lib/db";
export function POST(req: Request) {
  return withUserDb(async () => {
    const body = await req.json().catch(() => null);
    const ids: number[] = body?.ids;
    if (
      !Array.isArray(ids) ||
      !ids.length ||
      ids.length > 200 ||
      ids.some((id) => !Number.isSafeInteger(id) || id < 1) ||
      new Set(ids).size !== ids.length ||
      !["mastered", "fuzzy", "copy", "remove"].includes(body.action)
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
      const update = db.prepare(
        "UPDATE words SET status=?,ease_factor=?,interval_days=?,repetitions=?,next_review_at=?,last_reviewed_at=? WHERE id=?",
      );
      for (const id of ids) {
        const row = word.get(id);
        if (!row) throw Error();
        if (action === "copy") addWordToWordbook(bookId, id, db);
        else if (action === "remove") {
          if (!remove.run(id, bookId).changes) throw Error();
        } else if (row.status !== action) {
          const next = computeSM2(mapWordRow(row), action);
          update.run(
            next.status,
            next.easeFactor,
            next.intervalDays,
            next.repetitions,
            next.nextReviewAt,
            new Date().toISOString(),
            id,
          );
        }
      }
      if (action !== "copy") {
        const day = getTodayDateStr();
        const row = db.prepare("SELECT value FROM study_days WHERE day=?").get(day);
        if (row) {
          const data = JSON.parse(String(row.value));
          if (action !== "remove")
            for (const r of data.records) if (ids.includes(r.id)) delete r.previous;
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
