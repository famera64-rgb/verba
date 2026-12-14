"use client";
import { MessageField, WelcomeText } from "./ui/VerbaFields";
import { useModuleActive, useTaskTarget, useMediaBoundary } from "./TaskProvider";
import Image from "next/image";
import { LiveStudio } from "./LiveStudio";
import { WordSearch } from "./ui/WordSearch";
import {WordPicker} from "./ui/WordPicker";
import type {StudyPlan} from "@/lib/study";

import {useSpeakingFeedback} from "./useSpeakingFeedback";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUp,
  Briefcase,
  Check,
  ChevronDown,
  ChevronUp,
  Coffee,
  Compass,
  Loader2,
  MessageCircle,
  Mic,
  Pencil,
  Plane,
  Plus,
  Send,
  Sparkles,
  Square,
  Trash2,
  Users,
  Volume2,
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
  LIVE_PERSONAS,
  getLivePersona,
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
import { VerbaToggle } from "./ui/VerbaToggle";
import { VerbaAnimatedNumber, VerbaSegmented } from "./ui/VerbaMotion";
import { ActionError } from "./ui/VerbaConfirm";
import { useToast } from "./ToastProvider";
import { SpeakingReview } from "./SpeakingReview";
import { TypingIndicatorBubble } from "./ui/TypingIndicatorBubble";
import { VerbaActionButton } from "./ui/VerbaActionButton";

interface SpeakingStudioProps {
  plan?:StudyPlan;
  preview?: boolean;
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

export function SpeakingStudio({plan,
  preview = false,
  accent,
  speechRate,
  defaultAutoSpeak,
  pendingLaunch,
  onClearPendingLaunch,
  onDataChanged,
  onOpenSettings,
}: SpeakingStudioProps) {
  const reduce = useReducedMotion();
  const { pushToast, confirmAction } = useToast();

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
  const [newMode] = useState<SpeakingMode>("free");
  const [customTopic, setCustomTopic] = useState("");
  const [creating, setCreating] = useState(false);
  const [practiceTeacher, setPracticeTeacher] = useState(SPEAKING_PERSONAS[0].id);
  const [liveTeacher, setLiveTeacher] = useState(LIVE_PERSONAS[0].id);
  const [previewingPersonaId, setPreviewingPersonaId] = useState<string | null>(null);

  const [cefrLevel, setCefrLevel] = useState("B2");
  const [practiceMode, setPracticeMode] = useState<"practice" | "free" | "live">("practice");
  const [reviewing, setReviewing] = useState(false);
  const visible=useModuleActive("speaking");
  const isLive = practiceMode === "live";
  const personaId = isLive ? liveTeacher : practiceTeacher;
  const setPersonaId = isLive ? setLiveTeacher : setPracticeTeacher;
  const restoreTeacher = useCallback((session: SpeakingSession) => {
    if (session.practiceMode === "live") setLiveTeacher(getLivePersona(session.personaId).id);
    else setPracticeTeacher(getPersonaById(session.personaId).id);
    setCefrLevel(session.cefrLevel || "B2");
    setPracticeMode(session.practiceMode ?? "practice");
  }, []);
  const [creatorMode, setCreatorMode] = useState<"scenario" | "vocab">(preview ? "vocab" : "scenario");
  const todayCandidateWords=useMemo(()=>plan?.candidates??[],[plan]);
  const [customSelection, saveSelection] = useState<string[]>([]);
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
  const [prepStage, setPrepStage] = useState<{ progress: number; label: string } | null>(null);
  const [, setPronResult] = useState<PronunciationResult | null>(null);
  const [pronByMsgId, setPronByMsgId] = useState<Record<number, PronunciationResult>>({});
  const [retryingTarget, setRetryingTarget] = useState<{ msgId: number; refText: string } | null>(null);
  const retryingTargetRef = useRef<{ msgId: number; refText: string } | null>(null);
  const [simulatingRead, setSimulatingRead] = useState(false);
  const [ghostDockCollapsed, setGhostDockCollapsed] = useState(false);
  const activePersona = isLive ? getLivePersona(personaId) : getPersonaById(personaId);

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

  const [drafts, setDrafts] = useState<Record<string,string>>({});
  const draftKey=String(activeSession?.id ?? "new");
  const draft=drafts[draftKey] ?? "";
  const setDraft=(text:string)=>setDrafts(prev=>({...prev,[draftKey]:text}));
  const restoreDraft=(text:string)=>setDrafts(prev=>prev[draftKey]?prev:{...prev,[draftKey]:text});
  const owner=useRef(0);
  const releaseCaptureRef=useRef<(()=>void)|null>(null);
  const micRun=useRef(0);
  const capture=useRef(0);
  const epoch=useMediaBoundary(visible,releaseMedia);
  const canPlay=useCallback((ticket:number)=>epoch()===ticket && !document.hidden,[epoch]);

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

  const audioTurn=useRef(0)
  const [speakingMsgId, setSpeakingMsgId] = useState<number | null>(null);
  const [revealedWordCount, setRevealedWordCount] = useState<number>(9999);
  const revealTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);


