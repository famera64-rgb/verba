import { readExamples } from "@/lib/word-examples";
import { validProfile } from "@/lib/learning-profile";
import { restoreNotes } from "@/lib/word-notes";
import { exportGrammar, restoreGrammar } from "@/lib/grammar/engine";
import { pack, readBackup, jsonLimit, zipLimit } from "@/lib/portable-backup";
import { RecordingError, cleanupRecordings, restorableRecordings } from "@/lib/recordings";
import { withUserDb } from "@/lib/auth";
import {calls} from "@/lib/live-settings";
import { NextRequest, NextResponse } from "next/server";
import {validSpelling} from "@/lib/spelling-preferences";
import { currentOwner, getDb, getRawSettings, saveSettings } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  return withUserDb(async () => {
    try {
      if (
        req.nextUrl.searchParams.has("owner") &&
        req.nextUrl.searchParams.get("owner") !== String(currentOwner())
      )
        return NextResponse.json({ error: "账号已切换，请重新导出" }, { status: 409 });
      if (req.nextUrl.searchParams.has("limits"))
        return NextResponse.json(
          { zipLimit, jsonLimit },
          { headers: { "Cache-Control": "private, no-store" } },
        );
      const db = getDb();
      db.exec("BEGIN");
      try {
        const {
          dailyWordGoal,
          reviewLimit,
          reviewMode,
          spelling,
          repeats,
          gap,
          englishLevel,
          learningGoal,
          speechAccent,
          speechRate,
          autoSpeak,
        } = getRawSettings();
        const payload = {
          version: 2,
          preferences: {
            dailyWordGoal,
            reviewLimit,
            reviewMode,
            spelling,
            repeats,
            gap,
            englishLevel,
            learningGoal,
            speechAccent,
            speechRate,
            autoSpeak,
          },
          zone: db.prepare("SELECT value FROM settings WHERE key='study_zone'").get()?.value,
          study_days: db.prepare("SELECT * FROM study_days").all(),
          grammar: exportGrammar(db),
          wordbooks: db.prepare("SELECT * FROM wordbooks").all(),
          wordbook_words: db.prepare("SELECT * FROM wordbook_words").all(),
          qa_history: db.prepare("SELECT * FROM qa_history").all(),
          exportedAt: new Date().toISOString(),
          words: db.prepare("SELECT * FROM words").all(),
          word_notes: db.prepare("SELECT word,body,quote,updated_at FROM word_notes WHERE body!='' OR quote!=''").all(),
          articles: db.prepare("SELECT * FROM articles").all(),
          sentence_notes: db.prepare("SELECT * FROM sentence_notes").all(),
          speaking_sessions: db.prepare("SELECT * FROM speaking_sessions").all(),
          speaking_messages: db.prepare("SELECT * FROM speaking_messages").all(),
          daily_logs: db.prepare("SELECT * FROM daily_logs").all(),
        };

        const zip = req.nextUrl.searchParams.get("format") === "zip";
        const archive = zip ? pack(payload) : null;
        const json = archive ? "" : JSON.stringify(payload, null, 2);
        const size = archive?.size ?? Buffer.byteLength(json);
        if (!archive && size > jsonLimit)
          throw new RecordingError("JSON 超过 64 MiB，无法生成可恢复的备份", 413);
        if (req.nextUrl.searchParams.has("estimate"))
          return NextResponse.json(
            { size, owner: currentOwner() },
            { headers: { "Cache-Control": "private, no-store" } },
          );
        const output = archive?.stream() ?? json;
        return new NextResponse(output, {
          status: 200,
          headers: {
            "Cache-Control": "private, no-store",
            "Content-Length": String(size),
            "Content-Type": zip ? "application/zip" : "application/json",
            "Content-Disposition": `attachment; filename="verba-backup-${new Date()
              .toISOString()
              .slice(0, 10)}.${zip ? "zip" : "json"}"`,
          },
        });
      } finally {
        db.exec("ROLLBACK");
      }
    } catch (err) {
      if (err instanceof RecordingError)
        return NextResponse.json({ error: err.message }, { status: err.status });
      console.error("GET /api/backup error:", err);
      return NextResponse.json({ error: "导出备份失败" }, { status: 500 });
    }
  });
}

