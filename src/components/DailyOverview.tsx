"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Check,
  Flame,
  Layers,
  Mic,
  Settings2,
  Sparkles,
  Volume2,
} from "lucide-react";
import { speakEnglish } from "@/lib/speech";
import type { DashboardData, VocabWord } from "@/lib/types";

interface DailyOverviewProps {
  data: DashboardData | null;
  loading: boolean;
  accent: "en-GB" | "en-US";
  onNavigate: (tab: "today" | "vocab" | "reading" | "speaking" | "settings") => void;
  onGenerateTodayArticle: (words: string[]) => void;
  onStartTodaySpeaking: (words: string[], articleId?: number | null) => void;
  onInspectWord: (word: VocabWord) => void;
}

const cardMotion = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { type: "spring" as const, stiffness: 380, damping: 30 },
};

export function DailyOverview({
  data,
  loading,
  accent,
  onNavigate,
  onGenerateTodayArticle,
  onStartTodaySpeaking,
  onInspectWord,
}: DailyOverviewProps) {
  if (loading || !data) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div className="shimmer" style={{ height: 68, width: "55%" }} />
        <div className="loop-grid">
          <div className="shimmer" style={{ height: 210, borderRadius: 18 }} />
          <div className="shimmer" style={{ height: 210, borderRadius: 18 }} />
          <div className="shimmer" style={{ height: 210, borderRadius: 18 }} />
        </div>
      </div>
    );
  }

  const vocabPct = Math.min(
    100,
    Math.round((data.todayStudiedCount / Math.max(1, data.dailyGoal)) * 100)
  );
  const vocabDone = data.todayStudiedCount >= data.dailyGoal;
  const speakingDone = data.todaySpeakingTurns >= 3;
  const maxActivity = Math.max(
    5,
    ...data.weeklyActivity.map((d) => d.words + d.speaking * 2 + d.sentences * 2)
  );
  const targetWordStrings = data.todayTargetWords.slice(0, 8).map((w) => w.word);

  return (
    <div>
      <header className="page-header">
        <div>
          <div className="page-eyebrow">DAILY MASTERY LOOP · {data.today}</div>
          <h1 className="page-title">今日英语精进闭环</h1>
          <p className="page-desc">
            用今天背的词生成专属短文精读语法，再在 AI 口语对话里把它们真正说出来。
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            className="surface-card"
            style={{
              padding: "9px 14px",
              display: "flex",
              alignItems: "center",
              gap: 8,
              borderRadius: 13,
            }}
          >
            <Flame size={17} color="var(--accent-text)" />
            <span style={{ fontSize: 13.5, fontWeight: 700 }}>
              连续 <span className="mono">{data.streakDays}</span> 天
            </span>
          </div>

          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            id="btn-quick-vocab"
            className="btn btn-accent"
            onClick={() => onNavigate("vocab")}
          >
            开始今日背词
            <ArrowRight size={16} />
          </motion.button>
        </div>
      </header>

      {!data.hasConfiguredProvider && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="alert-banner"
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: "var(--accent-soft)",
                color: "var(--accent-text)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <Settings2 size={18} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14 }}>
                尚未填入大模型 API Key（当前默认：{data.activeProviderName}）
              </div>
              <div style={{ fontSize: 13, color: "var(--ink-secondary)" }}>
                填入你的 DeepSeek 或 Kimi Key 即可解锁 AI 短文生成、点句语法深挖与双轨纠错口语（未配置也可使用演示模式预览）。
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-dark btn-sm"
            onClick={() => onNavigate("settings")}
          >
            去配置 DeepSeek / Kimi
          </button>
        </motion.div>
      )}

      {/* 3-Step Daily Closed Loop */}
      <section className="loop-grid" aria-label="今日三步闭环">
        <motion.div
          {...cardMotion}
          className={`surface-card interactive loop-step-card ${vocabDone ? "done" : ""}`}
        >
          <div className="loop-step-num">
            <span>STEP 01 · VOCABULARY</span>
            {vocabDone ? (
              <span className="tag tag-solid-accent">
                <Check size={12} /> 已达标
              </span>
            ) : (
              <span className="mono" style={{ color: "var(--ink-primary)" }}>
                {data.todayStudiedCount}/{data.dailyGoal}
              </span>
            )}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Layers size={19} color="var(--accent-text)" />
            <h2 className="loop-step-title">输入今日核心词</h2>
          </div>
          <p className="loop-step-desc">
            已掌握 {data.masteredWords} / {data.totalWords} 个雅思词；当前有{" "}
            <strong>{data.dueReviewCount}</strong> 个词到达复习节点。
          </p>
          <div className="progress-track">
            <motion.div
              className="progress-fill"
              initial={{ width: 0 }}
              animate={{ width: `${vocabPct}%` }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>
              SM-2 间隔重复记忆
            </span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigate("vocab")}
            >
              进入背词 <ArrowRight size={14} />
            </button>
          </div>
        </motion.div>

        <motion.div
          {...cardMotion}
          transition={{ ...cardMotion.transition, delay: 0.05 }}
          className="surface-card interactive loop-step-card"
        >
          <div className="loop-step-num">
            <span>STEP 02 · READING</span>
            <span className="tag">{data.recentArticlesCount} 篇精读</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <BookOpen size={19} color="var(--accent-text)" />
            <h2 className="loop-step-title">AI 语境短文 & 点句语法</h2>
          </div>
          <p className="loop-step-desc">
            用今日目标词自动生成雅思风短文，点击任意长难句拆解主干，并针对你不懂的语法点随时追问。
          </p>
          <div
            style={{
              fontSize: 12.5,
              color: "var(--ink-secondary)",
              padding: "8px 11px",
              borderRadius: 10,
              background: "var(--bg-subtle)",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            最近：{data.latestArticle?.title ?? "暂无文章"}
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate("reading")}
            >
              去精读
            </button>
            <button
              type="button"
              id="btn-home-generate-article"
              className="btn btn-soft-accent btn-sm"
              onClick={() => onGenerateTodayArticle(targetWordStrings)}
            >
              <Sparkles size={14} /> 用今日词写短文
            </button>
          </div>
        </motion.div>

        <motion.div
          {...cardMotion}
          transition={{ ...cardMotion.transition, delay: 0.1 }}
          className={`surface-card interactive loop-step-card ${speakingDone ? "done" : ""}`}
        >
          <div className="loop-step-num">
            <span>STEP 03 · SPEAKING OUTPUT</span>
            <span className={`tag ${speakingDone ? "tag-solid-accent" : ""}`}>
              今日 {data.todaySpeakingTurns} 轮
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Mic size={19} color="var(--accent-text)" />
            <h2 className="loop-step-title">口语对话激活词汇</h2>
          </div>
          <p className="loop-step-desc">
            AI 考官围绕今日词汇与短文发起自然语音对话；每轮独立附带语法纠错与 Band 7.5+ 升级表达卡。
          </p>
          <div className="progress-track">
            <motion.div
              className="progress-fill"
              initial={{ width: 0 }}
              animate={{
                width: `${Math.min(100, Math.round((data.todaySpeakingTurns / 5) * 100))}%`,
              }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <button
              type="button"
              id="btn-home-start-speaking"
              className="btn btn-dark btn-sm"
              onClick={() =>
                onStartTodaySpeaking(targetWordStrings, data.latestArticle?.id)
              }
            >
              <Mic size={14} /> 用今日词开聊
            </button>
          </div>
        </motion.div>
      </section>

      {/* Bottom Split: Today's Target Words + 7-Day Rhythm */}
      <section className="overview-bottom">
        <motion.div
          {...cardMotion}
          transition={{ ...cardMotion.transition, delay: 0.14 }}
          className="surface-card"
          style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            <div>
              <h2 style={{ fontSize: 17, fontWeight: 750, letterSpacing: "-0.02em" }}>
                今日词汇锚点
              </h2>
              <p style={{ fontSize: 13, color: "var(--ink-muted)", marginTop: 2 }}>
                点击单词听发音或看详情，生成短文与口语练习会自动联动这些词。
              </p>
            </div>
            <span className="tag tag-accent">
              {data.todayTargetWords.length} 个词已锁定
            </span>
          </div>

          <div className="word-chip-cloud">
            {data.todayTargetWords.map((w) => {
              const studied = w.studiedTodayDate === data.today;
              return (
                <motion.button
                  key={w.id}
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  className={`word-chip ${studied ? "studied" : ""}`}
                  onClick={() => {
                    speakEnglish(w.word, { accent });
                    onInspectWord(w);
                  }}
                >
                  <span>{w.word}</span>
                  <span
                    style={{
                      fontSize: 11.5,
                      fontWeight: 500,
                      color: studied ? "var(--accent-text)" : "var(--ink-muted)",
                    }}
                  >
                    {w.meaningZh.split(/[（(，,；;]/)[0]}
                  </span>
                  <Volume2 size={13} opacity={0.55} />
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        <motion.div
          {...cardMotion}
          transition={{ ...cardMotion.transition, delay: 0.18 }}
          className="surface-card"
          style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div>
              <h2 style={{ fontSize: 17, fontWeight: 750, letterSpacing: "-0.02em" }}>
                近 7 日学习节奏
              </h2>
              <p style={{ fontSize: 13, color: "var(--ink-muted)", marginTop: 2 }}>
                综合记词、语法拆解与口语输出活跃度
              </p>
            </div>
            <span className="tag mono">{data.bookmarkedSentencesCount} 难句收藏</span>
          </div>

          <div className="activity-bars">
            {data.weeklyActivity.map((day, idx) => {
              const score = day.words + day.speaking * 2 + day.sentences * 2;
              const hPct = score === 0 ? 6 : Math.max(14, Math.round((score / maxActivity) * 100));
              const isToday = idx === data.weeklyActivity.length - 1;
              return (
                <div
                  key={day.date}
                  className="activity-col"
                  title={`${day.date}：背词 ${day.words} · 语法 ${day.sentences} · 口语 ${day.speaking} 轮`}
                >
                  <div className="activity-bar-bg">
                    <motion.div
                      className="activity-bar-fill"
                      initial={{ height: 0 }}
                      animate={{ height: `${hPct}%` }}
                      transition={{
                        duration: 0.55,
                        delay: idx * 0.04,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      style={{
                        background:
                          score === 0
                            ? "rgba(16,18,20,0.08)"
                            : isToday
                              ? "var(--accent)"
                              : "var(--ink-primary)",
                      }}
                    />
                  </div>
                  <span
                    style={{
                      fontSize: 11.5,
                      fontWeight: isToday ? 700 : 500,
                      color: isToday ? "var(--ink-primary)" : "var(--ink-muted)",
                    }}
                  >
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </motion.div>
      </section>
    </div>
  );
}