  const speakWithSync = useCallback(
    (msgId: number, text: string, onFinished?: () => void) => {
      audioTurn.current++;
      const ticket=epoch();
      if(!visible || document.hidden)return;
      // Clicking again while this message is speaking stops playback immediately
      if (speakingMsgId === msgId) {
        stopSpeaking();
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
        if (finished || !canPlay(ticket)) return;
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

      startAudioClockSpeak();
    },
    [accent, activePersona.accent, activePersona.voice, speakingMsgId, speechRate, epoch, visible, canPlay]
  );

  // Live conversation state
  type FailedTurn = { id: number; recorded: Promise<Blob | null> | null; demo: boolean; reason: string };
  const [failure, setFailure] = useState<FailedTurn | null>(null);
  const nextDraftId = useRef(0);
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
  const [autoOverride,setAutoOverride]=useState<{base:boolean;value:boolean}|null>(null);
  const autoSpeak=autoOverride?.base===defaultAutoSpeak?autoOverride.value:defaultAutoSpeak;
  const autoSpeakRef = useRef(autoSpeak);
  useEffect(() => {
    if(!autoSpeak)audioTurn.current++;
    autoSpeakRef.current = autoSpeak;
  }, [autoSpeak]);

  // Early browser preload: warm up the selected preset scenario's first 2 turns before the user clicks Start
  useEffect(() => {
    if (activeSession || !autoSpeak || creatorMode !== "scenario") return;
    if (selectedScenarioId === FREE_CHAT_SCENARIO_ID) return;
    const sc = getScenarioById(selectedScenarioId);
    if (!sc) return;
    const voiceAccent = activePersona.accent || accent;
    if (sc.opener) {
      void preloadEnglish(sc.opener, voiceAccent, 4500, activePersona.voice);
    }
    if (sc.script[1]?.ai) {
      void preloadEnglish(sc.script[1].ai, voiceAccent, 4500, activePersona.voice);
    }
  }, [accent, activePersona.accent, activePersona.voice, activeSession, autoSpeak, creatorMode, selectedScenarioId]);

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
    const sync=()=>setSpeechSupported(isSpeechRecognitionSupported());
    window.addEventListener("focus",sync);
    const frame=requestAnimationFrame(sync);
    return () => {
      window.removeEventListener("focus",sync);cancelAnimationFrame(frame);
      recognizerRef.current?.stop();
      stopSpeaking();
    };
  }, []);

  const loadSessionDetail = useCallback(async (sessionId: number) => {
    const request=++owner.current;
    setFailure(null);
    releaseCaptureRef.current?.();
    cancelIntroSequence();
    stopSpeaking();
    const res = await apiFetch(`/api/speaking/sessions/${sessionId}`);
    const data = (await res.json()) as {
      session: SpeakingSession;
      messages: SpeakingMessage[];
    };
    if (request===owner.current && data.session) {
      setActiveSession(data.session);
      restoreTeacher(data.session);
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
  }, [cancelIntroSequence, restoreTeacher]);

  useTaskTarget("speaking",task=>{
    if(task.target)void loadSessionDetail(Number(task.target));
  });
  const consumed=useRef<typeof pendingLaunch>(null);
  const launching=useRef(preview || !!pendingLaunch);
  const fetchSessions = useCallback(async () => {

    try {
      const res = await apiFetch("/api/speaking/sessions");
      const data = (await res.json()) as { sessions: SpeakingSession[] };
      const list = data.sessions ?? [];
      setSessions(list);
      if (list.length > 0&&!launching.current && owner.current===0) {
        await loadSessionDetail(list[0].id);
      }
    } catch {
      pushToast("加载口语会话失败", "error");
    } finally {
      setLoading(false);
    }
  }, [loadSessionDetail, pushToast]);

  useEffect(() => {
    const controller=new AbortController();
    void Promise.resolve().then(()=>{if(!controller.signal.aborted)void fetchSessions()});
    return ()=>controller.abort();
  }, [fetchSessions]);

  const [manualDay,setManualDay]=useState("");
  const selectedVocabWords=manualDay===plan?.day?customSelection:todayCandidateWords.slice(0,6).map(w=>w.word);
  const setSelectedVocabWords=(v:React.SetStateAction<string[]>)=>{setManualDay(plan?.day??"");saveSelection(typeof v==="function"?v(selectedVocabWords):v)};
  const minVocabCefr = useMemo(() => {
    if (creatorMode !== "vocab") return "A1-A2";
    const picked = todayCandidateWords.filter((w) => selectedVocabWords.includes(w.word));
    return inferMinCefrForWords(picked);
  }, [creatorMode, selectedVocabWords, todayCandidateWords]);

  // Auto-raise CEFR level when switching to Vocab Activation if current level is below the word floor
  if (creatorMode==="vocab"&&!activeSession&&getCefrRank(cefrLevel)<getCefrRank(minVocabCefr))setCefrLevel(minVocabCefr);

  const createNewSession = useCallback(
    async (opts: {
      mode: SpeakingMode;
      topic?: string;
      targetWords?: string[];
      articleId?: number | null;
      articleTitle?: string;
    }) => {
      const request=++owner.current;
      setFailure(null);
      const ticket=epoch();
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
        if(request!==owner.current || !canPlay(ticket)){
          setSessions(prev=>[data.session!,...prev.filter(x=>x.id!==data.session!.id)]);
          return;
        }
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
        restoreTeacher(data.session);
        setMessages([]);
        setCustomTopic("");
        setNoKeyPendingText(null);
        setCreating(false);
        setPrepStage(null);

        if (!greetingMsg) return;
        setIntroInProgress(true);

        const waitMs = (ms: number) =>
          new Promise<void>((resolve) => setTimeout(resolve, ms));

        // Stage 1: Wait for greeting/opener MP3 Blob (0ms if already preloaded on welcome screen)
        setIntroTyping(true);
        const greetingOk = await greetingReady;
        if (introRunIdRef.current !== runId) return;

        setIntroTyping(false);
        setMessages([greetingMsg]);

        if (!openerMsg) {
          // Single-message preset scenario: enter immediately without generic self-intro
          setIntroInProgress(false);
          if (canPlay(ticket) && autoSpeakRef.current && greetingOk && greetingMsg.content) {
            speakWithSync(greetingMsg.id, greetingMsg.content);
          }
          return;
        }

        if (canPlay(ticket) && autoSpeakRef.current && greetingOk && greetingMsg.content) {
          await new Promise<void>((resolve) => {
            const safetyTimer = setTimeout(resolve, 6500);
            speakWithSync(greetingMsg.id, greetingMsg.content, () => {
              clearTimeout(safetyTimer);
              resolve();
            });
          });
        } else {
          await waitMs(280);
        }
        if (introRunIdRef.current !== runId) return;

        // Stage 2: Reveal topic opener once audio is ready (no artificial delay)
        setIntroTyping(true);
        const openerOk = await openerReady;
        if (introRunIdRef.current !== runId) return;

        setIntroTyping(false);
        setMessages([greetingMsg, openerMsg]);
        setIntroInProgress(false);

        if (canPlay(ticket) && autoSpeakRef.current && openerOk && openerMsg.content) {
          speakWithSync(openerMsg.id, openerMsg.content);
        }
      } finally {
        setCreating(false);
        setPrepStage(null);
      }
    },
    [epoch,canPlay,accent, activePersona.accent, activePersona.name,activePersona.voice, autoSpeak, cancelIntroSequence, cefrLevel, personaId, practiceMode, pushToast, speakWithSync, restoreTeacher]
  );

  // Handle cross-module launch (from Home or Reading Lab)
  useEffect(() => {
    if (pendingLaunch) {
      if(launching.current&&consumed.current===pendingLaunch)return;
      consumed.current=pendingLaunch;launching.current=true;
      const payload = pendingLaunch;
      onClearPendingLaunch?.();
      queueMicrotask(()=>{if(!payload.articleId&&payload.mode==="daily_vocab"){owner.current++;setFailure(null);setActiveSession(null);setCreatorMode("vocab");setManualDay("")}else void createNewSession(payload)});
    }
  }, [createNewSession, onClearPendingLaunch, pendingLaunch]);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [messages.length, sending, introTyping, replyTyping, pronByMsgId]);

  useSpeakingFeedback(visible,activeSession?.id,messages,setMessages)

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
  const recordingReady = useRef<Promise<Blob | null> | null>(null);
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
    capture.current++;
    const rec = mediaRecorderRef.current;
    if (rec && rec.state !== "inactive") {
      try {
        rec.stop();
      } catch {
        // ignore
      }
    }
    rec?.stream.getTracks().forEach(t=>t.stop());
    mediaRecorderRef.current = null;
  }, []);

  function releaseMedia(){
    audioTurn.current++;
    micRun.current++;
    voiceConsumedRef.current=true;
    if(voiceAutoSendTimerRef.current)clearTimeout(voiceAutoSendTimerRef.current);
    voiceAutoSendTimerRef.current=null;
    recognizerRef.current?.stop();
    recognizerRef.current=null;
    stopMediaRecorder();
    recordingReady.current=null;
    usedVoiceForDraftRef.current=false;
    setRecording(false);
    retryingTargetRef.current=null;
    setRetryingTarget(null);
    stopUserAudioPlayback();
    stopSpeaking();
    if(revealTimerRef.current)clearInterval(revealTimerRef.current);
    setRevealedWordCount(9999);
    setSpeakingMsgId(null);
  }
  React.useLayoutEffect(()=>{releaseCaptureRef.current=releaseMedia;});
  const startMediaRecorder = useCallback(() => {
    const attempt=++capture.current;
    recordingReady.current = null;
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      return;
    }
    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then((stream) => {
        if (attempt!==capture.current || document.hidden) {
          stream.getTracks().forEach(t=>t.stop());
          return;
        }
        try {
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
        const chunks: Blob[] = [];
        recordingReady.current = new Promise<Blob | null>((resolve) => {
          rec.ondataavailable = (ev) => {
            if (ev.data?.size) chunks.push(ev.data);
          };
          rec.onerror = () => {
            stream.getTracks().forEach(t => t.stop());
            resolve(null);
          };
          rec.onstop = () => {
            stream.getTracks().forEach(t => t.stop());
            resolve(chunks.length ? new Blob(chunks, {type: rec.mimeType || "audio/webm"}) : null);
          };
        });
        rec.start();
        } catch {
          recordingReady.current = null;
          mediaRecorderRef.current = null;
          stream.getTracks().forEach(t => t.stop());
        }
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
    audioTurn.current++;
    const generation=++micRun.current;
    startMediaRecorder();
    const scheduleAutoSend = (spoken: string) => {
      if (generation!==micRun.current || voiceConsumedRef.current || document.hidden) return;
      latestVoiceTextRef.current = spoken.trim();
      setDraft(spoken);
      if (voiceAutoSendTimerRef.current) {
        clearTimeout(voiceAutoSendTimerRef.current);
      }
      if (autoSendVoice && spoken.trim().length >= 2) {
        voiceAutoSendTimerRef.current = setTimeout(() => {
          if (generation!==micRun.current || voiceConsumedRef.current || document.hidden) return;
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
        if(generation!==micRun.current)return;
        stopMediaRecorder();
        pushToast(errMsg, "info");
        setRecording(false);
      },
      onEnd: () => {
        if(generation!==micRun.current)return;
        stopMediaRecorder();
        setRecording(false);
        recognizerRef.current = null;
      },
    });
    if (!handle) {
      stopMediaRecorder();
      setRecording(false);
    } else {
      recognizerRef.current = handle;
    }
  };

  const persistRecording = async (messageId:number, blob:Blob) => {
    const fd=new FormData();
    fd.append("messageId",String(messageId));
    fd.append("audio",blob,"recording");
    try {
      const response=await apiFetch("/api/speaking/audio",{method:"POST",body:fd});
      const data=await response.json() as {audioUrl?:string};
      if(!response.ok || !data.audioUrl)throw Error();
      setMessages(prev=>prev.map(m=>m.id===messageId?{...m,audioUrl:data.audioUrl}:m));
    } catch {
      pushToast("录音保存未确认，请在会话记录中核对。","error");
    }
  };

  const handleSendTurn = async (overrideText?: string, demoMode = false, retry?: FailedTurn) => {
    const content = (overrideText ?? draft).trim();
    if (!content || sending || !visible || document.hidden) return;
    const request = owner.current;
    const ticket = epoch();
    // Bind audio to this submission before any network or session change.
    const recordingId = micRun.current;
    const recorded = retry ? retry.recorded : recordingReady.current;
    if (!retry) recordingReady.current = null;
    const isVoiceTurn = usedVoiceForDraftRef.current || !!recorded;
    usedVoiceForDraftRef.current = false;
    voiceConsumedRef.current = true;
    if (voiceAutoSendTimerRef.current) clearTimeout(voiceAutoSendTimerRef.current);
    cancelIntroSequence();

    // In-place retry flow for a specific user message in Read-Aloud mode
    const retryTarget = retry ? null : retryingTargetRef.current;
    if (retryTarget && activeSession) {
      if (recording) {
        recognizerRef.current?.stop();
        stopMediaRecorder();
        setRecording(false);
      }
      setDraft("");
      retryingTargetRef.current = null;
      setRetryingTarget(null);

      const blob = await recorded;
      if (blob?.size) void persistRecording(retryTarget.msgId, blob);
      if (request !== owner.current) return;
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
      return;
    }

    if (recording) {
      recognizerRef.current?.stop();
      stopMediaRecorder();
      setRecording(false);
    }

    const playback = ++audioTurn.current;
    setSending(true);
    setNoKeyPendingText(null);

    if (!retry && (!overrideText || content === draft.trim())) setDraft("");

    const optimisticId = retry?.id ?? (activeSession ? --nextDraftId.current : 0);
    if (failure) {
      if (!retry) setMessages((list) => list.filter((m) => m.id !== failure.id));
      setFailure(null);
    }
    if (activeSession && optimisticId && !retry) {
      setMessages((prev) => [
        ...prev,
        {
          id: optimisticId,
          sessionId: activeSession.id,
          role: "user",
          content,
          createdAt: new Date().toISOString(),
        },
      ]);
    }
    const clearOptimistic = () => {
      if (optimisticId) {
        setMessages((prev) => prev.filter((m) => m.id !== optimisticId));
      }
    };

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
          restoreDraft(content);
          pushToast("创建对话失败", "error");
          return;
        }
        if (request !== owner.current) {
          restoreDraft(content);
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

      if (res.ok && data.userMessage && recorded) {
        const msgId = data.userMessage.id;
        void recorded.then((blob) => {
          if (blob?.size) void persistRecording(msgId, blob);
          else pushToast("未收到有效录音，本轮只保存文字。", "info");
        });
      }
      if (request !== owner.current) {
        if (!res.ok) restoreDraft(content);
        return;
      }
      if (!res.ok) {
        if (activeSession?.topic === FREE_CHAT_TOPIC && optimisticId) {
          if (data.code === "TASK_UNKNOWN" || data.code === "TASK_EXISTS") {
            clearOptimistic();
            pushToast("发送状态待确认，请先核对会话记录。", "info", {
              label: "查看记录",
              onClick: () => void loadSessionDetail(targetSession.id),
            });
          } else {
            setFailure({
              id: optimisticId,
              recorded,
              demo: demoMode || data.code === "NO_API_KEY",
              reason: data.error ?? "消息未发送",
            });
          }
          return;
        }
        clearOptimistic();
        if (recordingId === micRun.current && recorded) recordingReady.current = recorded;
        if (data.code === "NO_API_KEY") {
          restoreDraft(content);
          setNoKeyPendingText(content);
          pushToast("AI 服务暂未启用，可试用演示模式", "info", {
            label: "演示回复",
            onClick: () => {
              if (owner.current === request && canPlay(ticket)) void handleSendTurn(content, true);
            },
          });
        } else {
          restoreDraft(content);
          pushToast(data.error ?? "发送失败", "error", {
            label: "重试",
            onClick: () => {
              if (owner.current === request) void handleSendTurn(content, demoMode);
            },
          });
        }
        return;
      }

      if (data.userMessage && data.assistantMessage) {
        const sentUserMsg = data.userMessage;
        const assistantMsg = data.assistantMessage;
        const replyRunId = ++introRunIdRef.current;

        // 1. Replace optimistic user bubble with persisted DB message; keep AI behind typing indicator
        setActiveSession((s) => (s ? { ...s, review: null } : s));
        setMessages((prev) =>
          optimisticId && prev.some((m) => m.id === optimisticId)
            ? prev.map((m) => (m.id === optimisticId ? sentUserMsg : m))
            : [...prev, sentUserMsg],
        );
        setExpandedCards((prev) => ({ ...prev, [sentUserMsg.id]: !sentUserMsg.coachState }));
        setReplyTyping(true);
        onDataChanged();

        // Only score pronunciation when the user actually SPOKE via mic (never for typed text!)
        // AND their speech reasonably matches the practice prompt (so free replies aren't overwritten).
        if (isVoiceTurn && practiceMode === "practice" && pendingGhostReply?.en) {
          const toWordSet = (s: string) =>
            new Set(
              s
                .toLowerCase()
                .replace(/[^a-z0-9'\s]/g, " ")
                .split(/\s+/)
                .filter((w) => w.length > 0),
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
            void (async () => {
              const recordedBlob = await recorded;
              const audioBase64 = recordedBlob ? await blobToWavBase64(recordedBlob) : null;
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

        const freeChat = targetSession.topic === FREE_CHAT_TOPIC && targetSession.mode === "free";
        const voiceAccent = activePersona.accent || accent;
        const allowed = () =>
          playback === audioTurn.current &&
          owner.current === request &&
          canPlay(ticket) &&
          autoSpeakRef.current;
        const audio =
          allowed() && assistantMsg.content
            ? preloadEnglish(
                assistantMsg.content,
                voiceAccent,
                freeChat ? 1500 : 6000,
                activePersona.voice,
              ).catch(() => false)
            : Promise.resolve(false);
        const play = (ready: boolean) => {
          if (ready && allowed()) speakWithSync(assistantMsg.id, assistantMsg.content);
        };
        // Scripted dialogue keeps its synchronized reveal. Free chat never blocks input on TTS.
        const ready = freeChat ? false : await audio;
        if (introRunIdRef.current !== replyRunId) return;
        setReplyTyping(false);
        setMessages((prev) => [...prev, assistantMsg]);
        if (freeChat) void audio.then(play);
        else play(ready);
      }
    } catch {
      clearOptimistic();
      if (activeSession?.topic === FREE_CHAT_TOPIC) {
        pushToast("发送结果待确认，请查看会话记录。", "info", {
          label: "查看记录",
          onClick: () => void loadSessionDetail(activeSession.id),
        });
        return;
      }
      restoreDraft(content);
      pushToast("网络请求异常，请重试发送", "error", {
        label: "重试",
        onClick: () => {
          if (owner.current === request) void handleSendTurn(content, demoMode);
        },
      });
    } finally {
      setSending(false);
    }
  };
  const deleting = useRef(new Set<number>());
  const handleDeleteSession = async (id: number, completed = false) => {
    if (deleting.current.has(id)) throw new ActionError("正在删除，请稍候");
    const request = owner.current;
    deleting.current.add(id);
    try {
      const result = await apiFetch(`/api/speaking/sessions/${id}`, { method: "DELETE" });
      if (!result.ok || !(await result.json()).ok) throw new Error("Unconfirmed deletion");
      setSessions((prev) => prev.filter((s) => s.id !== id));
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[String(id)];
        return next;
      });
      if (request === owner.current && activeSession?.id === id) {
        releaseCaptureRef.current?.();
        cancelIntroSequence();
        owner.current++;
        setFailure(null);
        setActiveSession(null);
        setMessages([]);
        setPronResult(null);
        setPronByMsgId({});
        const next = sessions.find((s) => s.id !== id);
        if (!completed && next) void loadSessionDetail(next.id);
      }
      onDataChanged?.();
    } catch {
      if (!completed) throw new ActionError("未能确认删除结果，请刷新核对或重试。");
      pushToast("未能确认对话已删除，请重试或刷新核对。", "error");
    } finally {
      deleting.current.delete(id);
    }
  };

  const toggleCoachCard = (msgId: number) => {
    setExpandedCards((prev) => ({ ...prev, [msgId]: !prev[msgId] }));
  };
  function exitSession(){
    owner.current++;
    releaseMedia();
    cancelIntroSequence();
    setReviewing(false);
    setFailure(null);
    setActiveSession(null);
    setMessages([]);
    void fetchSessions();
  }
  if(activeSession?.practiceMode==="live")return <LiveStudio key={activeSession.id} session={activeSession} messages={messages} exit={exitSession} visible={visible}/>;
  if(activeSession&&reviewing)return <SpeakingReview session={activeSession} messages={messages} back={()=>setReviewing(false)} exit={exitSession}/>;

  return (
    <div className="speaking-fullscreen">
        <AnimatePresence initial={false}>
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
            <AnimatePresence initial={false}>
            {sessions.map((s) => {
              const isSelected = activeSession?.id === s.id;
              return (
                <motion.div
                  exit={{ opacity: 0, height: 0, paddingBlock: 0, pointerEvents: "none" }}
                  transition={{ duration: reduce ? 0 : 0.18 }}
                  key={s.id}
                  className="vb-history-row"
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
                      data-tip={s.title}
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
                      <Image unoptimized width={22} height={22}
                        src={(s.practiceMode === "live" ? getLivePersona : getPersonaById)(s.personaId).avatarUrl}
                        alt={(s.practiceMode === "live" ? getLivePersona : getPersonaById)(s.personaId).name}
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
                          data-tip="双击或点右侧铅笔重命名"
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
                        {s.practiceMode === "live" ? "Live" : s.practiceMode === "free" ? "自主精练" : "跟读练习"}
                      </span>
                      {s.cefrLevel && <span>{s.cefrLevel}</span>}
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
                    <button
                      type="button"
                      aria-label="重命名会话"
                      data-tip="重命名"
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
                      aria-label="删除会话和录音"
                      data-tip="删除本场对话和录音"
                      onClick={(e) => {
                        e.stopPropagation();
                        confirmAction({
                          tone: "danger",
                          title: "删除这场口语练习？",
                          subject: s.title,
                          detail: "本场对话和仅用于本场的录音将一并删除，无法直接撤销。",
                          action: "删除练习",
                          run: async () => {
                            await handleDeleteSession(s.id);
                            return "已删除口语练习";
                          },
                        });
                      }}
                      style={{ opacity: 0.45, color: "var(--ink-muted)", display: "flex", flexShrink: 0 }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </motion.div>
              );
            })}
            </AnimatePresence>
          </div>

          <div style={{ paddingTop: 10, borderTop: "1px solid var(--border-subtle)", marginTop: 8 }}>
            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.985 }}
              type="button"
              id="btn-new-speaking-session"
              onClick={() => {
                releaseMedia();
                cancelIntroSequence();
                owner.current++;setActiveSession(null);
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
                data-tip={activeSession ? activeSession.title : "AI 语音口语教练"}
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
                    data-tip={`当前对话等级：${cefrLevel}`}
                  >
                    {cefrLevel}
                  </span>
                  <span
                    className="tag"
                    data-tip={activeSession.topic}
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
              {activeSession&&!isPresetReadAloudLocked&&messages.some(m=>m.role==="user"&&m.id>0)&&<button className="btn btn-sm btn-secondary" disabled={sending||recording||replyTyping} onClick={()=>{releaseMedia();setReviewing(true)}}>练习复盘</button>}
              <button
                type="button"
                className={`btn btn-sm ${prefsOpen ? "btn-dark" : "btn-secondary"}`}
                onClick={() => setPrefsOpen((o) => !o)}
                data-tip="对话偏好设置（盲听、中文提示、自动朗读、自动发送）"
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
                          setAutoOverride({base:defaultAutoSpeak,value:!autoSpeak});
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
                      <label key={pref.label} className="vb-preference">
                        {pref.label}
                        <VerbaToggle variant="switch" checked={pref.active} onChange={pref.toggle} />
                      </label>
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
                    <Image unoptimized width={72} height={72}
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
                      {cefrLevel} · {practiceMode === "practice" ? "跟读练习" : practiceMode==="live"?"Live":"自主精练"}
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
                className="vb-vocab-canvas"
                initial={{ opacity: 0, y: 12, scale: 0.988 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  textAlign: "center",
                  gap: 15,
                  overflowY: "auto",
                }}
              >
                <div className="spk-creator-stage">
                {/* Mode Segmented Switch: Scenario Chat vs Vocab Activation */}
                <VerbaSegmented
                  label="对话模式"
                  value={creatorMode}
                  options={[
                    { value: "scenario", label: "场景对话" },
                    { value: "vocab", label: "词汇激活" },
                  ]}
                  onChange={setCreatorMode}
                />

                <div className="spk-creator-head">
                  <h2 className="spk-creator-title">
                    <WelcomeText text={creatorMode === "scenario" ? "今天想聊点什么？" : "用今日词汇开启真实对话"} />
                  </h2>
                  <p className="spk-creator-sub">
                    {creatorMode === "scenario"
                      ? "选择外教、难度与场景，纯粹练习自然口语。"
                      : "勾选想练的词汇，AI 将自动为你定制最贴合的对话场景。"}
                  </p>
                </div>

                {/* Dynamic Persona Gallery */}
                <div className={isLive ? "spk-persona-grid spk-live-grid" : "spk-persona-grid"}>
                  {(isLive ? LIVE_PERSONAS : SPEAKING_PERSONAS).map((p) => {
                    const selected = personaId === p.id;
                    const isPreviewing = previewingPersonaId === p.id;
                    return (
                      <div
                        key={p.id}
                        className={`spk-persona-card${selected ? " is-selected" : ""}${isPreviewing ? " is-previewing" : ""}`}
                        onClick={() => {
                          if (previewingPersonaId && previewingPersonaId !== p.id) {
                            stopSpeaking();
                            setPreviewingPersonaId(null);
                          }
                          setPersonaId(p.id);
                        }}
                        onPointerMove={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
                          e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
                        }}
                        role="button"
                        tabIndex={0}
                        aria-pressed={selected}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            if (previewingPersonaId && previewingPersonaId !== p.id) {
                              stopSpeaking();
                              setPreviewingPersonaId(null);
                            }
                            setPersonaId(p.id);
                          }
                        }}
                      >
                        <img
                          src={p.avatarUrl}
                          alt={p.name}
                          className="spk-persona-img"
                        />
                        <div className="spk-persona-sheen" aria-hidden="true" />
                        <div className="spk-persona-scrim" aria-hidden="true" />

                        {/* One-shot subtle glass sweep on selection */}
                        {selected && !reduce && (
                          <motion.div
                            key={`sweep-${p.id}`}
                            aria-hidden="true"
                            className="spk-persona-edge-sweep"
                            initial={{ x: "-120%", opacity: 0.9 }}
                            animate={{ x: "140%", opacity: 0 }}
                            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                          />
                        )}

                        {selected && (
                          <motion.div
                            initial={reduce ? false : { scale: 0.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ type: "spring", stiffness: 520, damping: 24 }}
                            className="spk-persona-check"
                          >
                            <Check size={12} strokeWidth={3} />
                          </motion.div>
                        )}

                        <div className="spk-persona-footer">
                          <div style={{ minWidth: 0 }}>
                            <div className="spk-persona-name">
                              <span>{p.name}</span>
                              <span className="spk-persona-accent">
                                {p.accent === "en-GB" ? "UK" : "US"}
                              </span>
                            </div>
                            <div className="spk-persona-role">{p.role}</div>
                          </div>

                          {practiceMode!=="live"&&<button
                            type="button"
                            className={`spk-voice-btn${isPreviewing ? " is-playing" : ""}`}
                            aria-label={isPreviewing ? "停止试听" : p.accent === "en-GB" ? "英音试听" : "美音试听"}
                            data-tip={isPreviewing ? "停止试听" : p.accent === "en-GB" ? "英音试听" : "美音试听"}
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
                          >
                            {isPreviewing ? (
                              <span className="spk-wave" aria-hidden="true">
                                <i />
                                <i />
                                <i />
                              </span>
                            ) : (
                              <Volume2 size={13} />
                            )}
                          </button>}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Growth-Progress CEFR Stepper + Practice Mode Row */}
                <div className="spk-controls-row">
                  <div className="spk-cefr-stepper" role="radiogroup" aria-label="CEFR 难度等级">
                    <div className="spk-cefr-track" aria-hidden="true">
                      <motion.div
                        className="spk-cefr-fill"
                        animate={{
                          width: `${((Math.max(1, getCefrRank(cefrLevel)) - 1) / (CEFR_LEVELS.length - 1)) * 100}%`,
                        }}
                        transition={{ duration: reduce ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </div>
                    {CEFR_LEVELS.map((lvl) => {
                      const lockedByVocab =
                        creatorMode === "vocab" && lvl.rank < getCefrRank(minVocabCefr);
                      const isActive = cefrLevel === lvl.value;
                      const isPassed = lvl.rank < getCefrRank(cefrLevel);
                      const shortName = lvl.shortLabel.split(" ")[1] ?? "";
                      return (
                        <button
                          key={lvl.value}
                          type="button"
                          role="radio"
                          aria-checked={isActive}
                          disabled={lockedByVocab}
                          data-tip={
                            lockedByVocab
                              ? `所选词汇难度较高，最低需选择 ${minVocabCefr}`
                              : lvl.desc
                          }
                          className={`spk-cefr-node${isActive ? " is-active" : ""}${isPassed ? " is-passed" : ""}`}
                          onClick={() => {
                            setCefrLevel(lvl.value);
                            if (selectedScenarioId !== FREE_CHAT_SCENARIO_ID) {
                              const nextFirst = getScenariosByCefr(lvl.value)[0];
                              if (nextFirst) setSelectedScenarioId(nextFirst.id);
                            }
                          }}
                        >
                          <span className="spk-cefr-code">{lvl.value}</span>
                          <span className="spk-cefr-name">{shortName}</span>
                          <span className="spk-cefr-dot" aria-hidden="true" />
                        </button>
                      );
                    })}
                  </div>

                  <div className="spk-mode-col">
                    <VerbaSegmented
                      label="练习模式"
                      value={practiceMode}
                      options={[
                        { value: "practice", label: "跟读练习" },
                        { value: "free", label: "自主精练" },
                        { value: "live", label: "Live" },
                      ]}
                      onChange={(value)=>{stopSpeaking();setPreviewingPersonaId(null);setPracticeMode(value)}}
                    />
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={practiceMode}
                        initial={reduce ? false : { opacity: 0, y: 2 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduce ? undefined : { opacity: 0, y: -2 }}
                        transition={{ duration: 0.16 }}
                        className="spk-mode-desc"
                      >
                        {practiceMode==="live"?"实时交流，结束后集中复盘":practiceMode === "practice"
                          ? "跟随示范回答，练习发音与表达"
                          : "自由组织语言，获得表达与语法反馈"}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>

                <AnimatePresence mode="popLayout" initial={false}>
                  {creatorMode === "scenario" ? (
                    /* Curated CEFR-level Scenario Cards (2 presets + 1 Free Chat) */
                    <motion.div
                      key={`creator-scenario-panel-${cefrLevel}`}
                      initial={reduce ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduce ? undefined : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="spk-scenario-grid"
                    >
                      {visibleScenarios.map((sc, scIdx) => {
                        const isPicked = selectedScenarioId === sc.id;
                        const idLower = sc.id.toLowerCase();
                        const ScenarioIcon = idLower.includes("coffee") || idLower.includes("cafe")
                          ? Coffee
                          : idLower.includes("interview") || idLower.includes("job")
                            ? Briefcase
                            : idLower.includes("travel") || idLower.includes("airport") || idLower.includes("hotel")
                              ? Plane
                              : idLower.includes("meeting") || idLower.includes("work") || idLower.includes("standup")
                                ? Users
                                : Compass;
                        return (
                          <motion.button
                            key={sc.id}
                            initial={reduce ? false : { opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2, delay: scIdx * 0.035, ease: [0.22, 1, 0.36, 1] }}
                            type="button"
                            disabled={creating}
                            onClick={() => setSelectedScenarioId(sc.id)}
                            className={`spk-scenario-card${isPicked ? " is-picked" : ""}`}
                          >
                            <span className="spk-scenario-icon" aria-hidden="true">
                              <ScenarioIcon size={16} strokeWidth={1.9} />
                            </span>
                            <div className="spk-scenario-body">
                              <div className="spk-scenario-title">
                                <span>{sc.title}</span>
                                {isPicked && <Check size={13} style={{ color: "var(--accent-text)", flexShrink: 0 }} />}
                              </div>
                              <div className="spk-scenario-sub">{sc.subtitle}</div>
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
                            initial={reduce ? false : { opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2, delay: 0.07, ease: [0.22, 1, 0.36, 1] }}
                            type="button"
                            disabled={creating}
                            onClick={() => setSelectedScenarioId(FREE_CHAT_SCENARIO_ID)}
                            className={`spk-scenario-card is-free${isPicked ? " is-picked" : ""}`}
                          >
                            <span className="spk-scenario-icon" aria-hidden="true">
                              <MessageCircle size={16} strokeWidth={1.9} />
                            </span>
                            <div className="spk-scenario-body">
                              <div className="spk-scenario-title">
                                <span>随心聊</span>
                                {isPicked && <Check size={13} style={{ color: "var(--accent-text)", flexShrink: 0 }} />}
                              </div>
                              <div className="spk-scenario-sub">不限主题 · AI 实时陪聊</div>
                            </div>
                          </motion.button>
                        );
                      })()}
                    </motion.div>
                  ) : (
                    /* Vocabulary Activation Picker with 8-dot meter + rolling counter */
                    <motion.div
                      key="creator-vocab-panel"
                      initial={reduce ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduce ? undefined : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="spk-vocab-panel"
                    >
                      <div className="spk-vocab-meter">
                        <div className="spk-vocab-dots" aria-hidden="true">
                          {Array.from({ length: 8 }, (_, idx) => (
                            <span
                              key={idx}
                              className={`spk-vocab-dot${idx < selectedVocabWords.length ? " is-lit" : ""}`}
                            />
                          ))}
                        </div>
                        <div className="spk-vocab-count">
                          <span>已选</span>
                          <VerbaAnimatedNumber value={selectedVocabWords.length} />
                          <span>/ 8 词</span>
                        </div>
                      </div>
                      <WordPicker expandInitially={preview} items={todayCandidateWords} selection={selectedVocabWords} max={8}
                        change={setSelectedVocabWords} reset={() => setManualDay("")} />
                      <WordSearch candidates={todayCandidateWords} selection={selectedVocabWords}
                        max={8} change={setSelectedVocabWords} />
                    </motion.div>
                  )}
                </AnimatePresence>
                </div>

                {/* Flagship Primary CTA — Obsidian + Electric Vivid Green */}
                <motion.div className="vb-start-rail" layout={reduce ? false : "position"}
                  layoutDependency={creatorMode} transition={{ duration: 0.2, ease: "easeOut" }}>
                <VerbaActionButton
                  layoutPosition={false}
                  label={
                    practiceMode==="live"?"进入 Live":creatorMode === "scenario"
                      ? "开始场景对话"
                      : selectedVocabWords.length > 0
                        ? `用 ${selectedVocabWords.length} 个词开始对话`
                        : "开始自由对话"
                  }
                  labelKey={
                    creatorMode === "scenario"
                      ? "scenario"
                      : `vocab-${selectedVocabWords.length}`
                  }
                  loading={creating}
                  loadingLabel="正在准备对话…"
                  disabled={creating}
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
                        mode: selectedVocabWords.length?"daily_vocab":"free",
                        targetWords: selectedVocabWords,
                      });
                    }
                  }}
                />
                </motion.div>
              </motion.div>
              )}

              {practiceMode!=="live"&&<div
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
                    aria-label={recording ? "停止录音" : "点击语音输入"}
                    data-tip=""
                  >
                    {recording ? <Square size={15} fill="currentColor" /> : <Mic size={17} />}
                  </motion.button>
                )}
                <MessageField rows={1} className="vb-message input"
                  style={{ flex: 1 }}
                  placeholder="直接输入英文或中文开始对话，回车发送..."
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      void handleSendTurn();
                    }
                  }}
                />
                <button
                  type="button"
                  aria-label="发送回复"
                  disabled={sending || !draft.trim()}
                  className="btn btn-accent btn-icon"
                  style={{ width: 42, height: 42, borderRadius: 999, flexShrink: 0 }}
                  onClick={() => void handleSendTurn()}
                >
                  {sending ? <Loader2 size={16} className="spin" /> : <Send size={16} />}
                </button>
              </div>}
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

              <div style={{ display: "flex", flex: 1, minHeight: 0, overflow: "hidden" }}>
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
                        <Image unoptimized width={26} height={26}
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
                            const freeChat=activeSession?.topic===FREE_CHAT_TOPIC;
                            return (
                              <span
                                key={tIdx}
                                style={{
                                  display: "inline-block",
                                  opacity: isRevealed ? 1 : freeChat ? 0.76 : 0.25,
                                  filter: isRevealed || freeChat ? "none" : "blur(0.5px)",
                                  transform: isRevealed || freeChat ? "translateY(0)" : "translateY(2px)",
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
                                data-tip={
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
                                        ? "var(--warn)"
                                        : "var(--ink-primary)",
                                  textDecoration:
                                    w.status === "missing" || w.status === "poor"
                                      ? "underline wavy #ef4444"
                                      : w.status === "fair"
                                        ? "underline dotted var(--warn)"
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
                                    aria-label={lt.hint}
                                    data-tip=""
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
                            onClick={() => speakWithSync(msg.id, msg.content)}
                          >
                            <Volume2 size={13} /> 重听
                          </button>
                        </div>
                      )}
                    </div>

                    {failure?.id === msg.id && (
                      <div role="status" style={{ fontSize: 12, color: "var(--ink-secondary)" }}>
                        {failure.reason}{" "}
                        <button
                          className="btn btn-ghost btn-sm"
                          disabled={sending || recording}
                          onClick={() => void handleSendTurn(msg.content, failure.demo, failure)}
                        >
                          {failure.demo ? "试用演示" : "重新发送"}
                        </button>
                      </div>
                    )}
                    {msg.coachState && (
                      <small
                        role="status"
                        style={{ color: "var(--ink-secondary)", fontSize: 12, marginTop: 6 }}
                      >
                        {msg.coachState === "pending"
                          ? "正在整理表达建议…"
                          : "本轮建议未完成，对话已保留"}
                      </small>
                    )}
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
                            ? `本场平均发音得分 ${avg} 分，表现很棒！完成后将清除本场对话和录音。`
                            : "你已顺利完成全部跟读轮次！完成后将清除本场对话和录音。";
                        })()}
                      </div>
                      <VerbaActionButton
                        label="完成并返回"
                        entranceDelay={0.05}
                        onClick={() => void handleDeleteSession(activeSession.id, true)}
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
                            aria-label="听示范发音"
                            data-tip=""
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
                            aria-label="模拟跟读（免开麦测试）"
                            data-tip=""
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
                            aria-label="收起跟读提词"
                            data-tip=""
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
                    <span>AI 服务暂未启用，你可以：</span>
                    <div style={{ display: "flex", gap: 8 }}>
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
                    <MessageField rows={1} className="vb-message"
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
                        if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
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
                    aria-label={
                      speechSupported
                        ? recording
                          ? "停止录音"
                          : "点击开始语音对话"
                        : "当前浏览器不支持语音识别，请直接打字"
                    }
                    data-tip=""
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
