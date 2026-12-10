"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUp,
  Camera,
  CameraOff,
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Loader2,
  Mic,
  MicOff,
  Pencil,
  Plus,
  Send,
  Sparkles,
  Square,
  Trash2,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import {
  isSpeechRecognitionSupported,
  preloadEnglish,
  prepareAudio,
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
import { SimliAvatarStage, type SimliAvatarHandle } from "./ui/SimliAvatarStage";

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
  const [editingSessionId, setEditingSessionId] = useState<number | null>(null);
  const [editingSessionTitle, setEditingSessionTitle] = useState("");

  const handleRenameSession = async (id: number) => {
    const nextTitle = editingSessionTitle.trim();
    setEditingSessionId(null);
    if (!nextTitle) return;
    const res = await apiFetch(`/api/speaking/sessions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: nextTitle }),
    });
    if (res.ok) {
      setSessions((prev) =>
        prev.map((s) => (s.id === id ? { ...s, title: nextTitle } : s))
      );
      setActiveSession((prev) =>
        prev && prev.id === id ? { ...prev, title: nextTitle } : prev
      );
    }
  };
  const [messages, setMessages] = useState<SpeakingMessage[]>([]);
  const [loading, setLoading] = useState(true);

  // Launcher state
  const [newMode, setNewMode] = useState<SpeakingMode>("free");
  const [customTopic, setCustomTopic] = useState("");
  const [creating, setCreating] = useState(false);
  const [personaId, setPersonaId] = useState("anna");
  const [previewingPersonaId, setPreviewingPersonaId] = useState<string | null>(null);

  // Sync persona, CEFR level & practice mode from DB-backed activeSession (Single Source of Truth)
  useEffect(() => {
    if (!activeSession) return;
    if (activeSession.personaId) setPersonaId(activeSession.personaId);
    if (activeSession.cefrLevel) setCefrLevel(activeSession.cefrLevel);
    if (activeSession.practiceMode) setPracticeMode(activeSession.practiceMode);
  }, [activeSession]);
  const [cefrLevel, setCefrLevel] = useState("B2");
  const [practiceMode, setPracticeMode] = useState<"practice" | "free">("practice");
  const [pronResult, setPronResult] = useState<PronunciationResult | null>(null);
  const [pronByMsgId, setPronByMsgId] = useState<Record<number, PronunciationResult>>({});
  const [simulatingRead, setSimulatingRead] = useState(false);
  const [ghostDockCollapsed, setGhostDockCollapsed] = useState(false);
  const activePersona = getPersonaById(personaId);

  // Latest suggested reply for Practice Mode Ghost Read-Aloud Bubble (ONLY from the latest user turn, never reuse stale turns!)
  const pendingGhostReply = useMemo(() => {
    if (practiceMode !== "practice" || !activeSession) return null;
    const userMsgs = messages.filter((m) => m.role === "user");
    if (userMsgs.length > 0) {
      const latestUser = userMsgs[userMsgs.length - 1];
      if (latestUser.feedback?.suggestedReply) {
        return {
          en: latestUser.feedback.suggestedReply,
          zh: latestUser.feedback.suggestedReplyZh || "",
        };
      }
      return null;
    }
    if (messages.length <= 1) {
      const matchedScenario = SPEAKING_SCENARIOS.find((s) =>
        activeSession.topic.toLowerCase().includes(s.topic.slice(0, 18).toLowerCase())
      );
      return {
        en:
          matchedScenario?.starters[0] ||
          `Hi ${activePersona.name}! Nice to meet you. I'm excited to practice this topic with you today.`,
        zh: matchedScenario
          ? "点击麦克风照着这句话读出来，文字会随你的声音逐词亮起。"
          : `你好 ${activePersona.name}！很高兴认识你，今天很期待和你一起练习这个话题。`,
      };
    }
    return null;
  }, [activePersona.name, activeSession, messages, practiceMode]);

  const [draft, setDraft] = useState("");

  // Real-time word-by-word KTV matching (fault-tolerant skip matching)
  const ghostMatchedSet = useMemo(() => {
    const matched = new Set<number>();
    if (!pendingGhostReply || !draft.trim()) return matched;
    const spokenWords = draft
      .toLowerCase()
      .replace(/[^a-z0-9'\s]/g, " ")
      .split(/\s+/)
      .filter(Boolean);
    const spokenSet = new Set(spokenWords);
    const refWords = pendingGhostReply.en.split(/\s+/).filter(Boolean);
    refWords.forEach((w, idx) => {
      const norm = w.toLowerCase().replace(/[^a-z0-9']/g, "");
      if (!norm) {
        matched.add(idx);
      } else if (
        spokenSet.has(norm) ||
        spokenWords.some((s) => s.length >= 3 && norm.length >= 3 && norm.startsWith(s.slice(0, 3)))
      ) {
        matched.add(idx);
      }
    });
    return matched;
  }, [draft, pendingGhostReply]);

  // Video call mode (State A <-> State B) & Voice-synced ghost-to-solid reveal
  const [videoCallMode, setVideoCallMode] = useState(false);
  const [cameraOn, setCameraOn] = useState(true);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const simliRef = useRef<SimliAvatarHandle | null>(null);
  const [speakingMsgId, setSpeakingMsgId] = useState<number | null>(null);
  const [speakingPhase, setSpeakingPhase] = useState<"idle" | "loading" | "playing">("idle");
  const [revealedWordCount, setRevealedWordCount] = useState<number>(9999);
  const revealTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const revealRafRef = useRef<number | null>(null);
  const syncPlaySeqRef = useRef(0);

  useEffect(() => {
    let stream: MediaStream | null = null;
    if (videoCallMode && cameraOn && typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ video: true, audio: false })
        .then((s) => {
          stream = s;
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = s;
          }
        })
        .catch(() => {
          setCameraOn(false);
        });
    }
    return () => {
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = null;
      }
    };
  }, [videoCallMode, cameraOn]);

  const clearRevealLoops = useCallback(() => {
    if (revealTimerRef.current) {
      clearInterval(revealTimerRef.current);
      revealTimerRef.current = null;
    }
    if (revealRafRef.current !== null && typeof window !== "undefined") {
      window.cancelAnimationFrame(revealRafRef.current);
      revealRafRef.current = null;
    }
  }, []);

  const speakWithSync = useCallback(
    (msgId: number, text: string, overridePersona?: { accent?: "en-GB" | "en-US"; voice?: string }) => {
      // Clicking again while this message is loading or playing stops playback immediately
      if (speakingMsgId === msgId) {
        syncPlaySeqRef.current += 1;
        stopSpeaking();
        simliRef.current?.stopAudio();
        clearRevealLoops();
        setSpeakingMsgId(null);
        setSpeakingPhase("idle");
        setRevealedWordCount(9999);
        return;
      }

      clearRevealLoops();
      const mySeq = ++syncPlaySeqRef.current;
      const words = text.trim().split(/\s+/).filter(Boolean);
      // Precompute weighted cumulative progress thresholds (word length + punctuation pause)
      const weights = words.map((w) => {
        const base = Math.max(2, w.replace(/[^a-zA-Z0-9]/g, "").length);
        const punctPause = /[.!?]$/.test(w) ? 5 : /[,;:]$/.test(w) ? 3 : 0;
        return base + punctPause;
      });
      const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;
      const estimatedDurationSec = Math.max(0.9, (totalWeight * 0.058) / (speechRate || 1));
      const cumFractions: number[] = [];
      let acc = 0;
      for (const w of weights) {
        acc += w;
        cumFractions.push(acc / totalWeight);
      }

      const mapProgressToCount = (ratio: number) => {
        const clamped = Math.max(0, Math.min(1, ratio));
        for (let i = 0; i < cumFractions.length; i += 1) {
          if (clamped < cumFractions[i]) return i + 1;
        }
        return words.length;
      };

      const applyAudioProgress = (ct: number, dur: number) => {
        const effectiveDur = dur > 0 ? dur : estimatedDurationSec;
        const nextCount = mapProgressToCount(ct / effectiveDur);
        setRevealedWordCount((prev) => Math.max(prev, nextCount));
      };

      const targetAccent = overridePersona?.accent || activePersona.accent || accent;
      const targetVoice = overridePersona?.voice || activePersona.voice;

      setSpeakingMsgId(msgId);
      setSpeakingPhase("loading");
      setRevealedWordCount(0);

      const finishReveal = () => {
        if (syncPlaySeqRef.current !== mySeq) return;
        clearRevealLoops();
        setRevealedWordCount(words.length + 5);
        setSpeakingPhase("idle");
        setSpeakingMsgId((cur) => (cur === msgId ? null : cur));
      };

      // If Simli video is connected, feed 16kHz PCM16 audio directly to Simli for real-time lip-sync!
      if (videoCallMode && simliRef.current?.isConnected()) {
        void simliRef.current
          .speakText(text, targetAccent, targetVoice, (durationMs) => {
            if (syncPlaySeqRef.current !== mySeq) return;
            setSpeakingPhase("playing");
            setRevealedWordCount(1);
            const startTs = performance.now();
            const tick = () => {
              if (syncPlaySeqRef.current !== mySeq) return;
              const elapsed = performance.now() - startTs;
              const nextCount = mapProgressToCount(elapsed / Math.max(400, durationMs));
              setRevealedWordCount((prev) => Math.max(prev, nextCount));
              if (elapsed < durationMs) {
                revealRafRef.current = window.requestAnimationFrame(tick);
              }
            };
            revealRafRef.current = window.requestAnimationFrame(tick);
          })
          .then((ok) => {
            if (syncPlaySeqRef.current !== mySeq) return;
            if (ok) {
              finishReveal();
            } else {
              speakEnglish(text, {
                accent: targetAccent,
                voice: targetVoice,
                rate: speechRate,
                onPlayStart: () => {
                  if (syncPlaySeqRef.current !== mySeq) return;
                  setSpeakingPhase("playing");
                  setRevealedWordCount(1);
                },
                onProgress: (ct, dur) => {
                  if (syncPlaySeqRef.current !== mySeq) return;
                  applyAudioProgress(ct, dur);
                },
                onEnd: finishReveal,
              });
            }
          });
        return;
      }

      speakEnglish(text, {
        accent: targetAccent,
        voice: targetVoice,
        rate: speechRate,
        onPlayStart: () => {
          if (syncPlaySeqRef.current !== mySeq) return;
          setSpeakingPhase("playing");
          setRevealedWordCount(1);
        },
        onProgress: (ct, dur) => {
          if (syncPlaySeqRef.current !== mySeq) return;
          applyAudioProgress(ct, dur);
        },
        onEnd: finishReveal,
      });
    },
    [accent, activePersona.accent, activePersona.voice, clearRevealLoops, speakingMsgId, speechRate, videoCallMode]
  );

  // Live conversation state
  const [sending, setSending] = useState(false);
  const [recording, setRecording] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const recognizerRef = useRef<SpeechRecognizerHandle | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Audio & UX toggles
  const [autoSpeak, setAutoSpeak] = useState(defaultAutoSpeak);
  const [autoSendVoice, setAutoSendVoice] = useState(false);
  const [blindListening, setBlindListening] = useState(false);
  const [showZhHint, setShowZhHint] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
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
          body: JSON.stringify({
            ...opts,
            personaId,
            cefrLevel,
            practiceMode,
          }),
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
        const openingMsg = data.messages?.[0];
        const sessionPersona =
          SPEAKING_PERSONAS.find((p) => p.id === (data.session?.personaId || personaId)) ??
          activePersona;
        if (autoSpeak && openingMsg?.content) {
          await prepareAudio(openingMsg.content, {
            accent: sessionPersona.accent || accent,
            voice: sessionPersona.voice,
            timeoutMs: 4000,
          });
        }
        setSessions((prev) => [data.session!, ...prev]);
        setActiveSession(data.session);
        setMessages(data.messages ?? []);
        setCustomTopic("");
        setNoKeyPendingText(null);
        if (autoSpeak && openingMsg?.content) {
          speakWithSync(openingMsg.id, openingMsg.content, {
            accent: sessionPersona.accent || accent,
            voice: sessionPersona.voice,
          });
        }
        pushToast("新口语练习已开启，点击麦克风直接开口说吧！", "success");
      } finally {
        setCreating(false);
      }
    },
    [accent, activePersona, autoSpeak, cefrLevel, personaId, practiceMode, pushToast, speakWithSync]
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

  const voiceAutoSendTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestVoiceTextRef = useRef("");
  const voiceConsumedRef = useRef(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const pendingAudioBlobRef = useRef<Blob | null>(null);
  const playbackAudioRef = useRef<HTMLAudioElement | null>(null);
  const [playingUserAudioId, setPlayingUserAudioId] = useState<number | null>(null);

  const stopUserAudioPlayback = useCallback(() => {
    if (playbackAudioRef.current) {
      playbackAudioRef.current.pause();
      playbackAudioRef.current = null;
    }
    setPlayingUserAudioId(null);
  }, []);

  const togglePlayUserAudio = useCallback(
    (msgId: number, url: string) => {
      if (playingUserAudioId === msgId) {
        stopUserAudioPlayback();
        return;
      }
      stopSpeaking();
      stopUserAudioPlayback();
      const audio = new Audio(url);
      playbackAudioRef.current = audio;
      setPlayingUserAudioId(msgId);
      audio.onended = () => {
        if (playbackAudioRef.current === audio) {
          playbackAudioRef.current = null;
          setPlayingUserAudioId(null);
        }
      };
      audio.onerror = () => {
        setPlayingUserAudioId(null);
      };
      void audio.play().catch(() => setPlayingUserAudioId(null));
    },
    [playingUserAudioId, stopUserAudioPlayback]
  );

  const stopMediaRecorder = useCallback(() => {
    const rec = mediaRecorderRef.current;
    if (rec && rec.state !== "inactive") {
      try {
        rec.stop();
      } catch {
        // ignore
      }
    }
    mediaRecorderRef.current = null;
  }, []);

  const startMediaRecorder = useCallback(() => {
    pendingAudioBlobRef.current = null;
    audioChunksRef.current = [];
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      return;
    }
    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then((stream) => {
        const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
          ? "audio/webm;codecs=opus"
          : MediaRecorder.isTypeSupported("audio/mp4")
            ? "audio/mp4"
            : "";
        const rec = new MediaRecorder(stream, {
          ...(mimeType ? { mimeType } : {}),
          audioBitsPerSecond: 32000,
        });
        mediaRecorderRef.current = rec;
        rec.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) audioChunksRef.current.push(ev.data);
        };
        rec.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          if (audioChunksRef.current.length > 0) {
            pendingAudioBlobRef.current = new Blob(audioChunksRef.current, {
              type: rec.mimeType || "audio/webm",
            });
          }
        };
        rec.start();
      })
      .catch(() => {
        // ignore if mic denied
      });
  }, []);

  const handleToggleMic = () => {
    if (recording) {
      voiceConsumedRef.current = true;
      if (voiceAutoSendTimerRef.current) {
        clearTimeout(voiceAutoSendTimerRef.current);
        voiceAutoSendTimerRef.current = null;
      }
      recognizerRef.current?.stop();
      recognizerRef.current = null;
      stopMediaRecorder();
      setRecording(false);
      return;
    }

    stopSpeaking();
    stopUserAudioPlayback();
    latestVoiceTextRef.current = "";
    voiceConsumedRef.current = false;
    setRecording(true);
    startMediaRecorder();
    const scheduleAutoSend = (spoken: string) => {
      if (voiceConsumedRef.current) return;
      latestVoiceTextRef.current = spoken.trim();
      setDraft(spoken);
      if (voiceAutoSendTimerRef.current) {
        clearTimeout(voiceAutoSendTimerRef.current);
      }
      if (autoSendVoice && spoken.trim().length >= 2) {
        voiceAutoSendTimerRef.current = setTimeout(() => {
          if (voiceConsumedRef.current) return;
          const finalText = latestVoiceTextRef.current.trim();
          if (finalText) {
            voiceConsumedRef.current = true;
            latestVoiceTextRef.current = "";
            recognizerRef.current?.stop();
            recognizerRef.current = null;
            setRecording(false);
            void handleSendTurn(finalText);
          }
        }, 3200);
      }
    };

    const handle = startSpeechRecognition({
      accent: activePersona.accent || accent,
      onInterim: (text) => scheduleAutoSend(text),
      onFinal: (text) => scheduleAutoSend(text),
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
      stopMediaRecorder();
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
            personaId,
            cefrLevel,
            practiceMode,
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
        const sentUserMsg = data.userMessage;
        const assistantMsg = data.assistantMessage;
        const nextSuggested = sentUserMsg.feedback?.suggestedReply;
        if (nextSuggested) {
          preloadEnglish(nextSuggested, activePersona.accent || accent, activePersona.voice);
        }
        if (autoSpeak && assistantMsg.content) {
          await prepareAudio(assistantMsg.content, {
            accent: activePersona.accent || accent,
            voice: activePersona.voice,
            timeoutMs: 4000,
          });
        }
        setMessages((prev) => [...prev, sentUserMsg, assistantMsg]);
        setExpandedCards((prev) => ({ ...prev, [sentUserMsg.id]: true }));
        setDraft("");
        onDataChanged();

        // Persist recorded user voice audio to disk and attach audioUrl to message
        setTimeout(() => {
          const blob = pendingAudioBlobRef.current;
          if (!blob || blob.size === 0) return;
          pendingAudioBlobRef.current = null;
          const fd = new FormData();
          fd.append("audio", blob, "recording.webm");
          fd.append("messageId", String(sentUserMsg.id));
          void apiFetch("/api/speaking/audio", { method: "POST", body: fd })
            .then((r) => (r.ok ? r.json() : null))
            .then((aData: { audioUrl?: string } | null) => {
              if (aData?.audioUrl) {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === sentUserMsg.id ? { ...m, audioUrl: aData.audioUrl } : m
                  )
                );
              }
            })
            .catch(() => {});
        }, 180);

        // If Practice Mode had a target ghost sentence, score pronunciation word-by-word
        if (practiceMode === "practice" && pendingGhostReply?.en) {
          void apiFetch("/api/speaking/pronunciation", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              refText: pendingGhostReply.en,
              transcript: content,
            }),
          })
            .then((r) => (r.ok ? r.json() : null))
            .then((pData: { result?: PronunciationResult } | null) => {
              if (pData?.result) {
                setPronResult(pData.result);
                setPronByMsgId((prev) => ({ ...prev, [sentUserMsg.id]: pData.result! }));
              }
            })
            .catch(() => {});
        }

        const hits = data.userMessage.feedback?.usedTargetWords ?? [];
        if (hits.length > 0) {
          pushToast(`太棒了！激活今日词汇：${hits.join(", ")}`, "success");
        }
        if (autoSpeak) {
          speakWithSync(assistantMsg.id, assistantMsg.content);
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
        {/* Left Sidebar: Auto-collapses smoothly when entering Video Call Mode */}
        <AnimatePresence initial={false}>
          {!videoCallMode && (
            <motion.aside
              key="speaking-history-sidebar"
              initial={{ width: 0, opacity: 0, x: -12 }}
              animate={{ width: 256, opacity: 1, x: 0 }}
              exit={{ width: 0, opacity: 0, x: -12 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="surface-card speaking-sidebar"
              style={{ overflow: "hidden", flexShrink: 0, display: "flex", flexDirection: "column" }}
            >
          <div
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: "var(--ink-muted)",
              letterSpacing: "0.03em",
              marginBottom: 10,
              padding: "2px 4px 0",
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
                      title={s.title}
                      style={{
                        fontSize: 12.5,
                        fontWeight: isSelected ? 700 : 550,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      <img
                        src={getPersonaById(s.personaId).avatarUrl}
                        alt={getPersonaById(s.personaId).name}
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: 999,
                          objectFit: "cover",
                          objectPosition: "center 20%",
                          flexShrink: 0,
                        }}
                      />
                      {editingSessionId === s.id ? (
                        <input
                          autoFocus
                          value={editingSessionTitle}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => setEditingSessionTitle(e.target.value)}
                          onBlur={() => void handleRenameSession(s.id)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") void handleRenameSession(s.id);
                            if (e.key === "Escape") setEditingSessionId(null);
                          }}
                          style={{
                            flex: 1,
                            minWidth: 0,
                            fontSize: 12.5,
                            padding: "2px 6px",
                            borderRadius: 6,
                            border: "1px solid var(--accent)",
                            outline: "none",
                            background: "#fff",
                          }}
                        />
                      ) : (
                        <span
                          onDoubleClick={(e) => {
                            e.stopPropagation();
                            setEditingSessionId(s.id);
                            setEditingSessionTitle(s.title);
                          }}
                          title="双击或点右侧铅笔重命名"
                          style={{ overflow: "hidden", textOverflow: "ellipsis" }}
                        >
                          {s.title}
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
                    <button
                      type="button"
                      aria-label="重命名会话"
                      title="重命名"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingSessionId(s.id);
                        setEditingSessionTitle(s.title);
                      }}
                      style={{ opacity: 0.45, color: "var(--ink-muted)", display: "flex", padding: 2 }}
                    >
                      <Pencil size={11} />
                    </button>
                    <button
                      type="button"
                      aria-label="删除会话"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleDeleteSession(s.id);
                      }}
                      style={{ opacity: 0.45, color: "var(--ink-muted)", display: "flex", flexShrink: 0 }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ paddingTop: 10, borderTop: "1px solid var(--border-subtle)", marginTop: 8 }}>
            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.985 }}
              type="button"
              id="btn-new-speaking-session"
              onClick={() => {
                stopSpeaking();
                setActiveSession(null);
                setMessages([]);
                setNoKeyPendingText(null);
              }}
              style={{
                width: "100%",
                padding: "9px 12px",
                borderRadius: 12,
                border: "1px solid var(--border-subtle)",
                background: "#fff",
                color: "var(--ink-primary)",
                fontSize: 13,
                fontWeight: 650,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                cursor: "pointer",
                boxShadow: "0 2px 6px rgba(15, 23, 42, 0.04)",
              }}
            >
              <Plus size={14} /> 新建场景对话
            </motion.button>
          </div>
            </motion.aside>
          )}
        </AnimatePresence>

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
            <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0, flex: 1, overflow: "hidden" }}>
              <span
                title={activeSession ? activeSession.title : "AI 语音口语教练"}
                style={{
                  fontSize: 14.5,
                  fontWeight: 800,
                  maxWidth: 260,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  flexShrink: 1,
                }}
              >
                {activeSession ? activeSession.title : "AI 语音口语教练"}
              </span>
              {activeSession && (
                <span
                  className="tag"
                  title={activeSession.topic}
                  style={{
                    maxWidth: 200,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    display: "inline-block",
                  }}
                >
                  {activeSession.topic}
                </span>
              )}
            </div>

            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", position: "relative" }}>
              <button
                type="button"
                className={`btn btn-sm ${videoCallMode ? "btn-accent" : "btn-secondary"}`}
                onClick={() => setVideoCallMode((v) => !v)}
                title="切换视频通话分屏模式"
              >
                {videoCallMode ? <VideoOff size={13} /> : <Video size={13} />}
                {videoCallMode ? "退出视频" : "视频通话"}
              </button>
              <button
                type="button"
                className={`btn btn-sm ${prefsOpen ? "btn-dark" : "btn-secondary"}`}
                onClick={() => setPrefsOpen((o) => !o)}
                title="对话偏好设置（盲听、中文提示、自动朗读、自动发送）"
              >
                偏好设置
                <ChevronDown size={13} style={{ transform: prefsOpen ? "rotate(180deg)" : "none", transition: "transform 0.16s ease" }} />
              </button>

              <AnimatePresence>
                {prefsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.96 }}
                    transition={{ duration: 0.15 }}
                    style={{
                      position: "absolute",
                      top: "calc(100% + 8px)",
                      right: 0,
                      width: 230,
                      padding: 10,
                      borderRadius: 14,
                      background: "rgba(255,255,255,0.92)",
                      backdropFilter: "blur(18px)",
                      border: "1px solid var(--border-subtle)",
                      boxShadow: "0 14px 36px rgba(15,23,42,0.12)",
                      zIndex: 40,
                      display: "flex",
                      flexDirection: "column",
                      gap: 6,
                    }}
                  >
                    {[
                      {
                        label: "自动朗读 AI 回复",
                        active: autoSpeak,
                        toggle: () => {
                          if (autoSpeak) stopSpeaking();
                          setAutoSpeak((a) => !a);
                        },
                      },
                      {
                        label: "显示中文提示",
                        active: showZhHint,
                        toggle: () => setShowZhHint((s) => !s),
                      },
                      {
                        label: "盲听模式（隐藏英文）",
                        active: blindListening,
                        toggle: () => setBlindListening((b) => !b),
                      },
                      {
                        label: "语音停顿 3 秒自动发",
                        active: autoSendVoice,
                        toggle: () => setAutoSendVoice((v) => !v),
                      },
                    ].map((pref) => (
                      <button
                        key={pref.label}
                        type="button"
                        onClick={pref.toggle}
                        style={{
                          width: "100%",
                          padding: "7px 10px",
                          borderRadius: 9,
                          border: "none",
                          background: pref.active ? "rgba(47,111,94,0.09)" : "transparent",
                          color: "var(--ink-primary)",
                          fontSize: 12.5,
                          fontWeight: 600,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          cursor: "pointer",
                        }}
                      >
                        <span>{pref.label}</span>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            color: pref.active ? "var(--accent)" : "var(--ink-muted)",
                          }}
                        >
                          {pref.active ? "开" : "关"}
                        </span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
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

                {/* Full-Bleed Animated Portrait Character Cards */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
                    gap: 12,
                    width: "100%",
                    maxWidth: 700,
                  }}
                >
                  {SPEAKING_PERSONAS.map((p) => {
                    const selected = personaId === p.id;
                    const isPreviewing = previewingPersonaId === p.id;
                    return (
                      <motion.div
                        key={p.id}
                        whileHover={{ y: -4 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setPersonaId(p.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") setPersonaId(p.id);
                        }}
                        style={{
                          height: 192,
                          borderRadius: 18,
                          overflow: "hidden",
                          position: "relative",
                          cursor: "pointer",
                          border: selected
                            ? "2px solid var(--accent)"
                            : "1px solid var(--border-subtle)",
                          boxShadow: isPreviewing
                            ? "0 0 0 4px rgba(47, 111, 94, 0.35), 0 14px 28px rgba(15, 23, 42, 0.18)"
                            : selected
                              ? "0 12px 26px rgba(47, 111, 94, 0.22)"
                              : "0 4px 14px rgba(15, 23, 42, 0.08)",
                          transition: "box-shadow 0.25s ease, border-color 0.2s ease",
                        }}
                      >
                        {/* Full-bleed portrait with smooth hover zoom & speaking breath */}
                        <motion.img
                          src={p.avatarUrl}
                          alt={p.name}
                          animate={
                            isPreviewing
                              ? { scale: [1.03, 1.08, 1.03] }
                              : { scale: selected ? 1.03 : 1 }
                          }
                          whileHover={{ scale: 1.08 }}
                          transition={
                            isPreviewing
                              ? { repeat: Infinity, duration: 1.6, ease: "easeInOut" }
                              : { duration: 0.35, ease: [0.22, 1, 0.36, 1] }
                          }
                          style={{
                            position: "absolute",
                            inset: 0,
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            objectPosition: "center 18%",
                          }}
                        />

                        {/* Top-right selected checkmark badge */}
                        {selected && (
                          <motion.div
                            initial={{ scale: 0.6, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            style={{
                              position: "absolute",
                              top: 9,
                              right: 9,
                              width: 22,
                              height: 22,
                              borderRadius: 999,
                              background: "var(--accent)",
                              color: "#fff",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              boxShadow: "0 2px 8px rgba(0,0,0,0.25)",
                            }}
                          >
                            <Check size={13} strokeWidth={3} />
                          </motion.div>
                        )}

                        {/* Bottom glass gradient overlay */}
                        <div
                          style={{
                            position: "absolute",
                            inset: 0,
                            background:
                              "linear-gradient(to top, rgba(15, 23, 42, 0.86) 0%, rgba(15, 23, 42, 0.28) 42%, transparent 70%)",
                            pointerEvents: "none",
                          }}
                        />

                        {/* Bottom info & voice preview pill */}
                        <div
                          style={{
                            position: "absolute",
                            left: 10,
                            right: 10,
                            bottom: 10,
                            display: "flex",
                            alignItems: "flex-end",
                            justifyContent: "space-between",
                            gap: 6,
                            color: "#fff",
                            textAlign: "left",
                          }}
                        >
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: 14.5, fontWeight: 800, lineHeight: 1.2 }}>
                              {p.name}
                            </div>
                            <div
                              style={{
                                fontSize: 11,
                                color: "rgba(255,255,255,0.82)",
                                marginTop: 2,
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                              }}
                            >
                              {p.role}
                            </div>
                          </div>

                          <button
                            type="button"
                            title={p.accent === "en-GB" ? "英音试听" : "美音试听"}
                            onClick={(e) => {
                              e.stopPropagation();
                              setPersonaId(p.id);
                              if (isPreviewing) {
                                stopSpeaking();
                                setPreviewingPersonaId(null);
                                return;
                              }
                              setPreviewingPersonaId(p.id);
                              speakEnglish(`Hi! I'm ${p.name}. Ready to practice English together?`, {
                                accent: p.accent,
                                voice: p.voice,
                                rate: speechRate,
                                onEnd: () =>
                                  setPreviewingPersonaId((cur) => (cur === p.id ? null : cur)),
                              });
                            }}
                            style={{
                              width: 28,
                              height: 28,
                              borderRadius: 999,
                              border: "1px solid rgba(255,255,255,0.35)",
                              background: isPreviewing
                                ? "var(--accent)"
                                : "rgba(255,255,255,0.2)",
                              backdropFilter: "blur(8px)",
                              color: "#fff",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              cursor: "pointer",
                              flexShrink: 0,
                            }}
                          >
                            {isPreviewing ? <Square size={10} fill="currentColor" /> : <Volume2 size={13} />}
                          </button>
                        </div>
                      </motion.div>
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

              {/* Conversation Body: Smooth Animated State A <-> State B (Video Call Split) */}
              <div style={{ display: "flex", flex: 1, minHeight: 0, overflow: "hidden" }}>
                <AnimatePresence initial={false}>
                  {videoCallMode && (
                    <motion.div
                      key="video-call-cinema-stage"
                      initial={{ width: 0, opacity: 0, x: -16 }}
                      animate={{ width: "42%", opacity: 1, x: 0 }}
                      exit={{ width: 0, opacity: 0, x: -16 }}
                      transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                      style={{
                        flexShrink: 0,
                        minWidth: 340,
                        maxWidth: 480,
                        borderRight: "1px solid var(--border-subtle)",
                        background: "var(--bg-subtle)",
                        padding: 18,
                        display: "flex",
                        flexDirection: "column",
                        gap: 14,
                        overflow: "hidden",
                      }}
                    >
                      {/* Top: Symmetrical 16:10 Simli Digital Human Card */}
                      <div
                        style={{
                          flex: 1,
                          minHeight: 0,
                          position: "relative",
                          borderRadius: 18,
                          overflow: "hidden",
                          background: "#e2e8f0",
                          boxShadow: "0 10px 28px rgba(15, 23, 42, 0.08)",
                          border: "1px solid rgba(15, 23, 42, 0.06)",
                          display: "flex",
                        }}
                      >
                        <SimliAvatarStage
                          ref={simliRef}
                          persona={activePersona}
                          cefrLevel={cefrLevel}
                          isSpeaking={Boolean(speakingMsgId)}
                          onVideoReady={() => {
                            // Auto-greet / read the opening line once video connects
                            const firstAi = messages.find((m) => m.role === "assistant");
                            if (messages.length <= 1 && firstAi) {
                              speakWithSync(firstAi.id, firstAi.content);
                            } else {
                              void simliRef.current?.speakText(
                                `Hey! It's ${activePersona.name}. Great to see you on video! Let's keep going.`,
                                activePersona.accent || accent
                              );
                            }
                          }}
                        />
                      </div>

                      {/* Bottom: Symmetrical 16:10 User Webcam Card */}
                      <div
                        style={{
                          flex: 1,
                          minHeight: 0,
                          position: "relative",
                          borderRadius: 18,
                          overflow: "hidden",
                          background: "#1e293b",
                          boxShadow: "0 10px 28px rgba(15, 23, 42, 0.08)",
                          border: "1px solid rgba(15, 23, 42, 0.06)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#cbd5e1",
                        }}
                      >
                        {cameraOn ? (
                          <video
                            ref={localVideoRef}
                            autoPlay
                            muted
                            playsInline
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                              transform: "scaleX(-1)",
                            }}
                          />
                        ) : (
                          <div style={{ textAlign: "center", fontSize: 13 }}>
                            <CameraOff size={24} style={{ marginBottom: 6, opacity: 0.7 }} />
                            <div>摄像头已关闭</div>
                          </div>
                        )}

                        <div
                          style={{
                            position: "absolute",
                            top: 10,
                            left: 10,
                            fontSize: 10.5,
                            padding: "3px 8px",
                            borderRadius: 999,
                            background: "rgba(0,0,0,0.38)",
                            backdropFilter: "blur(6px)",
                            color: "#fff",
                          }}
                        >
                          我
                        </div>

                        <button
                          type="button"
                          onClick={() => setCameraOn((c) => !c)}
                          title={cameraOn ? "关闭摄像头" : "开启摄像头"}
                          style={{
                            position: "absolute",
                            top: 10,
                            right: 10,
                            width: 30,
                            height: 30,
                            borderRadius: 999,
                            border: "1px solid rgba(255,255,255,0.28)",
                            background: "rgba(15, 23, 42, 0.45)",
                            backdropFilter: "blur(8px)",
                            color: "#fff",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: "pointer",
                          }}
                        >
                          {cameraOn ? <Camera size={13} /> : <CameraOff size={13} />}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

              {/* Right Column: Messages + Composer move together smoothly */}
              <motion.div
                layout
                style={{
                  flex: 1,
                  minWidth: 0,
                  display: "flex",
                  flexDirection: "column",
                  height: "100%",
                  overflow: "hidden",
                }}
              >
              {/* Conversation Messages (Centered 780px Reading Column like ChatGPT/Claude) */}
              <div className="speaking-messages" style={{ flex: 1 }}>
                <div
                  style={{
                    maxWidth: 780,
                    width: "100%",
                    margin: "0 auto",
                    display: "flex",
                    flexDirection: "column",
                    gap: 16,
                  }}
                >
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    data-word-lookup="true"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    className={`chat-row ${msg.role}`}
                  >
                    {msg.role === "assistant" && (
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          marginBottom: 4,
                        }}
                      >
                        <img
                          src={activePersona.avatarUrl}
                          alt={activePersona.name}
                          style={{
                            width: 26,
                            height: 26,
                            borderRadius: 999,
                            objectFit: "cover",
                            objectPosition: "center 20%",
                            border: "1px solid var(--border-subtle)",
                          }}
                        />
                        <span style={{ fontSize: 12, fontWeight: 700, color: "var(--ink-secondary)" }}>
                          {activePersona.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => speakWithSync(msg.id, msg.content)}
                          style={{
                            border: "none",
                            background: "transparent",
                            color: speakingMsgId === msg.id ? "var(--accent)" : "var(--ink-muted)",
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                            fontSize: 11.5,
                            padding: "2px 6px",
                            borderRadius: 6,
                          }}
                        >
                          {speakingMsgId === msg.id ? (
                            speakingPhase === "loading" ? (
                              <>
                                <Loader2 size={11} className="spin" />
                                <span>加载语音中...</span>
                              </>
                            ) : (
                              <>
                                <Square size={11} fill="currentColor" />
                                <span>停止朗读</span>
                              </>
                            )
                          ) : (
                            <>
                              <Volume2 size={13} />
                              <span>同步朗读</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                    <div
                      className={`chat-bubble ${msg.role}`}
                      style={
                        msg.role === "user"
                          ? {
                              maxWidth: 520,
                              minWidth: 160,
                              background: "#f1f5f9",
                              color: "var(--ink-primary)",
                              border: "1px solid #e2e8f0",
                              boxShadow: "none",
                            }
                          : { maxWidth: 520, minWidth: 200 }
                      }
                    >
                      {msg.role === "assistant" && blindListening ? (
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <span style={{ fontSize: 13.5, color: "var(--ink-secondary)", fontStyle: "italic" }}>
                            盲听模式已隐藏文本，点击上方按钮收听语音
                          </span>
                        </div>
                      ) : msg.role === "assistant" && speakingMsgId === msg.id ? (
                        <div style={{ lineHeight: 1.65 }}>
                          {msg.content.split(/(\s+)/).map((token, tIdx) => {
                            if (/^\s+$/.test(token)) return token;
                            const wordOrdinal = Math.floor(tIdx / 2) + 1;
                            const isRevealed = wordOrdinal <= revealedWordCount;
                            return (
                              <span
                                key={tIdx}
                                style={{
                                  display: "inline-block",
                                  opacity: isRevealed ? 1 : 0.25,
                                  filter: isRevealed ? "none" : "blur(0.5px)",
                                  transform: isRevealed ? "translateY(0)" : "translateY(2px)",
                                  transition: "opacity 0.22s ease, filter 0.22s ease, transform 0.22s ease",
                                }}
                              >
                                {token}
                              </span>
                            );
                          })}
                        </div>
                      ) : msg.role === "user" && pronByMsgId[msg.id] ? (
                        <div>
                          <div style={{ lineHeight: 1.7 }}>
                            {pronByMsgId[msg.id].words.map((w, wIdx) => (
                              <span
                                key={wIdx}
                                onClick={() => {
                                  if (w.status === "missing" || w.status === "poor") {
                                    speakEnglish(w.word, { accent: activePersona.accent || accent });
                                  }
                                }}
                                title={
                                  w.status === "missing" || w.status === "poor"
                                    ? `读音偏弱/漏读 (${w.accuracy}分)，点击听标准音`
                                    : `发音准确 (${w.accuracy}分)`
                                }
                                style={{
                                  display: "inline-block",
                                  marginRight: 5,
                                  padding: w.status === "missing" || w.status === "poor" ? "0 3px" : 0,
                                  borderRadius: 4,
                                  color:
                                    w.status === "missing" || w.status === "poor"
                                      ? "#dc2626"
                                      : w.status === "fair"
                                        ? "#d97706"
                                        : "var(--ink-primary)",
                                  textDecoration:
                                    w.status === "missing" || w.status === "poor"
                                      ? "underline wavy #ef4444"
                                      : "none",
                                  cursor:
                                    w.status === "missing" || w.status === "poor"
                                      ? "pointer"
                                      : "default",
                                }}
                              >
                                {w.word}
                              </span>
                            ))}
                          </div>
                          <div
                            style={{
                              marginTop: 6,
                              paddingTop: 5,
                              borderTop: "1px solid rgba(255,255,255,0.16)",
                              fontSize: 11,
                              opacity: 0.88,
                              display: "flex",
                              gap: 10,
                            }}
                          >
                            <span>发音 {pronByMsgId[msg.id].overallScore}</span>
                            <span>准确 {pronByMsgId[msg.id].accuracyScore}</span>
                            <span>流利 {pronByMsgId[msg.id].fluencyScore}</span>
                          </div>
                        </div>
                      ) : (
                        <div>{msg.content}</div>
                      )}

                      {msg.role === "user" && msg.audioUrl && (
                        <div style={{ marginTop: 6, display: "flex", justifyContent: "flex-end" }}>
                          <button
                            type="button"
                            onClick={() => togglePlayUserAudio(msg.id, msg.audioUrl!)}
                            style={{
                              border: "1px solid rgba(15,23,42,0.1)",
                              background: playingUserAudioId === msg.id ? "var(--accent)" : "#fff",
                              color: playingUserAudioId === msg.id ? "#fff" : "var(--ink-secondary)",
                              borderRadius: 999,
                              padding: "3px 9px",
                              fontSize: 11,
                              fontWeight: 600,
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 4,
                              cursor: "pointer",
                            }}
                          >
                            {playingUserAudioId === msg.id ? (
                              <>
                                <Square size={9} fill="currentColor" /> 停止原声
                              </>
                            ) : (
                              <>
                                <Volume2 size={11} /> 听我的原声
                              </>
                            )}
                          </button>
                        </div>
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
              </div>

              {/* Voice + Text Composer (Centered 780px Dock + Practice Read-Aloud Card right above input) */}
              <div className="speaking-composer">
                <div
                  style={{
                    maxWidth: 780,
                    width: "100%",
                    margin: "0 auto",
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                  }}
                >
                {pendingGhostReply && !sending && (
                  <motion.div
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                      width: "100%",
                      padding: ghostDockCollapsed ? "5px 12px" : "8px 13px",
                      borderRadius: 13,
                      background: "rgba(47, 111, 94, 0.05)",
                      border: "1px solid rgba(47, 111, 94, 0.2)",
                    }}
                  >
                    {ghostDockCollapsed ? (
                      <div
                        onClick={() => setGhostDockCollapsed(false)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          cursor: "pointer",
                          fontSize: 12,
                          fontWeight: 600,
                          color: "var(--accent)",
                        }}
                      >
                        <span>🎙 展开练习跟读提词</span>
                        <ChevronUp size={14} />
                      </div>
                    ) : (
                      <div
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          justifyContent: "space-between",
                          gap: 10,
                        }}
                      >
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 13.5, fontWeight: 600, lineHeight: 1.55 }}>
                            <span style={{ marginRight: 6, fontSize: 12 }}>🎙</span>
                            {pendingGhostReply.en.split(/\s+/).filter(Boolean).map((word, idx) => {
                              const lit = ghostMatchedSet.has(idx);
                              return (
                                <span
                                  key={idx}
                                  style={{
                                    display: "inline-block",
                                    marginRight: 4,
                                    color: lit ? "var(--ink-primary)" : "var(--ink-secondary)",
                                    opacity: lit ? 1 : 0.34,
                                    transform: lit ? "translateY(0)" : "translateY(1px)",
                                    transition: "all 0.16s ease",
                                  }}
                                >
                                  {word}
                                </span>
                              );
                            })}
                          </div>
                          {showZhHint && pendingGhostReply.zh && (
                            <div
                              style={{
                                fontSize: 11.5,
                                color: "var(--ink-muted)",
                                marginTop: 2,
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                              }}
                            >
                              {pendingGhostReply.zh}
                            </div>
                          )}
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
                          <button
                            type="button"
                            title="听示范发音"
                            className="btn btn-ghost btn-sm"
                            style={{ padding: "4px 6px", height: 26 }}
                            onClick={() =>
                              speakEnglish(pendingGhostReply.en, {
                                accent: activePersona.accent || accent,
                                voice: activePersona.voice,
                                rate: speechRate,
                              })
                            }
                          >
                            <Volume2 size={13} />
                          </button>
                          <button
                            type="button"
                            disabled={simulatingRead}
                            title="模拟跟读（免开麦测试）"
                            className="btn btn-ghost btn-sm"
                            style={{ padding: "4px 6px", height: 26, fontSize: 11 }}
                            onClick={() => {
                              if (simulatingRead) return;
                              setSimulatingRead(true);
                              const words = pendingGhostReply.en.split(/\s+/).filter(Boolean);
                              const skipIdx = words.length > 4 ? Math.floor(words.length / 2) : -1;
                              let step = 0;
                              const built: string[] = [];
                              const timer = setInterval(() => {
                                if (step < words.length) {
                                  if (step !== skipIdx) built.push(words[step]);
                                  setDraft(built.join(" "));
                                  step++;
                                } else {
                                  clearInterval(timer);
                                  setSimulatingRead(false);
                                  void handleSendTurn(built.join(" "));
                                }
                              }, 160);
                            }}
                          >
                            <Sparkles size={12} />
                          </button>
                          <button
                            type="button"
                            title="收起跟读提词"
                            className="btn btn-ghost btn-sm"
                            style={{ padding: "4px 6px", height: 26 }}
                            onClick={() => setGhostDockCollapsed(true)}
                          >
                            <ChevronDown size={13} />
                          </button>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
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
                      <span>
                        {autoSendVoice
                          ? "正在聆听（停顿 3 秒自动发送，也可随时点击 ↑ 发送）"
                          : "正在聆听（想停顿思考随时停，说完看清下方文字后点 ↑ 发送）"}
                      </span>
                    </div>
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleSendTurn();
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    background: "#fff",
                    border: "1px solid #e2e8f0",
                    borderRadius: 18,
                    padding: "6px 8px 6px 16px",
                    boxShadow: "0 4px 18px rgba(15,23,42,0.04)",
                  }}
                >
                  <input
                    type="text"
                    style={{
                      flex: 1,
                      border: "none",
                      outline: "none",
                      fontSize: 14,
                      background: "transparent",
                      padding: "6px 0",
                    }}
                    placeholder="输入英文回复，或点右侧麦克风直接说（Enter 发送）..."
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        void handleSendTurn();
                      }
                    }}
                  />

                  <motion.button
                    whileTap={{ scale: 0.92 }}
                    type="button"
                    id="btn-speaking-mic"
                    onClick={handleToggleMic}
                    title={
                      speechSupported
                        ? recording
                          ? "停止录音"
                          : "点击开始语音对话"
                        : "当前浏览器不支持语音识别，请直接打字"
                    }
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 999,
                      border: "none",
                      background: recording ? "#ef4444" : "#f1f5f9",
                      color: recording ? "#fff" : "#475569",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                      flexShrink: 0,
                      boxShadow: recording ? "0 0 0 4px rgba(239,68,68,0.22)" : "none",
                      transition: "all 0.18s ease",
                    }}
                  >
                    {recording ? <Square size={12} fill="currentColor" /> : <Mic size={16} />}
                  </motion.button>

                  <button
                    type="submit"
                    disabled={sending || !draft.trim()}
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 999,
                      border: "none",
                      background: draft.trim() ? "#0f172a" : "#e2e8f0",
                      color: draft.trim() ? "#fff" : "#94a3b8",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: sending || !draft.trim() ? "not-allowed" : "pointer",
                      flexShrink: 0,
                      transition: "all 0.16s ease",
                    }}
                  >
                    {sending ? <Loader2 size={15} className="spin" /> : <ArrowUp size={16} strokeWidth={2.5} />}
                  </button>
                </form>
                </div>
              </div>
              </motion.div>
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
