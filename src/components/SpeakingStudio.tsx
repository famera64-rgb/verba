"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Loader2,
  Mic,
  MicOff,
  Plus,
  Send,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import {
  isSpeechRecognitionSupported,
  speakEnglish,
  startSpeechRecognition,
  stopSpeaking,
  type SpeechRecognizerHandle,
} from "@/lib/speech";
import {
  CEFR_LEVELS,
  SPEAKING_PERSONAS,
  SPEAKING_SCENARIOS,
  getPersonaById,
} from "@/lib/speaking-presets";
import type {
  PronunciationResult,
  SpeakingFeedback,
  SpeakingMessage,
  SpeakingMode,
  SpeakingSession,
} from "@/lib/types";
import { useToast } from "./ToastProvider";

interface SpeakingStudioProps {
  accent: "en-GB" | "en-US";
  speechRate: number;
  defaultAutoSpeak: boolean;
  pendingLaunch?: {
    mode: SpeakingMode;
    topic?: string;
    targetWords?: string[];
    articleId?: number | null;
    articleTitle?: string;
  } | null;
  onClearPendingLaunch?: () => void;
  onDataChanged: () => void;
  onOpenSettings: () => void;
}

const MODE_OPTIONS: Array<{ id: SpeakingMode; label: string; desc: string }> = [
  { id: "daily_vocab", label: "今日词汇激活", desc: "围绕今日新词自然开聊" },
  { id: "ielts_part1", label: "雅思 Part 1", desc: "考官日常高频问答" },
  { id: "ielts_part2", label: "雅思 Part 2", desc: "话题卡结构化陈述" },
  { id: "ielts_part3", label: "雅思 Part 3", desc: "抽象观点深度追问" },
  { id: "free", label: "自由场景", desc: "面试/职场/日常对话" },
];

