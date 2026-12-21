import { withUserDb } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { changeMemory, StudyConflict, type MemoryChange, type MemoryTarget } from "@/lib/study";
import { getDb, getStudyZone, mapWordRow } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  return withUserDb(async () => {
    const { id } = await context.params;
    const db = getDb();
    const row = db.prepare("SELECT * FROM words WHERE id = ?").get(Number(id)) as
      Record<string, unknown> | undefined;

    if (!row) {
      return NextResponse.json({ error: "单词不存在" }, { status: 404 });
    }
    const books = db
      .prepare(
        "SELECT b.id,b.name FROM wordbook_words ww JOIN wordbooks b ON b.id=ww.wordbook_id WHERE ww.word_id=? ORDER BY b.id",
      )
      .all(Number(id));
    const sessions = db
      .prepare(
        "SELECT COUNT(*) n FROM study_days d,json_each(d.value,'$.records') r WHERE json_extract(r.value,'$.id')=?",
      )
      .get(Number(id));
    const studyZone = getStudyZone();
    return NextResponse.json({ word: mapWordRow(row), books, studyZone, studyCount: Number(sessions?.n ?? 0) });
  });
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  return withUserDb(async () => {
    const id = Number((await context.params).id);
    const edit: MemoryChange & MemoryTarget = await req.json().catch(() => null);
    try {
      return NextResponse.json({ word: changeMemory([{ ...edit, id }], edit) });
    } catch (e) {
      if (!(e instanceof StudyConflict)) {
        return NextResponse.json({ error: "暂时无法确认保存" }, { status: 503 });
      }
      if (e.message === "invalid")
        return NextResponse.json({ error: "请求无效，请刷新页面后重试" }, { status: 400 });
      const row = getDb().prepare("SELECT * FROM words WHERE id=?").get(id);
      if (!row) return NextResponse.json({ error: "单词已移除" }, { status: 404 });
      return NextResponse.json({
        word: mapWordRow(row),
        error: e.message === "retry" ? "请先完成今天的错词复练" : "学习状态已变化，请核对后再操作",
      }, { status: 409 });
    }
  });
}

export async function DELETE(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  return withUserDb(async () => {
    const id = Number((await context.params).id);
    const confirm = await req.json().catch(() => null);
    if (
      !Number.isSafeInteger(id) ||
      !Array.isArray(confirm?.bookIds) ||
      confirm?.action !== "delete-custom"
    )
      return NextResponse.json({ error: "请核对关联词书并确认删除" }, { status: 400 });
    const db = getDb();
    db.exec("BEGIN IMMEDIATE");
    try {
      const row = db.prepare("SELECT word,is_custom FROM words WHERE id=?").get(id);
      const books = db
        .prepare("SELECT wordbook_id FROM wordbook_words WHERE word_id=? ORDER BY wordbook_id")
        .all(id)
        .map((b) => b.wordbook_id);
      if (
        !row?.is_custom ||
        confirm.word !== row.word ||
        JSON.stringify(books) !== JSON.stringify(confirm.bookIds)
      ) {
        db.exec("ROLLBACK");
        return NextResponse.json({ error: "单词或关联词书已变化，请重新查看" }, { status: 409 });
      }
      // Retain anonymous completed task counts, never an undo pointer to a removed word.
      const days = db
        .prepare(
          "SELECT day,value FROM study_days WHERE EXISTS(SELECT 1 FROM json_each(study_days.value,'$.records') r WHERE json_extract(r.value,'$.id')=?)",
        )
        .all(id);
      for (const day of days) {
        const data = JSON.parse(String(day.value));
        for (const r of data.records)
          if (r.id === id) {
            delete r.previous;
            r.id = null;
          }
        data.version++;
        db.prepare("UPDATE study_days SET value=? WHERE day=?").run(JSON.stringify(data), day.day);
      }
      db.prepare("DELETE FROM words WHERE id=? AND is_custom=1").run(id);
      db.exec("COMMIT");
      return NextResponse.json({ ok: true });
    } catch {
      db.exec("ROLLBACK");
      return NextResponse.json({ error: "删除未完成" }, { status: 409 });
    }
  });
}
