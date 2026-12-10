"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  LayoutGrid,
  List,
  Loader2,
  Plus,
  RotateCw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { preloadEnglish, speakEnglish } from "@/lib/speech";
import type { VocabWord, Wordbook } from "@/lib/types";
import { DictationModal } from "./DictationModal";
import { useToast } from "./ToastProvider";
import { SpellingEngine } from "./ui/SpellingEngine";
import { VerbaSelect } from "./ui/VerbaSelect";
import { WordbookManager } from "./WordbookManager";

interface VocabStudioProps {
  accent: "en-GB" | "en-US";
  initialInspectWord?: VocabWord | null;
  onClearInspectWord?: () => void;
  onDataChanged: () => void;
  onOpenSettings: () => void;
  onGenerateWithWords: (words: string[]) => void;
}

const STATUS_LABELS: Record<string, { label: string; cls: string }> = {
  new: { label: "新词", cls: "tag" },
  learning: { label: "需巩固", cls: "tag tag-danger" },
  fuzzy: { label: "模糊", cls: "tag tag-warn" },
  mastered: { label: "已掌握", cls: "tag tag-accent" },
};

function highlightWordInSentence(sentence: string, targetWord: string): React.ReactNode {
  const clean = targetWord.trim();
  if (!clean || clean.length < 2) return sentence;
  const escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const stem = clean.length >= 4 && clean.endsWith("e")
    ? clean.slice(0, -1).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    : clean.length >= 4 && clean.endsWith("y")
      ? clean.slice(0, -1).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "i"
      : escaped;
  const regex = new RegExp(`\\b(${escaped}(?:s|es|ed|d|ing|er|est|ly)?|${stem}(?:ed|ing|es|er|est))\\b`, "gi");
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(sentence)) !== null) {
    if (match.index > lastIndex) {
      parts.push(sentence.slice(lastIndex, match.index));
    }
    parts.push(
      <mark
        key={`${match.index}-${match[0]}`}
        style={{
          background: "var(--accent-soft)",
          color: "var(--accent-text)",
          fontWeight: 750,
          padding: "0 4px",
          borderRadius: 5,
        }}
      >
        {match[0]}
      </mark>
    );
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < sentence.length) {
    parts.push(sentence.slice(lastIndex));
  }
  return parts.length > 0 ? parts : sentence;
}

function StatusRollerPill({
  status,
  onToggle,
}: {
  status: "new" | "familiar";
  onToggle: () => void;
}) {
  const isFamiliar = status === "familiar";
  return (
    <motion.button
      whileTap={{ scale: 0.94 }}
      type="button"
      onClick={onToggle}
      title={isFamiliar ? "点击切回新词" : "点击切换为熟悉"}
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        minWidth: 52,
        height: 25,
        padding: "0 10px",
        borderRadius: 999,
        overflow: "hidden",
        border: isFamiliar
          ? "1px solid rgba(217, 119, 6, 0.28)"
          : "1px solid var(--border-default)",
        background: isFamiliar ? "var(--warn-soft)" : "var(--bg-subtle)",
        color: isFamiliar ? "var(--warn)" : "var(--ink-secondary)",
        fontSize: 11.5,
        fontWeight: 700,
        transition: "background 0.22s ease, border-color 0.22s ease, color 0.22s ease",
      }}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={status}
          initial={{ y: 14, opacity: 0, rotateX: -45 }}
          animate={{ y: 0, opacity: 1, rotateX: 0 }}
          exit={{ y: -14, opacity: 0, rotateX: 45 }}
          transition={{ type: "spring", stiffness: 420, damping: 26, mass: 0.8 }}
          style={{ display: "inline-block", lineHeight: 1 }}
        >
          {isFamiliar ? "熟悉" : "新词"}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

