import { withUserDb } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import {
  computeSM2,
  getDb,
  getTodayDateStr,
  incrementDailyLog,
  mapWordRow,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return withUserDb(async () => {
  const { id } = await context.params;
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM words WHERE id = ?")
    .get(Number(id)) as Record<string, unknown> | undefined;

  if (!row) {
    return NextResponse.json({ error: "单词不存在" }, { status: 404 });
  }
  return NextResponse.json({ word: mapWordRow(row) });

  });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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
    const row = db
      .prepare("SELECT * FROM words WHERE id = ?")
      .get(Number(id)) as Record<string, unknown> | undefined;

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
         WHERE id = ?`
      ).run(current.id);
    } else if (body.rating) {
      const next = computeSM2(
        {
          easeFactor: current.easeFactor,
          intervalDays: current.intervalDays,
          repetitions: current.repetitions,
        },
        body.rating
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
           WHERE id = ?`
        ).run(
          next.status,
          next.easeFactor,
          next.intervalDays,
          next.repetitions,
          next.nextReviewAt,
          nowIso,
          current.id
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
           WHERE id = ?`
        ).run(
          next.status,
          next.easeFactor,
          next.intervalDays,
          next.repetitions,
          next.nextReviewAt,
          nowIso,
          today,
          current.id
        );
        incrementDailyLog("words_reviewed", 1);
      }
    } else if (body.markToday) {
      db.prepare(
        "UPDATE words SET studied_today_date = ?, last_reviewed_at = ? WHERE id = ?"
      ).run(today, nowIso, current.id);
    }

    const updated = db
      .prepare("SELECT * FROM words WHERE id = ?")
      .get(current.id) as Record<string, unknown>;

    return NextResponse.json({ word: mapWordRow(updated) });
  } catch (err) {
    console.error("PATCH /api/vocab/[id] error:", err);
    return NextResponse.json({ error: "更新单词进度失败" }, { status: 500 });
  }

  });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return withUserDb(async () => {
  const { id } = await context.params;
  const db = getDb();
  db.prepare("DELETE FROM words WHERE id = ?").run(Number(id));
  return NextResponse.json({ ok: true });

  });
}
