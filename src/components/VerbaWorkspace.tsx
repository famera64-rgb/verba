"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  BookText,
  AudioLines,
  House,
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
import { AccountProtection } from "./AccountProtection";
import { AuthGate, type AuthUserInfo } from "./AuthGate";
import { DailyOverview } from "./DailyOverview";
import { GlobalDictBadge } from "./GlobalDictBadge";
import dynamic from "next/dynamic";

import BrandLogo from "./BrandLogo";
import { GlobalSelectionPopover } from "./GlobalSelectionPopover";





import { TaskProvider, TaskBadge } from "./TaskProvider";
import { ToastProvider } from "./ToastProvider";


import { SPEAKING_PERSONAS } from "@/lib/speaking-presets";
import { StudySyncStatus, useStudySync } from "./StudySync";
import type { StudyPlan } from "@/lib/study";

const loading = () => <div className="shimmer" role="status" aria-label="正在加载" style={{height:220}}/>;
const QANotesStudio = dynamic(() => import("./QANotesStudio").then(m => m.QANotesStudio), {loading});
const ReadingGrammarLab = dynamic(() => import("./ReadingGrammarLab").then(m => m.ReadingGrammarLab), {loading});
const SettingsStudio = dynamic(() => import("./SettingsStudio").then(m => m.SettingsStudio), {loading});
const QuickPreferences = dynamic(() => import("./SettingsStudio").then(m => m.QuickPreferences), {loading});
const SpeakingPreview = dynamic(() => import("./SpeakingPreview").then(m => m.SpeakingPreview), {loading});
const SpeakingStudio = dynamic(() => import("./SpeakingStudio").then(m => m.SpeakingStudio), {loading});
const HomeWordDetail = dynamic(() => import("./HomeWordDetail"), {
  ssr:false,
  loading:()=> <div className="overlay-backdrop" role="status" aria-label="正在加载单词详情">
    <div className="drawer-panel shimmer"/>
  </div>,
});
const VocabStudio = dynamic(() => import("./VocabStudio").then(m => m.VocabStudio), {loading});
const ProductTour = dynamic(() => import("./ProductTour"), { ssr: false });
const GrammarStudio = dynamic(() => import("./GrammarStudio"), {loading});
type NavTab = "today" | "vocab" | "grammar" | "reading" | "speaking" | "qa" | "settings";

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ size?: number }>;
}> = [
  { id: "today", label: "首页", shortLabel: "首页", icon: House },
  { id: "vocab", label: "单词", shortLabel: "单词", icon: Layers },
  ...(process.env.NODE_ENV==="development" || process.env.NEXT_PUBLIC_VERBA_GRAMMAR==="true"
    ? [{ id: "grammar" as const, label: "语法", shortLabel: "语法", icon: BookText }] : []),
  { id: "reading", label: "阅读", shortLabel: "阅读", icon: BookOpen },
  { id: "speaking", label: "口语", shortLabel: "口语", icon: Mic },
  { id: "qa", label: "问答", shortLabel: "问答", icon: MessageSquareText },
  { id: "settings", label: "设置", shortLabel: "设置", icon: Settings },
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

  const [vocabLaunch, setVocabLaunch] = useState<"quick" | "books" | null>(null);
  const [resumeArticle, setResumeArticle] = useState<number | null>(null);
  const [dashError, setDashError] = useState(false);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [protection,protect]=useState<"reminder"|"exit"|null>(null);
  const [tourRun,setTourRun]=useState(0);
  const [tourDone,setTourDone]=useState(false);
  const [accountError,setAccountError]=useState(false);
  const [guidePreview, setGuidePreview] = useState(false);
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
  const homeTrigger=React.useRef<HTMLButtonElement|null>(null);
  const [homeWord,setHomeWord]=useState<VocabWord|null>(null);
  const [inspectWord, setInspectWord] = useState<VocabWord | null>(null);
  const [pendingGenWords, setPendingGenWords] = useState<string[] | null>(null);
  const [pendingSpeakingLaunch, setPendingSpeakingLaunch] = useState<{
    mode: SpeakingMode;
    live?: boolean;
    topic?: string;
    targetWords?: string[];
    articleId?: number | null;
    articleTitle?: string;
  } | null>(null);

  const refreshDashboard = useCallback(async (signal?: AbortSignal) => {
    try {
      const res = await apiFetch("/api/dashboard", { signal });
      if (!res.ok) throw new Error("Dashboard unavailable");
      const data = (await res.json()) as DashboardData;
      if (!signal?.aborted) {
        setDashError(false);
        setGuidePreview(res.headers.get("X-Verba-Guide") === "1");
        setDashboard((prev) =>
            prev &&
            (prev.today > data.today ||
              (prev.today === data.today && prev.plan.version > data.plan.version))
              ? prev
              : data,
          );
      }
    } catch {
      if (!signal?.aborted) setDashError(true);
    } finally {
      if (!signal?.aborted) setLoadingDash(false);
    }
  }, []);

  const acceptPlan=useCallback((plan:StudyPlan)=>{
    setDashboard(prev=>prev && prev.today===plan.day && prev.plan.version<=plan.version
      ? {...prev,plan,todayStudiedCount:plan.learn,todayTargetWords:plan.candidates.slice(0,8)}
      : prev);
  },[]);
  const sync=useStudySync(authChecked ? authUser?.id ?? (requireAuth?null:0) : null,acceptPlan,refreshDashboard);

  const recovering=React.useRef(false);
  useEffect(()=>{
    if(!dashboard && sync.items.length)recovering.current=true;
    if(recovering.current && !sync.items.length){
      recovering.current=false;
      void refreshDashboard();
    }
  },[sync.items.length,dashboard,refreshDashboard]);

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
    setHomeWord(null);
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
      .then((data: { user?: AuthUserInfo | null; requireAuth?: boolean; enrollmentEnabled?:boolean } | null) => {
        if (!data)throw Error("Account check failed");
        if (data.requireAuth && data.enrollmentEnabled && !data.user) {
          location.replace("/welcome");
          return;
        }
        setAuthChecked(true);
        if (data) {
          bindAccount(data.user?.id ?? 0);
          setAuthUser(data.user ?? null);
          setRequireAuth(Boolean(data.requireAuth));
        }
      })
      .catch(() => setAccountError(true));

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

  // Only prefetch small, versioned public portraits once the home screen is ready.
  const homeReady=!!dashboard && authChecked && activeTab==="today";
  useEffect(()=>{
    const link=(navigator as Navigator & {connection?:{saveData?:boolean; effectiveType?:string}}).connection;
    if(!homeReady || link?.saveData || /2g/.test(link?.effectiveType??""))return;
    const warm=()=>{
      if(document.hidden || !navigator.onLine)return;
      for(const {avatarUrl:src} of SPEAKING_PERSONAS){
        const img=new window.Image();
        img.fetchPriority="low";
        img.decoding="async";
        img.src=src;
      }
    };
    if(typeof window.requestIdleCallback==="function"){
      const id=window.requestIdleCallback(warm,{timeout:4000});
      return ()=>window.cancelIdleCallback(id);
    }
    const id=setTimeout(warm,2200);
    return ()=>clearTimeout(id);
  },[homeReady]);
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
  function logout(){
    if(authUser?.firstUse&&!authUser.firstUse.passwordSet)protect("exit");
    else void signOut();
  }
  async function signOut() {
    try {
      if (!(await apiFetch("/api/auth/logout", { method: "POST" })).ok) throw Error();
      try {localStorage.setItem("verba:known","1")}catch{}
      reloadAccount();
    } catch {
      protect(null);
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

  const openLive = () => {
    setPendingSpeakingLaunch({ mode: "daily_vocab", live: true });
    setActiveTab("speaking");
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

  const endTour=useCallback(()=>{
    setTourDone(true);
    if(!tourRun && authUser?.firstUse && !authUser.firstUse.passwordSet && !authUser.firstUse.hasRecovery)protect("reminder");
  },[tourRun,authUser]);
  if(accountError)return <main role="alert">无法确认登录状态，请检查网络。<button className="btn btn-secondary" onClick={()=>location.reload()}>重试</button></main>;
  if(!authChecked)return null;
  const profile=authUser?.firstUse;
  return (
    <ToastProvider>
      <StudySyncStatus sync={sync}/>
      <TaskProvider
        active={activeTab}
        navigate={setActiveTab}
        enabled={authChecked && (!requireAuth || !!authUser)}
      >
        <div className={activeTab === "today" ? "app-shell home-shell" : "app-shell"}>
          {/* Desktop Persistent Sidebar */}
          <aside className="sidebar" aria-label="主导航">
            <button type="button" className="brand-header" aria-label="Verba 首页" onClick={() => setActiveTab("today")}>
              <BrandLogo />
            </button>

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
                <span>查词</span>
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
                Ctrl / ⌘ K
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
                }

                return (
                  <div className="nav-row" key={item.id}>
                  <motion.button
                    aria-current={isActive ? "page" : undefined}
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
                  {item.id === "speaking" && (
                    <button type="button" className="nav-live" aria-label="Live 实时对话" onClick={openLive}>
                      <AudioLines size={15} /> Live
                    </button>
                  )}
                  </div>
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
                {profile&&!profile.passwordSet&&!profile.hasRecovery&&authUser?.expiresAt&&(tourDone||profile.phase==="done")&&
                  <button type="button" className="btn btn-ghost" style={{margin:"12px 4% 0",whiteSpace:"normal",height:"auto"}}
                    onClick={()=>protect("reminder")}>
                    本次登录于 {new Date(authUser.expiresAt).toLocaleDateString("zh-CN")} 到期 · 设置密码或保存恢复码
                  </button>}
                <DailyOverview
                  data={dashboard}
                  loading={loadingDash || !authChecked}
                  name={authUser?.displayName}
                  failed={dashError}
                  retry={() => { setLoadingDash(true); void refreshDashboard(); }}
                  accent={accent}
                  onVocab={(launch) => {
                    setVocabLaunch(launch);
                    setActiveTab("vocab");
                  }}
                  onArticle={(id) => { setResumeArticle(id); setActiveTab("reading"); }}
                  onSpeaking={() => setActiveTab("speaking")}
                  onGenerateTodayArticle={handleGenerateTodayArticle}
                  onLive={openLive}
                  rate={speechRate}
                  onInspectWord={(word,trigger)=>{homeTrigger.current=trigger;setHomeWord(word)}}
                />
              </div>
            )}

            {visitedTabs.has("vocab") && dashboard && (
              <div style={{ display: activeTab === "vocab" ? "block" : "none" }}>
                <VocabStudio
                  englishLevel={settings?.englishLevel}
                  spelling={settings?.spelling}
                  autoSpeak={autoSpeak}
                  speechRate={speechRate}
                  bookSize={dashboard.activeWordbook?.totalWords}
                  key={dashboard.plan.day}
                  plan={dashboard.plan}
                  launch={vocabLaunch}
                  onStarted={() => setVocabLaunch(null)}
                  onPlan={acceptPlan}
                  sync={sync}
                  accent={accent}
                  isActive={activeTab === "vocab" && !quickPrefs}
                  initialInspectWord={inspectWord}
                  onClearInspectWord={() => setInspectWord(null)}
                  onDataChanged={() => void refreshDashboard()}
                  onOpenSettings={() => setQuickPrefs("learn")}
                  onPracticeWords={handleStartTodaySpeaking}
                  onGenerateWithWords={handleGenerateTodayArticle}
                />
              </div>
            )}

            {activeTab==="grammar" && <GrammarStudio key={authUser?.id ?? "local"} accent={accent} />}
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
                  resumeArticle={resumeArticle}
                  clearResumeArticle={() => setResumeArticle(null)}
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
                passwordChanged={()=>setAuthUser(old=>old?.firstUse?{...old,firstUse:{...old.firstUse,hasRecovery:false}}:old)}
                protect={()=>protect("reminder")}
                replay={()=>{setTourRun(n=>n+1);setTourDone(false);setActiveTab("today")}}
                books={()=>{setVocabLaunch("books");setActiveTab("vocab")}}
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
          {protection&&authUser&&profile&&<AccountProtection user={authUser} leaving={protection==="exit"}
            close={()=>protect(null)} logout={()=>void signOut()}
            update={patch=>setAuthUser(old=>old?.firstUse?{...old,firstUse:{...old.firstUse,...patch}}:old)}/>}
          {(guidePreview || (!tourDone && (tourRun>0 || (profile && profile.phase!=="done")))) && dashboard && (
            <ProductTour key={tourRun} preview={guidePreview} phaseAtStart={tourRun?"study":profile?.phase}
              persist={!!profile && !tourRun}
              onEnd={endTour}
              tab={activeTab} studied={dashboard.plan.studied}
              hasTask={!!(dashboard.plan.queue.learn.length || dashboard.plan.queue.review.length || dashboard.plan.retry.length)}
              hasArticle={!!dashboard.latestArticle} />
          )}
          <AnimatePresence onExitComplete={()=>{
            if(document.activeElement===document.body)homeTrigger.current?.focus({preventScroll:true});
          }}>
            {homeWord && dashboard && activeTab==="today" && (
              <HomeWordDetail key={dashboard.plan.day+"-"+homeWord.id}
                initial={homeWord} plan={dashboard.plan} book={dashboard.activeWordbook??null}
                level={settings?.englishLevel} accent={accent} rate={speechRate}
                pending={sync.items.length>0} close={()=>setHomeWord(null)}
                refresh={()=>void refreshDashboard()}/>
            )}
          </AnimatePresence>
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
