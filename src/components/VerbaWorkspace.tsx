"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  Compass,
  Layers,
  LogOut,
  MessageSquareText,
  Mic,
  Search,
  Settings,
  User,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { stopSpeaking } from "@/lib/speech";
import type {
  AppSettings,
  Article,
  DashboardData,
  SpeakingMode,
  VocabWord,
} from "@/lib/types";
import { AuthGate, type AuthUserInfo } from "./AuthGate";
import { DailyOverview } from "./DailyOverview";
import { GlobalDictBadge } from "./GlobalDictBadge";
import { GlobalSelectionPopover } from "./GlobalSelectionPopover";
import { QANotesStudio } from "./QANotesStudio";
import { ReadingGrammarLab } from "./ReadingGrammarLab";
import { SettingsStudio } from "./SettingsStudio";
import { SpeakingStudio } from "./SpeakingStudio";
import { ToastProvider } from "./ToastProvider";
import { VocabStudio } from "./VocabStudio";

type NavTab = "today" | "vocab" | "reading" | "speaking" | "qa" | "settings";

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ size?: number }>;
}> = [
  { id: "today", label: "今日闭环", shortLabel: "今日", icon: Compass },
  { id: "vocab", label: "词库记忆", shortLabel: "单词", icon: Layers },
  { id: "reading", label: "阅读与语法", shortLabel: "阅读", icon: BookOpen },
  { id: "speaking", label: "AI 口语练习", shortLabel: "口语", icon: Mic },
  { id: "qa", label: "AI 问答", shortLabel: "问答", icon: MessageSquareText },
  { id: "settings", label: "模型与设置", shortLabel: "设置", icon: Settings },
];