export function SpeakingStudio({
  accent,
  speechRate,
  defaultAutoSpeak,
  pendingLaunch,
  onClearPendingLaunch,
  onDataChanged,
  onOpenSettings,
}: SpeakingStudioProps) {
  const { pushToast } = useToast();

  const [sessions, setSessions] = useState<SpeakingSession[]>([]);
  const [activeSession, setActiveSession] = useState<SpeakingSession | null>(null);
  const [messages, setMessages] = useState<SpeakingMessage[]>([]);
  const [loading, setLoading] = useState(true);

  // Launcher state
  const [newMode, setNewMode] = useState<SpeakingMode>("free");
  const [customTopic, setCustomTopic] = useState("");
  const [creating, setCreating] = useState(false);
  const [personaId, setPersonaId] = useState("emma");
  const [cefrLevel, setCefrLevel] = useState("B2");
  const [practiceMode, setPracticeMode] = useState<"practice" | "free">("practice");
  const [pronResult, setPronResult] = useState<PronunciationResult | null>(null);
  const activePersona = getPersonaById(personaId);

  // Live conversation state
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [recording, setRecording] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const recognizerRef = useRef<SpeechRecognizerHandle | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Audio & UX toggles
  const [autoSpeak, setAutoSpeak] = useState(defaultAutoSpeak);
  const [blindListening, setBlindListening] = useState(false);
  const [showZhHint, setShowZhHint] = useState(false);
  const [expandedCards, setExpandedCards] = useState<Record<number, boolean>>({});
  const [noKeyPendingText, setNoKeyPendingText] = useState<string | null>(null);

  useEffect(() => {
    setSpeechSupported(isSpeechRecognitionSupported());
    return () => {
      recognizerRef.current?.stop();
      stopSpeaking();
    };
  }, []);

  const loadSessionDetail = useCallback(async (sessionId: number) => {
    const res = await apiFetch(`/api/speaking/sessions/${sessionId}`);
    const data = (await res.json()) as {
      session: SpeakingSession;
      messages: SpeakingMessage[];
    };
    if (data.session) {
      setActiveSession(data.session);
      setMessages(data.messages ?? []);
      setNoKeyPendingText(null);
      // Auto-expand latest user coach card
      const lastUser = [...(data.messages ?? [])]
        .reverse()
        .find((m) => m.role === "user");
      if (lastUser) {
        setExpandedCards((prev) => ({ ...prev, [lastUser.id]: true }));
      }
    }
  }, []);

  const fetchSessions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch("/api/speaking/sessions");
      const data = (await res.json()) as { sessions: SpeakingSession[] };
      const list = data.sessions ?? [];
      setSessions(list);
      if (list.length > 0) {
        await loadSessionDetail(list[0].id);
      }
    } catch {
      pushToast("加载口语会话失败", "error");
    } finally {
      setLoading(false);
    }
  }, [loadSessionDetail, pushToast]);

  useEffect(() => {
    void fetchSessions();
  }, [fetchSessions]);

  const createNewSession = useCallback(
    async (opts: {
      mode: SpeakingMode;
      topic?: string;
      targetWords?: string[];
      articleId?: number | null;
      articleTitle?: string;
    }) => {
      setCreating(true);
      try {
        const res = await apiFetch("/api/speaking/sessions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(opts),
        });
        const data = (await res.json()) as {
          session?: SpeakingSession;
          messages?: SpeakingMessage[];
          error?: string;
        };
        if (!res.ok || !data.session) {
          pushToast(data.error ?? "创建对话失败", "error");
          return;
        }
        setSessions((prev) => [data.session!, ...prev]);
        setActiveSession(data.session);
        setMessages(data.messages ?? []);
        setCustomTopic("");
        setNoKeyPendingText(null);
        if (autoSpeak && data.messages?.[0]?.content) {
          speakEnglish(data.messages[0].content, { accent, rate: speechRate });
        }
        pushToast("新口语练习已开启，点击麦克风直接开口说吧！", "success");
      } finally {
        setCreating(false);
      }
    },
    [accent, autoSpeak, pushToast, speechRate]
  );

  // Handle cross-module launch (from Home or Reading Lab)
  useEffect(() => {
    if (pendingLaunch) {
      const payload = pendingLaunch;
      onClearPendingLaunch?.();
      void createNewSession(payload);
    }
  }, [createNewSession, onClearPendingLaunch, pendingLaunch]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  // Compute which target words have been activated across the session
  const activatedTargetWords = useMemo(() => {
    const set = new Set<string>();
    for (const m of messages) {
      if (m.feedback?.usedTargetWords) {
        m.feedback.usedTargetWords.forEach((w) => set.add(w.toLowerCase()));
      }
    }
    return set;
  }, [messages]);

  const handleToggleMic = () => {
    if (recording) {
      recognizerRef.current?.stop();
      recognizerRef.current = null;
      setRecording(false);
      return;
    }

    stopSpeaking();
    setRecording(true);
    const handle = startSpeechRecognition({
      accent,
      onInterim: (text) => setDraft(text),
      onFinal: (text) => setDraft(text),
      onError: (errMsg) => {
        pushToast(errMsg, "info");
        setRecording(false);
      },
      onEnd: () => {
        setRecording(false);
        recognizerRef.current = null;
      },
    });
    if (!handle) {
      setRecording(false);
    } else {
      recognizerRef.current = handle;
    }
  };

  const handleSendTurn = async (overrideText?: string, demoMode = false) => {
    const content = (overrideText ?? draft).trim();
    if (!content || sending) return;

    if (recording) {
      recognizerRef.current?.stop();
      setRecording(false);
    }

    setSending(true);
    setNoKeyPendingText(null);
    if (!overrideText) setDraft("");

    try {
      let targetSession = activeSession;
      if (!targetSession) {
        const createRes = await apiFetch("/api/speaking/sessions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: newMode,
            topic: customTopic.trim() || undefined,
          }),
        });
        const createdData = (await createRes.json()) as {
          session?: SpeakingSession;
          messages?: SpeakingMessage[];
        };
        if (!createRes.ok || !createdData.session) {
          pushToast("创建对话失败", "error");
          return;
        }
        targetSession = createdData.session;
        setActiveSession(createdData.session);
        setMessages(createdData.messages ?? []);
        setSessions((prev) => [createdData.session!, ...prev]);
      }

      const res = await apiFetch(`/api/speaking/sessions/${targetSession.id}/turn`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          demoMode,
          cefrLevel,
          personaId,
          practiceMode,
        }),
      });
      const data = (await res.json()) as {
        userMessage?: SpeakingMessage;
        assistantMessage?: SpeakingMessage;
        error?: string;
        code?: string;
      };

      if (!res.ok) {
        if (data.code === "NO_API_KEY") {
          setDraft(content);
          setNoKeyPendingText(content);
          pushToast("尚未配置 API Key，可前往设置或点击演示模式体验双轨纠错", "info", {
            label: "演示回复",
            onClick: () => void handleSendTurn(content, true),
          });
        } else {
          setDraft(content);
          pushToast(data.error ?? "发送失败", "error");
        }
        return;
      }

      if (data.userMessage && data.assistantMessage) {
        setMessages((prev) => [...prev, data.userMessage!, data.assistantMessage!]);
        setExpandedCards((prev) => ({ ...prev, [data.userMessage!.id]: true }));
        setDraft("");
        onDataChanged();

        const hits = data.userMessage.feedback?.usedTargetWords ?? [];
        if (hits.length > 0) {
          pushToast(`太棒了！激活今日词汇：${hits.join(", ")}`, "success");
        }
        if (autoSpeak) {
          speakEnglish(data.assistantMessage.content, { accent, rate: speechRate });
        }
      }
    } catch {
      setDraft(content);
      pushToast("网络请求异常，请重试发送", "error");
    } finally {
      setSending(false);
    }
  };

  const handleDeleteSession = async (id: number) => {
    await apiFetch(`/api/speaking/sessions/${id}`, { method: "DELETE" });
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== id);
      if (activeSession?.id === id) {
        if (next[0]) {
          void loadSessionDetail(next[0].id);
        } else {
          setActiveSession(null);
          setMessages([]);
        }
      }
      return next;
    });
  };

  const toggleCoachCard = (msgId: number) => {
    setExpandedCards((prev) => ({ ...prev, [msgId]: !prev[msgId] }));
  };

  return (
    <div className="speaking-fullscreen">
        {/* Left Sidebar: Pure New Chat + History List */}
        <aside className="surface-card speaking-sidebar">
          <button
            type="button"
            id="btn-new-speaking-session"
            className="btn btn-accent"
            style={{ width: "100%", marginBottom: 14 }}
            onClick={() => {
              stopSpeaking();
              setActiveSession(null);
              setMessages([]);
              setNoKeyPendingText(null);
            }}
          >
            <Plus size={15} /> 新建对话
          </button>

          <div
            style={{
              fontSize: 11.5,
              fontWeight: 700,
              color: "var(--ink-muted)",
              letterSpacing: "0.04em",
              marginBottom: 8,
              paddingLeft: 4,
            }}
          >
            历史对话 ({sessions.length})
          </div>

          <div
            style={{
              flex: 1,
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: 5,
            }}
          >
            {sessions.map((s) => {
              const isSelected = activeSession?.id === s.id;
              return (
                <div
                  key={s.id}
                  onClick={() => void loadSessionDetail(s.id)}
                  style={{
                    position: "relative",
                    padding: "9px 10px 9px 13px",
                    borderRadius: 10,
                    cursor: "pointer",
                    background: isSelected ? "var(--accent-soft)" : "transparent",
                    color: "var(--ink-primary)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 6,
                    transition: "background 0.14s ease",
                  }}
                >
                  {isSelected && (
                    <span
                      style={{
                        position: "absolute",
                        left: 0,
                        top: 8,
                        bottom: 8,
                        width: 3,
                        borderRadius: "0 4px 4px 0",
                        background: "var(--accent)",
                      }}
                    />
                  )}
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: isSelected ? 750 : 600,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {s.title}
                    </div>
                    <div style={{ fontSize: 11, color: "var(--ink-muted)", marginTop: 1 }}>
                      {s.topic}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="删除会话"
                    onClick={(e) => {
                      e.stopPropagation();
                      void handleDeleteSession(s.id);
                    }}
                    style={{ opacity: 0.55, color: "var(--ink-muted)", display: "flex", flexShrink: 0 }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              );
            })}
          </div>
        </aside>

        {/* Main Full-Height AI Chat Stage */}
        <section className="surface-card speaking-stage speaking-main">
          {/* Compact Top Controls Bar inside Chat Stage */}
          <div
            style={{
              padding: "10px 18px",
              borderBottom: "1px solid var(--border-subtle)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              flexShrink: 0,
              flexWrap: "wrap",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
              <span style={{ fontSize: 14.5, fontWeight: 800 }}>
                {activeSession ? activeSession.title : "AI 语音口语教练"}
              </span>
              {activeSession && (
                <span className="tag">{activeSession.topic}</span>
              )}
            </div>

            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <button
                type="button"
                className={`btn btn-sm ${blindListening ? "btn-accent" : "btn-secondary"}`}
                onClick={() => setBlindListening((b) => !b)}
                title="隐藏 AI 英文回复文字，模拟真实听力"
              >
                {blindListening ? <EyeOff size={13} /> : <Eye size={13} />}
                {blindListening ? "盲听：开" : "盲听"}
              </button>
              <button
                type="button"
                className={`btn btn-sm ${showZhHint ? "btn-dark" : "btn-secondary"}`}
                onClick={() => setShowZhHint((s) => !s)}
              >
                中文提示 {showZhHint ? "开" : "关"}
              </button>
              <button
                type="button"
                className={`btn btn-sm ${autoSpeak ? "btn-soft-accent" : "btn-secondary"}`}
                onClick={() => {
                  if (autoSpeak) stopSpeaking();
                  setAutoSpeak((a) => !a);
                }}
              >
                {autoSpeak ? <Volume2 size={13} /> : <VolumeX size={13} />}
                自动朗读
              </button>
            </div>
          </div>
          {loading ? (
            <div style={{ padding: 28 }}>
              <div className="shimmer" style={{ height: 320 }} />
            </div>
          ) : !activeSession ? (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0 }}>
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "28px 24px",
                  textAlign: "center",
                  gap: 16,
                  overflowY: "auto",
                }}
              >
                <div
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: 16,
                    background: "var(--accent-soft)",
                    color: "var(--accent-text)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Mic size={24} />
                </div>
                <div>
                  <h2 style={{ fontSize: 20, fontWeight: 800, letterSpacing: "-0.02em" }}>
                    今天想聊点什么？
                  </h2>
                  <p style={{ color: "var(--ink-secondary)", maxWidth: 440, fontSize: 13.5, marginTop: 6 }}>
                    直接在下方输入或点击麦克风即可开始对话；也可以先选一个场景模式。
                  </p>
                </div>

                {/* Persona Avatar Selector */}
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center", maxWidth: 640 }}>
                  {SPEAKING_PERSONAS.map((p) => {
                    const selected = personaId === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPersonaId(p.id)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          padding: "6px 12px 6px 6px",
                          borderRadius: 999,
                          border: selected ? "1.5px solid var(--accent)" : "1px solid var(--border-subtle)",
                          background: selected ? "var(--accent-soft)" : "#fff",
                          cursor: "pointer",
                        }}
                      >
                        <span
                          style={{
                            width: 26,
                            height: 26,
                            borderRadius: 999,
                            background: p.avatarBg,
                            color: "#fff",
                            fontSize: 11,
                            fontWeight: 700,
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          {p.initials}
                        </span>
                        <span style={{ fontSize: 12.5, fontWeight: 650, color: "var(--ink-primary)" }}>
                          {p.name}
                        </span>
                        <span style={{ fontSize: 11, color: "var(--ink-muted)" }}>{p.role}</span>
                      </button>
                    );
                  })}
                </div>

                {/* CEFR Level + Practice/Free Mode Toggles */}
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center", maxWidth: 640 }}>
                  {CEFR_LEVELS.map((lvl) => (
                    <button
                      key={lvl.value}
                      type="button"
                      className={`filter-pill ${cefrLevel === lvl.value ? "active" : ""}`}
                      onClick={() => setCefrLevel(lvl.value)}
                    >
                      {lvl.shortLabel}
                    </button>
                  ))}
                  <span style={{ width: 1, background: "var(--border-subtle)", margin: "0 4px" }} />
                  <button
                    type="button"
                    className={`filter-pill ${practiceMode === "practice" ? "active" : ""}`}
                    onClick={() => setPracticeMode("practice")}
                  >
                    练习跟读模式
                  </button>
                  <button
                    type="button"
                    className={`filter-pill ${practiceMode === "free" ? "active" : ""}`}
                    onClick={() => setPracticeMode("free")}
                  >
                    自由对话模式
                  </button>
                </div>

                {/* Scenario Cards */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(185px, 1fr))",
                    gap: 10,
                    width: "100%",
                    maxWidth: 660,
                    marginTop: 4,
                  }}
                >
                  {SPEAKING_SCENARIOS.map((sc) => (
                    <motion.button
                      key={sc.id}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      type="button"
                      disabled={creating}
                      onClick={() => {
                        setPersonaId(sc.defaultPersonaId);
                        void createNewSession({ mode: "free", topic: sc.topic });
                      }}
                      style={{
                        padding: "13px 15px",
                        borderRadius: 14,
                        textAlign: "left",
                        background: "var(--bg-subtle)",
                        border: "1px solid var(--border-subtle)",
                        cursor: "pointer",
                      }}
                    >
                      <div style={{ fontSize: 13.5, fontWeight: 750, color: "var(--ink-primary)" }}>
                        {sc.title}
                      </div>
                      <div style={{ fontSize: 11.5, color: "var(--ink-muted)", marginTop: 4 }}>
                        {sc.subtitle}
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Always-Ready Bottom Composer on Welcome Screen */}
              <div
                style={{
                  padding: "12px 18px 16px",
                  borderTop: "1px solid var(--border-subtle)",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                {speechSupported && (
                  <motion.button
                    whileTap={{ scale: 0.94 }}
                    type="button"
                    className={`btn btn-icon ${recording ? "btn-danger" : "btn-secondary"}`}
                    style={{ width: 42, height: 42, borderRadius: 999, flexShrink: 0 }}
                    onClick={handleToggleMic}
                    title={recording ? "停止录音" : "点击语音输入"}
                  >
                    {recording ? <Square size={15} fill="currentColor" /> : <Mic size={17} />}
                  </motion.button>
                )}
                <input
                  className="input"
                  style={{ flex: 1 }}
                  placeholder="直接输入英文或中文开始对话，回车发送..."
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void handleSendTurn();
                    }
                  }}
                />
                <button
                  type="button"
                  disabled={sending || !draft.trim()}
                  className="btn btn-accent btn-icon"
                  style={{ width: 42, height: 42, borderRadius: 999, flexShrink: 0 }}
                  onClick={() => void handleSendTurn()}
                >
                  {sending ? <Loader2 size={16} className="spin" /> : <Send size={16} />}
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Target Words Activation Strip (only when session has target words) */}
              {activeSession.targetWords.length > 0 && (
              <div
                style={{
                  padding: "9px 18px",
                  borderBottom: "1px solid var(--border-subtle)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  flexWrap: "wrap",
                  background: "var(--bg-subtle)",
                }}
              >
                <div>
                  {activeSession.targetWords.length > 0 && (
                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 11.5, color: "var(--ink-muted)", fontWeight: 600 }}>
                        目标词激活：
                      </span>
                      {activeSession.targetWords.map((w) => {
                        const hit = activatedTargetWords.has(w.toLowerCase());
                        return (
                          <motion.span
                            key={w}
                            animate={hit ? { scale: [1, 1.12, 1] } : {}}
                            className={`tag ${hit ? "tag-solid-accent" : ""}`}
                          >
                            {hit && <Check size={11} />}
                            {w}
                          </motion.span>
                        );
                      })}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={onOpenSettings}
                >
                  口音：{accent === "en-GB" ? "英音 UK" : "美音 US"}
                </button>
              </div>
              )}

              {/* Conversation Messages */}
              <div className="speaking-messages">
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    className={`chat-row ${msg.role}`}
                  >
                    <div className={`chat-bubble ${msg.role}`}>
                      {msg.role === "assistant" && blindListening ? (
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <span style={{ fontSize: 13.5, color: "var(--ink-secondary)", fontStyle: "italic" }}>
                            盲听模式已隐藏文本，点击右侧重听语音
                          </span>
                        </div>
                      ) : (
                        <div>{msg.content}</div>
                      )}

                      {msg.role === "assistant" && showZhHint && msg.replyZh && (
                        <div
                          style={{
                            marginTop: 8,
                            paddingTop: 8,
                            borderTop: "1px solid var(--border-subtle)",
                            fontSize: 13,
                            color: "var(--ink-secondary)",
                          }}
                        >
                          {msg.replyZh}
                        </div>
                      )}

                      {msg.role === "assistant" && (
                        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            style={{ padding: "4px 9px", fontSize: 12 }}
                            onClick={() =>
                              speakEnglish(msg.content, { accent, rate: speechRate })
                            }
                          >
                            <Volume2 size={13} /> 重听
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Dual-Track Coach Feedback Card for User Messages */}
                    {msg.role === "user" && msg.feedback && (
                      <CoachFeedbackCard
                        feedback={msg.feedback}
                        expanded={Boolean(expandedCards[msg.id])}
                        onToggle={() => toggleCoachCard(msg.id)}
                        onSpeak={(txt) => speakEnglish(txt, { accent, rate: speechRate })}
                      />
                    )}
                  </motion.div>
                ))}

                {sending && (
                  <div className="chat-row assistant">
                    <div className="chat-bubble assistant" style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <Loader2 size={16} className="spin" />
                      <span style={{ fontSize: 13.5, color: "var(--ink-secondary)" }}>
                        AI 教练正在回复并分析你的表达...
                      </span>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Voice + Text Composer */}
              <div className="speaking-composer">
                {noKeyPendingText && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                      padding: "10px 14px",
                      borderRadius: 12,
                      background: "var(--bg-subtle)",
                      border: "1px solid var(--border-default)",
                      fontSize: 13,
                      flexWrap: "wrap",
                    }}
                  >
                    <span>尚未配置 DeepSeek / Kimi API Key，你可以：</span>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        type="button"
                        className="btn btn-dark btn-sm"
                        onClick={onOpenSettings}
                      >
                        去配置 API Key
                      </button>
                      <button
                        type="button"
                        className="btn btn-accent btn-sm"
                        onClick={() => void handleSendTurn(noKeyPendingText, true)}
                      >
                        演示回复
                      </button>
                    </div>
                  </div>
                )}

                {recording && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "8px 12px",
                      borderRadius: 11,
                      background: "var(--accent-soft)",
                      color: "var(--accent-ink)",
                      fontSize: 13,
                      fontWeight: 650,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div className="waveform">
                        <span className="waveform-bar" />
                        <span className="waveform-bar" />
                        <span className="waveform-bar" />
                        <span className="waveform-bar" />
                        <span className="waveform-bar" />
                      </div>
                      <span>正在聆听你的英语表达（说完点击红色按钮停止，或直接发送）...</span>
                    </div>
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleSendTurn();
                  }}
                  style={{ display: "flex", alignItems: "flex-end", gap: 10 }}
                >
                  <motion.button
                    whileTap={{ scale: 0.92 }}
                    type="button"
                    id="btn-speaking-mic"
                    className={`mic-btn ${recording ? "recording" : ""}`}
                    onClick={handleToggleMic}
                    title={
                      speechSupported
                        ? recording
                          ? "停止录音"
                          : "点击开始语音转文字"
                        : "当前浏览器不支持 Web Speech API，请直接输入文字"
                    }
                  >
                    {recording ? <MicOff size={20} /> : <Mic size={20} />}
                  </motion.button>

                  <textarea
                    className="input"
                    rows={2}
                    style={{
                      resize: "none",
                      minHeight: 48,
                      maxHeight: 120,
                      paddingTop: 12,
                      paddingBottom: 12,
                    }}
                    placeholder="点击左侧亮绿麦克风直接用英语说，或在这里打字回复（Enter 发送）..."
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        void handleSendTurn();
                      }
                    }}
                  />

                  <button
                    type="submit"
                    disabled={sending || !draft.trim()}
                    className="btn btn-dark"
                    style={{ height: 48, padding: "0 18px", borderRadius: 14 }}
                  >
                    <Send size={16} />
                  </button>
                </form>
              </div>
            </>
          )}
        </section>
    </div>
  );
}

