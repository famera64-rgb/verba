import { withUserDb } from "@/lib/auth";
import { NextResponse } from "next/server";
import {
  getActiveWordbook,
  getDb,
  getPublicSettings,
  getTodayDateStr,
  mapArticleRow,
  mapWordRow,
} from "@/lib/db";
import { hasConfiguredActiveProvider } from "@/lib/llm";
import type { DashboardData } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  return withUserDb(async () => {
  try {
    const db = getDb();
    const today = getTodayDateStr();
    const settings = getPublicSettings();
    const activeProvider = settings.providers[settings.activeProvider];

    const totalWords = (
      db.prepare("SELECT COUNT(*) as c FROM words").get() as { c: number }
    ).c;

    const masteredWords = (
      db
        .prepare("SELECT COUNT(*) as c FROM words WHERE status = 'mastered'")
        .get() as { c: number }
    ).c;

    const todayStudiedRows = db
      .prepare(
        "SELECT * FROM words WHERE studied_today_date = ? ORDER BY last_reviewed_at DESC"
      )
      .all(today) as Record<string, unknown>[];

    const nowIso = new Date().toISOString();
    const dueReviewCount = (
      db
        .prepare(
          "SELECT COUNT(*) as c FROM words WHERE next_review_at IS NOT NULL AND next_review_at <= ?"
        )
        .get(nowIso) as { c: number }
    ).c;

    const activeWordbook = getActiveWordbook(db);

    // Pick today's target words: words studied today first, then fill up to dailyWordGoal with due/new words from active wordbook
    let targetRows = [...todayStudiedRows];
    if (targetRows.length < settings.dailyWordGoal) {
      const existingIds = new Set(targetRows.map((r) => Number(r.id)));
      const filler =
        activeWordbook && activeWordbook.totalWords > 0
          ? (db
              .prepare(
                `SELECT w.* FROM words w
                 INNER JOIN wordbook_words ww ON w.id = ww.word_id
                 WHERE ww.wordbook_id = ?
                   AND (w.status != 'mastered' OR (w.next_review_at IS NOT NULL AND w.next_review_at <= ?))
                 ORDER BY CASE WHEN w.next_review_at IS NOT NULL AND w.next_review_at <= ? THEN 0 ELSE 1 END, w.id ASC
                 LIMIT ?`
              )
              .all(activeWordbook.id, nowIso, nowIso, settings.dailyWordGoal + 5) as Record<string, unknown>[])
          : (db
              .prepare(
                `SELECT * FROM words
                 WHERE status != 'mastered' OR (next_review_at IS NOT NULL AND next_review_at <= ?)
                 ORDER BY CASE WHEN next_review_at IS NOT NULL AND next_review_at <= ? THEN 0 ELSE 1 END, id ASC
                 LIMIT ?`
              )
              .all(nowIso, nowIso, settings.dailyWordGoal + 5) as Record<string, unknown>[]);

      for (const r of filler) {
        if (targetRows.length >= settings.dailyWordGoal) break;
        if (!existingIds.has(Number(r.id))) {
          targetRows.push(r);
          existingIds.add(Number(r.id));
        }
      }
    }

    const latestArticleRow = db
      .prepare("SELECT * FROM articles ORDER BY id DESC LIMIT 1")
      .get() as Record<string, unknown> | undefined;

    const recentArticlesCount = (
      db.prepare("SELECT COUNT(*) as c FROM articles").get() as { c: number }
    ).c;

    const bookmarkedSentencesCount = (
      db
        .prepare("SELECT COUNT(*) as c FROM sentence_notes WHERE is_bookmarked = 1")
        .get() as { c: number }
    ).c;

    const todayLog = db
      .prepare("SELECT * FROM daily_logs WHERE date = ?")
      .get(today) as Record<string, unknown> | undefined;

    // Last 7 days activity & streak
    const weeklyActivity: DashboardData["weeklyActivity"] = [];
    const dayLabels = ["日", "一", "二", "三", "四", "五", "六"];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
        2,
        "0"
      )}-${String(d.getDate()).padStart(2, "0")}`;
      const row = db
        .prepare("SELECT * FROM daily_logs WHERE date = ?")
        .get(dateStr) as Record<string, unknown> | undefined;

      weeklyActivity.push({
        date: dateStr,
        label: i === 0 ? "今天" : `周${dayLabels[d.getDay()]}`,
        words: Number(row?.words_reviewed ?? 0),
        speaking: Number(row?.speaking_turns ?? 0),
        sentences: Number(row?.sentences_analyzed ?? 0),
      });
    }

    // Calculate consecutive active streak
    const allLogs = db
      .prepare(
        `SELECT date FROM daily_logs
         WHERE words_reviewed > 0 OR articles_read > 0 OR speaking_turns > 0 OR sentences_analyzed > 0
         ORDER BY date DESC LIMIT 60`
      )
      .all() as { date: string }[];
    const activeDates = new Set(allLogs.map((l) => l.date));
    let streakDays = 0;
    const cursor = new Date();
    for (let i = 0; i < 60; i++) {
      const ds = `${cursor.getFullYear()}-${String(
        cursor.getMonth() + 1
      ).padStart(2, "0")}-${String(cursor.getDate()).padStart(2, "0")}`;
      if (activeDates.has(ds)) {
        streakDays++;
        cursor.setDate(cursor.getDate() - 1);
      } else if (i === 0) {
        // Check yesterday so streak doesn't appear 0 before today's first action
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }

    const payload: DashboardData = {
      today,
      dailyGoal: settings.dailyWordGoal,
      todayStudiedCount: todayStudiedRows.length,
      dueReviewCount,
      totalWords,
      masteredWords,
      todayTargetWords: targetRows.map(mapWordRow),
      latestArticle: latestArticleRow ? mapArticleRow(latestArticleRow) : null,
      recentArticlesCount,
      bookmarkedSentencesCount,
      todaySpeakingTurns: Number(todayLog?.speaking_turns ?? 0),
      speakingSessionsCount: Number((db.prepare('SELECT COUNT(*) as c FROM speaking_sessions').get() as { c: number } | undefined)?.c ?? 0),
      streakDays,
      hasConfiguredProvider: hasConfiguredActiveProvider(),
      activeProviderName: activeProvider.name,
      activeModel: activeProvider.model,
      activeWordbook,
      weeklyActivity,
    };

    return NextResponse.json(payload);
  } catch (err) {
    console.error("GET /api/dashboard error:", err);
    return NextResponse.json(
      { error: "无法加载学习概览数据" },
      { status: 500 }
    );
  }

  });
}