export function VerbaWorkspace() {
  const [activeTab, setActiveTab] = useState<NavTab>("today");
  const [visitedTabs, setVisitedTabs] = useState<Set<NavTab>>(() => new Set(["today"]));
  const [isReadingCanvasOpen, setIsReadingCanvasOpen] = useState(false);

  useEffect(() => {
    stopSpeaking();
    setVisitedTabs((prev) => {
      if (prev.has(activeTab)) return prev;
      const next = new Set(prev);
      next.add(activeTab);
      return next;
    });
  }, [activeTab]);
  const [dailyExtraGoal, setDailyExtraGoal] = useState(0);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [loadingDash, setLoadingDash] = useState(true);
  const [authUser, setAuthUser] = useState<AuthUserInfo | null>(null);
  const [requireAuth, setRequireAuth] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Cross-module handoff states
  const [inspectWord, setInspectWord] = useState<VocabWord | null>(null);
  const [pendingGenWords, setPendingGenWords] = useState<string[] | null>(null);
  const [pendingSpeakingLaunch, setPendingSpeakingLaunch] = useState<{
    mode: SpeakingMode;
    topic?: string;
    targetWords?: string[];
    articleId?: number | null;
    articleTitle?: string;
  } | null>(null);

  const refreshDashboard = useCallback(async () => {
    try {
      const res = await apiFetch("/api/dashboard");
      if (res.ok) {
        const data = (await res.json()) as DashboardData;
        setDashboard(data);
      }
    } finally {
      setLoadingDash(false);
    }
  }, []);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await apiFetch("/api/settings");
      if (res.ok) {
        const data = (await res.json()) as AppSettings;
        setSettings(data);
      }
    } catch {
      // ignore transient error
    }
  }, []);

  useEffect(() => {
    void refreshDashboard();
    void refreshSettings();
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { user?: AuthUserInfo | null; requireAuth?: boolean } | null) => {
        if (data) {
          setAuthUser(data.user ?? null);
          setRequireAuth(Boolean(data.requireAuth));
        }
      })
      .catch(() => {})
      .finally(() => setAuthChecked(true));

    // Sync today's extra goal from localStorage & custom event so sidebar badge stays in lockstep
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
      now.getDate()
    ).padStart(2, "0")}`;
    try {
      const raw = localStorage.getItem("verba_daily_extra");
      if (raw) {
        const parsed = JSON.parse(raw) as { date?: string; extraGoal?: number };
        if (parsed.date === todayStr && typeof parsed.extraGoal === "number") {
          setDailyExtraGoal(parsed.extraGoal);
        }
      }
    } catch {
      // ignore
    }

    const onExtraChanged = (e: Event) => {
      const detail = (e as CustomEvent<{ extraGoal?: number }>).detail;
      if (typeof detail?.extraGoal === "number") {
        setDailyExtraGoal(detail.extraGoal);
      }
    };
    window.addEventListener("verba:daily-extra-changed", onExtraChanged);
    return () => window.removeEventListener("verba:daily-extra-changed", onExtraChanged);
  }, [refreshDashboard, refreshSettings]);

  const accent = settings?.speechAccent ?? "en-GB";
  const speechRate = settings?.speechRate ?? 0.96;
  const autoSpeak = settings?.autoSpeak ?? true;

  const handleGenerateTodayArticle = (words: string[]) => {
    setPendingGenWords(words);
    setActiveTab("reading");
  };

  const handleStartTodaySpeaking = (words: string[], articleId?: number | null) => {
    setPendingSpeakingLaunch({
      mode: "daily_vocab",
      targetWords: words,
      articleId: articleId ?? null,
    });
    setActiveTab("speaking");
  };

  const handleStartSpeakingFromArticle = (article: Article) => {
    setPendingSpeakingLaunch({
      mode: "daily_vocab",
      topic: article.topic,
      targetWords: article.targetWords,
      articleId: article.id,
      articleTitle: article.title,
    });
    setActiveTab("speaking");
  };

  const handleInspectWord = (word: VocabWord) => {
    setInspectWord(word);
    setActiveTab("vocab");
  };

  return (
    <ToastProvider>
      <div className="app-shell">
        {/* Desktop Persistent Sidebar */}
        <aside className="sidebar" aria-label="主导航">
          <div className="brand-header">
            <div className="brand-mark">V</div>
            <div>
              <div className="brand-title">Verba</div>
              <div className="brand-sub">English Context Studio</div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("verba:open-dict"))}
            title="全局词库查词 (Ctrl+K)"
            style={{
              margin: "0 0 12px",
              padding: "8px 11px",
              borderRadius: 11,
              border: "1px solid var(--border-subtle)",
              background: "rgba(255,255,255,0.75)",
              color: "var(--ink-secondary)",
              fontSize: 12.5,
              fontWeight: 600,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              cursor: "pointer",
              width: "100%",
              transition: "all 0.16s ease",
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
              <Search size={14} style={{ color: "var(--ink-muted)" }} />
              <span>词库查词</span>
            </span>
            <span
              className="mono"
              style={{
                fontSize: 10,
                padding: "1px 5px",
                borderRadius: 5,
                background: "rgba(15,23,42,0.06)",
                color: "var(--ink-muted)",
              }}
            >
              ⌘K
            </span>
          </button>

          <nav className="nav-list">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              let badge: string | null = null;
              if (item.id === "vocab" && dashboard) {
                badge = `${dashboard.todayStudiedCount}/${dashboard.dailyGoal + dailyExtraGoal}`;
              } else if (item.id === "reading" && dashboard) {
                badge = String(dashboard.recentArticlesCount);
              } else if (item.id === "speaking" && dashboard && (dashboard.speakingSessionsCount ?? 0) > 0) {
                badge = String(dashboard.speakingSessionsCount);
              }

              return (
                <motion.button
                  key={item.id}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  id={`nav-${item.id}`}
                  className={`nav-item ${isActive ? "active" : ""}`}
                  onClick={() => setActiveTab(item.id)}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active-pill"
                      className="nav-active-pill"
                      transition={{ type: "spring", stiffness: 460, damping: 34 }}
                    >
                      <span className="nav-active-bar" />
                    </motion.span>
                  )}
                  <Icon size={18} />
                  <span>{item.label}</span>
                  {badge && <span className="nav-badge">{badge}</span>}
                </motion.button>
              );
            })}
          </nav>

          <div className="sidebar-footer">
            <motion.button
              whileTap={{ scale: 0.97 }}
              type="button"
              className="model-status-card"
              onClick={() => setActiveTab("settings")}
            >
              <span
                className={`status-dot ${
                  dashboard?.hasConfiguredProvider ? "connected" : "warn"
                }`}
              />
              <div style={{ minWidth: 0, flex: 1 }}>
                <div
                  style={{
                    fontSize: 12.5,
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {dashboard?.activeProviderName ?? "DeepSeek"}
                </div>
                <div
                  className="mono"
                  style={{
                    fontSize: 11,
                    color: "var(--ink-muted)",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {dashboard?.hasConfiguredProvider
                    ? dashboard.activeModel
                    : "待填入 API Key"}
                </div>
              </div>
            </motion.button>

            <div
              style={{
                marginTop: 8,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 6,
                padding: "8px 10px",
                borderRadius: 12,
                border: "1px solid var(--border-subtle)",
                background: "rgba(255,255,255,0.6)",
              }}
            >
              {authUser ? (
                <>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 7,
                      minWidth: 0,
                    }}
                  >
                    <User size={14} style={{ color: "var(--ink-secondary)", flexShrink: 0 }} />
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: "var(--ink-primary)",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {authUser.displayName}
                    </span>
                  </div>
                  <button
                    type="button"
                    title="退出登录"
                    onClick={async () => {
                      await fetch("/api/auth/logout", { method: "POST" });
                      setAuthUser(null);
                      window.location.reload();
                    }}
                    style={{
                      border: "none",
                      background: "transparent",
                      color: "var(--ink-muted)",
                      cursor: "pointer",
                      padding: 4,
                      borderRadius: 6,
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    <LogOut size={13} />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowAuthModal(true)}
                  style={{
                    width: "100%",
                    border: "none",
                    background: "transparent",
                    color: "var(--ink-secondary)",
                    fontSize: 12,
                    fontWeight: 500,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 7,
                    padding: 0,
                  }}
                >
                  <User size={14} />
                  <span>登录 / 注册账号</span>
                </button>
              )}
            </div>
          </div>
        </aside>

        {/* Main Viewport: Keep visited tabs alive for 0ms instant switching without re-fetching */}
        <main
          className={`main-viewport ${
            activeTab === "speaking" || activeTab === "qa" || (activeTab === "reading" && isReadingCanvasOpen)
              ? "main-viewport-locked"
              : ""
          }`}
        >
          {visitedTabs.has("today") && (
            <div style={{ display: activeTab === "today" ? "block" : "none" }}>
              <DailyOverview
                data={dashboard}
                loading={loadingDash}
                accent={accent}
                onNavigate={setActiveTab}
                onGenerateTodayArticle={handleGenerateTodayArticle}
                onStartTodaySpeaking={handleStartTodaySpeaking}
                onInspectWord={handleInspectWord}
              />
            </div>
          )}

          {visitedTabs.has("vocab") && (
            <div style={{ display: activeTab === "vocab" ? "block" : "none" }}>
              <VocabStudio
                accent={accent}
                isActive={activeTab === "vocab"}
                initialInspectWord={inspectWord}
                onClearInspectWord={() => setInspectWord(null)}
                onDataChanged={() => void refreshDashboard()}
                onOpenSettings={() => setActiveTab("settings")}
                onGenerateWithWords={handleGenerateTodayArticle}
              />
            </div>
          )}

          {visitedTabs.has("reading") && (
            <div
              style={{
                display: activeTab === "reading" ? "block" : "none",
                height: isReadingCanvasOpen ? "100%" : undefined,
              }}
            >
              <ReadingGrammarLab
                accent={accent}
                pendingGenerateWords={pendingGenWords}
                onClearPendingGenerate={() => setPendingGenWords(null)}
                onStartSpeakingFromArticle={handleStartSpeakingFromArticle}
                onDataChanged={() => void refreshDashboard()}
                onOpenSettings={() => setActiveTab("settings")}
                onReaderModeChange={setIsReadingCanvasOpen}
              />
            </div>
          )}

          {visitedTabs.has("speaking") && (
            <div
              style={{
                display: activeTab === "speaking" ? "block" : "none",
                height: "100%",
              }}
            >
              <SpeakingStudio
                accent={accent}
                speechRate={speechRate}
                defaultAutoSpeak={autoSpeak}
                pendingLaunch={pendingSpeakingLaunch}
                onClearPendingLaunch={() => setPendingSpeakingLaunch(null)}
                onDataChanged={() => void refreshDashboard()}
                onOpenSettings={() => setActiveTab("settings")}
              />
            </div>
          )}

          {visitedTabs.has("qa") && (
            <div
              style={{
                display: activeTab === "qa" ? "block" : "none",
                height: "100%",
              }}
            >
              <QANotesStudio accent={accent} />
            </div>
          )}

          {visitedTabs.has("settings") && (
            <div style={{ display: activeTab === "settings" ? "block" : "none" }}>
              <SettingsStudio
                settings={settings}
                onSettingsUpdated={(next) => {
                  setSettings(next);
                  void refreshDashboard();
                }}
              />
            </div>
          )}
        </main>

        {/* Mobile Floating Bottom Nav */}
        <nav className="mobile-nav" aria-label="移动端导航">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`mobile-nav-item ${isActive ? "active" : ""}`}
                onClick={() => setActiveTab(item.id)}
              >
                <Icon size={18} />
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </nav>

        {/* Global Dictionary Modal (triggered from sidebar or Ctrl/Cmd+K) */}
        <GlobalDictBadge
          accent={accent}
          hideFloatingTrigger
          onWordAdded={() => void refreshDashboard()}
          onInspectWord={handleInspectWord}
        />
        <GlobalSelectionPopover
          accent={accent}
          onWordAdded={() => void refreshDashboard()}
        />

        <AnimatePresence>
          {((authChecked && requireAuth && !authUser) || showAuthModal) && (
            <AuthGate
              required={requireAuth && !authUser}
              onSuccess={(user) => {
                setAuthUser(user);
                setShowAuthModal(false);
                window.location.reload();
              }}
              onClose={
                requireAuth && !authUser ? undefined : () => setShowAuthModal(false)
              }
            />
          )}
        </AnimatePresence>
      </div>
    </ToastProvider>
  );
}