export function VocabStudio({
  accent,
  initialInspectWord,
  onClearInspectWord,
  onDataChanged,
  onOpenSettings,
  onGenerateWithWords,
}: VocabStudioProps) {
  const { pushToast } = useToast();
  const [viewMode, setViewMode] = useState<"flashcards" | "list" | "books">("flashcards");
  const [wordbooks, setWordbooks] = useState<Wordbook[]>([]);
  const [activeWordbook, setActiveWordbook] = useState<Wordbook | null>(null);
  const [words, setWords] = useState<VocabWord[]>([]);
  const [topics, setTopics] = useState<string[]>([]);
  const [queue, setQueue] = useState<VocabWord[]>([]);
  const [dailyGoal, setDailyGoal] = useState(10);
  const [extraGoal, setExtraGoal] = useState(0);
  const [addStepCount, setAddStepCount] = useState(10);
  const [freeMode, setFreeMode] = useState(false);
  const [todayStudiedCount, setTodayStudiedCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const todayStr = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
      now.getDate()
    ).padStart(2, "0")}`;
  }, []);

  // Persist today's extraGoal / freeMode across page refreshes (auto-resets tomorrow)
  useEffect(() => {
    try {
      const raw = localStorage.getItem("verba_daily_extra");
      if (raw) {
        const parsed = JSON.parse(raw) as {
          date?: string;
          extraGoal?: number;
          freeMode?: boolean;
        };
        if (parsed.date === todayStr) {
          if (typeof parsed.extraGoal === "number") setExtraGoal(parsed.extraGoal);
          if (typeof parsed.freeMode === "boolean") setFreeMode(parsed.freeMode);
        } else {
          localStorage.removeItem("verba_daily_extra");
        }
      }
    } catch {
      // ignore
    }
  }, [todayStr]);

  const saveDailyExtra = useCallback(
    (nextExtra: number, nextFree: boolean) => {
      try {
        localStorage.setItem(
          "verba_daily_extra",
          JSON.stringify({ date: todayStr, extraGoal: nextExtra, freeMode: nextFree })
        );
        window.dispatchEvent(
          new CustomEvent("verba:daily-extra-changed", {
            detail: { extraGoal: nextExtra, freeMode: nextFree },
          })
        );
      } catch {
        // ignore
      }
    },
    [todayStr]
  );

  // Filters & Word list display controls
  const [listScope, setListScope] = useState<"all" | "today" | "learned">("all");
  const [selectedTopic, setSelectedTopic] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedListUnit, setSelectedListUnit] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [listLayout, setListLayout] = useState<"list" | "cards">("list");
  const [hideChinese, setHideChinese] = useState(false);
  const [visibleLimits, setVisibleLimits] = useState({
    new: 60,
    familiar: 60,
    mastered: 40,
  });
  // Local optimistic visual state so the mechanical roller / collapse animation finishes before the row moves groups
  const [rollingStatus, setRollingStatus] = useState<Record<number, "new" | "familiar">>({});
  const [collapsingIds, setCollapsingIds] = useState<Record<number, boolean>>({});

  const handleRollerToggle = (w: VocabWord) => {
    const currentVisual: "new" | "familiar" =
      rollingStatus[w.id] ?? (w.status === "new" ? "new" : "familiar");
    const nextVisual: "new" | "familiar" = currentVisual === "new" ? "familiar" : "new";
    setRollingStatus((prev) => ({ ...prev, [w.id]: nextVisual }));

    setTimeout(() => {
      setCollapsingIds((prev) => ({ ...prev, [w.id]: true }));
      setTimeout(() => {
        const task =
          nextVisual === "familiar"
            ? handleRate(w, "fuzzy", false, true)
            : (async () => {
                const res = await apiFetch(`/api/vocab/${w.id}`, {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ resetToNew: true }),
                });
                const data = (await res.json()) as { word?: VocabWord };
                if (data.word) {
                  setWords((prev) =>
                    prev.map((item) => (item.id === data.word!.id ? data.word! : item))
                  );
                  setQueue((prev) =>
                    prev.map((item) => (item.id === data.word!.id ? data.word! : item))
                  );
                  onDataChanged();
                  pushToast(`已将 "${data.word.word}" 恢复为新词`, "info");
                }
              })();

        void task.finally(() => {
          setRollingStatus((prev) => {
            const copy = { ...prev };
            delete copy[w.id];
            return copy;
          });
          setCollapsingIds((prev) => {
            const copy = { ...prev };
            delete copy[w.id];
            return copy;
          });
        });
      }, 220);
    }, 360);
  };

  const handleMasteredToggle = (w: VocabWord) => {
    setCollapsingIds((prev) => ({ ...prev, [w.id]: true }));
    const nextRating = w.status === "mastered" ? "fuzzy" : "mastered";
    setTimeout(() => {
      void handleRate(w, nextRating, false, true).finally(() => {
        setCollapsingIds((prev) => {
          const copy = { ...prev };
          delete copy[w.id];
          return copy;
        });
      });
    }, 220);
  };

  // Flashcard state
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [cardDisplayMode, setCardDisplayMode] = useState<"flip" | "direct">("flip");
  const [pendingNextRating, setPendingNextRating] = useState<"unfamiliar" | "fuzzy" | null>(null);
  const [hoveredRatingKey, setHoveredRatingKey] = useState<string | null>(null);
  const [lastRatedSnapshot, setLastRatedSnapshot] = useState<{
    word: VocabWord;
    prevStatus: VocabWord["status"];
    wasCountedToday: boolean;
  } | null>(null);
  const [ratingBusy, setRatingBusy] = useState(false);
  const [exitDirection, setExitDirection] = useState<"left" | "right" | "up">("right");
  const [spellingActive, setSpellingActive] = useState(false);
  const [spellingInitChar, setSpellingInitChar] = useState<string | null>(null);

  // Dictation full-screen modal & Slim filter popover
  const [dictationOpen, setDictationOpen] = useState(false);
  const [dictationScope, setDictationScope] = useState("today");
  const [filterPopoverOpen, setFilterPopoverOpen] = useState(false);

  // Detail Drawer
  const [detailWord, setDetailWord] = useState<VocabWord | null>(null);
  const [genExampleBusy, setGenExampleBusy] = useState(false);
  const [collocationZhMap, setCollocationZhMap] = useState<Record<string, string>>({});
  const [collocationLoading, setCollocationLoading] = useState<Record<string, boolean>>({});
  const [showCollocationZh, setShowCollocationZh] = useState(false);

  // Word forms (inflections from local ECDICT + cached AI derivatives)
  const [wordFormsMap, setWordFormsMap] = useState<
    Record<
      string,
      {
        inflections: Array<{ label: string; form: string }>;
        derivatives: Array<{ pos: string; word: string; meaningZh: string }>;
        hasDerivatives: boolean;
      }
    >
  >({});
  const [formsLoading, setFormsLoading] = useState<Record<string, boolean>>({});

  const loadWordForms = useCallback(
    async (wordText: string, fetchDerivatives = false) => {
      const key = wordText.trim().toLowerCase();
      if (!key) return;
      if (!fetchDerivatives && wordFormsMap[key]) return;
      if (fetchDerivatives && formsLoading[key]) return;
      if (fetchDerivatives) {
        setFormsLoading((prev) => ({ ...prev, [key]: true }));
      }
      try {
        const res = await apiFetch("/api/vocab/forms", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ word: key, fetchDerivatives }),
        });
        const data = (await res.json()) as {
          inflections?: Array<{ label: string; form: string }>;
          derivatives?: Array<{ pos: string; word: string; meaningZh: string }>;
          hasDerivatives?: boolean;
          error?: string;
        };
        if (res.ok) {
          setWordFormsMap((prev) => ({
            ...prev,
            [key]: {
              inflections: data.inflections ?? [],
              derivatives: data.derivatives ?? [],
              hasDerivatives: Boolean(data.hasDerivatives),
            },
          }));
        } else if (fetchDerivatives && data.error) {
          pushToast(data.error, "error");
        }
      } finally {
        if (fetchDerivatives) {
          setFormsLoading((prev) => ({ ...prev, [key]: false }));
        }
      }
    },
    [wordFormsMap, formsLoading, pushToast]
  );

  const lookupCollocationZh = async (phrase: string) => {
    if (/[\u4e00-\u9fa5]/.test(phrase) || collocationZhMap[phrase] || collocationLoading[phrase]) {
      return;
    }
    setCollocationLoading((prev) => ({ ...prev, [phrase]: true }));
    try {
      const res = await apiFetch("/api/vocab/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ word: phrase, forceAI: true }),
      });
      const data = (await res.json()) as { entry?: { meaningZh?: string } };
      if (data.entry?.meaningZh && !data.entry.meaningZh.includes("暂未收录")) {
        setCollocationZhMap((prev) => ({ ...prev, [phrase]: data.entry!.meaningZh! }));
      }
    } finally {
      setCollocationLoading((prev) => ({ ...prev, [phrase]: false }));
    }
  };

  // Add custom word modal
  const [addOpen, setAddOpen] = useState(false);
  const [newWordInput, setNewWordInput] = useState("");
  const [newMeaningInput, setNewMeaningInput] = useState("");
  const [newTopicInput, setNewTopicInput] = useState("Custom");
  const [addingBusy, setAddingBusy] = useState(false);

  useEffect(() => {
    if (initialInspectWord) {
      setDetailWord(initialInspectWord);
      onClearInspectWord?.();
    }
  }, [initialInspectWord, onClearInspectWord]);

  const [listLoading, setListLoading] = useState(false);
  const wordsLoadedRef = useRef(false);

  const fetchWordList = useCallback(async (force = false) => {
    if (wordsLoadedRef.current && !force) return;
    setListLoading(true);
    try {
      const listRes = await apiFetch("/api/vocab?wordbookId=active");
      const listData = (await listRes.json()) as {
        words: VocabWord[];
        topics: string[];
      };
      setWords(listData.words ?? []);
      setTopics(listData.topics ?? []);
      wordsLoadedRef.current = true;
    } catch {
      pushToast("加载词表失败", "error");
    } finally {
      setListLoading(false);
    }
  }, [pushToast]);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    wordsLoadedRef.current = false;
    try {
      // Fast path: load only today_queue & wordbooks metadata so Flashcards open instantly
      const [queueRes, booksRes] = await Promise.all([
        apiFetch("/api/vocab?mode=today_queue&wordbookId=active"),
        apiFetch("/api/wordbooks"),
      ]);
      const queueData = (await queueRes.json()) as {
        words: VocabWord[];
        dailyGoal?: number;
        todayStudiedCount?: number;
      };
      const booksData = (await booksRes.json()) as {
        wordbooks: Wordbook[];
        activeWordbook: Wordbook | null;
      };
      setQueue(queueData.words ?? []);
      if (queueData.dailyGoal) setDailyGoal(queueData.dailyGoal);
      if (typeof queueData.todayStudiedCount === "number") {
        setTodayStudiedCount(queueData.todayStudiedCount);
      }
      setWordbooks(booksData.wordbooks ?? []);
      setActiveWordbook(booksData.activeWordbook ?? null);
      setCardIndex(0);
    } catch {
      pushToast("加载词库失败", "error");
    } finally {
      setLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    void fetchAll();
  }, [fetchAll]);

  useEffect(() => {
    if (viewMode === "list" || dictationOpen) {
      void fetchWordList(false);
    }
  }, [viewMode, dictationOpen, fetchWordList]);

  const listUnitOptions = useMemo(() => {
    const opts = [{ value: "all", label: `全部词表 (${words.length})` }];
    const unitSize = 50;
    const totalUnits = Math.ceil(words.length / unitSize);
    for (let i = 0; i < totalUnits; i++) {
      const start = i * unitSize + 1;
      const end = Math.min((i + 1) * unitSize, words.length);
      opts.push({ value: String(i), label: `List ${i + 1} (${start}–${end})` });
    }
    return opts;
  }, [words.length]);

  // Only words actually studied in Flashcards today (manual Word List triage is excluded)
  const todayStudiedList = useMemo(
    () => words.filter((w) => w.studiedTodayDate === todayStr),
    [words, todayStr]
  );

  // Only words actually studied in Flashcards (today or any previous day; manual Word List triage has studiedTodayDate === null)
  const learnedWords = useMemo(
    () => words.filter((w) => Boolean(w.studiedTodayDate)),
    [words]
  );

  const filteredWords = useMemo(() => {
    const unitSize = 50;
    const baseList =
      listScope === "today"
        ? todayStudiedList
        : listScope === "learned"
          ? learnedWords
          : selectedListUnit === "all"
            ? words
            : words.slice(
                Number(selectedListUnit) * unitSize,
                (Number(selectedListUnit) + 1) * unitSize
              );

    return baseList.filter((w) => {
      if (selectedTopic !== "All" && w.topic !== selectedTopic) return false;
      if (selectedStatus !== "all" && w.status !== selectedStatus) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          w.word.toLowerCase().includes(q) ||
          w.meaningZh.includes(searchQuery.trim()) ||
          w.meaningEn.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [words, todayStudiedList, learnedWords, listScope, selectedListUnit, selectedTopic, selectedStatus, searchQuery]);

  const groupedWords = useMemo(() => {
    const newList: VocabWord[] = [];
    const familiarList: VocabWord[] = [];
    const masteredList: VocabWord[] = [];
    for (const w of filteredWords) {
      if (w.status === "mastered") masteredList.push(w);
      else if (w.status === "fuzzy" || w.status === "learning") familiarList.push(w);
      else newList.push(w);
    }
    return [
      { key: "new" as const, id: "vocab-sec-new", title: "新词", subtitle: "尚未学习的新词汇", items: newList },
      { key: "familiar" as const, id: "vocab-sec-familiar", title: "熟悉 / 学习中", subtitle: "正在巩固或有点模糊的词", items: familiarList },
      { key: "mastered" as const, id: "vocab-sec-mastered", title: "已掌握", subtitle: "已经学会，不再进入今日背诵队列", items: masteredList },
    ];
  }, [filteredWords]);

  const currentCard = queue[cardIndex] ?? null;

  const isGoalCompleted = !freeMode && todayStudiedCount >= dailyGoal + extraGoal;

  // Auto-load 0-token local inflections + any cached derivatives when card is expanded or detail drawer opens
  useEffect(() => {
    if (isFlipped && currentCard) {
      void loadWordForms(currentCard.word, false);
    }
  }, [isFlipped, currentCard, loadWordForms]);

  useEffect(() => {
    if (detailWord) {
      void loadWordForms(detailWord.word, false);
    }
  }, [detailWord, loadWordForms]);

  const lastSpokenCardKeyRef = useRef<string | null>(null);

  // Reset spelling mode, auto-pronounce current card & preload next 2 cards (skip when completion card is showing)
  useEffect(() => {
    setSpellingActive(false);
    setSpellingInitChar(null);
    if (viewMode === "flashcards" && currentCard && !dictationOpen && !isGoalCompleted) {
      const speakKey = `${currentCard.id}:${accent}`;
      if (lastSpokenCardKeyRef.current !== speakKey) {
        lastSpokenCardKeyRef.current = speakKey;
        speakEnglish(currentCard.word, { accent });
      }
      const next1 = queue[cardIndex + 1];
      const next2 = queue[cardIndex + 2];
      if (next1) preloadEnglish(next1.word, accent);
      if (next2) preloadEnglish(next2.word, accent);
    } else if (viewMode !== "flashcards" || isGoalCompleted) {
      lastSpokenCardKeyRef.current = null;
    }
  }, [currentCard?.id, cardIndex, queue, viewMode, dictationOpen, isGoalCompleted, accent]);

  // Press any letter A-Z on flashcard front to immediately enter muscle-memory spelling mode
  useEffect(() => {
    if (viewMode !== "flashcards" || !currentCard || isFlipped || spellingActive || dictationOpen || addOpen || detailWord) {
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key.length === 1 && /^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        setSpellingInitChar(e.key);
        setSpellingActive(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [viewMode, currentCard, isFlipped, spellingActive, dictationOpen, addOpen, detailWord]);

  const handleRate = useCallback(
    async (
      wordObj: VocabWord,
      rating: "unfamiliar" | "fuzzy" | "mastered",
      advanceCard = false,
      skipTodayMark = false,
      forceAdvance = false
    ) => {
      if (ratingBusy) return;
      // In flip mode, if user clicks "unfamiliar" or "fuzzy" while still on the front,
      // flip to reveal the meaning first instead of skipping away blindly!
      if (
        !forceAdvance &&
        advanceCard &&
        cardDisplayMode === "flip" &&
        !isFlipped &&
        (rating === "unfamiliar" || rating === "fuzzy")
      ) {
        setPendingNextRating(rating);
        setIsFlipped(true);
        return;
      }
      setPendingNextRating(null);
      setRatingBusy(true);

      if (advanceCard) {
        setLastRatedSnapshot({
          word: wordObj,
          prevStatus: wordObj.status,
          wasCountedToday: !skipTodayMark,
        });
      }

      // Trigger directional card swipe-out immediately (optimistic UX)
      if (advanceCard) {
        setExitDirection(
          rating === "mastered" ? "right" : rating === "unfamiliar" ? "left" : "up"
        );
        setIsFlipped(false);
        if (rating === "mastered") {
          setQueue((prev) => prev.filter((item) => item.id !== wordObj.id));
          setCardIndex((prev) => (prev >= queue.length - 1 ? 0 : prev));
        } else {
          setCardIndex((prev) => (prev + 1 < queue.length ? prev + 1 : 0));
        }
      }

      try {
        const res = await apiFetch(`/api/vocab/${wordObj.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ rating, skipTodayMark }),
        });
        const data = (await res.json()) as { word: VocabWord };
        if (data.word) {
          const todayStr = new Date().toISOString().slice(0, 10);
          if (
            !skipTodayMark &&
            wordObj.studiedTodayDate !== todayStr &&
            data.word.studiedTodayDate === todayStr
          ) {
            setTodayStudiedCount((c) => c + 1);
          }
          setWords((prev) =>
            prev.map((w) => (w.id === data.word.id ? data.word : w))
          );
          if (rating === "mastered") {
            // Refill queue in word-list order when a word is mastered
            void (async () => {
              const qRes = await apiFetch(
                `/api/vocab?mode=today_queue&wordbookId=active${
                  freeMode ? "&unlimited=1" : extraGoal > 0 ? `&extra=${extraGoal}` : ""
                }`
              );
              if (qRes.ok) {
                const qData = (await qRes.json()) as { words?: VocabWord[] };
                if (qData.words) setQueue(qData.words);
              }
            })();
          } else {
            setQueue((prev) =>
              prev.map((w) => (w.id === data.word.id ? data.word : w))
            );
          }
          if (detailWord?.id === data.word.id) {
            setDetailWord(data.word);
          }
          onDataChanged();

          const feedbackText =
            rating === "mastered"
              ? `已掌握 "${data.word.word}" · 下次复习 ${data.word.intervalDays} 天后`
              : rating === "fuzzy"
                ? `标记模糊 "${data.word.word}" · 将在明日优先复习`
                : `已加入强化队列 "${data.word.word}"`;
          pushToast(feedbackText, rating === "mastered" ? "success" : "info");
        }
      } catch {
        pushToast("更新状态失败", "error");
      } finally {
        setRatingBusy(false);
      }
    },
    [cardDisplayMode, detailWord?.id, extraGoal, freeMode, isFlipped, onDataChanged, pushToast, queue.length, ratingBusy]
  );

  // Keyboard shortcuts in flashcard mode (Enter = mastered)
  useEffect(() => {
    if (viewMode !== "flashcards" || !currentCard || addOpen || detailWord || spellingActive || dictationOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA"
      ) {
        return;
      }
      if (pendingNextRating) {
        if (e.key === "Enter") {
          e.preventDefault();
          void handleRate(currentCard, pendingNextRating, true, false, true);
        }
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        if (cardDisplayMode === "flip") {
          setIsFlipped((f) => !f);
        }
      } else if (e.key === "1") {
        void handleRate(currentCard, "unfamiliar", true);
      } else if (e.key === "2") {
        void handleRate(currentCard, "fuzzy", true);
      } else if (e.key === "3" || e.key === "Enter") {
        e.preventDefault();
        void handleRate(currentCard, "mastered", true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [addOpen, cardDisplayMode, currentCard, detailWord, dictationOpen, handleRate, pendingNextRating, spellingActive, viewMode]);

  const handleGenerateExample = async (wordObj: VocabWord, demoMode = false) => {
    setGenExampleBusy(true);
    try {
      const res = await apiFetch(`/api/vocab/${wordObj.id}/example`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ demoMode }),
      });
      const data = (await res.json()) as {
        examples?: VocabWord["examples"];
        error?: string;
        code?: string;
      };
      if (!res.ok) {
        if (data.code === "NO_API_KEY") {
          pushToast(data.error ?? "请先配置 API Key", "info", {
            label: "演示生成",
            onClick: () => void handleGenerateExample(wordObj, true),
          });
        } else {
          pushToast(data.error ?? "生成例句失败", "error");
        }
        return;
      }
      if (data.examples) {
        const updated = { ...wordObj, examples: data.examples };
        setDetailWord(updated);
        setWords((prev) => prev.map((w) => (w.id === updated.id ? updated : w)));
        setQueue((prev) => prev.map((w) => (w.id === updated.id ? updated : w)));
        pushToast("已生成一条新的雅思语境例句", "success");
      }
    } finally {
      setGenExampleBusy(false);
    }
  };

  const handleAddWord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWordInput.trim()) return;
    setAddingBusy(true);
    try {
      const res = await apiFetch("/api/vocab", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          word: newWordInput.trim(),
          meaningZh: newMeaningInput.trim(),
          topic: newTopicInput,
          autoFillWithAI: true,
        }),
      });
      const data = (await res.json()) as {
        word?: VocabWord;
        alreadyExists?: boolean;
        error?: string;
      };
      if (!res.ok || !data.word) {
        pushToast(data.error ?? "添加失败", "error");
        return;
      }
      if (data.alreadyExists) {
        pushToast(`"${data.word.word}" 已在词库中，已为你打开详情`, "info");
      } else {
        setWords((prev) => [data.word!, ...prev]);
        setQueue((prev) => [data.word!, ...prev]);
        onDataChanged();
        pushToast(`已添加 "${data.word.word}" 至个人词库`, "success");
      }
      setAddOpen(false);
      setNewWordInput("");
      setNewMeaningInput("");
      setDetailWord(data.word);
    } finally {
      setAddingBusy(false);
    }
  };

  const handleDeleteWord = async (w: VocabWord) => {
    await apiFetch(`/api/vocab/${w.id}`, { method: "DELETE" });
    setWords((prev) => prev.filter((item) => item.id !== w.id));
    setQueue((prev) => prev.filter((item) => item.id !== w.id));
    setDetailWord(null);
    onDataChanged();
    pushToast(`已移除 "${w.word}"`, "info");
  };

  const studiedTodayWords = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    return words.filter((w) => w.studiedTodayDate === todayStr);
  }, [words]);

  return (
    <div>
      <header className="page-header" style={{ marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <h1 className="page-title" style={{ fontSize: 22 }}>
            {activeWordbook ? activeWordbook.name : "单词书与记忆"}
          </h1>
          {activeWordbook && (
            <span className="tag mono">{activeWordbook.totalWords.toLocaleString()} 词</span>
          )}
        </div>

        <div className="segmented" role="tablist">
          {(
            [
              { id: "flashcards", label: "今日学习" },
              { id: "list", label: `单词表 (${words.length || activeWordbook?.totalWords || 0})` },
              { id: "books", label: `单词书 (${wordbooks.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={viewMode === tab.id}
              className={`segmented-item ${viewMode === tab.id ? "active" : ""}`}
              onClick={() => setViewMode(tab.id)}
            >
              {viewMode === tab.id && (
                <motion.span
                  layoutId="vocab-mode-bg"
                  className="segmented-bg"
                  transition={{ type: "spring", stiffness: 500, damping: 35 }}
                />
              )}
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {loading ? (
        <div className="shimmer" style={{ height: 360, borderRadius: 20 }} />
      ) : viewMode === "books" ? (
        <WordbookManager
          wordbooks={wordbooks}
          activeWordbook={activeWordbook}
          onWordbooksChanged={(nextBooks, nextActive) => {
            setWordbooks(nextBooks);
            setActiveWordbook(nextActive);
            void fetchAll();
            onDataChanged();
          }}
          onJumpToStudy={() => setViewMode("flashcards")}
          onJumpToList={() => setViewMode("list")}
        />
      ) : viewMode === "flashcards" ? (
        /* ---------- Flashcard Study Stage ---------- */
        <div className="flashcard-stage">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
            }}
          >
            <span className="mono" style={{ fontSize: 13, color: "var(--ink-secondary)" }}>
              {freeMode
                ? `无目标自由学 · 今日已学 ${todayStudiedCount} 词`
                : `今日进度 ${todayStudiedCount} / ${dailyGoal + extraGoal}`}
            </span>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
              {lastRatedSnapshot && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ fontSize: 12, color: "var(--ink-secondary)" }}
                  title={`撤回上一个词：${lastRatedSnapshot.word.word}`}
                  onClick={async () => {
                    const snap = lastRatedSnapshot;
                    setLastRatedSnapshot(null);
                    setPendingNextRating(null);
                    setIsFlipped(false);
                    // Put word back at current position in queue
                    setQueue((prev) => {
                      const without = prev.filter((w) => w.id !== snap.word.id);
                      const copy = [...without];
                      copy.splice(Math.min(cardIndex, copy.length), 0, {
                        ...snap.word,
                        status: snap.prevStatus,
                      });
                      return copy;
                    });
                    if (snap.wasCountedToday) {
                      setTodayStudiedCount((c) => Math.max(0, c - 1));
                    }
                    await apiFetch(`/api/vocab/${snap.word.id}`, {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ status: snap.prevStatus }),
                    });
                    onDataChanged();
                    pushToast(`已撤回「${snap.word.word}」`, "info");
                  }}
                >
                  ↶ 撤回
                </button>
              )}
              <div
                style={{
                  display: "inline-flex",
                  padding: 2,
                  borderRadius: 999,
                  background: "var(--bg-subtle)",
                  border: "1px solid var(--border-subtle)",
                }}
              >
                {(["flip", "direct"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setCardDisplayMode(m);
                      if (m === "flip") setIsFlipped(false);
                    }}
                    style={{
                      border: "none",
                      borderRadius: 999,
                      padding: "4px 10px",
                      fontSize: 12,
                      fontWeight: 650,
                      cursor: "pointer",
                      background: cardDisplayMode === m ? "#fff" : "transparent",
                      color: cardDisplayMode === m ? "var(--ink-primary)" : "var(--ink-muted)",
                      boxShadow: cardDisplayMode === m ? "0 1px 3px rgba(15,23,42,0.08)" : "none",
                    }}
                  >
                    {m === "flip" ? "翻转" : "直显"}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setDictationScope("today");
                  setDictationOpen(true);
                }}
              >
                <Headphones size={14} /> 听写今日单词
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setListScope("today");
                  setViewMode("list");
                }}
              >
                <List size={14} /> 今日单词表
              </button>
              <button
                type="button"
                className="btn btn-soft-accent btn-sm"
                onClick={() =>
                  onGenerateWithWords(
                    (studiedTodayWords.length > 0 ? studiedTodayWords : queue)
                      .slice(0, 6)
                      .map((w) => w.word)
                  )
                }
              >
                <Sparkles size={14} /> 用这些词生成短文
              </button>
            </div>
          </div>

          <div className="progress-track">
            <motion.div
              className="progress-fill"
              animate={{
                width: `${
                  dailyGoal + extraGoal > 0
                    ? Math.min(100, (todayStudiedCount / (dailyGoal + extraGoal)) * 100)
                    : 0
                }%`,
              }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            />
          </div>

          {!freeMode && todayStudiedCount >= dailyGoal + extraGoal ? (
            /* ---------- Refined Editorial Daily Goal Completion Card ---------- */
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="surface-card"
              style={{
                position: "relative",
                maxWidth: 660,
                width: "100%",
                margin: "14px auto",
                padding: "38px 36px 32px",
                textAlign: "center",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 22,
                overflow: "hidden",
              }}
            >
              {/* Subtle top emerald ambient glow */}
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  top: -70,
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: 320,
                  height: 160,
                  background: "radial-gradient(ellipse at center, rgba(0, 224, 101, 0.22) 0%, rgba(0, 224, 101, 0) 72%)",
                  pointerEvents: "none",
                }}
              />

              {/* Animated SVG Progress Ring Hero */}
              <div style={{ position: "relative", width: 88, height: 88, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="88" height="88" viewBox="0 0 88 88" style={{ transform: "rotate(-90deg)" }}>
                  <circle
                    cx="44"
                    cy="44"
                    r="38"
                    fill="none"
                    stroke="var(--bg-muted)"
                    strokeWidth="5"
                  />
                  <motion.circle
                    cx="44"
                    cy="44"
                    r="38"
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 38}
                    initial={{ strokeDashoffset: 2 * Math.PI * 38 }}
                    animate={{ strokeDashoffset: 0 }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  />
                </svg>
                <div style={{ position: "absolute", display: "flex", flexDirection: "column", alignItems: "center", lineHeight: 1 }}>
                  <span className="mono" style={{ fontSize: 24, fontWeight: 800, color: "var(--ink-primary)" }}>
                    {todayStudiedCount}
                  </span>
                  <span style={{ fontSize: 10.5, color: "var(--accent-text)", fontWeight: 700, marginTop: 3 }}>
                    今日已学
                  </span>
                </div>
              </div>

              <div>
                <h2 style={{ fontSize: 23, fontWeight: 800, letterSpacing: "-0.025em", color: "var(--ink-primary)" }}>
                  今日目标已达成
                </h2>
                <p style={{ fontSize: 13.5, color: "var(--ink-muted)", marginTop: 6 }}>
                  明天将自动恢复每日 {dailyGoal} 词，并顺着词表顺序继续推送
                </p>
              </div>

              {/* Tier 1: Unified Compact Continue Bar */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, width: "100%" }}>
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "5px 6px 5px 10px",
                    borderRadius: 999,
                    background: "var(--bg-subtle)",
                    border: "1px solid var(--border-default)",
                  }}
                >
                  <div
                    onWheel={(e) => {
                      e.preventDefault();
                      setAddStepCount((n) =>
                        e.deltaY < 0 ? Math.min(100, n + 5) : Math.max(5, n - 5)
                      );
                    }}
                    title="点击加减或滚动滚轮调节数量"
                    style={{ display: "inline-flex", alignItems: "center", gap: 2 }}
                  >
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon"
                      style={{ width: 26, height: 26, borderRadius: 999 }}
                      onClick={() => setAddStepCount((n) => Math.max(5, n - 5))}
                    >
                      −
                    </button>
                    <div
                      style={{
                        minWidth: 42,
                        height: 26,
                        overflow: "hidden",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.span
                          key={addStepCount}
                          initial={{ y: 12, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={{ y: -12, opacity: 0 }}
                          transition={{ type: "spring", stiffness: 460, damping: 28 }}
                          className="mono"
                          style={{ fontSize: 15.5, fontWeight: 800, color: "var(--ink-primary)" }}
                        >
                          +{addStepCount}
                        </motion.span>
                      </AnimatePresence>
                    </div>
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon"
                      style={{ width: 26, height: 26, borderRadius: 999 }}
                      onClick={() => setAddStepCount((n) => Math.min(100, n + 5))}
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    className="btn btn-accent btn-sm"
                    style={{ borderRadius: 999, padding: "7px 16px" }}
                    onClick={async () => {
                      const nextExtra = Math.max(0, todayStudiedCount - dailyGoal) + addStepCount;
                      setExtraGoal(nextExtra);
                      saveDailyExtra(nextExtra, false);
                      const res = await apiFetch(
                        `/api/vocab?mode=today_queue&wordbookId=active&extra=${nextExtra}`
                      );
                      if (res.ok) {
                        const d = (await res.json()) as { words?: VocabWord[] };
                        if (d.words) setQueue(d.words);
                      }
                    }}
                  >
                    继续加练
                  </button>
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    setFreeMode(true);
                    saveDailyExtra(extraGoal, true);
                    const res = await apiFetch(
                      `/api/vocab?mode=today_queue&wordbookId=active&unlimited=1`
                    );
                    if (res.ok) {
                      const d = (await res.json()) as { words?: VocabWord[] };
                      if (d.words) setQueue(d.words);
                    }
                  }}
                  style={{
                    fontSize: 12.5,
                    color: "var(--ink-muted)",
                    textDecoration: "underline",
                    textUnderlineOffset: 3,
                  }}
                >
                  或开启无目标自由学
                </button>
              </div>

              {/* Tier 2: Clean 2-Card Next-Step Strip */}
              <div
                style={{
                  width: "100%",
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 10,
                  paddingTop: 18,
                  borderTop: "1px solid var(--border-subtle)",
                }}
              >
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={() => {
                    setDictationScope("today");
                    setDictationOpen(true);
                  }}
                  style={{
                    padding: "13px 16px",
                    borderRadius: 14,
                    background: "var(--bg-subtle)",
                    border: "1px solid var(--border-subtle)",
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    textAlign: "left",
                  }}
                >
                  <Headphones size={18} style={{ color: "var(--accent-text)", flexShrink: 0 }} />
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 750, color: "var(--ink-primary)" }}>听写今日单词</div>
                    <div style={{ fontSize: 11.5, color: "var(--ink-muted)" }}>听音拼写巩固记忆</div>
                  </div>
                </motion.button>

                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={() =>
                    onGenerateWithWords(
                      (todayStudiedList.length > 0 ? todayStudiedList : queue)
                        .slice(0, 6)
                        .map((w) => w.word)
                    )
                  }
                  style={{
                    padding: "13px 16px",
                    borderRadius: 14,
                    background: "var(--bg-subtle)",
                    border: "1px solid var(--border-subtle)",
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    textAlign: "left",
                  }}
                >
                  <Sparkles size={18} style={{ color: "var(--accent-text)", flexShrink: 0 }} />
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 750, color: "var(--ink-primary)" }}>用今日词写短文</div>
                    <div style={{ fontSize: 11.5, color: "var(--ink-muted)" }}>进入语境精读巩固</div>
                  </div>
                </motion.button>
              </div>
            </motion.div>
          ) : currentCard ? (
            <>
              <AnimatePresence mode="popLayout" custom={exitDirection}>
                <motion.div
                  key={currentCard.id}
                  custom={exitDirection}
                  variants={{
                    enter: { opacity: 0, y: 20, scale: 0.95, rotate: 0 },
                    center: { opacity: 1, y: 0, scale: 1, x: 0, rotate: 0 },
                    exit: (dir: "left" | "right" | "up") =>
                      dir === "right"
                        ? { opacity: 0, x: 180, y: -14, rotate: 6, scale: 0.96 }
                        : dir === "left"
                          ? { opacity: 0, x: -180, y: 12, rotate: -6, scale: 0.96 }
                          : { opacity: 0, y: -44, scale: 0.94, rotate: 0 },
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ type: "spring", stiffness: 360, damping: 28, mass: 0.9 }}
                >
                  <div
                    className={`progressive-card ${cardDisplayMode === "direct" || isFlipped ? "expanded" : "compact"}`}
                    style={{ cursor: cardDisplayMode === "direct" || isFlipped ? "default" : "pointer" }}
                    onClick={() => {
                      if (cardDisplayMode === "direct" || isFlipped) return;
                      const sel = window.getSelection();
                      if (sel && !sel.isCollapsed && sel.toString().trim().length > 0) {
                        return;
                      }
                      setIsFlipped(true);
                    }}
                  >
                    {cardDisplayMode === "flip" && !isFlipped ? (
                      /* ---------- State 1: Focused Compact Prompt Card ---------- */
                      <div style={{ padding: "24px 28px 22px", display: "flex", flexDirection: "column", minHeight: 296, justifyContent: "space-between" }}>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                          <div style={{ display: "flex", gap: 8 }}>
                            <span className="tag tag-accent">{currentCard.band}</span>
                            <span className="tag">{currentCard.topic}</span>
                          </div>
                          <span className={STATUS_LABELS[currentCard.status]?.cls ?? "tag"}>
                            {STATUS_LABELS[currentCard.status]?.label}
                          </span>
                        </div>

                        <div style={{ textAlign: "center", padding: "26px 0" }}>
                          {spellingActive ? (
                            <SpellingEngine
                              word={currentCard.word}
                              active={spellingActive}
                              initialChar={spellingInitChar}
                              onComplete={() => {
                                speakEnglish(currentCard.word, { accent });
                              }}
                              onCancel={() => {
                                setSpellingActive(false);
                                setSpellingInitChar(null);
                              }}
                              onSpaceAfterComplete={() => {
                                setSpellingActive(false);
                                setSpellingInitChar(null);
                                setIsFlipped(true);
                              }}
                              onRateAfterComplete={(rating) => {
                                setSpellingActive(false);
                                setSpellingInitChar(null);
                                void handleRate(currentCard, rating, true);
                              }}
                            />
                          ) : (
                            <div
                              style={{
                                fontSize: 50,
                                fontWeight: 800,
                                letterSpacing: "-0.035em",
                                lineHeight: 1.12,
                                color: "var(--ink-primary)",
                              }}
                            >
                              {currentCard.word}
                            </div>
                          )}

                          <div
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 10,
                              marginTop: 14,
                            }}
                          >
                            <span className="mono" style={{ color: "var(--ink-muted)", fontSize: 15 }}>
                              {currentCard.partOfSpeech} {currentCard.phonetic}
                            </span>
                            <button
                              type="button"
                              className="btn btn-secondary btn-icon"
                              aria-label="朗读单词"
                              onClick={(e) => {
                                e.stopPropagation();
                                speakEnglish(currentCard.word, { accent });
                              }}
                            >
                              <Volume2 size={16} />
                            </button>
                          </div>
                        </div>

                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            color: "var(--ink-muted)",
                            fontSize: 12,
                          }}
                        >
                          <span>按 Space 揭晓释义 · 直接敲字母拼写</span>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            style={{
                              fontSize: 12.5,
                              color: "var(--ink-muted)",
                              fontWeight: 600,
                              padding: "4px 9px",
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              setDetailWord(currentCard);
                            }}
                          >
                            详情 ↗
                          </button>
                        </div>
                      </div>
                    ) : (
                      /* ---------- State 2: Unified Focused Single-Column Learning Card (Direct & Flipped) ---------- */
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.2 }}
                        onClick={() => {
                          if (cardDisplayMode === "flip" && !pendingNextRating) {
                            const sel = window.getSelection();
                            if (sel && !sel.isCollapsed) return;
                            setIsFlipped(false);
                          }
                        }}
                        style={{
                          padding: "20px 30px 24px",
                          cursor:
                            cardDisplayMode === "flip" && !pendingNextRating
                              ? "pointer"
                              : "default",
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "flex-end", gap: 6, marginBottom: 4 }}>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            style={{
                              fontSize: 12.5,
                              color: "var(--ink-muted)",
                              fontWeight: 600,
                              padding: "4px 9px",
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              setDetailWord(currentCard);
                            }}
                          >
                            详情 ↗
                          </button>
                          {cardDisplayMode === "flip" && !pendingNextRating && (
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              style={{ fontSize: 12, padding: "4px 8px" }}
                              onClick={(e) => {
                                e.stopPropagation();
                                setIsFlipped(false);
                              }}
                            >
                              <RotateCw size={12} /> 收起
                            </button>
                          )}
                        </div>

                        <div style={{ textAlign: "center", padding: "6px 0 18px" }}>
                          <div
                            style={{
                              fontSize: 42,
                              fontWeight: 850,
                              letterSpacing: "-0.03em",
                              color: "var(--ink-primary)",
                              lineHeight: 1.15,
                            }}
                          >
                            {currentCard.word}
                          </div>

                          <div
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 8,
                              marginTop: 8,
                              color: "var(--ink-muted)",
                              fontSize: 14.5,
                            }}
                          >
                            {currentCard.partOfSpeech && (
                              <span
                                style={{
                                  fontSize: 12,
                                  fontWeight: 650,
                                  color: "var(--accent)",
                                  background: "var(--accent-soft)",
                                  padding: "1px 8px",
                                  borderRadius: 999,
                                }}
                              >
                                {currentCard.partOfSpeech}
                              </span>
                            )}
                            <span className="phonetic">{currentCard.phonetic}</span>
                            <button
                              type="button"
                              className="btn btn-ghost btn-icon"
                              style={{ width: 28, height: 28 }}
                              onClick={(e) => {
                                e.stopPropagation();
                                speakEnglish(currentCard.word, { accent });
                              }}
                              title="朗读发音"
                            >
                              <Volume2 size={15} />
                            </button>
                          </div>

                          <div
                            style={{
                              fontSize: 19,
                              fontWeight: 700,
                              color: "var(--ink-primary)",
                              marginTop: 14,
                              lineHeight: 1.45,
                            }}
                          >
                            {currentCard.meaningZh}
                          </div>
                          {currentCard.meaningEn && (
                            <div
                              data-word-lookup="true"
                              onClick={(e) => e.stopPropagation()}
                              style={{ fontSize: 13, color: "var(--ink-muted)", marginTop: 4, cursor: "text" }}
                            >
                              {currentCard.meaningEn}
                            </div>
                          )}
                        </div>

                        <div
                          data-word-lookup="true"
                          onClick={(e) => e.stopPropagation()}
                          style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: 16, cursor: "text" }}
                        >
                          {currentCard.examples.length > 0 ? (
                            <div
                              style={{
                                padding: "14px 16px",
                                borderRadius: 14,
                                background: "var(--bg-subtle)",
                                border: "1px solid var(--border-subtle)",
                              }}
                            >
                              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "flex-start" }}>
                                <p style={{ fontFamily: "var(--font-reading)", fontSize: 16, lineHeight: 1.6, color: "var(--ink-primary)", margin: 0 }}>
                                  {highlightWordInSentence(currentCard.examples[0].en, currentCard.word)}
                                </p>
                                <button
                                  type="button"
                                  className="btn btn-ghost btn-icon"
                                  style={{ width: 26, height: 26, flexShrink: 0 }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    speakEnglish(currentCard.examples[0].en, { accent });
                                  }}
                                >
                                  <Volume2 size={14} />
                                </button>
                              </div>
                              <p style={{ fontSize: 13.5, color: "var(--ink-secondary)", marginTop: 6, marginBottom: 0, lineHeight: 1.5 }}>
                                {currentCard.examples[0].zh}
                              </p>
                            </div>
                          ) : (
                            <div style={{ textAlign: "center", fontSize: 13, color: "var(--ink-muted)" }}>
                              暂无例句，点击右上角「详情」可使用 AI 生成专属例句。
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Tactile Mastery Floating Pill Island (Apple / Figma + Linear Semantic Dots) */}
              {pendingNextRating ? (
                <div style={{ display: "flex", justifyContent: "center", marginTop: 18 }}>
                  <motion.button
                    initial={{ opacity: 0, y: 6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    whileHover={{ y: -2, boxShadow: "0 12px 30px rgba(15, 23, 42, 0.12)" }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ type: "spring", stiffness: 550, damping: 26 }}
                    type="button"
                    disabled={ratingBusy}
                    onClick={() => void handleRate(currentCard, pendingNextRating, true, false, true)}
                    style={{
                      height: 48,
                      padding: "0 28px",
                      borderRadius: 999,
                      border: "1px solid rgba(15, 23, 42, 0.09)",
                      background: "rgba(255, 255, 255, 0.92)",
                      backdropFilter: "blur(16px)",
                      color: "var(--ink-primary)",
                      fontSize: 14,
                      fontWeight: 700,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 10,
                      cursor: "pointer",
                      boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08), inset 0 1px 0 #fff",
                    }}
                  >
                    <span
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: 999,
                        background: "var(--accent)",
                        boxShadow: "0 0 8px rgba(26, 127, 90, 0.45)",
                      }}
                    />
                    <span>下一个 →</span>
                    <kbd
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        padding: "2px 6px",
                        borderRadius: 5,
                        background: "#f8fafc",
                        border: "1px solid #cbd5e1",
                        boxShadow: "0 1.5px 0 #cbd5e1",
                        color: "#64748b",
                        fontFamily: "var(--font-mono)",
                      }}
                    >
                      ↵
                    </kbd>
                  </motion.button>
                </div>
              ) : (
                <div style={{ display: "flex", justifyContent: "center", marginTop: 18 }}>
                  <div
                    onMouseLeave={() => setHoveredRatingKey(null)}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      padding: 5,
                      borderRadius: 999,
                      background: "rgba(255, 255, 255, 0.9)",
                      backdropFilter: "blur(18px)",
                      border: "1px solid rgba(15, 23, 42, 0.08)",
                      boxShadow:
                        "0 10px 30px rgba(15, 23, 42, 0.07), 0 2px 6px rgba(15, 23, 42, 0.03), inset 0 1px 0 #fff",
                    }}
                  >
                    {[
                      {
                        key: "unfamiliar" as const,
                        label: "不认识",
                        kbd: "1",
                        dot: "#ef4444",
                        glow: "rgba(239, 68, 68, 0.5)",
                      },
                      {
                        key: "fuzzy" as const,
                        label: "有点模糊",
                        kbd: "2",
                        dot: "#f59e0b",
                        glow: "rgba(245, 158, 11, 0.5)",
                      },
                      {
                        key: "mastered" as const,
                        label: "已掌握",
                        kbd: "↵",
                        dot: "#16a34a",
                        glow: "rgba(22, 163, 74, 0.5)",
                      },
                    ].map((btn, idx) => {
                      const isHov = hoveredRatingKey === btn.key;
                      return (
                        <React.Fragment key={btn.key}>
                          {idx > 0 && (
                            <span
                              style={{
                                width: 1,
                                height: 16,
                                background: "rgba(15, 23, 42, 0.08)",
                                margin: "0 2px",
                                opacity: hoveredRatingKey ? 0.35 : 1,
                                transition: "opacity 0.2s ease",
                              }}
                            />
                          )}
                          <motion.button
                            onMouseEnter={() => setHoveredRatingKey(btn.key)}
                            whileTap={{ scale: 0.95 }}
                            transition={{ type: "spring", stiffness: 600, damping: 28 }}
                            type="button"
                            disabled={ratingBusy}
                            onClick={() => void handleRate(currentCard, btn.key, true)}
                            style={{
                              position: "relative",
                              height: 40,
                              padding: "0 20px",
                              borderRadius: 999,
                              border: "none",
                              background: "transparent",
                              color: isHov ? "#0f172a" : "var(--ink-primary)",
                              fontSize: 13.5,
                              fontWeight: btn.key === "mastered" || isHov ? 700 : 600,
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 8,
                              cursor: "pointer",
                              transition: "color 0.18s ease",
                            }}
                          >
                            {isHov && (
                              <motion.span
                                layoutId="rating-island-hover-pill"
                                transition={{ type: "spring", stiffness: 520, damping: 34 }}
                                style={{
                                  position: "absolute",
                                  inset: 0,
                                  borderRadius: 999,
                                  background: "rgba(15, 23, 42, 0.055)",
                                  boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.8)",
                                  zIndex: 0,
                                }}
                              />
                            )}
                            <motion.span
                              animate={{
                                scale: isHov ? 1.3 : 1,
                                boxShadow: isHov ? `0 0 10px ${btn.glow}` : "none",
                              }}
                              transition={{ type: "spring", stiffness: 500, damping: 25 }}
                              style={{
                                position: "relative",
                                zIndex: 1,
                                width: 6.5,
                                height: 6.5,
                                borderRadius: 999,
                                background: btn.dot,
                                flexShrink: 0,
                              }}
                            />
                            <span style={{ position: "relative", zIndex: 1 }}>{btn.label}</span>
                            <motion.kbd
                              animate={{ y: isHov ? -1 : 0 }}
                              transition={{ type: "spring", stiffness: 500, damping: 25 }}
                              style={{
                                position: "relative",
                                zIndex: 1,
                                fontSize: 10,
                                fontWeight: 700,
                                minWidth: 18,
                                padding: "1.5px 5px",
                                borderRadius: 5,
                                background: "#fff",
                                border: "1px solid #cbd5e1",
                                boxShadow: isHov
                                  ? "0 2.5px 0 #94a3b8, inset 0 1px 0 #fff"
                                  : "0 1.5px 0 #cbd5e1, inset 0 1px 0 #fff",
                                color: isHov ? "#0f172a" : "#64748b",
                                fontFamily: "var(--font-mono)",
                                lineHeight: 1.2,
                              }}
                            >
                              {btn.kbd}
                            </motion.kbd>
                          </motion.button>
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div
              className="surface-card"
              style={{ padding: 48, textAlign: "center" }}
            >
              <p style={{ fontSize: 16, fontWeight: 650 }}>今日复习队列已清空！</p>
              <p style={{ color: "var(--ink-secondary)", marginTop: 6 }}>
                可以去阅读实验室用今日词汇生成短文巩固。
              </p>
            </div>
          )}
        </div>
      ) : (
        /* ---------- Word List View (Slim Single-Row Toolbar) ---------- */
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              marginBottom: 18,
              flexWrap: "wrap",
            }}
          >
            {/* Left: All vs Today Scope + List Unit Selector + Search */}
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <div className="segmented" style={{ padding: 2 }} aria-label="切换全部词表或今日单词">
                <button
                  type="button"
                  className={`segmented-item ${listScope === "all" ? "active" : ""}`}
                  style={{ padding: "5px 10px", fontSize: 12.5 }}
                  onClick={() => setListScope("all")}
                >
                  {listScope === "all" && (
                    <motion.span layoutId="vocab-list-scope" className="segmented-bg" />
                  )}
                  全部词表
                </button>
                <button
                  type="button"
                  className={`segmented-item ${listScope === "today" ? "active" : ""}`}
                  style={{ padding: "5px 10px", fontSize: 12.5 }}
                  onClick={() => setListScope("today")}
                >
                  {listScope === "today" && (
                    <motion.span layoutId="vocab-list-scope" className="segmented-bg" />
                  )}
                  今日学习 ({todayStudiedList.length})
                </button>
                <button
                  type="button"
                  className={`segmented-item ${listScope === "learned" ? "active" : ""}`}
                  style={{ padding: "5px 10px", fontSize: 12.5 }}
                  onClick={() => setListScope("learned")}
                >
                  {listScope === "learned" && (
                    <motion.span layoutId="vocab-list-scope" className="segmented-bg" />
                  )}
                  已学单词 ({learnedWords.length})
                </button>
              </div>

              {listScope === "all" && words.length > 0 && (
                <VerbaSelect
                  size="sm"
                  width={156}
                  value={selectedListUnit}
                  onChange={setSelectedListUnit}
                  ariaLabel="按 50 词单元分组筛选"
                  options={listUnitOptions}
                />
              )}

              <div style={{ position: "relative", width: 210 }}>
                <Search
                  size={14}
                  style={{
                    position: "absolute",
                    left: 10,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "var(--ink-muted)",
                  }}
                />
                <input
                  className="input"
                  style={{ paddingLeft: 32, paddingTop: 6, paddingBottom: 6, fontSize: 13 }}
                  placeholder="搜索英文或中文..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {/* Right: Filter Popover + Hide Chinese + Icon Layout Toggle + Dictation */}
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <div style={{ position: "relative" }}>
                <button
                  type="button"
                  className={`btn btn-sm ${
                    selectedTopic !== "All" || selectedStatus !== "all"
                      ? "btn-soft-accent"
                      : "btn-secondary"
                  }`}
                  onClick={() => setFilterPopoverOpen((p) => !p)}
                >
                  <SlidersHorizontal size={13} /> 筛选
                  {(selectedTopic !== "All" || selectedStatus !== "all") && (
                    <span
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: "50%",
                        background: "var(--accent)",
                      }}
                    />
                  )}
                </button>

                <AnimatePresence>
                  {filterPopoverOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4, scale: 0.97 }}
                      transition={{ duration: 0.15 }}
                      style={{
                        position: "absolute",
                        right: 0,
                        top: "calc(100% + 8px)",
                        width: 280,
                        padding: 14,
                        borderRadius: 14,
                        background: "rgba(255, 255, 255, 0.97)",
                        backdropFilter: "blur(16px)",
                        border: "1px solid var(--border-default)",
                        boxShadow: "var(--shadow-lg)",
                        zIndex: 60,
                        display: "flex",
                        flexDirection: "column",
                        gap: 12,
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: "var(--ink-muted)", marginBottom: 6 }}>
                          掌握状态
                        </div>
                        <VerbaSelect
                          size="sm"
                          width="100%"
                          value={selectedStatus}
                          onChange={setSelectedStatus}
                          ariaLabel="按掌握状态筛选"
                          options={[
                            { value: "all", label: "全部状态" },
                            { value: "new", label: "新词" },
                            { value: "learning", label: "需巩固" },
                            { value: "fuzzy", label: "模糊" },
                            { value: "mastered", label: "已掌握" },
                          ]}
                        />
                      </div>

                      <div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: "var(--ink-muted)", marginBottom: 6 }}>
                          话题分类
                        </div>
                        <VerbaSelect
                          size="sm"
                          width="100%"
                          value={selectedTopic}
                          onChange={setSelectedTopic}
                          ariaLabel="按话题筛选"
                          options={[
                            { value: "All", label: "全部话题" },
                            ...topics.map((t) => ({ value: t, label: t })),
                          ]}
                        />
                      </div>

                      <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 4 }}>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => {
                            setSelectedTopic("All");
                            setSelectedStatus("all");
                          }}
                        >
                          重置
                        </button>
                        <button
                          type="button"
                          className="btn btn-dark btn-sm"
                          onClick={() => setFilterPopoverOpen(false)}
                        >
                          完成
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button
                type="button"
                className={`btn btn-sm ${hideChinese ? "btn-dark" : "btn-secondary"}`}
                onClick={() => setHideChinese((prev) => !prev)}
                title="隐藏中文释义以自测（悬停可临时偷看）"
              >
                {hideChinese ? <EyeOff size={14} /> : <Eye size={14} />}
                {hideChinese ? "已隐藏中文" : "隐藏中文"}
              </button>

              <div className="segmented" style={{ padding: 2 }} aria-label="切换卡片或列表视图">
                <button
                  type="button"
                  className={`segmented-item ${listLayout === "list" ? "active" : ""}`}
                  style={{ padding: "5px 8px" }}
                  onClick={() => setListLayout("list")}
                  title="列表视图"
                >
                  {listLayout === "list" && (
                    <motion.span layoutId="vocab-list-layout" className="segmented-bg" />
                  )}
                  <List size={14} />
                </button>
                <button
                  type="button"
                  className={`segmented-item ${listLayout === "cards" ? "active" : ""}`}
                  style={{ padding: "5px 8px" }}
                  onClick={() => setListLayout("cards")}
                  title="卡片视图"
                >
                  {listLayout === "cards" && (
                    <motion.span layoutId="vocab-list-layout" className="segmented-bg" />
                  )}
                  <LayoutGrid size={14} />
                </button>
              </div>

              <button
                type="button"
                id="btn-add-word"
                className="btn btn-secondary btn-sm"
                onClick={() => setAddOpen(true)}
                title="添加生词"
              >
                <Plus size={14} /> 添加
              </button>

              <button
                type="button"
                className="btn btn-accent btn-sm"
                onClick={() => {
                  setDictationScope(selectedListUnit === "all" ? "0" : selectedListUnit);
                  setDictationOpen(true);
                }}
              >
                <Headphones size={14} /> 听写
              </button>
            </div>
          </div>

          {/* Grouped 3-Tier Word List (Chunked for 60fps with 5,000+ words) */}
          <div style={{ display: "flex", flexDirection: "column", gap: 24, paddingRight: 44 }}>
            {groupedWords.map((group) => {
              if (group.items.length === 0) return null;
              const limit = visibleLimits[group.key];
              const slice = group.items.slice(0, limit);
              const remaining = group.items.length - slice.length;

              return (
                <section key={group.key} id={group.id} style={{ scrollMarginTop: 20 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "baseline",
                      justifyContent: "space-between",
                      marginBottom: 10,
                      paddingBottom: 6,
                      borderBottom: "1px solid var(--border-subtle)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <h3 style={{ fontSize: 15, fontWeight: 800, color: "var(--ink-primary)" }}>
                        {group.title}
                      </h3>
                      <span className="tag mono">{group.items.length}</span>
                      <span style={{ fontSize: 12, color: "var(--ink-muted)" }}>
                        {group.subtitle}
                      </span>
                    </div>
                  </div>

                  {listLayout === "list" ? (
                    <div className="vocab-list-rows">
                      {slice.map((w) => (
                        <div
                          key={w.id}
                          className="vocab-list-row"
                          style={{
                            gridTemplateColumns: "170px 125px 1fr auto 36px",
                            opacity: collapsingIds[w.id] ? 0 : 1,
                            transform: collapsingIds[w.id] ? "scaleY(0.75)" : "scaleY(1)",
                            transition: "opacity 0.2s ease, transform 0.2s ease",
                          }}
                          onClick={() => setDetailWord(w)}
                        >
                          <div style={{ fontWeight: 750, fontSize: 15, color: "var(--ink-primary)" }}>
                            {w.word}
                          </div>
                          <div className="mono" style={{ fontSize: 12, color: "var(--ink-muted)" }}>
                            {w.partOfSpeech} {w.phonetic}
                          </div>
                          <div
                            className={hideChinese ? "meaning-masked" : ""}
                            style={{ fontSize: 13.5, color: "var(--ink-secondary)" }}
                          >
                            {w.meaningZh}
                          </div>
                          <div
                            style={{ display: "flex", alignItems: "center", gap: 8 }}
                            onClick={(e) => e.stopPropagation()}
                          >
                            {w.status !== "mastered" ? (
                              <>
                                <StatusRollerPill
                                  status={
                                    rollingStatus[w.id] ??
                                    (w.status === "new" ? "new" : "familiar")
                                  }
                                  onToggle={() => handleRollerToggle(w)}
                                />

                                {/* Subtle Mastered Icon */}
                                <motion.button
                                  whileHover={{ scale: 1.12 }}
                                  whileTap={{ scale: 0.9 }}
                                  type="button"
                                  className="btn btn-ghost btn-icon"
                                  style={{ width: 28, height: 28, color: "var(--ink-muted)" }}
                                  onClick={() => handleMasteredToggle(w)}
                                  title="标记已掌握（不再背诵）"
                                  aria-label={`标记 ${w.word} 已掌握`}
                                >
                                  <CheckCircle2 size={16} />
                                </motion.button>
                              </>
                            ) : (
                              <motion.button
                                whileHover={{ scale: 1.12 }}
                                whileTap={{ scale: 0.9 }}
                                type="button"
                                className="btn btn-ghost btn-icon"
                                title="点击移出「已掌握」，恢复到熟悉队列"
                                onClick={() => handleMasteredToggle(w)}
                                style={{
                                  width: 28,
                                  height: 28,
                                  color: "var(--accent-text)",
                                }}
                              >
                                <CheckCircle2 size={16} />
                              </motion.button>
                            )}
                          </div>
                          <button
                            type="button"
                            className="btn btn-ghost btn-icon"
                            style={{ width: 30, height: 30 }}
                            aria-label={`朗读 ${w.word}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              speakEnglish(w.word, { accent });
                            }}
                          >
                            <Volume2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="vocab-grid">
                      {slice.map((w) => (
                        <div
                          key={w.id}
                          className="surface-card interactive vocab-card word-card"
                          style={{
                            opacity: collapsingIds[w.id] ? 0 : 1,
                            transform: collapsingIds[w.id] ? "scale(0.92)" : "scale(1)",
                            transition: "opacity 0.2s ease, transform 0.2s ease",
                          }}
                          onClick={() => setDetailWord(w)}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "flex-start",
                              justifyContent: "space-between",
                              gap: 8,
                            }}
                          >
                            <div>
                              <div className="vocab-card-word">{w.word}</div>
                              <div className="vocab-card-phonetic">
                                {w.partOfSpeech} {w.phonetic}
                              </div>
                            </div>
                            <button
                              type="button"
                              className="btn btn-ghost btn-icon"
                              aria-label={`朗读 ${w.word}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                speakEnglish(w.word, { accent });
                              }}
                            >
                              <Volume2 size={16} />
                            </button>
                          </div>

                          <div
                            className={hideChinese ? "meaning-masked" : ""}
                            style={{ fontSize: 14, color: "var(--ink-primary)", fontWeight: 550 }}
                          >
                            {w.meaningZh}
                          </div>

                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              marginTop: "auto",
                              paddingTop: 6,
                              gap: 6,
                            }}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <span className="tag mono">{w.band}</span>
                            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                              {w.status !== "mastered" ? (
                                <>
                                  <StatusRollerPill
                                    status={
                                      rollingStatus[w.id] ??
                                      (w.status === "new" ? "new" : "familiar")
                                    }
                                    onToggle={() => handleRollerToggle(w)}
                                  />
                                  <motion.button
                                    whileHover={{ scale: 1.12 }}
                                    whileTap={{ scale: 0.9 }}
                                    type="button"
                                    className="btn btn-ghost btn-icon"
                                    style={{ width: 26, height: 26, color: "var(--ink-muted)" }}
                                    onClick={() => handleMasteredToggle(w)}
                                    title="标记已掌握（不再背诵）"
                                  >
                                    <CheckCircle2 size={15} />
                                  </motion.button>
                                </>
                              ) : (
                                <motion.button
                                  whileHover={{ scale: 1.12 }}
                                  whileTap={{ scale: 0.9 }}
                                  type="button"
                                  className="btn btn-ghost btn-icon"
                                  title="点击移出「已掌握」，恢复到熟悉队列"
                                  onClick={() => handleMasteredToggle(w)}
                                  style={{ width: 26, height: 26, color: "var(--accent-text)" }}
                                >
                                  <CheckCircle2 size={15} />
                                </motion.button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {remaining > 0 && (
                    <div style={{ display: "flex", justifyContent: "center", marginTop: 12 }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() =>
                          setVisibleLimits((prev) => ({
                            ...prev,
                            [group.key]: prev[group.key] + 100,
                          }))
                        }
                      >
                        展开更多 {group.title}（还有 {remaining} 词）
                      </button>
                    </div>
                  )}
                </section>
              );
            })}
          </div>

          {/* Right-Edge Contacts-Style Quick Section Index */}
          <nav
            aria-label="词表分组快速导航"
            style={{
              position: "fixed",
              right: 16,
              top: "50%",
              transform: "translateY(-50%)",
              zIndex: 40,
              display: "flex",
              flexDirection: "column",
              gap: 4,
              padding: "6px 5px",
              borderRadius: 999,
              background: "rgba(255, 255, 255, 0.78)",
              backdropFilter: "blur(16px) saturate(160%)",
              WebkitBackdropFilter: "blur(16px) saturate(160%)",
              border: "1px solid var(--border-default)",
              boxShadow: "var(--shadow-sm)",
            }}
          >
            {groupedWords.map((g) => (
              <button
                key={g.key}
                type="button"
                onClick={() => {
                  document
                    .getElementById(g.id)
                    ?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                style={{
                  padding: "6px 8px",
                  borderRadius: 999,
                  fontSize: 11.5,
                  fontWeight: 700,
                  color: g.items.length > 0 ? "var(--ink-primary)" : "var(--ink-muted)",
                  opacity: g.items.length > 0 ? 1 : 0.45,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  lineHeight: 1.2,
                }}
                title={`跳转到${g.title} (${g.items.length})`}
              >
                <span>{g.key === "new" ? "新词" : g.key === "familiar" ? "熟悉" : "掌握"}</span>
                <span className="mono" style={{ fontSize: 10, color: "var(--accent-text)" }}>
                  {g.items.length}
                </span>
              </button>
            ))}
          </nav>
        </div>
      )}

      {/* ---------- Full-Screen Immersive Dictation Mode ---------- */}
      <DictationModal
        open={dictationOpen}
        onClose={() => setDictationOpen(false)}
        accent={accent}
        todayWords={todayStudiedList.length > 0 ? todayStudiedList : queue}
        allWords={words}
        initialScope={dictationScope}
        onMarkMistake={(w) => void handleRate(w, "unfamiliar", false)}
      />

      {/* ---------- Word Detail Slide-Over Drawer ---------- */}
      <AnimatePresence>
        {detailWord && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="overlay-backdrop"
            onClick={() => setDetailWord(null)}
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 420, damping: 36 }}
              className="drawer-panel"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                }}
              >
                <div>
                  <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                    <span className="tag tag-accent">{detailWord.band}</span>
                    <span className="tag">{detailWord.topic}</span>
                    <span className={STATUS_LABELS[detailWord.status]?.cls ?? "tag"}>
                      {STATUS_LABELS[detailWord.status]?.label}
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <h2 style={{ fontSize: 30, fontWeight: 800, letterSpacing: "-0.03em", margin: 0 }}>
                      {detailWord.word}
                    </h2>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      style={{ padding: "3px 8px", fontSize: 11.5 }}
                      onClick={() => speakEnglish(detailWord.word, { accent: "en-GB" })}
                    >
                      <Volume2 size={12} /> UK
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      style={{ padding: "3px 8px", fontSize: 11.5 }}
                      onClick={() => speakEnglish(detailWord.word, { accent: "en-US" })}
                    >
                      <Volume2 size={12} /> US
                    </button>
                  </div>
                  <div className="phonetic" style={{ color: "var(--ink-muted)", marginTop: 4, fontSize: 14 }}>
                    {detailWord.partOfSpeech} {detailWord.phonetic}
                  </div>
                  <div style={{ fontSize: 17, fontWeight: 700, color: "var(--ink-primary)", marginTop: 10, lineHeight: 1.45 }}>
                    {detailWord.meaningZh}
                  </div>
                  {detailWord.meaningEn && (
                    <div
                      data-word-lookup="true"
                      style={{ fontSize: 12.5, color: "var(--ink-muted)", marginTop: 3, cursor: "text" }}
                    >
                      {detailWord.meaningEn}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  onClick={() => setDetailWord(null)}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Word Forms & Derivatives in Detail Drawer */}
              {(() => {
                const fKey = detailWord.word.trim().toLowerCase();
                const forms = wordFormsMap[fKey];
                const items = forms?.derivatives ?? [];
                if (items.length === 0) return null;
                return (
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "var(--ink-muted)", letterSpacing: "0.05em", marginBottom: 8 }}>
                      词形与派生
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      {items.map((f) => (
                        <button
                          key={`${f.pos}-${f.word}`}
                          type="button"
                          onClick={() => speakEnglish(f.word, { accent })}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 8,
                            padding: "7px 11px",
                            borderRadius: 10,
                            background: "var(--bg-subtle)",
                            border: "1px solid var(--border-subtle)",
                            textAlign: "left",
                            cursor: "pointer",
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                            <span className="mono" style={{ fontSize: 11, fontWeight: 700, color: "var(--accent)", minWidth: 28 }}>
                              {f.pos}
                            </span>
                            <span style={{ fontSize: 13.5, fontWeight: 650, color: "var(--ink-primary)" }}>
                              {f.word}
                            </span>
                          </div>
                          <span style={{ fontSize: 12, color: "var(--ink-muted)" }}>{f.meaningZh}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Synonyms in Detail Drawer */}
              {detailWord.synonyms.length > 0 && (
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "var(--ink-muted)", letterSpacing: "0.05em", marginBottom: 8 }}>
                    近义辨析
                  </div>
                  <div
                    style={{
                      padding: "10px 12px",
                      borderRadius: 12,
                      background: "var(--bg-subtle)",
                      border: "1px solid var(--border-subtle)",
                    }}
                  >
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--ink-secondary)", marginBottom: 7 }}>
                      {detailWord.meaningZh.split(/[；;，,]/)[0]}
                    </div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {detailWord.synonyms.map((s) => (
                        <button
                          key={s}
                          type="button"
                          className="tag"
                          style={{ fontSize: 12.5, padding: "4px 10px", background: "#fff", color: "var(--ink-primary)", fontWeight: 600 }}
                          onClick={() => speakEnglish(s, { accent })}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Delete custom word action if applicable */}
              {detailWord.isCustom && (
                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ color: "var(--danger)" }}
                    onClick={() => void handleDeleteWord(detailWord)}
                  >
                    <Trash2 size={14} /> 删除自定义词
                  </button>
                </div>
              )}

              {/* Collocations */}
              {detailWord.collocations.length > 0 && (
                <div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 8,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        color: "var(--ink-muted)",
                        letterSpacing: "0.05em",
                      }}
                    >
                      高频词伙搭配
                    </span>
                    {detailWord.collocations.some(
                      (c) => !/[\u4e00-\u9fa5]/.test(c) && !collocationZhMap[c]
                    ) && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ padding: "2px 8px", fontSize: 11.5 }}
                        onClick={() => {
                          for (const c of detailWord.collocations) {
                            void lookupCollocationZh(c);
                          }
                        }}
                      >
                        显示中文释义
                      </button>
                    )}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {detailWord.collocations.map((c) => {
                      const zh = collocationZhMap[c];
                      const isLoading = collocationLoading[c];
                      return (
                        <button
                          key={c}
                          type="button"
                          className="word-chip"
                          style={{
                            padding: "7px 12px",
                            fontSize: 13,
                            justifyContent: "space-between",
                            width: "100%",
                            textAlign: "left",
                          }}
                          onClick={() => {
                            speakEnglish(c.replace(/（.*）/, ""), { accent });
                            void lookupCollocationZh(c);
                          }}
                        >
                          <span style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                            <strong style={{ fontWeight: 650 }}>{c}</strong>
                            {zh && (
                              <span style={{ fontSize: 12.5, color: "var(--ink-secondary)", fontWeight: 500 }}>
                                {zh}
                              </span>
                            )}
                            {isLoading && (
                              <span style={{ fontSize: 11.5, color: "var(--ink-muted)" }}>查义中...</span>
                            )}
                          </span>
                          <Volume2 size={13} opacity={0.55} style={{ flexShrink: 0 }} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Examples + AI Generate Fresh Example */}
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 10,
                  }}
                >
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: "var(--ink-muted)",
                      letterSpacing: "0.05em",
                    }}
                  >
                    语境例句 EXAMPLES
                  </span>
                  <button
                    type="button"
                    disabled={genExampleBusy}
                    className="btn btn-soft-accent btn-sm"
                    onClick={() => void handleGenerateExample(detailWord)}
                  >
                    {genExampleBusy ? (
                      <Loader2 size={14} className="spin" />
                    ) : (
                      <Sparkles size={14} />
                    )}
                    AI 换条新例句
                  </button>
                </div>

                <div data-word-lookup="true" style={{ display: "flex", flexDirection: "column", gap: 10, cursor: "text" }}>
                  {detailWord.examples.map((ex, i) => (
                    <div
                      key={`${ex.en.slice(0, 20)}-${i}`}
                      style={{
                        padding: 15,
                        borderRadius: 14,
                        background: "var(--bg-subtle)",
                        border: "1px solid var(--border-subtle)",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                        <p
                          style={{
                            fontFamily: "var(--font-reading)",
                            fontSize: 16.5,
                            lineHeight: 1.55,
                          }}
                        >
                          {ex.en}
                        </p>
                        <button
                          type="button"
                          className="btn btn-ghost btn-icon"
                          style={{ flexShrink: 0 }}
                          onClick={() => speakEnglish(ex.en, { accent })}
                        >
                          <Volume2 size={15} />
                        </button>
                      </div>
                      <p style={{ fontSize: 13, color: "var(--ink-secondary)", marginTop: 6 }}>
                        {ex.zh}
                      </p>
                      {ex.context && (
                        <span className="tag" style={{ marginTop: 8 }}>
                          {ex.context}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick mastery controls */}
              <div
                style={{
                  marginTop: "auto",
                  paddingTop: 14,
                  borderTop: "1px solid var(--border-subtle)",
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: 8,
                }}
              >
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => void handleRate(detailWord, "unfamiliar")}
                >
                  不认识
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => void handleRate(detailWord, "fuzzy")}
                >
                  模糊
                </button>
                <button
                  type="button"
                  className="btn btn-accent btn-sm"
                  onClick={() => void handleRate(detailWord, "mastered")}
                >
                  标记已掌握
                </button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---------- Add Custom Word Modal ---------- */}
      <AnimatePresence>
        {addOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-backdrop"
            onClick={() => setAddOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ type: "spring", stiffness: 440, damping: 32 }}
              className="modal-panel"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 16,
                }}
              >
                <h3 style={{ fontSize: 19, fontWeight: 750 }}>添加自定义生词</h3>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  onClick={() => setAddOpen(false)}
                >
                  <X size={18} />
                </button>
              </div>

              <form
                onSubmit={(e) => void handleAddWord(e)}
                style={{ display: "flex", flexDirection: "column", gap: 14 }}
              >
                <div>
                  <label style={{ fontSize: 13, fontWeight: 650, display: "block", marginBottom: 6 }}>
                    英文单词 *
                  </label>
                  <input
                    className="input"
                    required
                    autoFocus
                    placeholder="例如：serendipity / corroborate"
                    value={newWordInput}
                    onChange={(e) => setNewWordInput(e.target.value)}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 13, fontWeight: 650, display: "block", marginBottom: 6 }}>
                    中文释义（留空时，若已配置 API 将由 AI 自动补全音标、搭配与雅思例句）
                  </label>
                  <input
                    className="input"
                    placeholder="可选：手动填写释义，或留空自动补全"
                    value={newMeaningInput}
                    onChange={(e) => setNewMeaningInput(e.target.value)}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 13, fontWeight: 650, display: "block", marginBottom: 6 }}>
                    分类话题
                  </label>
                  <VerbaSelect
                    width="100%"
                    value={newTopicInput}
                    onChange={setNewTopicInput}
                    ariaLabel="选择分类话题"
                    options={[
                      { value: "Custom", label: "Custom（个人生词）" },
                      { value: "Environment", label: "Environment" },
                      { value: "Technology", label: "Technology" },
                      { value: "Education", label: "Education" },
                      { value: "Society", label: "Society" },
                      { value: "Economy", label: "Economy" },
                    ]}
                  />
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginTop: 8,
                  }}
                >
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      setAddOpen(false);
                      onOpenSettings();
                    }}
                  >
                    模型设置
                  </button>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setAddOpen(false)}
                    >
                      取消
                    </button>
                    <button
                      type="submit"
                      disabled={addingBusy}
                      className="btn btn-accent"
                    >
                      {addingBusy ? (
                        <>
                          <Loader2 size={15} className="spin" /> 补全中...
                        </>
                      ) : (
                        <>
                          <Sparkles size={15} /> 保存入库
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
