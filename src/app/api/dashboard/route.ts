import { publicExamples } from "@/lib/learning-index";
import { readingLines } from "@/lib/reading-text";
import { initZone, plan } from "@/lib/study";
import { withUserDb } from "@/lib/auth";
import { NextResponse } from "next/server";
import { getActiveWordbook, getDb, getTodayDateStr, mapArticleRow } from "@/lib/db";
import { hasConfiguredActiveProvider } from "@/lib/llm";
import type { DashboardData } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  return withUserDb(async () => {
    try {
      const db = getDb();
      initZone(req);
      const today = getTodayDateStr();


      const totalWords = (db.prepare("SELECT COUNT(*) as c FROM words").get() as { c: number }).c;

      const masteredWords = (
        db.prepare("SELECT COUNT(*) as c FROM words WHERE status = 'mastered'").get() as { c: number }
      ).c;

      const daily = plan();
      const activeWordbook = getActiveWordbook(db);
      const latestArticleRow = db.prepare("SELECT * FROM articles ORDER BY id DESC LIMIT 1").get() as
        Record<string, unknown> | undefined;

      const recentArticlesCount = (
        db.prepare("SELECT COUNT(*) as c FROM articles").get() as { c: number }
      ).c;

      const bookmarkedSentencesCount = (
        db.prepare("SELECT COUNT(*) as c FROM sentence_notes WHERE is_bookmarked = 1").get() as {
          c: number;
        }
      ).c;

      const todayLog = db.prepare("SELECT * FROM daily_logs WHERE date = ?").get(today) as
        Record<string, unknown> | undefined;

      // Last 7 days activity & streak
      const weeklyActivity: DashboardData["weeklyActivity"] = [];
      const dayLabels = ["日", "一", "二", "三", "四", "五", "六"];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(today + "T12:00:00");
        d.setDate(d.getDate() - i);
        const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
          2,
          "0",
        )}-${String(d.getDate()).padStart(2, "0")}`;
        const row = db.prepare("SELECT * FROM daily_logs WHERE date = ?").get(dateStr) as
          Record<string, unknown> | undefined;

        weeklyActivity.push({
          date: dateStr,
          label: i === 0 ? "今天" : `周${dayLabels[d.getDay()]}`,
          words: Number(row?.words_reviewed ?? 0),
          speaking: Number(row?.speaking_turns ?? 0),
          sentences: Number(row?.sentences_analyzed ?? 0),
          articles: Number(row?.articles_read ?? 0),
        });
      }

      // Calculate consecutive active streak
      const allLogs = db
        .prepare(
          `SELECT date FROM daily_logs
         WHERE words_reviewed > 0 OR articles_read > 0 OR speaking_turns > 0 OR sentences_analyzed > 0
         ORDER BY date DESC LIMIT 60`,
        )
        .all() as { date: string }[];
      const activeDates = new Set(allLogs.map((l) => l.date));
      let streakDays = 0;
      const cursor = new Date(today + "T12:00:00");
      for (let i = 0; i < 60; i++) {
        const ds = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(
          2,
          "0",
        )}-${String(cursor.getDate()).padStart(2, "0")}`;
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

      const todayTargetWords=daily.candidates.slice(0,8);
      const latestArticle=latestArticleRow ? mapArticleRow(latestArticleRow) : null;
      let homeExample:DashboardData["homeExample"];
      if(latestArticle && Array.isArray(latestArticle.targetWords)){
        const targets=new Set(latestArticle.targetWords.filter(w=>typeof w==="string").map(w=>w.toLowerCase()));
        const related=todayTargetWords.filter(w=>targets.has(w.word.toLowerCase()));
        if(related.length){
          const lines=readingLines(latestArticle.content,latestArticle.translation).flat();
          for(const {word} of related){
            const match=lines.find(line=>line.en.length<=125 &&
              line.en.toLowerCase().split(/[^a-z'-]+/).includes(word.toLowerCase()));
            if(match){homeExample={word,en:match.en,articleId:latestArticle.id};break}
          }
        }
      }
      if(!homeExample){
        for(const {word} of todayTargetWords){
          const example=publicExamples(word).find(row=>String(row.en).length<=125);
          if(example){
            homeExample={word,en:String(example.en),senseId:String(example.senseId)};
            break;
          }
        }
      }
      const payload: DashboardData = {
        today,
        plan: daily,
        dailyGoal: daily.base,
        todayStudiedCount: daily.learn,
        dueReviewCount: daily.dueCount,
        totalWords,
        masteredWords,
        todayTargetWords, homeExample, latestArticle,
        recentArticlesCount,
        bookmarkedSentencesCount,
        todaySpeakingTurns: Number(todayLog?.speaking_turns ?? 0),
        speakingSessionsCount: Number(
          (db.prepare("SELECT COUNT(*) as c FROM speaking_sessions").get() as { c: number } | undefined)
            ?.c ?? 0,
        ),
        streakDays,
        hasConfiguredProvider: hasConfiguredActiveProvider(),
        activeProviderName: "AI 服务",
        activeModel: "",
        activeWordbook,
        weeklyActivity,
      };

      return NextResponse.json(payload);
    } catch (err) {
      console.error("GET /api/dashboard error:", err);
      return NextResponse.json({ error: "无法加载学习概览数据" }, { status: 500 });
    }
  });
}
