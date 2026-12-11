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
  blobToWavBase64,
  isSpeechRecognitionSupported,
  preloadEnglish,
  speakEnglish,
  startSpeechRecognition,
  stopSpeaking,
  type SpeechRecognizerHandle,
} from "@/lib/speech";
import {
  CEFR_LEVELS,
  FREE_CHAT_SCENARIO_ID,
  FREE_CHAT_TOPIC,
  SPEAKING_PERSONAS,
  SPEAKING_SCENARIOS,
  getCefrRank,
  getPersonaById,
  getScenarioById,
  getScenariosByCefr,
  inferMinCefrForWords,
  matchScenarioByTopic,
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
import { TypingIndicatorBubble } from "./ui/TypingIndicatorBubble";
import { VerbaActionButton } from "./ui/VerbaActionButton";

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
  const [creatorMode, setCreatorMode] = useState<"scenario" | "vocab">("scenario");
  const [todayCandidateWords, setTodayCandidateWords] = useState<
    Array<{ id: number; word: string; meaningZh?: string; band?: string; studied?: boolean }>
  >([]);
  const [vocabPickerHint, setVocabPickerHint] = useState("今日词汇");
  const [selectedVocabWords, setSelectedVocabWords] = useState<string[]>([]);
  const [selectedScenarioId, setSelectedScenarioId] = useState(
    () => getScenariosByCefr("B2")[0]?.id ?? SPEAKING_SCENARIOS[0].id
  );
  const visibleScenarios = useMemo(
    () => getScenariosByCefr(cefrLevel),
    [cefrLevel]
  );
  const activePresetScenario = useMemo(
    () => (activeSession ? matchScenarioByTopic(activeSession.topic) : undefined),
    [activeSession]
  );
  const isPresetReadAloudLocked = useMemo(
    () => Boolean(activeSession && practiceMode === "practice" && activePresetScenario),
    [activePresetScenario, activeSession, practiceMode]
  );
  const presetScriptStatus = useMemo(() => {
    if (!isPresetReadAloudLocked || !activePresetScenario?.script.length) return null;
    const completedTurns = messages.filter((m) => m.role === "user").length;
    const totalTurns = activePresetScenario.script.length;
    return {
      completedTurns,
      totalTurns,
      isCompleted: completedTurns >= totalTurns,
    };
  }, [activePresetScenario, isPresetReadAloudLocked, messages]);
  const [addingVocabOpen, setAddingVocabOpen] = useState(false);
  const [customVocabInput, setCustomVocabInput] = useState("");
  const [dictSuggestions, setDictSuggestions] = useState<
    Array<{ word: string; translation?: string }>
  >([]);
  const [prepStage, setPrepStage] = useState<{ progress: number; label: string } | null>(null);
  const [pronResult, setPronResult] = useState<PronunciationResult | null>(null);
  const [pronByMsgId, setPronByMsgId] = useState<Record<number, PronunciationResult>>({});
  const [retryingTarget, setRetryingTarget] = useState<{ msgId: number; refText: string } | null>(null);
  const retryingTargetRef = useRef<{ msgId: number; refText: string } | null>(null);
  const [simulatingRead, setSimulatingRead] = useState(false);
  const [ghostDockCollapsed, setGhostDockCollapsed] = useState(false);
  const activePersona = getPersonaById(personaId);

  // Latest suggested reply for Practice Mode Ghost Read-Aloud Bubble (ONLY from the latest user turn, with clean fallback for legacy sessions)
  const [introInProgress, setIntroInProgress] = useState(false);

  const pendingGhostReply = useMemo(() => {
    if (practiceMode !== "practice" || !activeSession) return null;
    if (presetScriptStatus?.isCompleted) return null;
    const userMsgs = messages.filter((m) => m.role === "user");
    if (userMsgs.length > 0) {
      const latestUser = userMsgs[userMsgs.length - 1];
      if (latestUser.feedback?.suggestedReply) {
        return {
          en: latestUser.feedback.suggestedReply,
          zh: latestUser.feedback.suggestedReplyZh || "",
        };
      }
      // Legacy session or turn without persisted suggestedReply: provide a clean continuation prompt
      // so the Practice Mode read-aloud dock never silently disappears when re-entering an old session.
      const matchedScenario = SPEAKING_SCENARIOS.find((s) =>
        activeSession.topic.toLowerCase().includes(s.topic.slice(0, 18).toLowerCase())
      );
      const usedSet = new Set(userMsgs.map((m) => m.content.trim().toLowerCase()));
      const nextStarter = matchedScenario?.starters.find(
        (st) => !usedSet.has(st.trim().toLowerCase())
      );
      return {
        en:
          nextStarter ||
          "That makes a lot of sense. Could you tell me a bit more about what you think?",
        zh: nextStarter
          ? "历史对话续练提示：照着这句话读出来即可继续练习。"
          : "很有道理，你能再多讲讲你的看法吗？（历史对话续练提示）",
      };
    }
    if (!introInProgress && messages.length > 0) {
      const matchedScenario = matchScenarioByTopic(activeSession.topic);
      if (matchedScenario) {
        return {
          en: matchedScenario.suggestedReply,
          zh: matchedScenario.suggestedReplyZh,
        };
      }
      if (activeSession.topic === FREE_CHAT_TOPIC) {
        const freeChatByCefr: Record<string, { en: string; zh: string }> = {
          "A1-A2": {
            en: "Hi! Today was good. I want to talk about my daily routine.",
            zh: "你好！今天不错，我想聊聊我的日常生活。",
          },
          B1: {
            en: "Hey! I've been pretty busy lately, so I'd love to chat about a movie I watched recently.",
            zh: "嗨！我最近挺忙的，想聊聊我最近看的一部电影。",
          },
          B2: {
            en: "Thanks for asking! Lately I've been thinking a lot about how to stay focused at work.",
            zh: "谢谢关心！最近我一直在思考如何在工作中保持专注。",
          },
          "C1-C2": {
            en: "Good question—lately I've been reflecting on how quickly technology is reshaping our everyday habits.",
            zh: "好问题——最近我一直在思考科技是如何迅速重塑我们的日常习惯的。",
          },
        };
        return (
          freeChatByCefr[activeSession.cefrLevel || cefrLevel] ??
          freeChatByCefr["B2"]
        );
      }
      return {
        en: `Hi ${activePersona.name}! Nice to meet you. I'm excited to practice this topic with you today.`,
        zh: `你好 ${activePersona.name}！很高兴认识你，今天很期待和你一起练习这个话题。`,
      };
    }
    return null;
  }, [activePersona.name, activeSession, cefrLevel, introInProgress, messages, practiceMode, presetScriptStatus?.isCompleted]);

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
  const [revealedWordCount, setRevealedWordCount] = useState<number>(9999);
  const revealTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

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

  const speakWithSync = useCallback(
    (msgId: number, text: string, onFinished?: () => void) => {
      // Clicking again while this message is speaking stops playback immediately
      if (speakingMsgId === msgId) {
        stopSpeaking();
        simliRef.current?.stopAudio();
        if (revealTimerRef.current) {
          clearInterval(revealTimerRef.current);
          revealTimerRef.current = null;
        }
        setSpeakingMsgId(null);
        setRevealedWordCount(9999);
        onFinished?.();
        return;
      }

      if (revealTimerRef.current) {
        clearInterval(revealTimerRef.current);
        revealTimerRef.current = null;
      }
      const cleanText = text.trim();
      const words = cleanText.split(/\s+/).filter(Boolean);

      // Precompute weighted cumulative timeline per word (letters + punctuation pause)
      // so audio.currentTime / audio.duration maps naturally to spoken rhythm.
      const cumWeights: number[] = [];
      let totalWeight = 0;
      const wordCharOffsets: number[] = [];
      let searchFrom = 0;
      for (const w of words) {
        const pos = cleanText.indexOf(w, searchFrom);
        wordCharOffsets.push(pos >= 0 ? pos : searchFrom);
        searchFrom = (pos >= 0 ? pos : searchFrom) + w.length;

        const letters = w.replace(/[^a-zA-Z0-9]/g, "").length;
        let weight = Math.max(2, letters * 0.85 + 1.2);
        if (/[.!?]$/.test(w)) weight += 4.5;
        else if (/[,;:]$/.test(w)) weight += 2.4;
        totalWeight += weight;
        cumWeights.push(totalWeight);
      }

      setSpeakingMsgId(msgId);
      // Hold at 0 until audio actually begins playing (eliminates network-fetch lead drift!)
      setRevealedWordCount(0);

      let finished = false;
      const finishReveal = () => {
        if (finished) return;
        finished = true;
        if (revealTimerRef.current) {
          clearInterval(revealTimerRef.current);
          revealTimerRef.current = null;
        }
        setRevealedWordCount(words.length + 5);
        setSpeakingMsgId((cur) => (cur === msgId ? null : cur));
        onFinished?.();
      };

      const startAudioClockSpeak = () => {
        let lastRevealed = 0;
        speakEnglish(cleanText, {
          accent: activePersona.accent || accent,
          voice: activePersona.voice,
          rate: speechRate,
          onStart: () => {
            if (lastRevealed < 1) {
              lastRevealed = 1;
              setRevealedWordCount(1);
            }
          },
          onProgress: (currentTime, duration) => {
            if (duration <= 0 || totalWeight <= 0) return;
            // Lead slightly (by ~80ms) so the word appears right as the voice hits it
            const ratio = Math.min(1, Math.max(0, (currentTime + 0.08) / duration));
            const targetWeight = ratio * totalWeight;
            let count = 1;
            while (count < cumWeights.length && cumWeights[count - 1] < targetWeight) {
              count++;
            }
            if (count > lastRevealed) {
              lastRevealed = count;
              setRevealedWordCount(count);
            }
          },
          onBoundary: (charIndex) => {
            let count = 1;
            for (let i = 0; i < wordCharOffsets.length; i++) {
              if (wordCharOffsets[i] <= charIndex) count = i + 1;
              else break;
            }
            if (count > lastRevealed) {
              lastRevealed = count;
              setRevealedWordCount(count);
            }
          },
          onEnd: finishReveal,
        });
      };

      // If Simli video is connected, feed 16kHz PCM16 audio directly to Simli for real-time lip-sync!
      if (videoCallMode && simliRef.current?.isConnected()) {
        const msPerWord = Math.max(160, Math.round(270 / (speechRate || 1)));
        void simliRef.current.speakText(cleanText, activePersona.accent || accent).then((ok) => {
          if (ok) {
            setRevealedWordCount(1);
            let idx = 1;
            revealTimerRef.current = setInterval(() => {
              idx += 1;
              setRevealedWordCount(idx);
              if (idx >= words.length && revealTimerRef.current) {
                clearInterval(revealTimerRef.current);
                revealTimerRef.current = null;
              }
            }, msPerWord);
            const estMs = Math.max(2000, words.length * msPerWord + 1200);
            setTimeout(finishReveal, estMs);
          } else {
            startAudioClockSpeak();
          }
        });
        return;
      }

      startAudioClockSpeak();
    },
    [accent, activePersona.accent, activePersona.voice, speakingMsgId, speechRate, videoCallMode]
  );

  // Live conversation state
  const [sending, setSending] = useState(false);
  const [introTyping, setIntroTyping] = useState(false);
  const [replyTyping, setReplyTyping] = useState(false);
  const introRunIdRef = useRef(0);
  const cancelIntroSequence = useCallback(() => {
    introRunIdRef.current += 1;
    setIntroTyping(false);
    setReplyTyping(false);
    setIntroInProgress(false);
  }, []);
  const [recording, setRecording] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const recognizerRef = useRef<SpeechRecognizerHandle | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Audio & UX toggles
  const [autoSpeak, setAutoSpeak] = useState(defaultAutoSpeak);

  // Rolling N+1 audio preload for curated 10-turn Read-Aloud scripts
  useEffect(() => {
    if (!autoSpeak || !presetScriptStatus || presetScriptStatus.isCompleted || !activePresetScenario) {
      return;
    }
    const nextTurn = activePresetScenario.script[presetScriptStatus.completedTurns + 1];
    if (nextTurn?.ai) {
      void preloadEnglish(nextTurn.ai, activePersona.accent || accent, 4500, activePersona.voice);
    }
  }, [accent, activePersona.accent, activePersona.voice, activePresetScenario, autoSpeak, presetScriptStatus]);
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
    cancelIntroSequence();
    stopSpeaking();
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

  // Load today's vocabulary candidates strictly following daily goal & studied count:
  // 1) studied >= goal -> show all studied today (preselect first 6)
  // 2) 0 < studied < goal -> show studied + remaining pending up to goal (auto-check the studied ones!)
  // 3) studied === 0 -> show pending up to goal (preselect first 6)
  useEffect(() => {
    if (activeSession || creatorMode !== "vocab") return;
    let cancelled = false;
    void (async () => {
      try {
        const [setRes, studiedRes, queueRes] = await Promise.all([
          apiFetch("/api/settings"),
          apiFetch("/api/vocab?status=today&wordbookId=active"),
          apiFetch("/api/vocab?mode=today_queue&wordbookId=active"),
        ]);
        const setData = (await setRes.json()) as { settings?: { dailyWordGoal?: number } };
        const studiedData = (await studiedRes.json()) as {
          words?: Array<{ id: number; word: string; meaningZh?: string; band?: string }>;
        };
        const queueData = (await queueRes.json()) as {
          words?: Array<{ id: number; word: string; meaningZh?: string; band?: string }>;
        };
        if (cancelled) return;

        const dailyGoal = Math.max(1, setData.settings?.dailyWordGoal ?? 10);
        const studied = (studiedData.words ?? []).map((w) => ({ ...w, studied: true }));
        const studiedSet = new Set(studied.map((w) => w.word.toLowerCase()));
        const pending = (queueData.words ?? [])
          .filter((w) => !studiedSet.has(w.word.toLowerCase()))
          .map((w) => ({ ...w, studied: false }));

        let finalList: Array<{ id: number; word: string; meaningZh?: string; band?: string; studied?: boolean }> = [];
        let defaultSelected: string[] = [];
        let hint = "";

        if (studied.length >= dailyGoal) {
          finalList = studied;
          defaultSelected = studied.slice(0, 6).map((w) => w.word);
          hint = `今日已学 ${studied.length} 词`;
        } else if (studied.length > 0) {
          finalList = [...studied, ...pending].slice(0, dailyGoal);
          defaultSelected = studied.slice(0, 8).map((w) => w.word);
          hint = `今日已学 ${studied.length} / ${dailyGoal}（已自动勾选已学词）`;
        } else {
          finalList = pending.slice(0, dailyGoal);
          defaultSelected = finalList.slice(0, 6).map((w) => w.word);
          hint = `今日尚未打卡，展示今日待学 ${finalList.length} 词`;
        }

        setTodayCandidateWords(finalList);
        setVocabPickerHint(hint);
        setSelectedVocabWords((prev) => (prev.length > 0 ? prev : defaultSelected));
      } catch {
        // ignore
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeSession, creatorMode]);

  const minVocabCefr = useMemo(() => {
    if (creatorMode !== "vocab") return "A1-A2";
    const picked = todayCandidateWords.filter((w) => selectedVocabWords.includes(w.word));
    return inferMinCefrForWords(picked.length > 0 ? picked : todayCandidateWords.slice(0, 6));
  }, [creatorMode, selectedVocabWords, todayCandidateWords]);

  // Debounced dictionary search for the inline "+ 添加词汇" pill (strictly real dictionary words)
  useEffect(() => {
    const q = customVocabInput.trim();
    if (!addingVocabOpen || q.length < 1) {
      setDictSuggestions([]);
      return;
    }
    let cancelled = false;
    const timer = setTimeout(() => {
      void apiFetch(`/api/dict/search?q=${encodeURIComponent(q)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { entries?: Array<{ word: string; translation?: string }> } | null) => {
          if (!cancelled) {
            setDictSuggestions((d?.entries ?? []).slice(0, 6));
          }
        })
        .catch(() => {});
    }, 140);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [addingVocabOpen, customVocabInput]);

  // Auto-raise CEFR level when switching to Vocab Activation if current level is below the word floor
  useEffect(() => {
    if (creatorMode === "vocab" && getCefrRank(cefrLevel) < getCefrRank(minVocabCefr)) {
      setCefrLevel(minVocabCefr);
    }
  }, [cefrLevel, creatorMode, minVocabCefr]);

  const createNewSession = useCallback(
    async (opts: {
      mode: SpeakingMode;
      topic?: string;
      targetWords?: string[];
      articleId?: number | null;
      articleTitle?: string;
    }) => {
      setCreating(true);
      setPrepStage({
        progress: 28,
        label:
          opts.mode === "daily_vocab"
            ? `${activePersona.name} 正在根据所选词汇定制专属场景...`
            : `${activePersona.name} 正在准备对话场景与开场白...`,
      });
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
        const allMsgs = data.messages ?? [];
        const greetingMsg = allMsgs[0];
        const openerMsg = allMsgs[1];
        const voiceAccent = activePersona.accent || accent;

        // Kick off full in-memory Blob TTS preloading for BOTH greeting and topic opener in parallel
        const greetingReady =
          autoSpeak && greetingMsg?.content
            ? preloadEnglish(greetingMsg.content, voiceAccent, 4500, activePersona.voice)
            : Promise.resolve(false);
        const openerReady =
          autoSpeak && openerMsg?.content
            ? preloadEnglish(openerMsg.content, voiceAccent, 4500, activePersona.voice)
            : Promise.resolve(false);

        setPrepStage({ progress: 100, label: "准备就绪" });
        cancelIntroSequence();
        const runId = ++introRunIdRef.current;

        // Enter the conversation stage immediately with an empty message list
        setSessions((prev) => [data.session!, ...prev]);
        setActiveSession(data.session);
        setMessages([]);
        setCustomTopic("");
        setNoKeyPendingText(null);
        setCreating(false);
        setPrepStage(null);

        if (!greetingMsg) return;
        setIntroInProgress(true);

        const waitMs = (ms: number) =>
          new Promise<void>((resolve) => setTimeout(resolve, ms));

        // Stage 1: Show typing indicator while greeting MP3 Blob finishes downloading
        setIntroTyping(true);
        await Promise.all([waitMs(420), greetingReady]);
        if (introRunIdRef.current !== runId) return;

        setIntroTyping(false);
        setMessages([greetingMsg]);

        if (autoSpeak && greetingMsg.content) {
          await new Promise<void>((resolve) => {
            const safetyTimer = setTimeout(resolve, 6500);
            speakWithSync(greetingMsg.id, greetingMsg.content, () => {
              clearTimeout(safetyTimer);
              resolve();
            });
          });
        } else {
          await waitMs(580);
        }
        if (introRunIdRef.current !== runId) return;

        // Stage 2: Brief natural pause + typing indicator, then reveal topic opener with 0ms audio start
        if (openerMsg) {
          setIntroTyping(true);
          await Promise.all([waitMs(480), openerReady]);
          if (introRunIdRef.current !== runId) return;

          setIntroTyping(false);
          setMessages([greetingMsg, openerMsg]);
          setIntroInProgress(false);

          if (autoSpeak && openerMsg.content) {
            speakWithSync(openerMsg.id, openerMsg.content);
          }
        } else {
          setIntroInProgress(false);
        }
      } finally {
        setCreating(false);
        setPrepStage(null);
      }
    },
    [accent, activePersona.accent, activePersona.name, autoSpeak, cancelIntroSequence, cefrLevel, personaId, practiceMode, pushToast, speakWithSync]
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
    const raf = window.requestAnimationFrame(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [messages, sending, introTyping, replyTyping, pronByMsgId]);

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
  const usedVoiceForDraftRef = useRef(false);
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
    usedVoiceForDraftRef.current = true;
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
    cancelIntroSequence();

    // In-place retry flow for a specific user message in Read-Aloud mode
    const retryTarget = retryingTargetRef.current;
    if (retryTarget && activeSession) {
      if (recording) {
        recognizerRef.current?.stop();
        stopMediaRecorder();
        setRecording(false);
      }
      setDraft("");
      retryingTargetRef.current = null;
      setRetryingTarget(null);

      // Give MediaRecorder a brief tick to flush final blob chunk
      setTimeout(() => {
        const blob = pendingAudioBlobRef.current;
        if (blob && blob.size > 0) {
          const localUrl = URL.createObjectURL(blob);
          setMessages((prev) =>
            prev.map((m) => (m.id === retryTarget.msgId ? { ...m, audioUrl: localUrl } : m))
          );
          const fd = new FormData();
          fd.append("messageId", String(retryTarget.msgId));
          fd.append("audio", blob, `turn-${retryTarget.msgId}.webm`);
          void apiFetch("/api/speaking/audio", { method: "POST", body: fd })
            .then((r) => (r.ok ? r.json() : null))
            .then((aData: { audioUrl?: string } | null) => {
              if (aData?.audioUrl) {
                URL.revokeObjectURL(localUrl);
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === retryTarget.msgId ? { ...m, audioUrl: aData.audioUrl } : m
                  )
                );
              }
            })
            .catch(() => {});
        }
        void (async () => {
          const audioBase64 = blob ? await blobToWavBase64(blob) : null;
          const r = await apiFetch("/api/speaking/pronunciation", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              refText: retryTarget.refText,
              transcript: content,
              ...(audioBase64 ? { audioBase64, voiceFileType: 2 } : {}),
            }),
          });
          const pData = (r.ok ? await r.json() : null) as { result?: PronunciationResult } | null;
          if (pData?.result) {
            setPronResult(pData.result);
            setPronByMsgId((prev) => ({ ...prev, [retryTarget.msgId]: pData.result! }));
            pushToast(`重读完成 · 发音总分 ${pData.result.overallScore}`, "success");
          }
        })().catch(() => {});
      }, 220);
      return;
    }

    if (recording) {
      recognizerRef.current?.stop();
      stopMediaRecorder();
      setRecording(false);
    }

    setSending(true);
    setNoKeyPendingText(null);
    const isVoiceTurn = usedVoiceForDraftRef.current || Boolean(pendingAudioBlobRef.current);
    usedVoiceForDraftRef.current = false;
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
        const replyRunId = ++introRunIdRef.current;

        // 1. Show user's message immediately, keep AI behind TypingIndicatorBubble until audio is 100% ready
        setMessages((prev) => [...prev, sentUserMsg]);
        setExpandedCards((prev) => ({ ...prev, [sentUserMsg.id]: true }));
        setDraft("");
        setReplyTyping(true);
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

        // Only score pronunciation when the user actually SPOKE via mic (never for typed text!)
        // AND their speech reasonably matches the practice prompt (so free replies aren't overwritten).
        if (isVoiceTurn && practiceMode === "practice" && pendingGhostReply?.en) {
          const toWordSet = (s: string) =>
            new Set(
              s
                .toLowerCase()
                .replace(/[^a-z0-9'\s]/g, " ")
                .split(/\s+/)
                .filter((w) => w.length > 0)
            );
          const refSet = toWordSet(pendingGhostReply.en);
          const spokenSet = toWordSet(content);
          let overlap = 0;
          for (const w of spokenSet) {
            if (refSet.has(w)) overlap++;
          }
          const overlapRatio =
            Math.max(1, Math.min(refSet.size, spokenSet.size)) > 0
              ? overlap / Math.max(1, Math.min(refSet.size, spokenSet.size))
              : 0;

          if (overlapRatio >= 0.35) {
            const recordedBlob = pendingAudioBlobRef.current;
            void (async () => {
              const audioBase64 = recordedBlob
                ? await blobToWavBase64(recordedBlob)
                : null;
              const r = await apiFetch("/api/speaking/pronunciation", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  refText: pendingGhostReply.en,
                  transcript: content,
                  ...(audioBase64 ? { audioBase64, voiceFileType: 2 } : {}),
                }),
              });
              const pData = (r.ok ? await r.json() : null) as {
                result?: PronunciationResult;
              } | null;
              if (pData?.result) {
                setPronResult(pData.result);
                setPronByMsgId((prev) => ({
                  ...prev,
                  [sentUserMsg.id]: pData.result!,
                }));
              }
            })().catch(() => {});
          }
        }

        const hits = data.userMessage.feedback?.usedTargetWords ?? [];
        if (hits.length > 0) {
          pushToast(`太棒了！激活今日词汇：${hits.join(", ")}`, "success");
        }

        // 2. Wait for natural breathing pause (520ms) + full in-memory MP3 Blob preload before revealing AI bubble
        const voiceAccent = activePersona.accent || accent;
        const minBreath = new Promise<void>((r) => setTimeout(r, 520));
        const audioReady =
          autoSpeak && assistantMsg.content
            ? preloadEnglish(assistantMsg.content, voiceAccent, 4500, activePersona.voice)
            : Promise.resolve(false);

        await Promise.all([minBreath, audioReady]);
        if (introRunIdRef.current !== replyRunId) return;

        setReplyTyping(false);
        setMessages((prev) => [...prev, assistantMsg]);
        if (autoSpeak && assistantMsg.content) {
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
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                        marginTop: 4,
                        paddingLeft: 30,
                        fontSize: 10.5,
                        color: "var(--ink-muted)",
                      }}
                    >
                      <span
                        style={{
                          padding: "1px 6px",
                          borderRadius: 999,
                          background:
                            s.practiceMode === "free"
                              ? "rgba(16, 18, 20, 0.06)"
                              : "var(--accent-soft)",
                          color:
                            s.practiceMode === "free"
                              ? "var(--ink-secondary)"
                              : "var(--accent-text)",
                          fontWeight: 600,
                        }}
                      >
                        {s.practiceMode === "free" ? "自主表达" : "跟读模式"}
                      </span>
                      {s.cefrLevel && <span>{s.cefrLevel}</span>}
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
                cancelIntroSequence();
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
                <>
                  <span
                    className="tag"
                    style={{
                      fontWeight: 700,
                      fontSize: 11.5,
                      background: "var(--bg-subtle)",
                      color: "var(--ink-secondary)",
                      border: "1px solid var(--border-subtle)",
                      flexShrink: 0,
                    }}
                    title={`当前对话等级：${cefrLevel}`}
                  >
                    {cefrLevel}
                  </span>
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
                </>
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
              {creating && prepStage ? (
                <motion.div
                  key="prep-loader"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 18,
                    padding: 32,
                  }}
                >
                  <div style={{ position: "relative" }}>
                    <motion.div
                      animate={{ scale: [1, 1.18, 1], opacity: [0.35, 0.08, 0.35] }}
                      transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
                      style={{
                        position: "absolute",
                        inset: -10,
                        borderRadius: 999,
                        background: "var(--accent)",
                      }}
                    />
                    <img
                      src={activePersona.avatarUrl}
                      alt={activePersona.name}
                      style={{
                        position: "relative",
                        width: 72,
                        height: 72,
                        borderRadius: 999,
                        objectFit: "cover",
                        objectPosition: "center 20%",
                        border: "2.5px solid #fff",
                        boxShadow: "0 10px 28px rgba(15, 23, 42, 0.14)",
                      }}
                    />
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 15, fontWeight: 750, color: "var(--ink-primary)" }}>
                      {prepStage.label}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--ink-muted)", marginTop: 4 }}>
                      {cefrLevel} · {practiceMode === "practice" ? "跟读模式" : "自主表达"}
                    </div>
                  </div>
                  <div
                    style={{
                      width: 240,
                      height: 4,
                      borderRadius: 999,
                      background: "var(--bg-subtle)",
                      overflow: "hidden",
                    }}
                  >
                    <motion.div
                      animate={{ width: `${prepStage.progress}%` }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      style={{
                        height: "100%",
                        borderRadius: 999,
                        background: "var(--accent)",
                      }}
                    />
                  </div>
                </motion.div>
              ) : (
              <motion.div
                key="new-chat-canvas"
                initial={{ opacity: 0, y: 12, scale: 0.988 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "24px 24px",
                  textAlign: "center",
                  gap: 15,
                  overflowY: "auto",
                }}
              >
                {/* Mode Segmented Switch: Scenario Chat vs Vocab Activation */}
                <div
                  style={{
                    display: "inline-flex",
                    padding: 4,
                    borderRadius: 999,
                    background: "var(--bg-subtle)",
                    border: "1px solid var(--border-subtle)",
                    gap: 2,
                  }}
                >
                  {(
                    [
                      { id: "scenario" as const, label: "场景对话" },
                      { id: "vocab" as const, label: "词汇激活" },
                    ]
                  ).map((tab) => {
                    const active = creatorMode === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setCreatorMode(tab.id)}
                        style={{
                          position: "relative",
                          border: "none",
                          background: "transparent",
                          padding: "6px 18px",
                          borderRadius: 999,
                          fontSize: 13,
                          fontWeight: active ? 750 : 600,
                          color: active ? "var(--ink-primary)" : "var(--ink-muted)",
                          cursor: "pointer",
                        }}
                      >
                        {active && (
                          <motion.span
                            layoutId="speaking-creator-mode-pill"
                            transition={{ type: "spring", stiffness: 520, damping: 34 }}
                            style={{
                              position: "absolute",
                              inset: 0,
                              borderRadius: 999,
                              background: "#fff",
                              boxShadow: "0 1px 4px rgba(15, 23, 42, 0.08)",
                              zIndex: 0,
                            }}
                          />
                        )}
                        <span style={{ position: "relative", zIndex: 1 }}>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
                <div>
                  <h2 style={{ fontSize: 19, fontWeight: 800, letterSpacing: "-0.02em" }}>
                    {creatorMode === "scenario" ? "今天想聊点什么？" : "用今日词汇开启真实对话"}
                  </h2>
                  <p style={{ color: "var(--ink-secondary)", maxWidth: 460, fontSize: 13, marginTop: 4 }}>
                    {creatorMode === "scenario"
                      ? "选择外教、等级与场景，纯粹练习自然口语。"
                      : "勾选想练的词汇，AI 将自动为你定制最贴合的对话场景。"}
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
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center", maxWidth: 660 }}>
                  {CEFR_LEVELS.map((lvl) => {
                    const lockedByVocab =
                      creatorMode === "vocab" && lvl.rank < getCefrRank(minVocabCefr);
                    return (
                      <button
                        key={lvl.value}
                        type="button"
                        disabled={lockedByVocab}
                        title={
                          lockedByVocab
                            ? `所选词汇难度较高，最低需选择 ${minVocabCefr}`
                            : lvl.desc
                        }
                        className={`filter-pill ${cefrLevel === lvl.value ? "active" : ""}`}
                        style={lockedByVocab ? { opacity: 0.38, cursor: "not-allowed" } : undefined}
                        onClick={() => {
                          setCefrLevel(lvl.value);
                          if (selectedScenarioId !== FREE_CHAT_SCENARIO_ID) {
                            const nextFirst = getScenariosByCefr(lvl.value)[0];
                            if (nextFirst) setSelectedScenarioId(nextFirst.id);
                          }
                        }}
                      >
                        {lvl.shortLabel}
                      </button>
                    );
                  })}
                  <span style={{ width: 1, background: "var(--border-subtle)", margin: "0 4px" }} />
                  <button
                    type="button"
                    className={`filter-pill ${practiceMode === "practice" ? "active" : ""}`}
                    onClick={() => setPracticeMode("practice")}
                  >
                    跟读模式
                  </button>
                  <button
                    type="button"
                    className={`filter-pill ${practiceMode === "free" ? "active" : ""}`}
                    onClick={() => setPracticeMode("free")}
                  >
                    自主表达
                  </button>
                </div>

                <AnimatePresence mode="wait">
                  {creatorMode === "scenario" ? (
                    /* Curated CEFR-level Scenario Cards (2 presets + 1 Free Chat) */
                    <motion.div
                      key={`creator-scenario-panel-${cefrLevel}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(185px, 1fr))",
                        gap: 10,
                        width: "100%",
                        maxWidth: 660,
                        marginTop: 4,
                      }}
                    >
                      {visibleScenarios.map((sc, scIdx) => {
                        const isPicked = selectedScenarioId === sc.id;
                        return (
                          <motion.button
                            key={sc.id}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.22, delay: scIdx * 0.035, ease: [0.22, 1, 0.36, 1] }}
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.98 }}
                            type="button"
                            disabled={creating}
                            onClick={() => setSelectedScenarioId(sc.id)}
                            style={{
                              padding: "13px 15px",
                              borderRadius: 14,
                              textAlign: "left",
                              background: isPicked ? "rgba(0, 224, 101, 0.08)" : "var(--bg-subtle)",
                              border: isPicked
                                ? "1.5px solid var(--accent)"
                                : "1px solid var(--border-subtle)",
                              boxShadow: isPicked ? "0 4px 14px rgba(0, 224, 101, 0.14)" : "none",
                              cursor: "pointer",
                              transition: "background 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease",
                            }}
                          >
                            <div style={{ fontSize: 13.5, fontWeight: 750, color: "var(--ink-primary)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                              <span>{sc.title}</span>
                              {isPicked && <Check size={13} style={{ color: "var(--accent-text)", flexShrink: 0 }} />}
                            </div>
                            <div style={{ fontSize: 11.5, color: "var(--ink-muted)", marginTop: 4 }}>
                              {sc.subtitle}
                            </div>
                          </motion.button>
                        );
                      })}
                      {/* Fixed 3rd card: Free Chat (随心聊) */}
                      {(() => {
                        const isPicked = selectedScenarioId === FREE_CHAT_SCENARIO_ID;
                        return (
                          <motion.button
                            key={FREE_CHAT_SCENARIO_ID}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.22, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.98 }}
                            type="button"
                            disabled={creating}
                            onClick={() => setSelectedScenarioId(FREE_CHAT_SCENARIO_ID)}
                            style={{
                              padding: "13px 15px",
                              borderRadius: 14,
                              textAlign: "left",
                              background: isPicked ? "rgba(0, 224, 101, 0.08)" : "var(--bg-subtle)",
                              border: isPicked
                                ? "1.5px solid var(--accent)"
                                : "1px dashed var(--border-strong)",
                              boxShadow: isPicked ? "0 4px 14px rgba(0, 224, 101, 0.14)" : "none",
                              cursor: "pointer",
                              transition: "background 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease",
                            }}
                          >
                            <div style={{ fontSize: 13.5, fontWeight: 750, color: "var(--ink-primary)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                              <span>随心聊</span>
                              {isPicked && <Check size={13} style={{ color: "var(--accent-text)", flexShrink: 0 }} />}
                            </div>
                            <div style={{ fontSize: 11.5, color: "var(--ink-muted)", marginTop: 4 }}>
                              不限主题 · AI 实时陪聊
                            </div>
                          </motion.button>
                        );
                      })()}
                    </motion.div>
                  ) : (
                    /* Vocabulary Activation Picker with staggered reveal + custom word input */
                    <motion.div
                      key="creator-vocab-panel"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      style={{
                        width: "100%",
                        maxWidth: 660,
                        padding: "14px 16px",
                        borderRadius: 16,
                        background: "var(--bg-subtle)",
                        border: "1px solid var(--border-subtle)",
                        textAlign: "left",
                        display: "flex",
                        flexDirection: "column",
                        gap: 10,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                        <span style={{ fontSize: 12, fontWeight: 700, color: "var(--ink-secondary)" }}>
                          {vocabPickerHint} · 已选 {selectedVocabWords.length} / 8
                        </span>
                        {selectedVocabWords.length > 0 && (
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            style={{ fontSize: 11.5, padding: "2px 8px" }}
                            onClick={() => setSelectedVocabWords([])}
                          >
                            清空
                          </button>
                        )}
                      </div>
                      <div
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          gap: 6,
                          maxHeight: addingVocabOpen ? "none" : 116,
                          overflowY: addingVocabOpen ? "visible" : "auto",
                          paddingRight: 4,
                        }}
                      >
                        {todayCandidateWords.map((w, wIdx) => {
                          const picked = selectedVocabWords.includes(w.word);
                          return (
                            <motion.button
                              key={w.id}
                              initial={{ opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.18, delay: Math.min(wIdx * 0.02, 0.24) }}
                              type="button"
                              onClick={() => {
                                setSelectedVocabWords((prev) => {
                                  if (prev.includes(w.word)) return prev.filter((x) => x !== w.word);
                                  if (prev.length >= 8) {
                                    pushToast("单次对话最多选择 8 个目标词", "info");
                                    return prev;
                                  }
                                  return [...prev, w.word];
                                });
                              }}
                              className={`tag ${picked ? "tag-solid-accent" : ""}`}
                              style={{ cursor: "pointer", padding: "4px 10px", fontSize: 12.5 }}
                            >
                              {picked && <Check size={11} />}
                              {w.word}
                            </motion.button>
                          );
                        })}
                        {/* Show any manually added dictionary words not in todayCandidateWords */}
                        {selectedVocabWords
                          .filter((cw) => !todayCandidateWords.some((w) => w.word === cw))
                          .map((cw) => (
                            <button
                              key={`custom-${cw}`}
                              type="button"
                              onClick={() =>
                                setSelectedVocabWords((prev) => prev.filter((x) => x !== cw))
                              }
                              className="tag tag-solid-accent"
                              style={{ cursor: "pointer", padding: "4px 10px", fontSize: 12.5 }}
                            >
                              <Check size={11} />
                              {cw}
                            </button>
                          ))}

                        {/* Inline expanding "+ 添加词汇" pill with strict dictionary dropdown */}
                        <div style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
                          {!addingVocabOpen ? (
                            <button
                              type="button"
                              onClick={() => {
                                if (selectedVocabWords.length >= 8) {
                                  pushToast("单次对话最多选择 8 个目标词", "info");
                                  return;
                                }
                                setAddingVocabOpen(true);
                              }}
                              className="tag"
                              style={{
                                cursor: "pointer",
                                padding: "4px 10px",
                                fontSize: 12.5,
                                border: "1px dashed rgba(15, 23, 42, 0.16)",
                                background: "rgba(255, 255, 255, 0.78)",
                                color: "var(--ink-secondary)",
                              }}
                            >
                              <Plus size={12} /> 添加词汇
                            </button>
                          ) : (
                            <motion.div
                              initial={{ width: 92, opacity: 0.85 }}
                              animate={{ width: 170, opacity: 1 }}
                              transition={{ type: "spring", stiffness: 480, damping: 32 }}
                              style={{ position: "relative" }}
                            >
                              <input
                                autoFocus
                                value={customVocabInput}
                                onChange={(e) => setCustomVocabInput(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Escape") {
                                    setAddingVocabOpen(false);
                                    setCustomVocabInput("");
                                    setDictSuggestions([]);
                                  }
                                }}
                                onBlur={() => {
                                  setTimeout(() => {
                                    setAddingVocabOpen(false);
                                    setCustomVocabInput("");
                                    setDictSuggestions([]);
                                  }, 180);
                                }}
                                placeholder="输入英文查词..."
                                style={{
                                  width: "100%",
                                  height: 28,
                                  padding: "0 10px",
                                  borderRadius: 999,
                                  border: "1px solid rgba(26, 127, 90, 0.55)",
                                  background: "#fff",
                                  fontSize: 12.5,
                                  color: "var(--ink-primary)",
                                  outline: "none",
                                  boxShadow: "0 0 0 2px rgba(26, 127, 90, 0.08)",
                                }}
                              />
                              {dictSuggestions.length > 0 && (
                                <div
                                  style={{
                                    position: "absolute",
                                    top: "calc(100% + 6px)",
                                    left: 0,
                                    width: 240,
                                    background: "rgba(255, 255, 255, 0.96)",
                                    backdropFilter: "blur(16px)",
                                    border: "1px solid var(--border-subtle)",
                                    borderRadius: 12,
                                    boxShadow: "0 12px 28px rgba(15, 23, 42, 0.12)",
                                    padding: 4,
                                    zIndex: 40,
                                    maxHeight: 190,
                                    overflowY: "auto",
                                  }}
                                >
                                  {dictSuggestions.map((item) => (
                                    <button
                                      key={item.word}
                                      type="button"
                                      onMouseDown={(e) => {
                                        e.preventDefault();
                                        if (selectedVocabWords.length >= 8) {
                                          pushToast("单次对话最多选择 8 个目标词", "info");
                                          return;
                                        }
                                        if (!selectedVocabWords.some((w) => w.toLowerCase() === item.word.toLowerCase())) {
                                          setSelectedVocabWords((prev) => [...prev, item.word]);
                                        }
                                        setAddingVocabOpen(false);
                                        setCustomVocabInput("");
                                        setDictSuggestions([]);
                                      }}
                                      style={{
                                        width: "100%",
                                        border: "none",
                                        background: "transparent",
                                        borderRadius: 8,
                                        padding: "6px 8px",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        gap: 8,
                                        textAlign: "left",
                                        cursor: "pointer",
                                      }}
                                      onMouseEnter={(e) => {
                                        e.currentTarget.style.background = "var(--bg-subtle)";
                                      }}
                                      onMouseLeave={(e) => {
                                        e.currentTarget.style.background = "transparent";
                                      }}
                                    >
                                      <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--ink-primary)" }}>
                                        {item.word}
                                      </span>
                                      <span
                                        style={{
                                          fontSize: 11,
                                          color: "var(--ink-muted)",
                                          whiteSpace: "nowrap",
                                          overflow: "hidden",
                                          textOverflow: "ellipsis",
                                          maxWidth: 130,
                                        }}
                                      >
                                        {(item.translation ?? "").split("\n")[0]}
                                      </span>
                                    </button>
                                  ))}
                                </div>
                              )}
                            </motion.div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Flagship Primary CTA — Obsidian + Electric Vivid Green */}
                <VerbaActionButton
                  label={
                    creatorMode === "scenario"
                      ? "开始场景对话"
                      : selectedVocabWords.length > 0
                        ? `用 ${selectedVocabWords.length} 个词开始对话`
                        : "选择词汇后开始"
                  }
                  labelKey={
                    creatorMode === "scenario"
                      ? "scenario"
                      : `vocab-${selectedVocabWords.length}`
                  }
                  loading={creating}
                  loadingLabel="正在准备对话…"
                  disabled={
                    creatorMode === "vocab" && selectedVocabWords.length === 0
                  }
                  onClick={() => {
                    if (creatorMode === "scenario") {
                      if (selectedScenarioId === FREE_CHAT_SCENARIO_ID) {
                        void createNewSession({
                          mode: "free",
                          topic: FREE_CHAT_TOPIC,
                          targetWords: [],
                        });
                      } else {
                        const picked =
                          getScenarioById(selectedScenarioId) ??
                          visibleScenarios[0] ??
                          SPEAKING_SCENARIOS[0];
                        void createNewSession({
                          mode: "free",
                          topic: picked.topic,
                          targetWords: [],
                        });
                      }
                    } else {
                      void createNewSession({
                        mode: "daily_vocab",
                        targetWords: selectedVocabWords,
                      });
                    }
                  }}
                />
              </motion.div>
              )}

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
              {/* Target Words Activation Strip (only in vocab activation mode with target words) */}
              {activeSession.mode === "daily_vocab" && activeSession.targetWords.length > 0 && (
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
                    layout="position"
                    data-word-lookup="true"
                    initial={{ opacity: 0, y: 10, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ type: "spring", stiffness: 360, damping: 32, mass: 0.85 }}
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
                            <>
                              <Square size={11} fill="currentColor" />
                              <span>停止朗读</span>
                            </>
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
                                  const slow = w.status === "missing" || w.status === "poor" || w.status === "fair";
                                  speakEnglish(w.word, {
                                    accent: activePersona.accent || accent,
                                    rate: slow ? 0.85 : speechRate,
                                  });
                                }}
                                title={
                                  w.status === "missing" || w.status === "poor"
                                    ? `读音偏弱/漏读 (${w.accuracy}分)，点击听慢速示范`
                                    : w.status === "fair"
                                      ? `发音略含糊 (${w.accuracy}分)，点击听慢速示范`
                                      : `发音准确 (${w.accuracy}分)，点击听示范`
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
                                      : w.status === "fair"
                                        ? "underline dotted #d97706"
                                        : "none",
                                  cursor: "pointer",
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
                              borderTop: "1px solid var(--border-subtle)",
                              fontSize: 11,
                              color: "var(--ink-secondary)",
                              display: "flex",
                              alignItems: "center",
                              flexWrap: "wrap",
                              gap: 10,
                            }}
                          >
                            <span style={{ fontWeight: 700, color: "var(--ink-primary)" }}>
                              总分 {pronByMsgId[msg.id].overallScore}
                            </span>
                            <span>准确 {pronByMsgId[msg.id].accuracyScore}</span>
                            <span>流利 {pronByMsgId[msg.id].fluencyScore}</span>
                            <span>完整 {pronByMsgId[msg.id].completenessScore}</span>
                            <span
                              style={{
                                marginLeft: "auto",
                                fontSize: 10.5,
                                color:
                                  pronByMsgId[msg.id].engine === "tencent_soe"
                                    ? "var(--accent-text)"
                                    : "var(--ink-muted)",
                              }}
                            >
                              {pronByMsgId[msg.id].engine === "tencent_soe"
                                ? "腾讯云声学评测"
                                : "本地对齐"}
                            </span>
                          </div>
                          {/* Phoneme-level mouth/tongue coaching tips */}
                          {(pronByMsgId[msg.id].phonemeTips?.length ?? 0) > 0 && (
                            <div
                              style={{
                                marginTop: 7,
                                paddingTop: 6,
                                borderTop: "1px dashed var(--border-subtle)",
                                display: "flex",
                                flexDirection: "column",
                                gap: 4,
                              }}
                            >
                              {pronByMsgId[msg.id].phonemeTips!.map((pt, pIdx) => (
                                <div
                                  key={pIdx}
                                  style={{
                                    fontSize: 11.5,
                                    color: "var(--ink-secondary)",
                                    display: "flex",
                                    alignItems: "baseline",
                                    gap: 6,
                                    lineHeight: 1.45,
                                  }}
                                >
                                  <span style={{ fontWeight: 700, color: "#dc2626", flexShrink: 0 }}>
                                    {pt.word} /{pt.phone}/
                                  </span>
                                  <span>{pt.tip}</span>
                                </div>
                              ))}
                            </div>
                          )}
                          {/* Clickable Native Linking Demo Pills */}
                          {(pronByMsgId[msg.id].linkingTips?.length ?? 0) > 0 && (
                            <div
                              style={{
                                marginTop: 7,
                                paddingTop: 6,
                                borderTop: "1px dashed var(--border-subtle)",
                                display: "flex",
                                flexDirection: "column",
                                gap: 5,
                              }}
                            >
                              <div style={{ fontSize: 11, fontWeight: 700, color: "var(--ink-secondary)" }}>
                                连读示范
                              </div>
                              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                                {pronByMsgId[msg.id].linkingTips!.map((lt, lIdx) => (
                                  <button
                                    key={lIdx}
                                    type="button"
                                    title={lt.hint}
                                    onClick={() =>
                                      speakEnglish(lt.phrase, {
                                        accent: activePersona.accent || accent,
                                        voice: activePersona.voice,
                                        rate: 0.9,
                                      })
                                    }
                                    style={{
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: 5,
                                      padding: "3px 9px",
                                      borderRadius: 999,
                                      background: "var(--accent-soft)",
                                      color: "var(--accent-ink)",
                                      border: "1px solid rgba(0, 224, 101, 0.3)",
                                      fontSize: 11.5,
                                      fontWeight: 650,
                                      cursor: "pointer",
                                    }}
                                  >
                                    <Volume2 size={11} />
                                    <span>{lt.phrase}</span>
                                  </button>
                                ))}
                              </div>
                              <div style={{ fontSize: 11, color: "var(--ink-muted)" }}>
                                {pronByMsgId[msg.id].linkingTips![0].hint}
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div>{msg.content}</div>
                      )}

                      {msg.role === "user" && (
                        <div
                          style={{
                            marginTop: 7,
                            display: "flex",
                            justifyContent: "flex-end",
                            flexWrap: "wrap",
                            gap: 6,
                          }}
                        >
                          {(() => {
                            const refSentence =
                              pronByMsgId[msg.id]?.words?.length
                                ? pronByMsgId[msg.id].words.map((w) => w.word).join(" ")
                                : msg.content;
                            const isRetryingThis = retryingTarget?.msgId === msg.id;
                            return (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    speakEnglish(refSentence, {
                                      accent: activePersona.accent || accent,
                                      voice: activePersona.voice,
                                      rate: speechRate,
                                    })
                                  }
                                  style={{
                                    border: "1px solid var(--border-default)",
                                    background: "#fff",
                                    color: "var(--ink-secondary)",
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
                                  <Volume2 size={11} /> 听标准读法
                                </button>
                                {msg.audioUrl && (
                                  <button
                                    type="button"
                                    onClick={() => togglePlayUserAudio(msg.id, msg.audioUrl!)}
                                    style={{
                                      border: "1px solid var(--border-default)",
                                      background:
                                        playingUserAudioId === msg.id ? "var(--accent)" : "#fff",
                                      color:
                                        playingUserAudioId === msg.id
                                          ? "var(--accent-ink)"
                                          : "var(--ink-secondary)",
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
                                )}
                                {practiceMode === "practice" && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (isRetryingThis) {
                                        retryingTargetRef.current = null;
                                        setRetryingTarget(null);
                                        if (recording) handleToggleMic();
                                      } else {
                                        const target = { msgId: msg.id, refText: refSentence };
                                        retryingTargetRef.current = target;
                                        setRetryingTarget(target);
                                        if (!recording) handleToggleMic();
                                      }
                                    }}
                                    style={{
                                      border: isRetryingThis
                                        ? "1px solid var(--accent)"
                                        : "1px solid var(--border-default)",
                                      background: isRetryingThis ? "var(--accent-soft)" : "#fff",
                                      color: isRetryingThis
                                        ? "var(--accent-ink)"
                                        : "var(--ink-secondary)",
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
                                    <Mic size={11} /> {isRetryingThis ? "取消重读" : "重新练习"}
                                  </button>
                                )}
                              </>
                            );
                          })()}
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

                    {/* Dual-Track Coach Feedback Card (hidden in Read-Aloud mode to focus on pronunciation) */}
                    {msg.role === "user" && msg.feedback && practiceMode !== "practice" && (
                      <CoachFeedbackCard
                        feedback={msg.feedback}
                        expanded={Boolean(expandedCards[msg.id])}
                        onToggle={() => toggleCoachCard(msg.id)}
                        onSpeak={(txt) => speakEnglish(txt, { accent, rate: speechRate })}
                      />
                    )}
                  </motion.div>
                ))}

                <AnimatePresence>
                  {(introTyping || sending || replyTyping) && (
                    <TypingIndicatorBubble
                      key="ai-typing-indicator"
                      name={activePersona.name}
                      avatarUrl={activePersona.avatarUrl}
                      caption={
                        sending && !isPresetReadAloudLocked
                          ? "正在思考回复…"
                          : "正在输入…"
                      }
                    />
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {presetScriptStatus?.isCompleted && !replyTyping && !sending && activeSession && (
                    <motion.div
                      key="script-complete-card"
                      initial={{ opacity: 0, y: 16, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ type: "spring", stiffness: 420, damping: 28 }}
                      style={{
                        alignSelf: "center",
                        width: "100%",
                        maxWidth: 460,
                        marginTop: 12,
                        padding: "20px 22px",
                        borderRadius: 18,
                        background: "rgba(255, 255, 255, 0.88)",
                        backdropFilter: "blur(18px)",
                        border: "1px solid rgba(0, 224, 101, 0.35)",
                        boxShadow:
                          "0 12px 32px -8px rgba(0, 224, 101, 0.18), 0 2px 8px rgba(16, 18, 20, 0.06)",
                        textAlign: "center",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 10,
                      }}
                    >
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 999,
                          background: "var(--accent-soft)",
                          color: "var(--accent-text)",
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Check size={20} strokeWidth={2.6} />
                      </div>
                      <div style={{ fontSize: 16, fontWeight: 800, color: "var(--ink-primary)" }}>
                        本场景 {presetScriptStatus.totalTurns} 轮跟读已完成
                      </div>
                      <div style={{ fontSize: 13, color: "var(--ink-secondary)" }}>
                        {(() => {
                          const scores = Object.values(pronByMsgId).map((p) => p.overallScore);
                          const avg = scores.length
                            ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
                            : null;
                          return avg !== null
                            ? `本场平均发音得分 ${avg} 分，表现很棒！点击下方完成并清理本场记录。`
                            : "你已顺利完成全部跟读轮次！点击下方完成并清理本场记录。";
                        })()}
                      </div>
                      <VerbaActionButton
                        label="完成并返回"
                        entranceDelay={0.05}
                        onClick={() => {
                          const doneId = activeSession.id;
                          cancelIntroSequence();
                          stopSpeaking();
                          void apiFetch(`/api/speaking/sessions/${doneId}`, {
                            method: "DELETE",
                          })
                            .then(() => {
                              setSessions((prev) => prev.filter((s) => s.id !== doneId));
                              setActiveSession(null);
                              setMessages([]);
                              setPronResult(null);
                              setPronByMsgId({});
                              onDataChanged?.();
                            })
                            .catch(() => {
                              setActiveSession(null);
                              setMessages([]);
                            });
                        }}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                <div ref={messagesEndRef} style={{ height: 48, flexShrink: 0 }} />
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
                              usedVoiceForDraftRef.current = true;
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
                  {isPresetReadAloudLocked ? (
                    <div
                      style={{
                        flex: 1,
                        fontSize: 14,
                        padding: "6px 0",
                        color: draft.trim() ? "var(--ink-primary)" : "var(--ink-muted)",
                        userSelect: "none",
                      }}
                    >
                      {draft.trim() || "点击右侧麦克风，照着上方参考句跟读…"}
                    </div>
                  ) : (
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
                  )}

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
