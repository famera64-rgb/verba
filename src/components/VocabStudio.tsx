"use client";
import { Phonetic } from "./ui/Phonetic";
import { VerbaSearch } from "./ui/VerbaFields";
import {VerbaToggle} from "./ui/VerbaToggle";

import { wordMatchRank } from "@/lib/word-match";
import { useTaskTarget } from "./TaskProvider";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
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
  Volume2,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { preloadEnglish, speakEnglish, stopSpeaking } from "@/lib/speech";
import type { VocabWord, Wordbook } from "@/lib/types";
import { ReviewInput } from "./ReviewInput";
import { WordRecord, AddPreview, BatchTools } from "./WordManagement";
import { StudyHome } from "./StudyHome";
import type { StudyPlan, StudyAction, Kind } from "@/lib/study";
import { DictationModal } from "./DictationModal";
import { useToast } from "./ToastProvider";
import { SpellingEngine } from "./ui/SpellingEngine";
import { VerbaSegmented } from "./ui/VerbaMotion";
import { VerbaSelect } from "./ui/VerbaSelect";
import { WordbookManager } from "./WordbookManager";

interface VocabStudioProps {
  autoSpeak: boolean;
  speechRate: number;
  onPracticeWords: (words: string[]) => void;
  bookSize?: number;
  plan: StudyPlan;
  quick: boolean;
  onStarted: () => void;
  onPlan: (p: StudyPlan) => void;
  accent: "en-GB" | "en-US";
  isActive?: boolean;
  initialInspectWord?: VocabWord | null;
  onClearInspectWord?: () => void;
  onDataChanged: () => void;
  onOpenSettings: () => void;
  onGenerateWithWords: (words: string[]) => void;
}

const EMPTY: VocabWord[] = [];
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
  const stem =
    clean.length >= 4 && clean.endsWith("e")
      ? clean.slice(0, -1).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      : clean.length >= 4 && clean.endsWith("y")
        ? clean.slice(0, -1).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "i"
        : escaped;
  const regex = new RegExp(
    `\\b(${escaped}(?:s|es|ed|d|ing|er|est|ly)?|${stem}(?:ed|ing|es|er|est))\\b`,
    "gi",
  );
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
      </mark>,
    );
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < sentence.length) {
    parts.push(sentence.slice(lastIndex));
  }
  return parts.length > 0 ? parts : sentence;
}

