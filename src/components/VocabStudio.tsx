"use client";
import { ignoresStudyKey } from "@/lib/study-keys";
import { mergeMemory, operationId, saveMemory } from "@/lib/manual-memory";
import { narrationVoice } from "@/lib/speaking-presets";
import { TeachingGloss, coreGloss, matchesGloss } from "./TeachingGloss";
import {preferredIpa} from "@/lib/phonetics";
import { WordNote } from "./WordNote";
import { WordDetail } from "./WordDetail";
import { ExamplePlay, highlightWordInSentence } from "./WordUsage";
import { useReference } from "./WordReference";
import { Phonetic } from "./ui/Phonetic";
import { VerbaSearch } from "./ui/VerbaFields";
import {VerbaToggle} from "./ui/VerbaToggle";

import { exampleTarget, wordMatchRank } from "@/lib/word-match";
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
import type { StudySync } from "./StudySync";
import { maxPending, remaining } from "@/lib/study-outbox";
import { apiFetch } from "@/lib/api";
import { preloadEnglish, speakEnglish, stopSpeaking } from "@/lib/speech";
import type { VocabWord, Wordbook } from "@/lib/types";
import { ReviewInput } from "./ReviewInput";
import { AddPreview, BatchTools } from "./WordManagement";
import { StudyHome } from "./StudyHome";
import type { StudyPlan, StudyAction, Kind } from "@/lib/study";
import { DictationModal } from "./DictationModal";
import { STATUS_LABELS, useDetailContent } from "./useDetailContent";
import { useToast } from "./ToastProvider";
import { SpellingResult, SpellMeaning } from "./ui/SpellingFeedback";
import { defaultSpelling, type SpellingPreferences } from "@/lib/spelling-preferences";
import { SpellingEngine } from "./ui/SpellingEngine";
import { VerbaSegmented } from "./ui/VerbaMotion";
import { VerbaSelect } from "./ui/VerbaSelect";
import { orderedExamples } from "@/lib/learning-content";
import type { Level } from "@/lib/learning-profile";
import { catalogEntry } from "@/lib/wordbook-catalog";
import { WordbookManager } from "./WordbookManager";