export async function POST(req: NextRequest) {
  return withUserDb(async () => {
    let dispose: (() => Promise<void>) | undefined;
    try {
      const preview = req.nextUrl.searchParams.get("preview") === "1";
      const backup = await readBackup(req, preview);
      dispose = backup.dispose;
      const { body: raw, clips } = backup;
      const body = raw as Record<string, unknown> & { words?: Array<Record<string, unknown>> };
      if (!Array.isArray(body?.words)) throw Error("Invalid backup");
      if (!preview && calls.has(currentOwner()))
        return NextResponse.json({error:"请先结束 Live 通话，再恢复备份。"},{status:409});
      const db = getDb();
      let importedWords = 0;
      let missingAudio = 0;
      try {
        if (clips?.length && !preview) {
          db.exec("BEGIN IMMEDIATE");
          try {
            const reserve = db.prepare("INSERT INTO audio_cleanup(url) VALUES(?)");
            for (const clip of clips) reserve.run(clip.url);
            db.exec("COMMIT");
          } catch (error) {
            db.exec("ROLLBACK");
            throw error;
          }
        }
        db.exec("BEGIN IMMEDIATE");
        try {
          if (
            db
              .prepare("SELECT 1 FROM background_tasks WHERE state='running' AND started > ?")
              .get(Date.now() - 300000)
          ) {
            db.exec("ROLLBACK");
            return NextResponse.json({ error: "请等待后台任务完成后再恢复备份" }, { status: 409 });
          }
          if (body.version === 2) {
            if ("word_notes" in body) restoreNotes(db,body.word_notes);
            if ("grammar" in body) restoreGrammar(db,body.grammar);
            const tables = [
              "words",
              "wordbooks",
              "wordbook_words",
              "articles",
              "sentence_notes",
              "speaking_sessions",
              "speaking_messages",
              "qa_history",
              "daily_logs",
              "study_days",
            ];
            if (
              (!preview && req.headers.get("X-Restore") !== "replace") ||
              tables.some((t) => !Array.isArray(body[t]))
            )
              throw Error("Incomplete backup");
            const links = clips ? null : restorableRecordings();
            db.exec("DELETE FROM background_tasks");
            for (const table of tables.slice().reverse()) db.exec("DELETE FROM " + table);
            for (const table of tables) {
              const columns = db
                .prepare("PRAGMA table_info(" + table + ")")
                .all()
                .map((c) => String(c.name));
              const stmt = db.prepare(
                "INSERT INTO " +
                  table +
                  " (" +
                  columns.join(",") +
                  ") VALUES (" +
                  columns.map(() => "?").join(",") +
                  ")",
              );
              for (const row of body[table] as Record<string, unknown>[]) {
                if (table === "words") {
                  readExamples(String(row.examples_json ?? "[]"));
                  row.memory_revision = ""; // Older exports have no revision. Rotate after restore.
                }
                if (
                  links &&
                  table === "speaking_messages" &&
                  row.audio_url != null &&
                  (row.role !== "user" || links.get(Number(row.id)) !== row.audio_url)
                ) {
                  row.audio_url = null;
                  missingAudio++;
                }
                if (table === "study_days") {
                  const d = JSON.parse(String(row.value));
                  if (
                    d.day !== row.day ||
                    !Array.isArray(d.records) ||
                    !Number.isInteger(d.version) ||
                    !Number.isInteger(d.base) ||
                    !Number.isInteger(d.limit) ||
                    d.records.some((r: { first?: unknown }) => !r?.first)
                  )
                    throw Error("Invalid day");
                }
                stmt.run(...columns.map((c) => row[c] ?? null));
              }
            }
            const prefs = body.preferences as ReturnType<typeof getRawSettings>;
            const {
              dailyWordGoal,
              reviewLimit,
              reviewMode,
              repeats,
              gap,
              englishLevel,
              learningGoal,
              speechAccent,
              speechRate,
              autoSpeak,
            } = prefs;
            if (
              !validProfile(prefs) ||
              (prefs.spelling !== undefined && !validSpelling(prefs.spelling)) ||
              !Number.isInteger(dailyWordGoal) ||
              dailyWordGoal < 1 ||
              !Number.isInteger(reviewLimit) ||
              reviewLimit < 0 ||
              !["dictation", "spelling", "cards"].includes(reviewMode) ||
              ![1, 2, 3].includes(repeats) ||
              !["en-US", "en-GB"].includes(speechAccent) ||
              !Number.isFinite(speechRate) ||
              speechRate <= 0 ||
              typeof autoSpeak !== "boolean" ||
              ![1, 1.5, 2, 3].includes(gap)
            )
              throw Error("Invalid preferences");
            saveSettings({
              ...getRawSettings(),
              ...(prefs.spelling !== undefined && {spelling: prefs.spelling}),
              dailyWordGoal,
              reviewLimit,
              reviewMode,
              repeats,
              gap,
              ...(englishLevel !== undefined && { englishLevel }),
              ...(learningGoal !== undefined && { learningGoal }),
              speechAccent,
              speechRate,
              autoSpeak,
            });
            if (typeof body.zone === "string") {
              new Intl.DateTimeFormat("en", { timeZone: body.zone });
              db.prepare("INSERT OR REPLACE INTO settings(key,value) VALUES('study_zone',?)").run(
                body.zone,
              );
            }
            // Offline submissions from before a replacement must not edit the restored day.
            db.exec("INSERT OR REPLACE INTO settings(key,value) VALUES('study_generation',lower(hex(randomblob(16))))");
            db.exec("UPDATE words SET memory_revision=lower(hex(randomblob(16)))");
            importedWords = body.words.length;
            if (clips && !preview) for (const clip of clips) clip.write();
          } else if (body.version !== undefined && body.version !== 1) throw Error("Invalid version");
          else if (Array.isArray(body.words)) {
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
          last_reviewed_at = excluded.last_reviewed_at,
          memory_revision = lower(hex(randomblob(16))),
          studied_today_date = COALESCE(excluded.studied_today_date, words.studied_today_date)
      `);

            for (const w of body.words) {
              if (!w.word || !w.meaning_zh) continue;
              readExamples(String(w.examples_json??"[]"));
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
                Number(w.is_custom ?? 0),
              );
              importedWords++;
            }
          }

          db.exec(preview ? "ROLLBACK" : "COMMIT");
        } catch (err) {
          db.exec("ROLLBACK");
          throw err;
        }
      } finally {
        if (!preview && body.version === 2) cleanupRecordings();
      }
      return NextResponse.json({
        ok: true,
        importedWords,
        missingAudio,
        noteCount: Array.isArray(body.word_notes) ? body.word_notes.length : null,
        recordings: clips?.length,
        version: body.version ?? 1,
      });
    } catch (err) {
      if (err instanceof RecordingError)
        return NextResponse.json({ error: err.message }, { status: err.status });
      return NextResponse.json({ error: "恢复失败，请检查备份完整性、版本和可用空间" }, { status: 400 });
    } finally {
      await dispose?.();
    }
  });
}