function StatusRollerPill({ status, onToggle }: { status: "new" | "familiar"; onToggle: () => void }) {
  const isFamiliar = status === "familiar";
  return (
    <motion.button
      whileTap={{ scale: 0.94 }}
      type="button"
      onClick={onToggle}
      aria-label={isFamiliar ? "点击切回新词" : "点击切换为熟悉"}
      data-tip=""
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
        border: isFamiliar ? "1px solid rgba(217, 119, 6, 0.28)" : "1px solid var(--border-default)",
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
  autoSpeak,
  speechRate,
  onPracticeWords,
  bookSize,
  plan,
  quick,
  onStarted,
  onPlan,
  accent,
  isActive = true,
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

  const [loading, setLoading] = useState(true);
  const [stage, setStage] = useState<Kind | null>(null);
  const [auto, setAuto] = useState(false);
  const [method, setMethod] = useState(plan.mode);
  const [weakPractice, setWeakPractice] = useState(false);
  const [group, setGroup] = useState("all");
  const retrying = stage === "review" && !plan.queue.review.length && !!plan.retry.length;
  const task = stage ? (retrying ? plan.retry : plan.queue[stage]) : EMPTY;
  const typing = stage === "review" && (method !== "cards" || retrying);
  const queue = typing ? EMPTY : task;
  const cardIndex = 0;

  // Filters & Word list display controls
  const [listScope, setListScope] = useState<"all" | "today" | "learned">("all");
  const [selectedTopic, setSelectedTopic] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedListUnit, setSelectedListUnit] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [batch, setBatch] = useState(false);
  const [selected, setSelected] = useState<number[]>([]);
  const [target, setTarget] = useState("");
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

  // Flashcard state
  const [isFlipped, setIsFlipped] = useState(false);
  const [cardDisplayMode, setCardDisplayMode] = useState<"flip" | "direct">("flip");
  const [pendingNextRating, setPendingNextRating] = useState<"unfamiliar" | "fuzzy" | null>(null);
  const [hoveredRatingKey, setHoveredRatingKey] = useState<string | null>(null);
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
    [wordFormsMap, formsLoading, pushToast],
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
  const [useAiFill, setUseAiFill] = useState(false);
  const [addingBusy, setAddingBusy] = useState(false);

  useEffect(() => {
    if (initialInspectWord) {
      queueMicrotask(() => setDetailWord(initialInspectWord));
      onClearInspectWord?.();
    }
  }, [initialInspectWord, onClearInspectWord]);

  const loadSequence = React.useRef(0);
  const fetchAll = useCallback(async () => {
    const sequence = ++loadSequence.current;

    try {
      const [booksRes, listRes] = await Promise.all([
        apiFetch("/api/wordbooks"),
        apiFetch("/api/vocab?wordbookId=active"),
      ]);
      if (sequence !== loadSequence.current) return;
      if (!booksRes.ok || !listRes.ok) throw Error();
      const booksData = (await booksRes.json()) as {
        wordbooks: Wordbook[];
        activeWordbook: Wordbook | null;
      };
      setWordbooks(booksData.wordbooks ?? []);
      setActiveWordbook(booksData.activeWordbook ?? null);

      const listData = (await listRes.json()) as {
        words: VocabWord[];
        topics: string[];
      };
      setWords(listData.words ?? []);
      setTopics(listData.topics ?? []);
      setLoading(false);
    } catch {
      pushToast("加载词库失败", "error");
      setLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) void fetchAll();
    });
    return () => {
      active = false;
    };
  }, [fetchAll, plan.bookId, bookSize]);

  useTaskTarget("vocab", () => {
    setViewMode("books");
    void fetchAll();
  });

  const done = () => {
    setBatch(false);
    setSelected([]);
    setDetailWord(null);
    void fetchAll();
    onDataChanged();
  };
  const selectWord = (word: VocabWord) => {
    if (!batch) {
      setDetailWord(word);
      return;
    }
    if (selected.length >= 200 && !selected.includes(word.id)) {
      pushToast("一次最多选择 200 个单词", "info");
      return;
    }
    setSelected((prev) =>
      prev.includes(word.id) ? prev.filter((id) => id !== word.id) : [...prev, word.id],
    );
  };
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

  const todayStudiedList = useMemo(
    () =>
      plan.studied.filter(
        (w) =>
          group === "all" || (group === "weak" ? plan.weak.some((x) => x.id === w.id) : w.kind === group),
      ),
    [plan, group],
  );
  // Only words actually studied in Flashcards (today or any previous day; manual Word List triage has studiedTodayDate === null)
  const learnedWords = useMemo(() => words.filter((w) => Boolean(w.studiedTodayDate)), [words]);

  const filteredWords = useMemo(() => {
    const unitSize = 50;
    const baseList =
      listScope === "today"
        ? todayStudiedList
        : listScope === "learned"
          ? learnedWords
          : selectedListUnit === "all" || !listUnitOptions.some((o) => o.value === selectedListUnit)
            ? words
            : words.slice(Number(selectedListUnit) * unitSize, (Number(selectedListUnit) + 1) * unitSize);

    const matches = baseList.filter((w) => {
      if (selectedTopic !== "All" && w.topic !== selectedTopic) return false;
      if (selectedStatus !== "all" && w.status !== selectedStatus) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        return (
          w.word.toLowerCase().includes(q) ||
          w.meaningZh.includes(searchQuery.trim()) ||
          w.meaningEn.toLowerCase().includes(q)
        );
      }
      return true;
    });
    const query = searchQuery.trim().toLowerCase();
    return query
      ? matches.sort((a, b) => wordMatchRank(a.word, query) - wordMatchRank(b.word, query))
      : matches;
  }, [
    words,
    todayStudiedList,
    learnedWords,
    listScope,
    selectedListUnit,
    listUnitOptions,
    selectedTopic,
    selectedStatus,
    searchQuery,
  ]);

  const groupedWords = useMemo(() => {
    const newList: VocabWord[] = [];
    const familiarList: VocabWord[] = [];
    const masteredList: VocabWord[] = [];
    for (const w of filteredWords) {
      if (w.status === "mastered") masteredList.push(w);
      else if (w.status === "fuzzy" || w.status === "learning") familiarList.push(w);
      else newList.push(w);
    }
    const groups = [
      {
        key: "new" as const,
        id: "vocab-sec-new",
        title: "新词",
        subtitle: "尚未学习的新词汇",
        items: newList,
      },
      {
        key: "familiar" as const,
        id: "vocab-sec-familiar",
        title: "熟悉 / 学习中",
        subtitle: "正在巩固或有点模糊的词",
        items: familiarList,
      },
      {
        key: "mastered" as const,
        id: "vocab-sec-mastered",
        title: "已掌握",
        subtitle: "已掌握，按记忆间隔安排复习",
        items: masteredList,
      },
    ];
    const query = searchQuery.trim().toLowerCase();
    const firstMatch = (items: VocabWord[]) => (items.length ? wordMatchRank(items[0].word, query) : 5);
    return query ? groups.sort((a, b) => firstMatch(a.items) - firstMatch(b.items)) : groups;
  }, [filteredWords, searchQuery]);

  const currentCard = queue[cardIndex] ?? null;

  const isGoalCompleted = !currentCard;
  const lock = React.useRef(false);
  const send = useCallback(
    async (action: Omit<StudyAction, "token" | "version" | "day">) => {
      if (lock.current) return;
      lock.current = true;
      setRatingBusy(true);
      try {
        const res = await apiFetch("/api/study", {
          method: "POST",
          body: JSON.stringify({
            ...action,
            token:
              crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-"),
            day: plan.day,
            version: plan.version,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          if (data.plan) onPlan(data.plan);
          throw Error();
        }
        const next = data as StudyPlan;
        onPlan(next);
        setIsFlipped(false);
        setPendingNextRating(null);
        setSpellingActive(false);
        setSpellingInitChar(null);
        if (action.op === "undo") void fetchAll();
        else if (action.id) {
          const updated = next.studied.find((w) => w.id === action.id);
          if (updated) setWords((prev) => prev.map((w) => (w.id === updated.id ? updated : w)));
        }
        return next;
      } catch {
        pushToast("保存未确认，正在重新获取进度，请核对后重试", "error");
        onDataChanged();
      } finally {
        setRatingBusy(false);
        lock.current = false;
      }
    },
    [plan.day, plan.version, onPlan, fetchAll, pushToast, onDataChanged],
  );
  const start = useCallback(
    async (k: Kind | "quick") => {
      const p = await send({ op: "start", kind: k === "quick" ? "review" : k });
      if (!p) return;
      setMethod(p.mode);
      setAuto(k === "quick");
      setStage(
        k === "quick"
          ? p.queue.review.length || p.retry.length
            ? "review"
            : p.queue.learn.length
              ? "learn"
              : null
          : k,
      );
    },
    [send],
  );
  useEffect(() => {
    if (quick && isActive && !loading && !ratingBusy) {
      onStarted();
      queueMicrotask(() => {
        setViewMode("flashcards");
        void start("quick");
      });
    }
  }, [quick, isActive, loading, ratingBusy, onStarted, start]);
  const transition = auto && stage === "review" && !task.length && !!plan.queue.learn.length;
  useEffect(() => {
    if (!transition || !isActive || viewMode !== "flashcards") return;
    const t = setTimeout(() => setStage("learn"), 1550);
    return () => clearTimeout(t);
  }, [transition, isActive, viewMode]);
  useEffect(() => {
    if (!isActive) {
      stopSpeaking();
    }
  }, [isActive]);

  // Auto-load 0-token local inflections + any cached derivatives when card is expanded or detail drawer opens
  useEffect(() => {
    if (isFlipped && currentCard) {
      queueMicrotask(() => void loadWordForms(currentCard.word, false));
    }
  }, [isFlipped, currentCard, loadWordForms]);

  useEffect(() => {
    if (detailWord) {
      queueMicrotask(() => void loadWordForms(detailWord.word, false));
    }
  }, [detailWord, loadWordForms]);

  // Reset spelling mode, auto-pronounce current card & preload next 2 cards (skip when hidden or completion card is showing)
  const pronounce = React.useEffectEvent(() => {
    if (
      autoSpeak &&
      isActive &&
      viewMode === "flashcards" &&
      currentCard &&
      !dictationOpen &&
      !isGoalCompleted
    ) {
      speakEnglish(currentCard.word, { accent, rate: speechRate });
      const next1 = queue[cardIndex + 1];
      const next2 = queue[cardIndex + 2];
      if (next1) preloadEnglish(next1.word, accent);
      if (next2) preloadEnglish(next2.word, accent);
    }
  });
  useEffect(() => {
    pronounce();
  }, [currentCard?.id, viewMode, dictationOpen, accent]);

  // Press any letter A-Z on flashcard front to immediately enter muscle-memory spelling mode
  useEffect(() => {
    if (
      !isActive ||
      viewMode !== "flashcards" ||
      !currentCard ||
      isFlipped ||
      spellingActive ||
      dictationOpen ||
      addOpen ||
      detailWord
    ) {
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
  }, [isActive, viewMode, currentCard, isFlipped, spellingActive, dictationOpen, addOpen, detailWord]);

  const handleRate = useCallback(
    async (wordObj: VocabWord, rating: "unfamiliar" | "fuzzy" | "mastered", advanceCard = false) => {
      if (ratingBusy) return;
      // In flip mode, if user clicks "unfamiliar" or "fuzzy" while still on the front,
      // flip to reveal the meaning first instead of skipping away blindly!
      if (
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

      if (advanceCard && stage) {
        setExitDirection(rating === "mastered" ? "right" : rating === "fuzzy" ? "up" : "left");
        await send({
          op: "answer",
          kind: stage,
          id: wordObj.id,
          attempt: { mode: "cards", errors: 0, hint: 0, grade: rating },
        });
        return;
      }
      try {
        const res = await apiFetch("/api/vocab/" + wordObj.id, {
          method: "PATCH",
          body: JSON.stringify({ rating, skipTodayMark: true }),
        });
        if (!res.ok) throw Error();
        const { word } = await res.json();
        setWords((prev) => prev.map((w) => (w.id === word.id ? word : w)));
        setDetailWord((prev) => (prev?.id === word.id ? word : prev));
        onDataChanged();
      } catch {
        pushToast("更新失败", "error");
      } finally {
        setRatingBusy(false);
      }
    },
    [stage, send, pushToast, ratingBusy, onDataChanged, isFlipped, cardDisplayMode, setDetailWord],
  );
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
            ? handleRate(w, "fuzzy", false)
            : (async () => {
                const res = await apiFetch(`/api/vocab/${w.id}`, {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ resetToNew: true }),
                });
                const data = (await res.json()) as { word?: VocabWord };
                if (data.word) {
                  setWords((prev) => prev.map((item) => (item.id === data.word!.id ? data.word! : item)));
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
      void handleRate(w, nextRating, false).finally(() => {
        setCollapsingIds((prev) => {
          const copy = { ...prev };
          delete copy[w.id];
          return copy;
        });
      });
    }, 220);
  };

  // Keyboard shortcuts in flashcard mode (Enter = mastered)
  useEffect(() => {
    if (
      !isActive ||
      viewMode !== "flashcards" ||
      !currentCard ||
      addOpen ||
      detailWord ||
      spellingActive ||
      dictationOpen
    )
      return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('[role="radiogroup"]')) return;
      if (document.activeElement?.tagName === "INPUT" || document.activeElement?.tagName === "TEXTAREA") {
        return;
      }
      if (pendingNextRating) {
        if (e.key === "Enter") {
          e.preventDefault();
          void handleRate(currentCard, pendingNextRating, true);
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
  }, [
    isActive,
    addOpen,
    cardDisplayMode,
    currentCard,
    detailWord,
    dictationOpen,
    handleRate,
    pendingNextRating,
    spellingActive,
    viewMode,
  ]);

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
          pushToast(data.error ?? "AI 服务暂未启用", "info", {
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

        pushToast("已生成一条新的雅思语境例句", "success");
      }
    } finally {
      setGenExampleBusy(false);
    }
  };

  const handleAddWord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (addingBusy || !newWordInput.trim()) return;
    setAddingBusy(true);
    try {
      const res = await apiFetch("/api/vocab", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          word: newWordInput.trim(),
          meaningZh: newMeaningInput.trim(),
          topic: newTopicInput,
          wordbookId: Number(target),
          autoFillWithAI: useAiFill,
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
      const destination = wordbooks.find((b) => b.id === Number(target));
      pushToast(
        (data.alreadyExists ? "已沿用原有记忆 · " : "已添加 · ") +
          data.word.word +
          " → " +
          (destination?.name ?? "所选词书"),
        "success",
      );
      void fetchAll();
      onDataChanged();
      setAddOpen(false);
      setNewWordInput("");
      setNewMeaningInput("");
      setDetailWord(data.word);
    } catch {
      pushToast("添加未确认，请重新查词核对", "error");
    } finally {
      setAddingBusy(false);
    }
  };

  return (
    <div>
      <header className="page-header" style={{ marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <h1 className="page-title" style={{ fontSize: 22 }}>
            {viewMode === "books"
              ? "单词书"
              : viewMode === "flashcards"
                ? "词库记忆"
                : activeWordbook
                  ? activeWordbook.name
                  : "单词书与记忆"}
          </h1>
          {activeWordbook && viewMode === "list" && (
            <span className="tag mono">{activeWordbook.totalWords.toLocaleString()} 词</span>
          )}
          <button
            type="button"
            className="vb-dict-mobile"
            onClick={() => window.dispatchEvent(new Event("verba:open-dict"))}
          >
            <Search size={16} />
            查词
          </button>
        </div>

        <VerbaSegmented
          label="词库视图"
          value={viewMode}
          options={[
            { value: "flashcards", label: "今日任务" },
            { value: "list", label: "单词表 (" + words.length + ")" },
            { value: "books", label: "单词书 (" + wordbooks.length + ")" },
          ]}
          onChange={(v) => {
            setStage(null);
            stopSpeaking();
            setBatch(false);
            setSelected([]);
            if (v === "books") void fetchAll();
            setViewMode(v);
            setSpellingActive(false);
            setPendingNextRating(null);
          }}
        />
      </header>

      {loading ? (
        <div className="shimmer" style={{ height: 360, borderRadius: 20 }} />
      ) : viewMode === "books" ? (
        <WordbookManager
          wordbooks={wordbooks}
          activeWordbook={activeWordbook}
          onWordbooksChanged={(nextBooks, nextActive) => {
            if (nextActive?.id !== activeWordbook?.id) {
              setSelectedListUnit("all");
              setSelectedTopic("All");
              setSelectedStatus("all");
              setSearchQuery("");
              setListScope("all");
            }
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

        !stage ? (
          <StudyHome
            p={plan}
            book={activeWordbook?.name ?? "全部词汇"}
            total={words.length}
            learned={words.filter((w) => w.status !== "new").length}
            settings={onOpenSettings}
            books={() => setViewMode("books")}
            busy={ratingBusy}
            practice={() => {
              setWeakPractice(true);
              setDictationScope("today");
              setDictationOpen(true);
            }}
            start={start}
            article={() => onGenerateWithWords(plan.candidates.slice(0, 6).map((w) => w.word))}
            extra={async (kind, op, amount) => {
              const p = await send({ kind, op, amount, bookId: plan.bookId });
              if (p && op !== "stop" && p.queue[kind].length) {
                setMethod(p.mode);
                setAuto(false);
                setStage(kind);
              }
              return !!p;
            }}
          />
        ) : (
          <div className="flashcard-stage">
            <div className="study-tools">
              <button
                className="btn btn-ghost"
                onClick={() => {
                  setStage(null);
                  setAuto(false);
                  setSpellingActive(false);
                  stopSpeaking();
                  onDataChanged();
                }}
              >
                ← 今日任务
              </button>
              <strong>
                {stage === "learn"
                  ? "学习新词 · " + plan.learn + " / " + (plan.free ? "∞" : plan.target)
                  : retrying
                    ? "错词强化 · 剩余 " + task.length
                    : "复习旧词 · " + plan.review + " / " + plan.cap}
              </strong>
              <button type="button" className="btn btn-ghost btn-sm" onClick={onOpenSettings}>
                学习偏好
              </button>
              {stage === "review" && !retrying && !!task.length && (
                <VerbaSegmented
                  disabled={ratingBusy}
                  label="复习方式"
                  value={method}
                  options={[
                    { value: "dictation", label: "听写" },
                    { value: "spelling", label: "拼写" },
                    { value: "cards", label: "卡片" },
                  ]}
                  onChange={(v) => {
                    setSpellingActive(false);
                    setSpellingInitChar(null);
                    setMethod(v as typeof method);
                    stopSpeaking();
                    setIsFlipped(false);
                    setPendingNextRating(null);
                  }}
                />
              )}
              {plan.undo && plan.undoKind === stage && !typing && (
                <button
                  className="btn btn-ghost"
                  disabled={ratingBusy}
                  onClick={() => void send({ op: "undo", kind: stage, id: plan.undo! })}
                >
                  撤回
                </button>
              )}
              {!typing && !!currentCard && (
                <VerbaSegmented
                  label="卡片显示"
                  value={cardDisplayMode}
                  options={[
                    { value: "flip", label: "翻转" },
                    { value: "direct", label: "直显" },
                  ]}
                  onChange={(v) => {
                    setCardDisplayMode(v);
                    setIsFlipped(false);
                    setPendingNextRating(null);
                    setSpellingActive(false);
                  }}
                />
              )}
            </div>
            {retrying && <small role="status">首轮已完成，重新独立拼写错词，不重复计入复习进度。</small>}
            {typing && task[0] ? (
              <ReviewInput
                active={isActive}
                key={plan.day + ":" + task[0].id + ":" + retrying + method}
                word={task[0]}
                mode={
                  (retrying ? plan.retry[0].method : method) === "spelling" ? "spelling" : "dictation"
                }
                accent={accent}
                repeats={plan.repeats}
                gap={plan.gap}
                busy={ratingBusy}
                finish={(attempt) =>
                  send({ op: "answer", kind: "review", id: task[0].id, retry: retrying, attempt })
                }
              />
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
                      style={{
                        cursor: cardDisplayMode === "direct" || isFlipped ? "default" : "pointer",
                      }}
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
                        <div
                          style={{
                            padding: "24px 28px 22px",
                            display: "flex",
                            flexDirection: "column",
                            minHeight: 296,
                            justifyContent: "space-between",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                            }}
                          >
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
                                key={currentCard.id}
                                word={currentCard.word}
                                active={spellingActive}
                                initialChar={spellingInitChar}
                                onComplete={() => {
                                  speakEnglish(currentCard.word, { accent, rate: speechRate });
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
                                {currentCard.partOfSpeech} <Phonetic value={currentCard.phonetic} />
                              </span>
                              <button
                                type="button"
                                className="btn btn-secondary btn-icon"
                                aria-label="朗读单词"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  speakEnglish(currentCard.word, { accent, rate: speechRate });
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
                              cardDisplayMode === "flip" && !pendingNextRating ? "pointer" : "default",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "flex-end",
                              gap: 6,
                              marginBottom: 4,
                            }}
                          >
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
                              <span className="vb-large-ipa"><Phonetic value={currentCard.phonetic} /></span>
                              <button
                                type="button"
                                className="btn btn-ghost btn-icon"
                                style={{ width: 28, height: 28 }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  speakEnglish(currentCard.word, { accent, rate: speechRate });
                                }}
                                aria-label="朗读发音"
                                data-tip=""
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
                                style={{
                                  fontSize: 13,
                                  color: "var(--ink-muted)",
                                  marginTop: 4,
                                  cursor: "text",
                                }}
                              >
                                {currentCard.meaningEn}
                              </div>
                            )}
                          </div>

                          <div
                            data-word-lookup="true"
                            onClick={(e) => e.stopPropagation()}
                            style={{
                              borderTop: "1px solid var(--border-subtle)",
                              paddingTop: 16,
                              cursor: "text",
                            }}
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
                                <div
                                  style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    gap: 10,
                                    alignItems: "flex-start",
                                  }}
                                >
                                  <p
                                    style={{
                                      fontFamily: "var(--font-reading)",
                                      fontSize: 16,
                                      lineHeight: 1.6,
                                      color: "var(--ink-primary)",
                                      margin: 0,
                                    }}
                                  >
                                    {highlightWordInSentence(
                                      currentCard.examples[0].en,
                                      currentCard.word,
                                    )}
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
                                <p
                                  style={{
                                    fontSize: 13.5,
                                    color: "var(--ink-secondary)",
                                    marginTop: 6,
                                    marginBottom: 0,
                                    lineHeight: 1.5,
                                  }}
                                >
                                  {currentCard.examples[0].zh}
                                </p>
                              </div>
                            ) : (
                              <div
                                style={{ textAlign: "center", fontSize: 13, color: "var(--ink-muted)" }}
                              >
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
                      onClick={() => void handleRate(currentCard, pendingNextRating, true)}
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
                              className="study-rating"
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
              <motion.div
                className="study-result"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <CheckCircle2 size={38} />
                <h2>
                  {stage === "review"
                    ? "复习结束"
                    : plan.learn >= plan.target
                      ? "新词学习完成"
                      : "当前词书已学完"}
                </h2>
                <div className="vb-totals">
                  {[
                    [plan.learn, "今日新学"],
                    [plan.review, "今日复习"],
                    [plan.weak.length, "待巩固"],
                  ].map(([count, label], index) => (
                    <motion.div
                      key={label}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.06 }}
                    >
                      <strong>{count}</strong>
                      {label}
                    </motion.div>
                  ))}
                </div>
                {stage === "review" && (
                  <p>
                    已复习 {plan.review} 词　首轮独立通过 {plan.clean}　强化通过 {plan.passed}　待巩固{" "}
                    {plan.weak.filter((w) => w.kind === "review").length}
                  </p>
                )}
                {stage === "review" && plan.review > 0 && (
                  <p>
                    首轮通过率 {Math.round((100 * plan.clean) / plan.review)}%　
                    {plan.retried > 0
                      ? "强化通过率 " + Math.round((100 * plan.passed) / plan.retried) + "%"
                      : ""}
                  </p>
                )}
                {!transition && (
                  <div className="vb-next-actions">
                    {!!plan.weak.length && (
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          setGroup("weak");
                          setListScope("today");
                          setSelectedTopic("All");
                          setSelectedStatus("all");
                          setSearchQuery("");
                          setStage(null);
                          setViewMode("list");
                        }}
                      >
                        回顾待巩固词
                      </button>
                    )}
                    {!!plan.candidates.length && (
                      <>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() =>
                            onGenerateWithWords(plan.candidates.slice(0, 6).map((w) => w.word))
                          }
                        >
                          用词阅读
                        </button>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => onPracticeWords(plan.candidates.slice(0, 6).map((w) => w.word))}
                        >
                          练口语
                        </button>
                      </>
                    )}
                  </div>
                )}
                {transition ? (
                  <p>即将开始学习新词…</p>
                ) : (
                  <button
                    className="btn btn-accent"
                    onClick={() => {
                      setStage(null);
                      onDataChanged();
                    }}
                  >
                    查看今日成果与加练
                  </button>
                )}
              </motion.div>
            )}
          </div>
        )
      ) : (
        /* Word list */
        <div className="vb-library" data-batch={batch}>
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
              <VerbaSegmented
                label="单词范围"
                value={listScope}
                onChange={(scope) => {
                  setListScope(scope);
                  setSelected([]);
                }}
                options={[
                  { value: "all", label: "全部单词" },
                  { value: "today", label: "今日学习" },
                  { value: "learned", label: "已学单词" },
                ]}
              />
              {listScope === "today" && (
                <VerbaSelect
                  width={128}
                  size="sm"
                  value={group}
                  onChange={setGroup}
                  ariaLabel="今日分类"
                  options={[
                    { value: "all", label: "今日全部" },
                    { value: "learn", label: "今日新学" },
                    { value: "review", label: "今日复习" },
                    { value: "weak", label: "待巩固" },
                  ]}
                />
              )}

              {listScope === "all" && words.length > 50 && (
                <VerbaSelect
                  size="sm"
                  width={156}
                  value={selectedListUnit}
                  onChange={setSelectedListUnit}
                  ariaLabel="按 50 词单元分组筛选"
                  options={listUnitOptions}
                />
              )}

              <div className="vb-word-filter">
                <VerbaSearch placeholder="搜索英文或中文…" value={searchQuery} onChange={setSearchQuery} />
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
                        <div
                          style={{
                            fontSize: 12,
                            fontWeight: 700,
                            color: "var(--ink-muted)",
                            marginBottom: 6,
                          }}
                        >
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
                        <div
                          style={{
                            fontSize: 12,
                            fontWeight: 700,
                            color: "var(--ink-muted)",
                            marginBottom: 6,
                          }}
                        >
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
                className={`btn btn-sm ${hideChinese ? "btn-soft-accent" : "btn-secondary"}`}
                onClick={() => setHideChinese((prev) => !prev)}
                data-tip="隐藏中文释义以自测（悬停可临时偷看）"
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
                  aria-label="列表视图"
                  data-tip=""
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
                  aria-label="卡片视图"
                  data-tip=""
                >
                  {listLayout === "cards" && (
                    <motion.span layoutId="vocab-list-layout" className="segmented-bg" />
                  )}
                  <LayoutGrid size={14} />
                </button>
              </div>

              <button
                className="btn btn-secondary btn-sm"
                aria-pressed={batch}
                onClick={() => {
                  setSelected([]);
                  setBatch(!batch);
                }}
              >
                {batch ? "取消多选" : "多选"}
              </button>
              <button
                type="button"
                id="btn-add-word"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setTarget(String(activeWordbook?.id ?? ""));
                  setUseAiFill(false);
                  setAddOpen(true);
                }}
                data-tip="添加生词"
              >
                <Plus size={14} /> 添加
              </button>

              <button
                type="button"
                className="btn btn-accent btn-sm"
                onClick={() => {
                  setWeakPractice(false);
                  setDictationScope(
                    listScope === "today" ? "today" : selectedListUnit === "all" ? "0" : selectedListUnit,
                  );
                  setDictationOpen(true);
                }}
              >
                <Headphones size={14} /> 听写
              </button>
            </div>
          </div>

          {batch && <BatchTools books={wordbooks} ids={selected} done={done} />}
          {!filteredWords.length && (
            <div className="vb-library-empty">
              {words.length ? "没有符合条件的单词" : "这本词书还没有单词"}
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setSelectedTopic("All");
                  setSelectedStatus("all");
                  setSearchQuery("");
                  setSelectedListUnit("all");
                  setListScope("all");
                  setGroup("all");
                  if (!words.length) {
                    setTarget(String(activeWordbook?.id ?? ""));
                    setUseAiFill(false);
                    setAddOpen(true);
                  }
                }}
              >
                {words.length ? "重置筛选" : "添加第一个单词"}
              </button>
            </div>
          )}
          {/* Group navigation */}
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
                disabled={!g.items.length}
                type="button"
                onClick={() => {
                  document
                    .getElementById(g.id)
                    ?.scrollIntoView({
                      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                        ? "instant"
                        : "smooth",
                      block: "start",
                    });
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
                aria-label={`跳转到${g.title} (${g.items.length})`}
                data-tip=""
              >
                <span>{g.key === "new" ? "新词" : g.key === "familiar" ? "熟悉" : "掌握"}</span>
                <span className="mono" style={{ fontSize: 10, color: "var(--accent-text)" }}>
                  {g.items.length}
                </span>
              </button>
            ))}
          </nav>
          {/* Grouped 3-Tier Word List (Chunked for 60fps with 5,000+ words) */}
          <div className="vb-word-groups">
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
                      <span style={{ fontSize: 12, color: "var(--ink-muted)" }}>{group.subtitle}</span>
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
                          data-picked={batch && selected.includes(w.id)}
                          onClick={() => selectWord(w)}
                        >
                          <div style={{ fontWeight: 750, fontSize: 15, color: "var(--ink-primary)" }}>
                            {batch && (
                              <VerbaToggle
                                aria-label={"选择 " + w.word}
                                checked={selected.includes(w.id)}
                                onClick={(e) => e.stopPropagation()}
                                onChange={() => selectWord(w)}
                              />
                            )}
                            <button
                              className="vb-open-word"
                              onClick={(e) => {
                                e.stopPropagation();
                                selectWord(w);
                              }}
                            >
                              {w.word}
                            </button>
                          </div>
                          <div className="mono" style={{ fontSize: 12, color: "var(--ink-muted)" }}>
                            {w.partOfSpeech} <Phonetic value={w.phonetic} />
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
                                    rollingStatus[w.id] ?? (w.status === "new" ? "new" : "familiar")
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
                                  data-tip="标记已掌握，按间隔复习"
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
                                aria-label="点击移出「已掌握」，恢复到熟悉队列"
                                data-tip=""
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
                          data-picked={batch && selected.includes(w.id)}
                          onClick={() => selectWord(w)}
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
                              <div className="vocab-card-word">
                                {batch && (
                                  <VerbaToggle
                                    aria-label={"选择 " + w.word}
                                    checked={selected.includes(w.id)}
                                    onClick={(e) => e.stopPropagation()}
                                    onChange={() => selectWord(w)}
                                  />
                                )}
                                <button
                                  className="vb-open-word"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    selectWord(w);
                                  }}
                                >
                                  {w.word}
                                </button>
                              </div>
                              <div className="vocab-card-phonetic">
                                {w.partOfSpeech} <Phonetic value={w.phonetic} />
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
                                      rollingStatus[w.id] ?? (w.status === "new" ? "new" : "familiar")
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
                                    aria-label="标记已掌握，按间隔复习"
                                    data-tip=""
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
                                  aria-label="点击移出「已掌握」，恢复到熟悉队列"
                                  data-tip=""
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
        </div>
      )}

      {/* ---------- Full-Screen Immersive Dictation Mode ---------- */}
      {dictationOpen && (
        <DictationModal
          active={isActive}
          open={dictationOpen}
          onClose={() => {
            setDictationOpen(false);
            setWeakPractice(false);
          }}

          todayWords={weakPractice ? plan.weak : todayStudiedList}
          allWords={words}
          accent={accent}
          initialScope={dictationScope}
        />
      )}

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
                  <div
                    className="vb-large-ipa"
                    style={{ color: "var(--ink-muted)", marginTop: 4, fontSize: 14 }}
                  >
                    {detailWord.partOfSpeech} <Phonetic value={detailWord.phonetic} />
                  </div>
                  <div
                    style={{
                      fontSize: 17,
                      fontWeight: 700,
                      color: "var(--ink-primary)",
                      marginTop: 10,
                      lineHeight: 1.45,
                    }}
                  >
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

              <WordRecord key={detailWord.id} word={detailWord} current={activeWordbook} changed={done} />
              {/* Word Forms & Derivatives in Detail Drawer */}
              {(() => {
                const fKey = detailWord.word.trim().toLowerCase();
                const forms = wordFormsMap[fKey];
                const items = forms?.derivatives ?? [];
                if (items.length === 0) return null;
                return (
                  <div>
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        color: "var(--ink-muted)",
                        letterSpacing: "0.05em",
                        marginBottom: 8,
                      }}
                    >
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
                            <span
                              className="mono"
                              style={{
                                fontSize: 11,
                                fontWeight: 700,
                                color: "var(--accent)",
                                minWidth: 28,
                              }}
                            >
                              {f.pos}
                            </span>
                            <span
                              style={{ fontSize: 13.5, fontWeight: 650, color: "var(--ink-primary)" }}
                            >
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
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: "var(--ink-muted)",
                      letterSpacing: "0.05em",
                      marginBottom: 8,
                    }}
                  >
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
                    <div
                      style={{
                        fontSize: 12.5,
                        fontWeight: 700,
                        color: "var(--ink-secondary)",
                        marginBottom: 7,
                      }}
                    >
                      {detailWord.meaningZh.split(/[；;，,]/)[0]}
                    </div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {detailWord.synonyms.map((s) => (
                        <button
                          key={s}
                          type="button"
                          className="tag"
                          style={{
                            fontSize: 12.5,
                            padding: "4px 10px",
                            background: "#fff",
                            color: "var(--ink-primary)",
                            fontWeight: 600,
                          }}
                          onClick={() => speakEnglish(s, { accent })}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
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
                      (c) => !/[\u4e00-\u9fa5]/.test(c) && !collocationZhMap[c],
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
                        用 AI 补全中文释义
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
                          }}
                        >
                          <span
                            style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}
                          >
                            <strong style={{ fontWeight: 650 }}>{c}</strong>
                            {zh && (
                              <span
                                style={{
                                  fontSize: 12.5,
                                  color: "var(--ink-secondary)",
                                  fontWeight: 500,
                                }}
                              >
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
                    {genExampleBusy ? <Loader2 size={14} className="spin" /> : <Sparkles size={14} />}
                    AI 换条新例句
                  </button>
                </div>

                <div
                  data-word-lookup="true"
                  style={{ display: "flex", flexDirection: "column", gap: 10, cursor: "text" }}
                >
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
                      <p style={{ fontSize: 13, color: "var(--ink-secondary)", marginTop: 6 }}>{ex.zh}</p>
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
                  <AddPreview query={newWordInput} choose={setNewWordInput} />
                </div>
                <div>
                  <label>加入词书</label>
                  <VerbaSelect
                    ariaLabel="加入词书"
                    width="100%"
                    value={target}
                    onChange={setTarget}
                    options={wordbooks.map((b) => ({ value: String(b.id), label: b.name }))}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 13, fontWeight: 650, display: "block", marginBottom: 6 }}>
                    中文释义（留空时查内置词典）
                  </label>
                  <input
                    className="input"
                    placeholder="可选，手动填写优先"
                    value={newMeaningInput}
                    onChange={(e) => setNewMeaningInput(e.target.value)}
                  />
                  <label
                    className="vb-dict-ai-opt"
                    style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, marginTop: 12 }}
                  >
                    <VerbaToggle
                      checked={useAiFill}
                      onChange={(e) => setUseAiFill(e.target.checked)}
                    />
                    使用 AI 补全释义、搭配与例句（消耗额度）
                  </label>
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
                  <span />
                  <div style={{ display: "flex", gap: 8 }}>
                    <button type="button" className="btn btn-secondary" onClick={() => setAddOpen(false)}>
                      取消
                    </button>
                    <button
                      type="submit"
                      disabled={addingBusy || !target || !newWordInput.trim()}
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
