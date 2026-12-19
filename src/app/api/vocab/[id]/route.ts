import { withUserDb } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { computeSM2, getDb, getStudyZone, getTodayDateStr, incrementDailyLog, mapWordRow } from "@/lib/db";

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
    try {
      const { id } = await context.params;
      const body = (await req.json()) as {
        rating?: "unfamiliar" | "fuzzy" | "mastered";
        resetToNew?: boolean;
        markToday?: boolean;
        skipTodayMark?: boolean;
      };

      const db = getDb();
      const row = db.prepare("SELECT * FROM words WHERE id = ?").get(Number(id)) as
        Record<string, unknown> | undefined;

      if (!row) {
        return NextResponse.json({ error: "单词不存在" }, { status: 404 });
      }

      const current = mapWordRow(row);
      const today = getTodayDateStr();
      const nowIso = new Date().toISOString();

      if (body.resetToNew) {
        db.prepare(
          `UPDATE words SET
          status = 'new',
          interval_days = 0,
          repetitions = 0,
          next_review_at = NULL
         WHERE id = ?`,
        ).run(current.id);
      } else if (body.rating) {
        const next = computeSM2(
          {
            easeFactor: current.easeFactor,
            intervalDays: current.intervalDays,
            repetitions: current.repetitions,
          },
          body.rating,
        );

        if (body.skipTodayMark) {
          db.prepare(
            `UPDATE words SET
            status = ?,
            ease_factor = ?,
            interval_days = ?,
            repetitions = ?,
            next_review_at = ?,
            last_reviewed_at = ?
           WHERE id = ?`,
          ).run(
            next.status,
            next.easeFactor,
            next.intervalDays,
            next.repetitions,
            next.nextReviewAt,
            nowIso,
            current.id,
          );
        } else {
          db.prepare(
            `UPDATE words SET
            status = ?,
            ease_factor = ?,
            interval_days = ?,
            repetitions = ?,
            next_review_at = ?,
            last_reviewed_at = ?,
            studied_today_date = ?
           WHERE id = ?`,
          ).run(
            next.status,
            next.easeFactor,
            next.intervalDays,
            next.repetitions,
            next.nextReviewAt,
            nowIso,
            today,
            current.id,
          );
          incrementDailyLog("words_reviewed", 1);
        }
      } else if (body.markToday) {
        db.prepare("UPDATE words SET studied_today_date = ?, last_reviewed_at = ? WHERE id = ?").run(
          today,
          nowIso,
          current.id,
        );
      }

      const updated = db.prepare("SELECT * FROM words WHERE id = ?").get(current.id) as Record<
        string,
        unknown
      >;

      return NextResponse.json({ word: mapWordRow(updated) });
    } catch (err) {
      console.error("PATCH /api/vocab/[id] error:", err);
      return NextResponse.json({ error: "更新单词进度失败" }, { status: 500 });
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