interface VocabStudioProps {
  englishLevel?: Level | null;
  spelling?: SpellingPreferences;
  autoSpeak: boolean;
  speechRate: number;
  onPracticeWords: (words: string[]) => void;
  bookSize?: number;
  plan: StudyPlan;
  sync: StudySync;
  launch: "quick" | "books" | null;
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

type PageIndex = Record<"new"|"familiar"|"mastered",number[]>;
const EMPTY: VocabWord[] = [];
function StatusRollerPill({ status, onToggle, busy }: { busy: boolean; status: "new" | "familiar"; onToggle: () => void }) {
  const isFamiliar = status === "familiar";
  return (
    <motion.button
      whileTap={{ scale: 0.94 }}
      type="button"
      disabled={busy}
      aria-busy={busy}
      onClick={e=>{if(e.detail<2)onToggle()}}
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
  englishLevel,
  spelling=defaultSpelling,
  autoSpeak,
  speechRate,
  onPracticeWords,
  bookSize,
  plan,
  sync,
  launch,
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
  const [deferred, setDeferred] = useState<number[]>([]);
  const [group, setGroup] = useState("all");
  const retrying = stage === "review" && !plan.queue.review.length && !!plan.retry.length;
  const [result,setResult]=useState<VocabWord|null>(null);
  const advance=useCallback(()=>setResult(null),[]);
  const pending=sync.items.length>0;
  const blocked=sync.phase==="conflict" || (sync.phase==="storage" && pending);
  const offered = stage ? (retrying ? plan.retry : plan.queue[stage]) : EMPTY;
  const task = pending ? remaining<VocabWord>(offered,sync.items,retrying) : offered;
  const awaiting = pending && (!task.length || blocked || sync.items.length>=maxPending ||
    sync.items.some(item=>item.day!==plan.day || item.kind!==stage || !!item.retry!==retrying || item.bookId!==plan.bookId));
  const reviewWord=task.find(w => !deferred.includes(w.id)) as StudyPlan["retry"][number] | undefined;
  const typing = stage === "review" && (result!==null || method !== "cards" || retrying);
  const queue = typing || awaiting ? EMPTY : task;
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
  // Lock synchronously per word, including the interval before React renders.
  const editing = React.useRef(new Set<number>());
  const [editingIds, setEditingIds] = useState(new Set<number>());
  const memoryBusy = (id: number) => editingIds.has(id) || pending || ratingBusy;
  // Animate group changes only after the server confirms the new status.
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
  const [preparing, setPreparing] = useState(false);
  const [practice, setPractice] = useState<{
    words: VocabWord[]; label: string; day: string; generation: string; bookId?: number;
  } | null>(null);
  const dictationOpen = !!practice && practice.day === plan.day &&
    practice.generation === plan.generation && practice.bookId === plan.bookId;
  useEffect(() => {
    if (practice && !dictationOpen) {
      queueMicrotask(() => setPractice(null));
      pushToast("任务或词书已变化，请重新选择听写范围", "info");
    }
  }, [practice, dictationOpen, pushToast]);
  const [filterPopoverOpen, setFilterPopoverOpen] = useState(false);

  // Detail Drawer
  type Detail = VocabWord & { fromList?: boolean; task?: Pick<StudyPlan, "day" | "bookId" | "generation"> & { kind: Kind } };
  const [detailWord, setDetailWord] = useState<Detail | null>(null);
  const detailContent=useDetailContent(detailWord?.word, syncWord=>{
    setDetailWord(prev=>prev && syncWord(prev));
    setWords(prev=>prev.map(syncWord));
  },onDataChanged);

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
  const [rest,setRest]=useState<PageIndex>();
  const [loadedBook,setLoadedBook]=useState<number|null>(null);
  const [paging,setPaging]=useState(false);
  const [loadFailed,setLoadFailed]=useState(false);
  const listRequested = viewMode==="list";
  // Local teaching gloss search and filters need complete data.
  const needsAll = listScope!=="all" || selectedListUnit!=="all" ||
    !!searchQuery.trim() || selectedTopic!=="All" || selectedStatus!=="all";
  const [fullList,setFullList]=useState<number | null>(null);
  const full = listRequested && (needsAll || fullList===plan.bookId);
  const fetchAll = useCallback(async () => {
    const sequence = ++loadSequence.current;
    setLoadFailed(false);

    try {
      const [booksRes, listRes] = await Promise.all([
        apiFetch("/api/wordbooks"),
        listRequested ? apiFetch("/api/vocab?wordbookId=active"+(full?"":"&mode=first")) : null,
      ]);
      if (sequence !== loadSequence.current) return;
      if (!booksRes.ok || (listRes && !listRes.ok)) throw Error();
      const booksData = (await booksRes.json()) as {
        wordbooks: Wordbook[];
        activeWordbook: Wordbook | null;
      };
      if(sequence!==loadSequence.current)return;
      setWordbooks(booksData.wordbooks ?? []);
      setActiveWordbook(booksData.activeWordbook ?? null);

      if(!listRes){
        setLoading(false);
        setLoadedBook(null);
        setFullList(null);
        setRest(undefined);
        setWords([]);
        return;
      }
      const listData = (await listRes.json()) as {
        words: VocabWord[];
        topics: string[];
        rest?:PageIndex;
        activeWordbook:Wordbook|null;
      };
      if(sequence!==loadSequence.current)return;
      if(listData.activeWordbook?.id!==booksData.activeWordbook?.id)throw Error("Book changed");
      setLoadedBook(booksData.activeWordbook?.id??0);
      setWords(listData.words ?? []);
      setRest(listData.rest);
      if(full)setFullList(booksData.activeWordbook?.id??null);
      else setVisibleLimits({new:60,familiar:60,mastered:40});
      setTopics(listData.topics ?? []);
      setLoading(false);
    } catch {
      if(sequence!==loadSequence.current)return;
      setLoadFailed(true);
      pushToast("加载词库失败", "error");
      setLoading(false);
    }
  }, [pushToast,listRequested,full]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) {if(listRequested&&!full)setLoading(true);void fetchAll();}
    });
    return () => {
      active = false;
    };
  }, [fetchAll, plan.bookId, bookSize,listRequested,full]);

  async function expandGroup(key:keyof PageIndex){
    if(paging)return;
    const ids=rest?.[key].slice(0,100);
    const sequence=loadSequence.current;
    if(ids?.length){
      setPaging(true);
      try{
        const res=await apiFetch("/api/vocab?wordbookId=active&mode=page&ids="+ids.join(","));
        if(!res.ok)throw Error();
        const page=await res.json() as {words:VocabWord[];bookId?:number};
        if(sequence!==loadSequence.current)return;
        if(page.bookId!==activeWordbook?.id || page.words.length!==ids.length){
          onDataChanged();
          void fetchAll();
          return;
        }
        setWords(prev=>prev.concat(page.words));
        setRest(prev=>prev && {...prev,[key]:prev[key].slice(ids.length)});
      }catch{
        pushToast("加载失败，请重试","error");
        return;
      }finally{setPaging(false)}
    }
    setVisibleLimits(prev=>({...prev,[key]:prev[key]+100}));
  }
  const total=activeWordbook?.totalWords??words.length;
  const waitingForAll=listRequested && (loadedBook!==(activeWordbook?.id??0) || (needsAll && !!rest));
  const unseen=(key:keyof PageIndex)=>needsAll?0:rest?.[key].length??0;

  const previouslyPending=React.useRef(false);
  useEffect(()=>{
    if(previouslyPending.current && !pending && (!stage || viewMode!=="flashcards"))void fetchAll();
    previouslyPending.current=pending;
  },[pending,stage,viewMode,fetchAll]);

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
      setDetailWord({ ...word, fromList: true });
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
    const opts = [{ value: "all", label: `全部词表 (${total})` }];
    const unitSize = 50;
    const totalUnits = Math.ceil(total / unitSize);
    for (let i = 0; i < totalUnits; i++) {
      const start = i * unitSize + 1;
      const end = Math.min((i + 1) * unitSize, total);
      opts.push({ value: String(i), label: `List ${i + 1} (${start}–${end})` });
    }
    return opts;
  }, [total]);

  const todayStudiedList = useMemo(
    () =>
      plan.studied.filter(
        (w) =>
          group === "all" || (group === "weak" ? plan.weak.some((x) => x.id === w.id) : w.kind === group),
      ),
    [plan, group],
  );
  // Book progress reflects current memory status. Today reflects actual attempts.
  const learnedWords = useMemo(() => words.filter(w => w.status !== "new"), [words]);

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
          matchesGloss(w, searchQuery.trim()) ||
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

  const browsing = !!detailWord?.fromList && viewMode === "list" && !waitingForAll;
  const detailOrder = useMemo(() => browsing
    ? groupedWords.flatMap(group => group.items.slice(0, visibleLimits[group.key]))
    : EMPTY, [browsing, groupedWords, visibleLimits]);
  const position = detailOrder.findIndex(item => item.id === detailWord?.id);
  function browseDetail(direction: -1 | 1) {
    const item = detailOrder[position + direction];
    if (position >= 0 && item) setDetailWord({ ...item, fromList: true });
  }

  const openPractice = (items: VocabWord[], label: string) => {
    if (!items.length) {
      pushToast("当前范围没有可听写的单词", "info");
      return;
    }
    setPractice({ words: items, label, day: plan.day, generation: plan.generation, bookId: plan.bookId });
  };
  const selectedWords = useMemo(() => {
    if (!batch || !selected.length) return EMPTY;
    const ids = new Set(selected);
    return (listScope === "today" ? plan.studied : words).filter(w => ids.has(w.id));
  }, [batch, selected, listScope, plan.studied, words]);
  const practiceList = async () => {
    if (batch) {
      if (selectedWords.length !== selected.length) {
        pushToast("已选单词发生变化，请重新选择", "info");
        return;
      }
      openPractice(selectedWords, "已选单词");
      return;
    }
    if (rest && !needsAll && Object.values(rest).some(ids => ids.length)) {
      // First-page mode is grouped by status. Get the book in its original order once.
      const sequence = loadSequence.current;
      setPreparing(true);
      try {
        const res = await apiFetch("/api/vocab?wordbookId=active", { signal: AbortSignal.timeout(15000) });
        if (!res.ok) throw Error();
        const data = await res.json();
        if (sequence !== loadSequence.current || data.activeWordbook?.id !== plan.bookId)
          throw Error();
        openPractice(data.words, "全部单词");
      } catch {
        pushToast("未能确认词表，请核对后重试", "error");
      } finally {
        setPreparing(false);
      }
      return;
    }
    const filtered = searchQuery.trim() || selectedTopic !== "All" || selectedStatus !== "all";
    const today = { learn: "今日新学", review: "今日复习", weak: "待巩固" }[group] ?? "今日全部";
    const scope = listScope === "today" ? today : listScope === "learned" ? "已学单词"
      : selectedListUnit === "all" ? "全部单词" : "List " + (Number(selectedListUnit) + 1);
    openPractice(filteredWords, filtered ? "筛选结果" : scope);
  };

  const currentCard = queue[cardIndex] ?? null;
  const exampleLevel = englishLevel ?? catalogEntry(activeWordbook?.catalogTag, activeWordbook?.name, activeWordbook?.description)?.suggestedLevel;
  const cardReference=useReference(isActive && viewMode==="flashcards" && currentCard?.hasPublicExamples ? currentCard.word : undefined);
  const cardPublic = orderedExamples(cardReference?.examples ?? [], exampleLevel)[0];
  const cardLoading = currentCard?.hasPublicExamples && !cardReference;
  const cardExample = cardLoading ? undefined : cardPublic ?? currentCard?.examples[0];

  const isGoalCompleted = !currentCard;
  const cardSurface = React.useRef<HTMLDivElement>(null);
  const cardId = currentCard?.id;
  useEffect(() => {
    if (isActive && cardId && !detailWord && !addOpen && !dictationOpen &&
        !document.querySelector('[aria-modal="true"], dialog[open]'))
      cardSurface.current?.focus({ preventScroll: true });
  }, [isActive, cardId, detailWord, addOpen, dictationOpen]);
  const lock = React.useRef(false);
  const send = useCallback(
    async (action: Omit<StudyAction, "token" | "version" | "day">, accepted?:()=>void) => {
      if (lock.current) return;
      if (editing.current.size) {
        pushToast("请等待学习状态保存完成", "info");
        return;
      }
      const token = operationId();
      if (action.op==="answer" && action.id && sync.box?.enqueue(plan,{
        id:action.id,kind:action.kind,attempt:action.attempt,retry:action.retry,
      },token)){
        accepted?.();
        setIsFlipped(false);
        setPendingNextRating(null);
        setSpellingActive(false);
        setSpellingInitChar(null);
        setRatingBusy(false);
        return;
      }
      if (pending || sync.box?.read().items.length) {
        setRatingBusy(false);
        pushToast("请等待上一条记录同步后再继续","info");
        return;
      }
      lock.current = true;
      setRatingBusy(true);
      try {
        const res = await apiFetch("/api/study", {
          method: "POST",
          body: JSON.stringify({
            ...action,
            token,
            day: plan.day,
            version: plan.version,
            ...(action.op === "undo" || action.op === "answer"
              ? { parent: plan.head, generation: plan.generation, bookId: plan.bookId } : {}),
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          if (data.plan) onPlan(data.plan);
          if (res.status === 409) {
            pushToast(data.error, "info");
            void fetchAll();
            return;
          }
          throw Error();
        }
        const next = data as StudyPlan;
        accepted?.();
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
    [plan, sync.box, pending, onPlan, fetchAll, pushToast, onDataChanged],
  );
  const start = useCallback(
    async (k: Kind | "quick") => {
      setResult(null);
      setDeferred([]);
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
  const changeView = useCallback((view: typeof viewMode) => {
    setStage(null);
    setResult(null);
    stopSpeaking();
    setBatch(false);
    setSelected([]);
    setViewMode(view);
    setSpellingActive(false);
    setPendingNextRating(null);
  }, []);

  useEffect(() => {
    if (launch && isActive && !loading && !ratingBusy && !pending) {
      onStarted();
      queueMicrotask(() => {
        if (launch === "books") return changeView("books");
        setViewMode("flashcards");
        void start("quick");
      });
    }
  }, [launch, isActive, loading, ratingBusy, pending, onStarted, start, changeView]);
  const transition = !result && !pending && auto && stage === "review" && !task.length && !!plan.queue.learn.length;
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

  // Only warm the visible word and a short look-ahead window. Never start playback here.
  const upcoming=JSON.stringify(task.slice(0,4).map(w=>w.word));
  useEffect(()=>{
    if(!isActive || viewMode!=="flashcards" || awaiting || result || dictationOpen || document.hidden)return;
    const connection=(navigator as Navigator & {connection?:{saveData?:boolean;effectiveType?:string}}).connection;
    if(connection?.saveData || connection?.effectiveType?.includes("2g"))return;
    const words:string[]=JSON.parse(upcoming);
    const timer=setTimeout(()=>{
      if(!document.hidden)for(const word of words)void preloadEnglish(word,accent);
    },220);
    return ()=>clearTimeout(timer);
  },[isActive,viewMode,awaiting,result,dictationOpen,upcoming,accent]);

  // Keep automatic playback independent of prefetch.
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
    }
  });
  useEffect(() => {
    pronounce();
  }, [currentCard?.id, viewMode, dictationOpen, accent]);

  useEffect(() => {
    if (!isActive || !autoSpeak || viewMode !== "flashcards" || dictationOpen || isGoalCompleted ||
        !cardReference?.examples.length || !cardExample?.en || (!isFlipped && cardDisplayMode !== "direct")) return;
    const timer = setTimeout(() => void preloadEnglish(cardExample.en, accent, 4500, narrationVoice(accent)), 450);
    return () => clearTimeout(timer);
  }, [accent, autoSpeak, cardReference?.examples.length, cardDisplayMode, cardExample?.en, dictationOpen, isActive, isFlipped, isGoalCompleted, viewMode]);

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
      if (ignoresStudyKey(e)) return;
      if (e.key.length === 1 && /^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        setSpellingInitChar(e.key);
        setSpellingActive(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isActive, viewMode, currentCard, isFlipped, spellingActive, dictationOpen, addOpen, detailWord]);

  const manualRate = async (word: VocabWord, rating: Parameters<typeof saveMemory>[1],
    source: "roller" | "star" | "detail") => {
    const { id } = word;
    if (editing.current.has(id) || lock.current) return;
    if (pending || sync.box?.read().items.length) {
      pushToast("请等待学习记录同步完成", "info");
      return;
    }
    editing.current.add(id);
    setEditingIds(new Set(editing.current));
    const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
    try {
      const saved = await saveMemory(word, rating, plan);
      if (saved.ok && source !== "detail") {
        if (source === "roller") {
          setRollingStatus(prev => ({ ...prev, [id]: rating === "new" ? "new" : "familiar" }));
          await wait(360);
        }
        setCollapsingIds(prev => ({ ...prev, [id]: true }));
        await wait(220);
      }
      const after = saved.word;
      if (after) {
        setWords(prev => prev.map(w => mergeMemory(w, word, after)));
        setDetailWord(prev => prev && mergeMemory(prev, word, after));
      }
      if (!saved.ok) {
        if (saved.missing || (after && after.createdAt !== word.createdAt))
          setDetailWord(prev => prev?.id === id ? null : prev);
        pushToast(saved.error ?? "未能更新学习状态", "error");
        void fetchAll();
      } else {
        pushToast(word.word + " · " + STATUS_LABELS[after!.status].label, "success");
      }
    } catch {
      pushToast("保存未确认，正在重新获取学习状态", "error");
      void fetchAll();
    } finally {
      editing.current.delete(id);
      setEditingIds(new Set(editing.current));
      setRollingStatus(prev => { const copy = { ...prev }; delete copy[id]; return copy; });
      setCollapsingIds(prev => { const copy = { ...prev }; delete copy[id]; return copy; });
      onDataChanged();
    }
  };
  const handleRollerToggle = (w: VocabWord) => void manualRate(w, w.status === "new" ? "fuzzy" : "new", "roller");
  const handleMasteredToggle = (w: VocabWord) => void manualRate(w, w.status === "mastered" ? "fuzzy" : "mastered", "star");

  const handleRate = async (word: Detail, rating: "unfamiliar" | "fuzzy" | "mastered") => {
    if (ratingBusy || !isActive) return;
    const context = word.task;
    if (!stage || currentCard?.id !== word.id || currentCard.memoryRevision !== word.memoryRevision ||
        (context && (context.kind !== stage || context.day !== plan.day ||
          context.generation !== plan.generation || context.bookId !== plan.bookId))) {
      if (context) setDetailWord(null);
      pushToast("任务已变化，请核对当前单词", "info");
      return;
    }
    if (!context && cardDisplayMode === "flip" && !isFlipped && rating !== "mastered") {
      setPendingNextRating(rating);
      setIsFlipped(true);
      return;
    }
    setExitDirection(rating === "mastered" ? "right" : rating === "fuzzy" ? "up" : "left");
    await send({
      op: "answer", kind: stage, id: word.id,
      attempt: { mode: "cards", errors: 0, hint: 0, grade: rating },
    }, context ? () => setDetailWord(prev => prev?.task === context ? null : prev) : undefined);
  };

  const studyShortcut = React.useEffectEvent((e: KeyboardEvent) => {
    if (!isActive || viewMode !== "flashcards" || !currentCard || addOpen ||
        detailWord || spellingActive || dictationOpen || ignoresStudyKey(e)) return;
    if (pendingNextRating) {
      if (e.key === "Enter") {
        e.preventDefault();
        void handleRate(currentCard, pendingNextRating);
      }
      return;
    }
    if (e.code === "Space") {
      e.preventDefault();
      if (cardDisplayMode === "flip") {
        setIsFlipped((f) => !f);
      }
    } else if (e.key === "1") {
      void handleRate(currentCard, "unfamiliar");
    } else if (e.key === "2") {
      void handleRate(currentCard, "fuzzy");
    } else if (e.key === "3" || e.key === "Enter") {
      e.preventDefault();
      void handleRate(currentCard, "mastered");
    }
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => studyShortcut(e);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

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
            { value: "list", label: "单词表 (" + (activeWordbook?.totalWords ?? words.length) + ")" },
            { value: "books", label: "单词书 (" + wordbooks.length + ")" },
          ]}
          onChange={changeView}
        />
      </header>

      {loadFailed && listRequested ? (
        <button type="button" className="btn btn-secondary" onClick={()=>{setLoading(true);void fetchAll()}}>重新加载词库</button>
      ) : loading ? (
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
            total={activeWordbook?.totalWords ?? words.length}
            learned={activeWordbook?.learnedWords ?? words.filter((w) => w.status !== "new").length}
            settings={onOpenSettings}
            books={() => changeView("books")}
            busy={ratingBusy || pending || editingIds.size > 0}
            practice={() => openPractice(plan.weak, "待巩固")}
            start={start}
            article={() => onGenerateWithWords(plan.candidates.slice(0, 6).map((w) => w.word))}
            extra={async (kind, op, amount) => {
              const p = await send({ kind, op, amount, bookId: plan.bookId });
              if (p && op !== "stop" && p.queue[kind].length) {
                setMethod(p.mode);
                setAuto(false);
                setDeferred([]);
                setStage(kind);
              }
              return !!p;
            }}
          />
        ) : (
          <div className="flashcard-stage" ref={cardSurface} tabIndex={-1}
            onKeyDownCapture={e => {
              if ((e.repeat || e.nativeEvent.isComposing || e.metaKey || e.altKey || e.shiftKey || e.ctrlKey) &&
                  (e.key === "Enter" || e.code === "Space") &&
                  e.target instanceof HTMLElement && e.target.closest("button")) e.preventDefault();
            }}>
            <div className="study-tools">
              <button
                className="btn btn-ghost"
                onClick={() => {
                  setStage(null);
                  setResult(null);
                  void fetchAll();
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
              {stage === "review" && !result && !retrying && !!task.length && (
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
                    setDeferred([]);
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
                  disabled={ratingBusy || pending || editingIds.size > 0}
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
            {!result && retrying && <small role="status">首轮已完成，重新独立拼写错词，不重复计入复习进度。</small>}
            {result && !blocked ? (
              <SpellingResult word={result} active={isActive} accent={accent} rate={speechRate}
                preferences={spelling} advance={advance}/>
            ) : awaiting ? <p role="status" className="muted">
              {blocked?"请先核对未同步的学习记录":"正在确认学习进度…"}
            </p> : typing && task.length && !reviewWord ? (
              <div role="status">
                <p>暂跳的单词仍在今日任务中，未计入完成。</p>
                <button className="btn btn-secondary" onClick={() => setDeferred([])}>重新尝试</button>
              </div>
            ) : typing && reviewWord ? (
              <ReviewInput
                active={isActive}
                key={plan.day + ":" + reviewWord.id + ":" + retrying + method}
                word={reviewWord}
                mode={
                  (retrying ? reviewWord?.method : method) === "spelling" ? "spelling" : "dictation"
                }
                accent={accent}
                prompt={spelling.prompt}
                repeats={plan.repeats}
                gap={plan.gap}
                busy={ratingBusy}
                skip={() => {
                  setDeferred(ids => [...ids, reviewWord.id]);
                  pushToast("已暂跳，仍保留在今日任务中", "info");
                }}
                finish={(attempt) =>
                  send({ op: "answer", kind: "review", id: reviewWord.id, retry: retrying, attempt },
                    spelling.pause===0 ? undefined : ()=>setResult(reviewWord))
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
                              <span className="tag tag-accent">{currentCard.cefrLevels?.join(" / ") || "未分级"}</span>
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
                                active={spellingActive && isActive}
                                meaning={spelling.meaning && <SpellMeaning word={currentCard}/>}
                                initialChar={spellingInitChar}
                                onComplete={() => {
                                  if(spelling.pronounce) speakEnglish(currentCard.word, { accent, rate: speechRate });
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
                                  void handleRate(currentCard, rating);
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
                                {currentCard.partOfSpeech} <Phonetic value={preferredIpa(currentCard,accent)} />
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
                            <span>{spellingActive ? "拼对后按空格翻面 · Esc 退出" : "按 Space 揭晓释义 · 直接敲字母拼写"}</span>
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
                                setDetailWord({ ...currentCard, task: {
                                  kind: stage, day: plan.day, generation: plan.generation, bookId: plan.bookId,
                                } });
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
                                setDetailWord({ ...currentCard, task: {
                                  kind: stage, day: plan.day, generation: plan.generation, bookId: plan.bookId,
                                } });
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
                              <span className="vb-large-ipa"><Phonetic value={preferredIpa(currentCard,accent)} /></span>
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
                              <TeachingGloss entry={currentCard} />
                            </div>
                            <WordNote word={currentCard.word} />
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
                                {currentCard.meaningEn.includes(" / ") ? (
                                  <details onKeyDown={e => e.stopPropagation()}>
                                    <summary style={{cursor:"pointer"}}>英文释义</summary>
                                    {currentCard.meaningEn}
                                  </details>
                                ) : currentCard.meaningEn}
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
                            {cardExample ? (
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
                                    {cardPublic && coreGloss(currentCard)!==cardPublic.pos+". "+cardPublic.gloss && <small className="vb-sense-label">{cardPublic.pos}. {cardPublic.gloss}</small>}
                                    {highlightWordInSentence(
                                      cardExample.en,
                                      exampleTarget(currentCard.word,cardExample.senseId),
                                    )}
                                  </p>
                                  <ExamplePlay sentence text={cardExample.en} accent={accent} rate={speechRate} />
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
                                  {cardExample.zh}
                                </p>
                              </div>
                            ) : (
                              <div
                                style={{ textAlign: "center", fontSize: 13, color: "var(--ink-muted)" }}
                              >
                                {cardLoading ? "正在加载例句…" : cardReference?.failed ? "例句加载失败，请在详情中重试" : "暂无例句"}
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
                      onClick={e => { if (e.detail < 2) void handleRate(currentCard, pendingNextRating); }}
                      data-guide="next"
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
                      data-guide="rating"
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
                              onClick={e => { if (e.detail < 2) void handleRate(currentCard, btn.key); }}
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
                          setResult(null);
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
                      setResult(null);
                      void fetchAll();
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

              {listScope === "all" && total > 50 && (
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
                disabled={preparing || waitingForAll || editingIds.size > 0 ||
                  (batch ? !selected.length : !filteredWords.length)}
                aria-busy={preparing}
                onClick={practiceList}
              >
                <Headphones size={14} /> {preparing ? "准备中…" : batch ? "听写已选" : "听写"}
              </button>
            </div>
          </div>

          {batch && <BatchTools books={wordbooks} ids={selected} words={selectedWords} plan={plan}
            busy={pending || ratingBusy || editingIds.size > 0} done={done} />}
          {waitingForAll && <p role="status">正在读取完整词表…</p>}
          {!waitingForAll && !filteredWords.length && (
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
          {!waitingForAll && <>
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
                disabled={!(g.items.length+unseen(g.key))}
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
                  color: (g.items.length+unseen(g.key)) > 0 ? "var(--ink-primary)" : "var(--ink-muted)",
                  opacity: (g.items.length+unseen(g.key)) > 0 ? 1 : 0.45,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  lineHeight: 1.2,
                }}
                aria-label={`跳转到${g.title} (${(g.items.length+unseen(g.key))})`}
                data-tip=""
              >
                <span>{g.key === "new" ? "新词" : g.key === "familiar" ? "熟悉" : "掌握"}</span>
                <span className="mono" style={{ fontSize: 10, color: "var(--accent-text)" }}>
                  {(g.items.length+unseen(g.key))}
                </span>
              </button>
            ))}
          </nav>
          {/* Grouped 3-Tier Word List (Chunked for 60fps with 5,000+ words) */}
          <div className="vb-word-groups">
            {groupedWords.map((group) => {
              if (!group.items.length && !unseen(group.key)) return null;
              const limit = visibleLimits[group.key];
              const slice = group.items.slice(0, limit);
              const remaining = group.items.length + unseen(group.key) - slice.length;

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
                      <span className="tag mono">{group.items.length+unseen(group.key)}</span>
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
                            {w.partOfSpeech} <Phonetic value={preferredIpa(w,accent)} />
                          </div>
                          <div
                            className={hideChinese ? "meaning-masked" : ""}
                            style={{ fontSize: 13.5, color: "var(--ink-secondary)" }}
                          >
                            {coreGloss(w)}
                          </div>
                          <div
                            style={{ display: "flex", alignItems: "center", gap: 8 }}
                            onClick={(e) => e.stopPropagation()}
                          >
                            {w.status !== "mastered" ? (
                              <>
                                <StatusRollerPill busy={memoryBusy(w.id)}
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
                                  disabled={memoryBusy(w.id)} aria-busy={memoryBusy(w.id)}
                                  onClick={e=>{if(e.detail<2)handleMasteredToggle(w)}}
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
                                disabled={memoryBusy(w.id)} aria-busy={memoryBusy(w.id)}
                                onClick={e=>{if(e.detail<2)handleMasteredToggle(w)}}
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
                                {w.partOfSpeech} <Phonetic value={preferredIpa(w,accent)} />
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
                            {coreGloss(w)}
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
                            <span className="tag mono">{w.cefrLevels?.join(" / ") || "未分级"}</span>
                            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                              {w.status !== "mastered" ? (
                                <>
                                  <StatusRollerPill busy={memoryBusy(w.id)}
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
                                    disabled={memoryBusy(w.id)} aria-busy={memoryBusy(w.id)}
                                    onClick={e=>{if(e.detail<2)handleMasteredToggle(w)}}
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
                                  disabled={memoryBusy(w.id)} aria-busy={memoryBusy(w.id)}
                                  onClick={e=>{if(e.detail<2)handleMasteredToggle(w)}}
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
                        disabled={paging}
                        onClick={()=>void expandGroup(group.key)}
                      >
                        展开更多 {group.title}（还有 {remaining} 词）
                      </button>
                    </div>
                  )}
                </section>
              );
            })}
          </div>
          </>}
        </div>
      )}

      {/* ---------- Full-Screen Immersive Dictation Mode ---------- */}
      <AnimatePresence>
        {dictationOpen && (
          <DictationModal active={isActive} onClose={() => { stopSpeaking(); setPractice(null); }}
            words={practice.words} label={practice.label} accent={accent}
            repeats={plan.repeats} gap={plan.gap} />
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {detailWord && (
          <WordDetail word={detailWord}
            browse={position >= 0 && detailOrder.length > 1 ? {
              previous: position > 0, next: position < detailOrder.length - 1, move: browseDetail,
            } : undefined} status={STATUS_LABELS[detailWord.status].label}
            accent={accent} rate={speechRate} level={exampleLevel} book={activeWordbook}
            {...detailContent}
            rating={detailWord.task ? ratingBusy : memoryBusy(detailWord.id)} taskRating={!!detailWord.task}
            grade={value=>void (detailWord.task ? handleRate(detailWord,value) : manualRate(detailWord,value,"detail"))}
            close={()=>setDetailWord(null)} changed={done} />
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
                  <AddPreview accent={accent} query={newWordInput} choose={setNewWordInput} />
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
