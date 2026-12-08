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
import type {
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
  const [newMode, setNewMode] = useState<SpeakingMode>("daily_vocab");
  const [customTopic, setCustomTopic] = useState("");
  const [creating, setCreating] = useState(false);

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
      if (list.length > 0 && !activeSession) {
        await loadSessionDetail(list[0].id);
      }
    } catch {
      pushToast("加载口语会话失败", "error");
    } finally {
      setLoading(false);
    }
  }, [activeSession, loadSessionDetail, pushToast]);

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
    if (!content || !activeSession || sending) return;

    if (recording) {
      recognizerRef.current?.stop();
      setRecording(false);
    }

    setSending(true);
    setNoKeyPendingText(null);
    if (!overrideText) setDraft("");

    try {
      const res = await apiFetch(`/api/speaking/sessions/${activeSession.id}/turn`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, demoMode }),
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
    <div>
      <header className="page-header" style={{ marginBottom: 18 }}>
        <div>
          <div className="page-eyebrow">SPEAKING STUDIO · DUAL-TRACK COACH</div>
          <h1 className="page-title">AI 语音口语教练</h1>
          <p className="page-desc">
            自然对话不被打断；每轮发言下方独立生成语法纠错、Band 7.5+ 地道升级与今日词汇打卡卡。
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            className={`btn btn-sm ${blindListening ? "btn-accent" : "btn-secondary"}`}
            onClick={() => setBlindListening((b) => !b)}
            title="隐藏 AI 英文回复文字，模拟真实听力"
          >
            {blindListening ? <EyeOff size={14} /> : <Eye size={14} />}
            {blindListening ? "盲听模式：开" : "盲听模式"}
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
            {autoSpeak ? <Volume2 size={14} /> : <VolumeX size={14} />}
            自动朗读
          </button>
        </div>
      </header>

      <div className="speaking-layout">
        {/* Left Sidebar: New Session Launcher + History */}
        <aside className="surface-card speaking-sidebar">
          <div style={{ fontSize: 12, fontWeight: 700, color: "var(--ink-muted)", letterSpacing: "0.05em" }}>
            开启新练习
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {MODE_OPTIONS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setNewMode(m.id)}
                style={{
                  padding: "9px 11px",
                  borderRadius: 11,
                  textAlign: "left",
                  border:
                    newMode === m.id
                      ? "1.5px solid var(--accent)"
                      : "1px solid var(--border-subtle)",
                  background:
                    newMode === m.id ? "var(--accent-soft)" : "var(--bg-subtle)",
                  transition: "all 0.16s",
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 700 }}>{m.label}</div>
                <div style={{ fontSize: 11.5, color: "var(--ink-secondary)" }}>{m.desc}</div>
              </button>
            ))}
          </div>

          <input
            className="input"
            style={{ padding: "8px 11px", fontSize: 13 }}
            placeholder="自定义话题（如 Remote Work）"
            value={customTopic}
            onChange={(e) => setCustomTopic(e.target.value)}
          />

          <button
            type="button"
            id="btn-new-speaking-session"
            disabled={creating}
            className="btn btn-accent"
            style={{ width: "100%" }}
            onClick={() =>
              void createNewSession({
                mode: newMode,
                topic: customTopic.trim() || undefined,
              })
            }
          >
            {creating ? (
              <Loader2 size={15} className="spin" />
            ) : (
              <Plus size={15} />
            )}
            开始对话
          </button>

          <div
            style={{
              marginTop: 6,
              paddingTop: 12,
              borderTop: "1px solid var(--border-subtle)",
              fontSize: 12,
              fontWeight: 700,
              color: "var(--ink-muted)",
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
              gap: 6,
            }}
          >
            {sessions.map((s) => (
              <div
                key={s.id}
                onClick={() => void loadSessionDetail(s.id)}
                style={{
                  padding: "9px 10px",
                  borderRadius: 10,
                  cursor: "pointer",
                  background:
                    activeSession?.id === s.id ? "var(--ink-primary)" : "var(--bg-subtle)",
                  color: activeSession?.id === s.id ? "#ffffff" : "var(--ink-primary)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 6,
                  transition: "background 0.16s",
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 12.5,
                      fontWeight: 650,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {s.title}
                  </div>
                  <div style={{ fontSize: 11, opacity: 0.65 }}>{s.topic}</div>
                </div>
                <button
                  type="button"
                  aria-label="删除会话"
                  onClick={(e) => {
                    e.stopPropagation();
                    void handleDeleteSession(s.id);
                  }}
                  style={{ opacity: 0.6, color: "inherit", display: "flex", flexShrink: 0 }}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        </aside>

        {/* Main Speaking Stage */}
        <section className="surface-card speaking-stage">
          {loading ? (
            <div style={{ padding: 28 }}>
              <div className="shimmer" style={{ height: 320 }} />
            </div>
          ) : !activeSession ? (
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: 40,
                textAlign: "center",
                gap: 14,
              }}
            >
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 18,
                  background: "var(--accent-soft)",
                  color: "var(--accent-text)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Mic size={26} />
              </div>
              <h2 style={{ fontSize: 20, fontWeight: 750 }}>开启你的第一场 AI 口语实战</h2>
              <p style={{ color: "var(--ink-secondary)", maxWidth: 420, fontSize: 14 }}>
                选择左侧模式（推荐「今日词汇激活」或「雅思 Part 1-3」），用语音或文字直接开聊，AI 会实时纠正语法并教你更地道的 Band 7.5+ 表达。
              </p>
              <button
                type="button"
                className="btn btn-accent"
                onClick={() => void createNewSession({ mode: "daily_vocab" })}
              >
                <Sparkles size={16} /> 立即开启今日词汇对话
              </button>
            </div>
          ) : (
            <>
              {/* Target Words Activation Strip */}
              <div
                style={{
                  padding: "13px 20px",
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
                  <div style={{ fontSize: 14.5, fontWeight: 750 }}>
                    {activeSession.title}
                  </div>
                  {activeSession.targetWords.length > 0 && (
                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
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
                  <div style={{ fontSize: 12, color: "var(--ink-secondary)", marginTop: 4 }}>
                    {feedback.bandUpgrade.reason}
                  </div>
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