function CoachFeedbackCard({
  feedback,
  expanded,
  onToggle,
  onSpeak,
}: {
  feedback: SpeakingFeedback;
  expanded: boolean;
  onToggle: () => void;
  onSpeak: (text: string) => void;
}) {
  const errCount = feedback.grammarNotes?.length ?? 0;

  return (
    <div className="coach-card">
      <button type="button" className="coach-card-header" onClick={onToggle}>
        <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
          <Sparkles size={14} color="var(--accent-text)" />
          <span>教练反馈卡</span>
          {feedback.hasError && errCount > 0 ? (
            <span className="tag tag-danger">{errCount} 处语法优化</span>
          ) : (
            <span className="tag tag-accent">语法清晰</span>
          )}
          {feedback.bandUpgrade?.estimatedBand && (
            <span className="tag mono">{feedback.bandUpgrade.estimatedBand}</span>
          )}
          {feedback.usedTargetWords?.map((w) => (
            <span key={w} className="tag tag-solid-accent">
              ✓ {w}
            </span>
          ))}
        </div>
        {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            style={{ overflow: "hidden" }}
          >
            <div className="coach-card-body">
              {feedback.hasError && feedback.corrected && (
                <div>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: "var(--danger)", marginBottom: 4 }}>
                    更自然的修正版本
                  </div>
                  <div style={{ fontWeight: 600, color: "var(--ink-primary)" }}>
                    {feedback.corrected}
                  </div>
                </div>
              )}

              {feedback.grammarNotes && feedback.grammarNotes.length > 0 && (
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {feedback.grammarNotes.map((n, i) => (
                    <div
                      key={i}
                      style={{
                        padding: "8px 10px",
                        borderRadius: 9,
                        background: "var(--bg-subtle)",
                        border: "1px solid var(--border-subtle)",
                      }}
                    >
                      <div>
                        <span style={{ color: "var(--danger)", textDecoration: "line-through" }}>
                          {n.original}
                        </span>{" "}
                        → <strong style={{ color: "var(--accent-text)" }}>{n.fix}</strong>
                      </div>
                      <div style={{ fontSize: 12, color: "var(--ink-secondary)", marginTop: 3 }}>
                        {n.reason}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {feedback.bandUpgrade?.expression && (
                <div
                  style={{
                    padding: "10px 12px",
                    borderRadius: 11,
                    background: "var(--accent-soft)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 4,
                    }}
                  >
                    <span style={{ fontSize: 11.5, fontWeight: 750, color: "var(--accent-text)" }}>
                      ✦ 地道升级表达 ({feedback.bandUpgrade.estimatedBand})
                    </span>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      style={{ padding: "3px 8px", fontSize: 11.5 }}
                      onClick={() => onSpeak(feedback.bandUpgrade.expression)}
                    >
                      <Volume2 size={12} /> 跟读
                    </button>
                  </div>
                  <div style={{ fontWeight: 650, color: "var(--accent-ink)", lineHeight: 1.5 }}>
                    {feedback.bandUpgrade.expression}
                  </div>
                  {feedback.bandUpgrade.expressionZh && (
                    <div style={{ fontSize: 12.5, color: "var(--ink-secondary)", marginTop: 3 }}>
                      {feedback.bandUpgrade.expressionZh}
                    </div>
                  )}
                  <div style={{ fontSize: 12, color: "var(--ink-muted)", marginTop: 4 }}>
                    {feedback.bandUpgrade.reason}
                  </div>
                </div>
              )}

              {feedback.nativeAlternatives && feedback.nativeAlternatives.length > 0 && (
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: "var(--ink-muted)" }}>
                    更多地道说法
                  </div>
                  {feedback.nativeAlternatives.map((alt, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 8,
                        padding: "8px 10px",
                        borderRadius: 10,
                        background: "var(--bg-subtle)",
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: "var(--ink-primary)" }}>
                          {alt.en}
                        </div>
                        <div style={{ fontSize: 12, color: "var(--ink-muted)", marginTop: 2 }}>
                          {alt.zh}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ padding: "3px 8px", fontSize: 11.5, flexShrink: 0 }}
                        onClick={() => onSpeak(alt.en)}
                      >
                        <Volume2 size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {feedback.suggestedReply && (
                <div
                  style={{
                    padding: "10px 12px",
                    borderRadius: 11,
                    border: "1px dashed var(--accent)",
                    background: "rgba(47, 111, 94, 0.04)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 4,
                    }}
                  >
                    <span style={{ fontSize: 11.5, fontWeight: 750, color: "var(--accent-text)" }}>
                      🎙 练习模式 · 下一句示范跟读
                    </span>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      style={{ padding: "3px 8px", fontSize: 11.5 }}
                      onClick={() => onSpeak(feedback.suggestedReply!)}
                    >
                      <Volume2 size={12} /> 听示范
                    </button>
                  </div>
                  <div style={{ fontWeight: 650, color: "var(--ink-primary)", lineHeight: 1.5 }}>
                    {feedback.suggestedReply}
                  </div>
                  {feedback.suggestedReplyZh && (
                    <div style={{ fontSize: 12, color: "var(--ink-muted)", marginTop: 3 }}>
                      {feedback.suggestedReplyZh}
                    </div>
                  )}
                </div>
              )}

              {feedback.encouragement && (
                <div style={{ fontSize: 12.5, color: "var(--ink-secondary)" }}>
                  💡 {feedback.encouragement}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
