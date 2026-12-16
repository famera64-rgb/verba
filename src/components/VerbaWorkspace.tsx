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
import "./word-note.css";
import { apiFetch, bindAccount } from "@/lib/api";
import { stopSpeaking } from "@/lib/speech";
import type { PersonalSettings, Article, DashboardData, SpeakingMode, VocabWord } from "@/lib/types";
import { AuthGate, type AuthUserInfo } from "./AuthGate";
import { DailyOverview } from "./DailyOverview";
import { GlobalDictBadge } from "./GlobalDictBadge";
import { VerbaLogo } from "./ui/VerbaLogo";
import { GlobalSelectionPopover } from "./GlobalSelectionPopover";
import { QANotesStudio } from "./QANotesStudio";
import { ReadingGrammarLab } from "./ReadingGrammarLab";
import { SettingsStudio, QuickPreferences } from "./SettingsStudio";
import { SpeakingPreview } from "./SpeakingPreview";
import { SpeakingStudio } from "./SpeakingStudio";
import { TaskProvider, TaskBadge } from "./TaskProvider";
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
  { id: "settings", label: "个人设置", shortLabel: "设置", icon: Settings },
];

export function VerbaWorkspace() {
  const [activeTab, selectTab] = useState<NavTab>("today");
  const [visitedTabs, setVisitedTabs] = useState<Set<NavTab>>(() => new Set(["today"]));
  const [qaDemo, setQaDemo] = useState(false);
  const [readingNote, setReadingNote] = useState<number | null>(null);
  const [preview, setPreview] = useState(false);
  useEffect(() => {
    if (process.env.NODE_ENV !== "development" || !["localhost", "127.0.0.1"].includes(location.hostname)) return;
    const target = new URLSearchParams(location.search).get("preview");
    if (target !== "qa" && target !== "words") return;
    const frame = requestAnimationFrame(() => {
      setPreview(target === "words");
      setQaDemo(target === "qa");
      setActiveTab(target === "qa" ? "qa" : "speaking");
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  const SpeakingPage = process.env.NODE_ENV === "development" && preview ? SpeakingPreview : SpeakingStudio;
  const [isReadingCanvasOpen, setIsReadingCanvasOpen] = useState(false);

  const [quick, setQuick] = useState(false);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [settings, setSettings] = useState<PersonalSettings | null>(null);
  const [loadingDash, setLoadingDash] = useState(true);
  const [authUser, setAuthUser] = useState<AuthUserInfo | null>(null);
  const [requireAuth, setRequireAuth] = useState(true);
  const [quickPrefs, setQuickPrefs] = useState<"learn" | "voice" | null>(null);
  const [manage, setManage] = useState(false);
  const canManage = authUser?.canManageModels;
  const [logoutError, setLogoutError] = useState(false);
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

  const refreshDashboard = useCallback(async (signal?: AbortSignal) => {
    try {
      const res = await apiFetch("/api/dashboard", { signal });
      if (res.ok) {
        const data = (await res.json()) as DashboardData;
        if (!signal?.aborted)
          setDashboard((prev) =>
            prev &&
            (prev.today > data.today ||
              (prev.today === data.today && prev.plan.version > data.plan.version))
              ? prev
              : data,
          );
      }
    } catch {
      /* Keep the last confirmed plan when offline. */
    } finally {
      if (!signal?.aborted) setLoadingDash(false);
    }
  }, []);

  useEffect(() => {
    stopSpeaking();
    const controller = new AbortController();
    queueMicrotask(() => {
      if (!controller.signal.aborted) void refreshDashboard(controller.signal);
    });
    return () => controller.abort();
  }, [activeTab, refreshDashboard]);
  function setActiveTab(activeTab: NavTab) {
    setManage(false);
    setQuickPrefs(null);
    selectTab(activeTab);
    setVisitedTabs((prev) => {
      if (prev.has(activeTab)) return prev;
      const next = new Set(prev);
      next.add(activeTab);
      return next;
    });
  }
  const refreshSettings = useCallback(async () => {
    try {
      const res = await apiFetch("/api/settings");
      if (res.ok) {
        const data = (await res.json()) as PersonalSettings;
        setSettings(data);
      }
    } catch {
      // ignore transient error
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => void refreshSettings());
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { user?: AuthUserInfo | null; requireAuth?: boolean } | null) => {
        if (data) {
          bindAccount(data.user?.id ?? 0);
          setAuthUser(data.user ?? null);
          setRequireAuth(Boolean(data.requireAuth));
        }
      })
      .catch(() => {})
      .finally(() => setAuthChecked(true));

    const channel =
      typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("verba-account") : null;
    if (channel) channel.onmessage = () => window.location.reload();
    const refresh = () => {
      if (!document.hidden) void refreshDashboard();
      else stopSpeaking();
    };
    const timer = setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    window.addEventListener("online", refresh);
    return () => {
      channel?.close();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("online", refresh);
    };
  }, [refreshDashboard, refreshSettings]);

  const end = dashboard?.plan.end;
  useEffect(() => {
    if (!end) return;
    const timer = setTimeout(
      () => void refreshDashboard(),
      Math.max(1000, Date.parse(end) - Date.now() + 100),
    );
    return () => clearTimeout(timer);
  }, [end, refreshDashboard]);
  function reloadAccount() {
    if (typeof BroadcastChannel !== "undefined") {
      const channel = new BroadcastChannel("verba-account");
      channel.postMessage("changed");
      channel.close();
    }
    window.location.reload();
  }
  async function logout() {
    try {
      if (!(await apiFetch("/api/auth/logout", { method: "POST" })).ok) throw Error();
      reloadAccount();
    } catch {
      setLogoutError(true);
    }
  }
  function updatePreferences(next: PersonalSettings) {
    setSettings(next);
    void refreshDashboard();
  }
  const accent = settings?.speechAccent ?? "en-US";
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
      <TaskProvider
        active={activeTab}
        navigate={setActiveTab}
        enabled={authChecked && (!requireAuth || !!authUser)}
      >
        <div className="app-shell">
          {/* Desktop Persistent Sidebar */}
          <aside className="sidebar" aria-label="主导航">
            <div className="brand-header">
              <VerbaLogo size={34} />
              <div>
                <div className="brand-title">Verba</div>
                <div className="brand-sub">English Context Studio</div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("verba:open-dict"))}
              aria-label="全局词库查词 (Ctrl+K)"
              data-tip=""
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
                  const p = dashboard.plan;
                  badge = p.complete
                    ? "已达成"
                    : `复${Math.max(0, p.cap - p.review)} · 新${Math.max(0, p.target - p.learn)}`;
                } else if (item.id === "reading" && dashboard) {
                  badge = String(dashboard.recentArticlesCount);
                } else if (
                  item.id === "speaking" &&
                  dashboard &&
                  (dashboard.speakingSessionsCount ?? 0) > 0
                ) {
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
                    <TaskBadge tab={item.id} />
                    {badge && (
                      <span
                        data-tip={item.id === "vocab" ? "剩余复习与新词" : undefined}
                        className="nav-badge"
                      >
                        {badge}
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </nav>

            <div className="sidebar-footer">
              {canManage && (
                <button
                  type="button"
                  className="model-status-card"
                  onClick={() => {
                    setActiveTab("settings");
                    setManage(true);
                  }}
                >
                  <Settings size={16} />
                  管理中心
                </button>
              )}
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
                      aria-label="退出登录"
                      data-tip=""
                      onClick={logout}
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
                      {logoutError && <span role="alert">退出失败，请重试</span>}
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
              activeTab === "speaking" ||
              activeTab === "qa" ||
              (activeTab === "reading" && isReadingCanvasOpen)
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
                  onNavigate={(tab) => {
                    if (tab === "vocab") setQuick(true);
                    setActiveTab(tab);
                  }}
                  onGenerateTodayArticle={handleGenerateTodayArticle}
                  onStartTodaySpeaking={handleStartTodaySpeaking}
                  onInspectWord={handleInspectWord}
                />
              </div>
            )}

            {visitedTabs.has("vocab") && dashboard && (
              <div style={{ display: activeTab === "vocab" ? "block" : "none" }}>
                <VocabStudio
                  englishLevel={settings?.englishLevel}
                  autoSpeak={autoSpeak}
                  speechRate={speechRate}
                  bookSize={dashboard.activeWordbook?.totalWords}
                  key={dashboard.plan.day}
                  plan={dashboard.plan}
                  quick={quick}
                  onStarted={() => setQuick(false)}
                  onPlan={(plan) =>
                    setDashboard((prev) =>
                      prev && prev.today === plan.day && prev.plan.version <= plan.version
                        ? {
                            ...prev,
                            plan,
                            todayStudiedCount: plan.learn,
                            todayTargetWords: plan.candidates.slice(0, 8),
                          }
                        : prev,
                    )
                  }
                  accent={accent}
                  isActive={activeTab === "vocab"}
                  initialInspectWord={inspectWord}
                  onClearInspectWord={() => setInspectWord(null)}
                  onDataChanged={() => void refreshDashboard()}
                  onOpenSettings={() => setQuickPrefs("learn")}
                  onPracticeWords={handleStartTodaySpeaking}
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
                  account={authUser?.id??0}
                  readingNote={readingNote}
                  clearReadingNote={() => setReadingNote(null)}
                  speechRate={speechRate}
                  plan={dashboard?.plan}
                  accent={accent}
                  pendingGenerateWords={pendingGenWords}
                  onClearPendingGenerate={() => setPendingGenWords(null)}
                  onStartSpeakingFromArticle={handleStartSpeakingFromArticle}
                  onDataChanged={() => void refreshDashboard()}
                  onOpenSettings={() => setQuickPrefs("voice")}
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
                <SpeakingPage
                  plan={dashboard?.plan}
                  accent={accent}
                  speechRate={speechRate}
                  defaultAutoSpeak={autoSpeak}
                  pendingLaunch={pendingSpeakingLaunch}
                  onClearPendingLaunch={() => setPendingSpeakingLaunch(null)}
                  onDataChanged={() => void refreshDashboard()}
                  onOpenSettings={() => setQuickPrefs("voice")}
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
                <QANotesStudio accent={accent} demo={qaDemo} onRead={(id) => {
                  setReadingNote(id);
                  setActiveTab("reading");
                }} />
              </div>
            )}

            {activeTab === "settings" && settings && (
              <SettingsStudio
                user={authUser}
                settings={settings}
                onSettingsUpdated={updatePreferences}
                manage={manage}
                openManage={setManage}
                refresh={() => void refreshDashboard()}
                logout={logout}
              />
            )}
            {quickPrefs && settings && (
              <QuickPreferences
                settings={settings}
                voice={quickPrefs === "voice"}
                close={() => setQuickPrefs(null)}
                onSettingsUpdated={updatePreferences}
              />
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
                  <TaskBadge tab={item.id} />
                </button>
              );
            })}
          </nav>

          {/* Global Dictionary Modal (triggered from sidebar or Ctrl/Cmd+K) */}
          <GlobalDictBadge
            key={authUser?.id ?? 0}
            account={authUser?.id ?? 0}
            accent={accent}
            hideFloatingTrigger
            onWordAdded={() => void refreshDashboard()}
            onInspectWord={handleInspectWord}
          />
          <GlobalSelectionPopover accent={accent} onWordAdded={() => void refreshDashboard()} />

          <AnimatePresence>
            {((authChecked && requireAuth && !authUser) || showAuthModal) && (
              <AuthGate
                required={requireAuth && !authUser}
                onSuccess={(user) => {
                  setAuthUser(user);
                  setShowAuthModal(false);
                  reloadAccount();
                }}
                onClose={requireAuth && !authUser ? undefined : () => setShowAuthModal(false)}
              />
            )}
          </AnimatePresence>
        </div>
      </TaskProvider>
    </ToastProvider>
  );
}
