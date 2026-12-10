import { withUserDb } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  return withUserDb(async () => {
  try {
    const db = getDb();
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      words: db.prepare("SELECT * FROM words").all(),
      articles: db.prepare("SELECT * FROM articles").all(),
      sentence_notes: db.prepare("SELECT * FROM sentence_notes").all(),
      speaking_sessions: db.prepare("SELECT * FROM speaking_sessions").all(),
      speaking_messages: db.prepare("SELECT * FROM speaking_messages").all(),
      daily_logs: db.prepare("SELECT * FROM daily_logs").all(),
    };

    return new NextResponse(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="verba-backup-${new Date()
          .toISOString()
          .slice(0, 10)}.json"`,
      },
    });
  } catch (err) {
    console.error("GET /api/backup error:", err);
    return NextResponse.json({ error: "导出备份失败" }, { status: 500 });
  }

  });
}

export async function POST(req: NextRequest) {
  return withUserDb(async () => {
  try {
    const body = (await req.json()) as {
      words?: Array<Record<string, unknown>>;
    };
    const db = getDb();
    let importedWords = 0;

    if (Array.isArray(body.words)) {
      const stmt = db.prepare(`
        INSERT INTO words (
          word, phonetic, part_of_speech, meaning_zh, meaning_en,
          topic, band, collocations_json, examples_json, synonyms_json,
          status, ease_factor, interval_days, repetitions, next_review_at,
          last_reviewed_at, studied_today_date, is_custom
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(word) DO UPDATE SET
          status = excluded.status,
          ease_factor = excluded.ease_factor,
          interval_days = excluded.interval_days,
          repetitions = excluded.repetitions,
          next_review_at = excluded.next_review_at,
          last_reviewed_at = excluded.last_reviewed_at
      `);

      for (const w of body.words) {
        if (!w.word || !w.meaning_zh) continue;
        stmt.run(
          String(w.word),
          String(w.phonetic ?? ""),
          String(w.part_of_speech ?? ""),
          String(w.meaning_zh),
          String(w.meaning_en ?? ""),
          String(w.topic ?? "General"),
          String(w.band ?? "Band 7.0"),
          String(w.collocations_json ?? "[]"),
          String(w.examples_json ?? "[]"),
          String(w.synonyms_json ?? "[]"),
          String(w.status ?? "new"),
          Number(w.ease_factor ?? 2.5),
          Number(w.interval_days ?? 0),
          Number(w.repetitions ?? 0),
          w.next_review_at ? String(w.next_review_at) : null,
          w.last_reviewed_at ? String(w.last_reviewed_at) : null,
          w.studied_today_date ? String(w.studied_today_date) : null,
          Number(w.is_custom ?? 0)
        );
        importedWords++;
      }
    }

    return NextResponse.json({ ok: true, importedWords });
  } catch (err) {
    console.error("POST /api/backup error:", err);
    return NextResponse.json({ error: "导入数据失败，请检查 JSON 格式" }, { status: 400 });
  }

  });
}
