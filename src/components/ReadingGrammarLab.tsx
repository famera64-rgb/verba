"use client";
import {preferredIpa} from "@/lib/phonetics";
import {lookupHeadword} from "@/lib/word-match";
import { Phonetic } from "./ui/Phonetic";
import { MessageField, VerbaSearch } from "./ui/VerbaFields";
import { useTaskTarget, useMediaBoundary } from "./TaskProvider";
import { ReadingShelf, NoteShelf, wordCount } from "./ReadingShelf";
import { readingLines, MAX_IMPORT_WORDS, MAX_TRANSLATE_WORDS } from "@/lib/reading-text";
import { VerbaToggle } from "./ui/VerbaToggle";
import { ReadingLine, TranslationMenu, TranslationControl, useBilingual } from "./BilingualReader";
import { ReadingPage } from "./ReadingPage";
import { VerbaSegmented } from "./ui/VerbaMotion";
import { WordSearch } from "./ui/WordSearch";
import { WordPicker } from "./ui/WordPicker";
import type { StudyPlan } from "@/lib/study";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Bookmark,
  BookMarked,
  Check,
  ChevronLeft,
  FilePlus2,
  GripHorizontal,
  History,
  Loader2,
  MessageSquare,
  Mic,
  PanelRightClose,
  Pause,
  Pin,
  PinOff,
  Play,
  Plus,
  Search,
  Send,
  SlidersHorizontal,
  Sparkles,
  Square,
  ChevronDown,
  Volume2,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { pauseSpeaking, resumeSpeaking, speakEnglish, stopSpeaking } from "@/lib/speech";
import type { Article, SentenceNote } from "@/lib/types";
import { ActionError } from "./ui/VerbaConfirm";
import { useToast } from "./ToastProvider";
import {
  Discussion,
  ReadingWait,
  ReadingPanel,
  usePanelMemory,
  useSentenceLink,
} from "./ReadingDiscussion";
import { useReadingQuestions, threadKey } from "./useReadingQuestions";
import { VerbaSelect } from "./ui/VerbaSelect";

interface ReadingGrammarLabProps {
  account: number;
  readingNote: number | null;
  clearReadingNote: () => void;
  speechRate: number;
  plan?: StudyPlan;
  accent: "en-GB" | "en-US";
  pendingGenerateWords?: string[] | null;
  onClearPendingGenerate?: () => void;
  onStartSpeakingFromArticle: (article: Article) => void;
  onDataChanged: () => void;
  onOpenSettings: () => void;
  onReaderModeChange?: (isReader: boolean) => void;
}

const QUICK_GRAMMAR_QUESTIONS = [
  "为什么这里用这个时态/语态？",
  "主从句怎么快速断句理解？",
  "雅思写作如何仿写这个高分句型？",
  "能不能给一个日常口语里的简化说法？",
];

export function ReadingGrammarLab({
  account,
  readingNote,
  clearReadingNote,
  plan,
  speechRate,
  accent,
  pendingGenerateWords,
  onClearPendingGenerate,
  onStartSpeakingFromArticle,
  onDataChanged,
  onOpenSettings,
  onReaderModeChange,
}: ReadingGrammarLabProps) {
  const { pushToast, confirmAction } = useToast();

  const [articles, setArticles] = useState<Article[]>([]);
  const [activeArticleId, commitArticle] = useState<number | null>(null);
  const [loadingArticles, setLoadingArticles] = useState(true);

  // Reading interaction mode: 'sentence' (click sentence for grammar) vs 'word' (click word to look up)
  const [clickMode, setClickMode] = useState<"sentence" | "word">("word");

  // Two-level architecture: 'library' (Article Library) vs 'reader' (Notion Unified Canvas)
  const [readingView, setReadingView] = useState<"library" | "reader">("library");

  useEffect(() => {
    onReaderModeChange?.(readingView === "reader");
    return () => onReaderModeChange?.(false);
  }, [readingView, onReaderModeChange]);
  const [dockOpen, setDockOpen] = useState(true);
  const [librarySourceFilter, setLibrarySourceFilter] = useState<"all" | "ai" | "custom" | "seed">("all");
  const [libraryBandFilter, setLibraryBandFilter] = useState("all");
  const [librarySearch, setLibrarySearch] = useState("");

  // Collapsible AI side panel (default closed for pure reading) & text selection floating popover
  const [panelOpen, setPanelOpen] = useState(false);
  const [panelTab, setPanelTab] = useState<"current" | "history">("current");
  const [allNotes, setAllNotes] = useState<SentenceNote[]>([]);
  const articleBodyRef = useRef<HTMLDivElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const [selectionPopover, setSelectionPopover] = useState<{
    text: string;
    x: number;
    y: number;
  } | null>(null);
  const [popoverQuestion, setPopoverQuestion] = useState("");

  // Full-article floating audio player state (sentence-by-sentence follow highlight)
  const [audioVisible, setAudioVisible] = useState(false);
  const [audioPaused, setAudioPaused] = useState(false);
  const [rateOverride, setRateOverride] = useState<{ base: number; rate: number } | null>(null);
  const audioRate = rateOverride?.base === speechRate ? rateOverride.rate : speechRate;
  const [readingSentence, setReadingSentence] = useState<number | null>(null);
  const readingSessionRef = useRef(0);
  const readingIndexRef = useRef(0);

  // Reading typography size control (A- / A+)
  const [proseFontSize, setProseFontSize] = useState(17);

  // Selected sentence & AI analysis
  const [selectedSentence, commitSentence] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const subject = useRef(0);
  const articleLoad = useRef(0);
  const setSelectedSentence = useCallback((text: string | null) => {
    subject.current++;
    setAnalyzing(false);
    commitSentence(text);
  }, []);
  const setActiveArticleId = useCallback((id: number | null) => {
    subject.current++;
    commitArticle(id);
  }, []);
  const [activeNote, setActiveNote] = useState<SentenceNote | null>(null);

  // Follow-up Q&A on selected sentence
  const [questions, setQuestions] = useState<Record<string, string>>({});
  const questionKey = threadKey(activeArticleId, selectedSentence);
  const qaInput = questions[questionKey] ?? "";
  const setQaInput = (text: React.SetStateAction<string>) =>
    setQuestions((prev) => ({
      ...prev,
      [questionKey]: typeof text === "function" ? text(prev[questionKey] ?? "") : text,
    }));
  const currentThread = useRef(questionKey);
  React.useLayoutEffect(() => {
    currentThread.current = questionKey;
  }, [questionKey]);
  const memory = usePanelMemory();
  const link = useSentenceLink(
    articleBodyRef,
    panelOpen && panelTab === "current" ? selectedSentence : null,
  );
  const analyses = useRef(new Map<string, Promise<SentenceNote | null>>());
  const noteSequence = useRef(0);

  // Instant word lookup floating card (pinnable & draggable)
  const [lookupResult, setLookupResult] = useState<{
    word: string;
    ipa?: {uk?: string; us?: string}; phonetic?: string;
    partOfSpeech?: string;
    meaningZh?: string;
    meaningEn?: string;
    collocations?: string[];
    band?: string;
    inVocab?: boolean;
  } | null>(null);
  const lookupRequest = useRef(0);
  const [lookupBusy, setLookupBusy] = useState(false);
  const [lookupPos, setLookupPos] = useState<{ x: number; y: number }>({ x: 320, y: 180 });
  const [lookupPinned, setLookupPinned] = useState(false);

  // Modals & Drawers
  const [genOpen, setGenOpen] = useState(false);
  const [genTopic, setGenTopic] = useState("Artificial Intelligence & Future of Work");
  const [genCustomTopicOpen, setGenCustomTopicOpen] = useState(false);
  const [genBand, setGenBand] = useState("B2");
  const [genWordCount, setGenWordCount] = useState<"150" | "280" | "450">("280");
  const [manual, setManual] = useState<string[] | null>(null);
  const [customTopic, setCustomTopic] = useState("");
  const [focus, setFocus] = useState<{ sentence: string }>();
  const [targetsOpen, setTargetsOpen] = useState(false);
  const [analysisError, setAnalysisError] = useState("");
  const [historyScope, setHistoryScope] = useState<"here" | "other">("here");
  const [genBusy, setGenBusy] = useState(false);
  const selectedGenWords =
    manual ?? (plan?.candidates ?? []).slice(0, genWordCount === "450" ? 8 : 6).map((w) => w.word);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteTitle, setPasteTitle] = useState("");
  const [pasteContent, setPasteContent] = useState("");
  const [pasteBusy, setPasteBusy] = useState(false);

  const [notesDrawerOpen, setNotesDrawerOpen] = useState(false);
  const [bookmarkedNotes, setBookmarkedNotes] = useState<SentenceNote[]>([]);

  const fetchArticles = useCallback(async () => {
    const seq = ++articleLoad.current;

    try {
      const res = await apiFetch("/api/articles");
      const data = (await res.json()) as { articles: Article[] };
      const list = data.articles ?? [];
      if (seq !== articleLoad.current) return;
      setArticles(list);
      if (list.length > 0) {
        commitArticle((prev) => prev ?? list[0].id);
      }
    } catch {
      pushToast("加载文章列表失败", "error");
    } finally {
      setLoadingArticles(false);
    }
  }, [pushToast]);

  const fetchBookmarkedNotes = useCallback(async () => {
    const seq = ++noteSequence.current;
    try {
      const [bookmarkedRes, allRes] = await Promise.all([
        apiFetch("/api/grammar/notes?bookmarked=1"),
        apiFetch("/api/grammar/notes"),
      ]);
      const bookmarkedData = (await bookmarkedRes.json()) as { notes: SentenceNote[] };
      const allData = (await allRes.json()) as { notes: SentenceNote[] };
      if (seq !== noteSequence.current) return;
      setBookmarkedNotes(bookmarkedData.notes ?? []);
      setAllNotes(allData.notes ?? []);
    } catch {
      // ignore
    }
  }, []);

  const activeArticle = articles.find((a) => a.id === activeArticleId) ?? articles[0] ?? null;

  const sourceText = activeArticle?.content,
    translation = activeArticle?.translation;
  const lines = useMemo(
    () => (sourceText ? readingLines(sourceText, translation) : []),
    [sourceText, translation],
  );
  const bilingual = useBilingual(account, activeArticle, articleBodyRef, (article) => {
    setArticles((prev) =>
      prev.map((item) => (item.id === article.id ? { ...item, translation: article.translation } : item)),
    );
  });
  React.useLayoutEffect(() => {
    bilingual.restore();
  });
  const showReadingTarget = async (task: { target: string | null; kind: string }) => {
    if (!task.target) return;
    const ticket = ++subject.current;
    await fetchArticles();
    if (ticket !== subject.current) return;
    setGenOpen(false);
    if (task.kind === "article" || task.kind === "translation") {
      bilingual.reset();
      if (task.kind === "translation") bilingual.choose("dual");
      setActiveArticleId(Number(task.target));
      setFocus(undefined);
      setPanelOpen(false);
      setSelectedSentence(null);
      setActiveNote(null);
      setReadingView("reader");
    } else {
      const res = await apiFetch("/api/grammar/notes");
      if (!res.ok) return;
      const notes = (await res.json()).notes as SentenceNote[];
      if (ticket !== subject.current) return;
      const note = notes.find((n) => n.id === Number(task.target));
      if (!note?.articleId) {
        pushToast("请在问答记录中查看解析", "info");
        return;
      }
      setActiveArticleId(note.articleId);
      setReadingView("reader");
      setPanelOpen(true);
      setPanelTab("current");
      setSelectedSentence(note.wholeArticle ? null : note.sentence);
      setFocus(note.wholeArticle ? undefined : { sentence: note.sentence });
      setActiveNote(note);
    }
  };
  const visible = useTaskTarget("reading", showReadingTarget);
  const jumpToNote = React.useEffectEvent((id: number) => {
    clearReadingNote();
    setNotesDrawerOpen(false);
    setPasteOpen(false);
    void showReadingTarget({ target: String(id), kind: "analysis" }).catch(() =>
      pushToast("无法打开原文", "error"),
    );
  });
  useEffect(() => {
    if (!visible || !readingNote) return;
    const frame = requestAnimationFrame(() => jumpToNote(readingNote));
    return () => cancelAnimationFrame(frame);
  }, [visible, readingNote]);
  useEffect(() => {
    if (!visible || !(genOpen || pasteOpen || notesDrawerOpen)) return;
    const previous = document.activeElement;
    function escape(e: KeyboardEvent) {
      if (e.key !== "Escape" || e.defaultPrevented || e.isComposing) return;
      setGenOpen(false);
      setPasteOpen(false);
      setNotesDrawerOpen(false);
    }
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("keydown", escape);
      if (previous instanceof HTMLElement && previous.isConnected)
        previous.focus({ preventScroll: true });
    };
  }, [genOpen, pasteOpen, notesDrawerOpen, visible]);

  const mediaEpoch = useMediaBoundary(visible, () => {
    readingSessionRef.current++;
    setAudioVisible(false);
    setAudioPaused(false);
    setReadingSentence(null);
    stopSpeaking();
  });

  // Stop speech on unmount
  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const playSentenceAt = (sentences: string[], idx: number, rate: number, sessionId: number) => {
    if (readingSessionRef.current !== sessionId) return;
    if (idx >= sentences.length) {
      setAudioVisible(false);
      setAudioPaused(false);
      setReadingSentence(null);
      return;
    }
    readingIndexRef.current = idx;
    const current = sentences[idx];
    setReadingSentence(idx);
    speakEnglish(current, {
      accent,
      rate,
      onEnd: () => {
        if (readingSessionRef.current !== sessionId) return;
        playSentenceAt(sentences, idx + 1, rate, sessionId);
      },
    });
  };

  const startArticleAudio = (rate = audioRate, fromIndex = 0) => {
    if (!activeArticle) return;
    const sentences = lines.flat().map((line) => line.en);
    if (sentences.length === 0) return;

    const sessionId = ++readingSessionRef.current;
    setRateOverride({ base: speechRate, rate });
    setAudioVisible(true);
    setAudioPaused(false);
    playSentenceAt(sentences, fromIndex, rate, sessionId);
  };

  const toggleArticlePause = () => {
    if (audioPaused) {
      resumeSpeaking();
      setAudioPaused(false);
    } else {
      pauseSpeaking();
      setAudioPaused(true);
    }
  };

  const stopArticleAudio = () => {
    readingSessionRef.current += 1;
    stopSpeaking();
    setAudioVisible(false);
    setAudioPaused(false);
    setReadingSentence(null);
  };

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) {
        void fetchArticles();
        void fetchBookmarkedNotes();
      }
    });
    return () => {
      active = false;
    };
  }, [fetchArticles, fetchBookmarkedNotes]);

  // Handle cross-tab trigger ("用今日词生成短文")
  useEffect(() => {
    if (pendingGenerateWords) {
      queueMicrotask(() => {
        setManual(null);
        setGenOpen(true);
      });
      onClearPendingGenerate?.();
    }
  }, [pendingGenerateWords, onClearPendingGenerate]);

  const filteredArticles = useMemo(() => {
    return articles.filter((art) => {
      if (librarySourceFilter !== "all" && art.sourceType !== librarySourceFilter) return false;
      if (libraryBandFilter !== "all" && art.band !== libraryBandFilter) return false;
      if (librarySearch.trim()) {
        const q = librarySearch.trim().toLowerCase();
        return (
          art.title.toLowerCase().includes(q) ||
          art.topic.toLowerCase().includes(q) ||
          art.targetWords.some((w) => w.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [articles, librarySourceFilter, libraryBandFilter, librarySearch]);

  const [translateImport, setTranslateImport] = useState(false);
  const historyNotes = allNotes.filter(
    (n) => (n.articleId === activeArticle?.id) === (historyScope === "here"),
  );
  function openArticle(art: Article, n?: SentenceNote) {
    stopArticleAudio();
    bilingual.reset();
    setActiveArticleId(art.id);
    setSelectedSentence(n && !n.wholeArticle ? n.sentence : null);
    setActiveNote(n ?? allNotes.find((note) => note.wholeArticle && note.articleId === art.id) ?? null);
    setFocus(n && !n.wholeArticle ? { sentence: n.sentence } : undefined);
    setSelectionPopover(null);
    setPanelTab("current");
    setPanelOpen(!!n);
    setHistoryScope("here");
    setNotesDrawerOpen(false);
    setTargetsOpen(false);
    setReadingView("reader");
  }
  function openNote(n: SentenceNote) {
    const art = articles.find((a) => a.id === n.articleId);
    if (!art) {
      pushToast("原文已移除，请在 AI 问答中查看记录", "info");
      return;
    }
    openArticle(art, n);
  }
  const targetWordRegex = (() => {
    if (!activeArticle || activeArticle.targetWords.length === 0) return null;
    const escaped = activeArticle.targetWords
      .map((w) => w.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .filter(Boolean);
    if (escaped.length === 0) return null;
    return new RegExp(`\\b(${escaped.join("|")})(?:s|es|ed|d|ing)?\\b`, "gi");
  })();

  const { pending, send } = useReadingQuestions(questionKey, (key, note) => {
    if (currentThread.current === key) setActiveNote(note);
    setAllNotes((prev) => [note, ...prev.filter((n) => n.id !== note.id)].slice(0, 50));
    void fetchBookmarkedNotes();
  });
  const qaBusy = !!pending && !pending.error;
  async function analyzeSentence(sentence: string, demoMode = false) {
    if (!activeArticle) return null;
    const key = threadKey(activeArticle.id, sentence);
    setPanelOpen(true);
    setPanelTab("current");
    setSelectedSentence(sentence);
    setAnalysisError("");
    const ticket = subject.current;
    const cached = allNotes.find(
      (n) => n.articleId === activeArticle.id && !n.wholeArticle && n.sentence === sentence,
    );
    setActiveNote(cached ?? null);
    if (cached) return cached;
    setAnalyzing(true);
    let task = analyses.current.get(key);
    if (!task) {
      task = (async () => {
        const res = await apiFetch("/api/grammar/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            articleId: activeArticle.id,
            sentence,
            context: activeArticle.content,
            demoMode,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.note)
          throw Error(data.code === "NO_API_KEY" ? "demo" : data.error || "解析失败");
        void fetchBookmarkedNotes();
        onDataChanged();
        return data.note as SentenceNote;
      })().finally(() => analyses.current.delete(key));
      analyses.current.set(key, task);
    }
    try {
      const note = await task;
      if (ticket === subject.current) setActiveNote(note);
      return note;
    } catch (error) {
      if (ticket === subject.current)
        setAnalysisError(error instanceof Error ? error.message : "解析失败");
      return null;
    } finally {
      if (ticket === subject.current) setAnalyzing(false);
    }
  }
  function handleAskFollowUp(questionText?: string, demo = false) {
    const q = (questionText ?? qaInput).trim();
    if (!activeArticle || !q || qaBusy || analyzing) return;
    if (!questionText) setQaInput("");
    void send(
      activeArticle.id,
      selectedSentence,
      q,
      () =>
        selectedSentence && !activeNote
          ? analyzeSentence(selectedSentence, demo)
          : Promise.resolve(activeNote),
      demo,
    );
  }
  function askExcerpt(sentence: string, question?: string) {
    if (!activeArticle) return;
    const note = analyzeSentence(sentence);
    if (question?.trim()) void send(activeArticle.id, sentence, question.trim(), () => note);
  }
  const onReadingAsk = React.useEffectEvent((event: Event) => {
    const detail = (event as CustomEvent<{ sentence: string; question?: string }>).detail;
    if (visible && readingView === "reader" && detail?.sentence)
      askExcerpt(detail.sentence, detail.question);
  });
  useEffect(() => {
    const listen = (event: Event) => onReadingAsk(event);
    window.addEventListener("verba:reading-ask", listen);
    return () => window.removeEventListener("verba:reading-ask", listen);
  }, []);
  function handleAskFromPopover(e: React.FormEvent) {
    e.preventDefault();
    if (!selectionPopover) return;
    askExcerpt(selectionPopover.text, popoverQuestion);
    setSelectionPopover(null);
    setPopoverQuestion("");
    window.getSelection()?.removeAllRanges();
  }

  const handleToggleBookmark = async () => {
    if (!activeNote) return;
    const nextState = !activeNote.isBookmarked;
    const owner = subject.current;
    const res = await apiFetch("/api/grammar/notes", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ noteId: activeNote.id, isBookmarked: nextState }),
    });
    const data = (await res.json()) as { note?: SentenceNote };
    if (data.note) {
      if (owner === subject.current) setActiveNote(data.note);
      void fetchBookmarkedNotes();
      onDataChanged();
      pushToast(nextState ? "已收藏至难句本" : "已取消收藏", nextState ? "success" : "info");
    }
  };

  const handleWordLookup = async (
    rawWord: string,
    sentence: string,
    coords?: { x: number; y: number },
  ) => {
    const cleaned = lookupHeadword(rawWord);
    if (cleaned.length < 2 && !/^[ai]$/i.test(cleaned)) return;
    if (coords && !lookupPinned) {
      const x = Math.max(16, Math.min(coords.x + 14, window.innerWidth - 360));
      const y = Math.max(16, Math.min(coords.y + 14, window.innerHeight - 220));
      setLookupPos({ x, y });
    }
    const lookupId = ++lookupRequest.current;
    setLookupBusy(true);
    setLookupResult({ word: cleaned.toLowerCase() });
    try {
      const res = await apiFetch("/api/vocab/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ word: cleaned, sentence }),
      });
      const data = (await res.json()) as {
        inVocab?: boolean;
        entry?: {
          word: string;
          ipa?: {uk?: string; us?: string}; phonetic?: string;
          partOfSpeech?: string;
          meaningZh?: string;
          meaningEn?: string;
          collocations?: string[];
          band?: string;
        };
      };
      if (lookupId === lookupRequest.current && data.entry) {
        setLookupResult({ ...data.entry, inVocab: data.inVocab });
      }
    } finally {
      if (lookupId === lookupRequest.current) setLookupBusy(false);
    }
  };

  const handleSaveLookedUpWord = async () => {
    if (!lookupResult) return;
    const res = await apiFetch("/api/vocab", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        word: lookupResult.word,
        phonetic: lookupResult.phonetic,
        partOfSpeech: lookupResult.partOfSpeech,
        meaningZh: lookupResult.meaningZh,
        meaningEn: lookupResult.meaningEn,
        collocations: lookupResult.collocations,
        band: lookupResult.band,
        topic: "Reading",
        autoFillWithAI: false,
      }),
    });
    if (res.ok) {
      setLookupResult((prev) => (prev ? { ...prev, inVocab: true } : null));
      onDataChanged();
      pushToast(`已将 "${lookupResult.word}" 加入你的生词本`, "success");
    }
  };

  const handleGenerateArticle = async (demoMode = false) => {
    const origin = mediaEpoch();
    const owner = subject.current;
    setGenBusy(true);
    try {
      const words = selectedGenWords;
      const res = await apiFetch("/api/articles/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          words,
          topic: genCustomTopicOpen ? customTopic.trim() : genTopic,
          wordCount: Number(genWordCount),
          band: genBand,
          demoMode,
        }),
      });
      const data = (await res.json()) as {
        article?: Article;
        error?: string;
        code?: string;
        isDemo?: boolean;
      };
      if (!res.ok) {
        if (data.code === "NO_API_KEY") {
          pushToast("AI 服务暂未启用，可先用演示模式生成样文", "info", {
            label: "演示生成",
            onClick: () => void handleGenerateArticle(true),
          });
        } else {
          pushToast(data.error ?? "生成短文失败", "error");
        }
        return;
      }
      if (data.article) {
        articleLoad.current++;
        setArticles((prev) => [data.article!, ...prev.filter((a) => a.id !== data.article!.id)]);
        if (owner === subject.current) setGenOpen(false);
        if (origin !== mediaEpoch()) {
          onDataChanged();
          return;
        }
        onDataChanged();
        pushToast(
          !data.article.translation
            ? "英文已保存，打开文章后可补充翻译"
            : data.isDemo
              ? "已生成双语演示短文"
              : "已生成双语短文",
          "success",
        );
      }
    } finally {
      setGenBusy(false);
    }
  };

  const handlePasteArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    const words = wordCount(pasteContent);
    if (!pasteContent.trim() || pasteBusy || words > MAX_IMPORT_WORDS) return;
    const shouldTranslate = translateImport && words <= MAX_TRANSLATE_WORDS;
    setPasteBusy(true);
    try {
      const res = await apiFetch("/api/articles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: pasteTitle.trim(),
          content: pasteContent.trim(),
          topic: "Custom Passage",
          band: "IELTS",
        }),
      });
      const data = (await res.json()) as { article?: Article; error?: string };
      if (data.article) {
        setArticles((prev) => [data.article!, ...prev]);
        openArticle(data.article);
        if (shouldTranslate) void bilingual.translate(data.article, "dual");
        setPasteOpen(false);
        setPasteTitle("");
        setPasteContent("");
        onDataChanged();
        pushToast(
          shouldTranslate ? "英文已导入，正在生成中文" : "文章已导入，切换到点句模式即可解析",
          "success",
        );
      } else pushToast(data.error || "导入失败，请检查正文后重试", "error");
    } catch {
      pushToast("网络异常，请重试", "error");
    } finally {
      setPasteBusy(false);
    }
  };

  const handleDeleteArticle = (article: Article) => {
    const { id } = article;
    confirmAction({
      tone: "danger",
      title: "删除这篇文章？",
      subject: article.title,
      detail: "原文和阅读位置将被移除，已有难句和问答会保留。此操作无法撤销。",
      action: "删除文章",
      run: async () => {
        const res = await apiFetch("/api/articles/" + id, { method: "DELETE" });
        if (!res.ok || !(await res.json()).ok) throw new ActionError("文章删除失败，请稍后重试。");
        setArticles((prev) => prev.filter((item) => item.id !== id));
        void fetchBookmarkedNotes();
        if (activeArticleId === id) {
          setActiveArticleId(articles.find((item) => item.id !== id)?.id ?? null);
          setSelectedSentence(null);
          setActiveNote(null);
        }
        return "文章已移除";
      },
    });
  };

  const renderSentenceTokens = (sentence: string) => {
    if (!targetWordRegex) return sentence;
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    const matches = new RegExp(targetWordRegex);
    while ((match = matches.exec(sentence)) !== null) {
      if (match.index > lastIndex) {
        parts.push(sentence.slice(lastIndex, match.index));
      }
      const matchedText = match[0];
      parts.push(
        <mark key={`${match.index}-${matchedText}`} className="target-word-mark">
          {matchedText}
        </mark>,
      );
      lastIndex = match.index + matchedText.length;
    }
    if (lastIndex < sentence.length) {
      parts.push(sentence.slice(lastIndex));
    }
    return parts;
  };

  return (
    <div className="reading-single-screen">
      <AnimatePresence mode="wait">
        {readingView === "library" ? (
          /* ---------- Level 1: Article Library (Management & Creation) ---------- */
          <motion.div
            key="reading-library-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            style={{ height: "100%", overflowY: "auto", paddingRight: 4 }}
          >
            <header className="page-header" style={{ marginBottom: 18 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <h1 className="page-title" style={{ fontSize: 22 }}>
                  文章库
                </h1>
                <span className="tag mono">{articles.length} 篇</span>
                <button className="btn btn-ghost btn-sm" onClick={onOpenSettings}>
                  <Volume2 size={15} />
                  语音偏好
                </button>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    void fetchBookmarkedNotes();
                    setNotesDrawerOpen(true);
                  }}
                >
                  <BookMarked size={15} /> 难句本 ({bookmarkedNotes.length})
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setPasteOpen(true)}>
                  <FilePlus2 size={15} /> 导入文章
                </button>
                <button
                  type="button"
                  id="btn-open-generate-article"
                  className="btn btn-accent"
                  disabled={genBusy}
                  onClick={() => {
                    setManual(null);
                    setGenOpen(true);
                  }}
                >
                  <Sparkles size={15} /> AI 生成短文
                </button>
              </div>
            </header>

            {/* Filter & Search Bar */}
            <div className="vocab-toolbar" style={{ marginBottom: 16 }}>
              <div className="filter-strip">
                {(
                  [
                    { id: "all", label: "全部文章" },
                    { id: "ai", label: "✦ AI 定制" },
                    { id: "custom", label: "外部导入" },
                    { id: "seed", label: "精选示范" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className={`filter-pill ${librarySourceFilter === f.id ? "active" : ""}`}
                    onClick={() => setLibrarySourceFilter(f.id)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                <VerbaSelect
                  size="sm"
                  width={126}
                  value={libraryBandFilter}
                  onChange={setLibraryBandFilter}
                  ariaLabel="按难度筛选文章"
                  options={[
                    { value: "all", label: "全部难度" },
                    { value: "A1-A2", label: "A1–A2 入门" },
                    { value: "B1", label: "B1 进阶" },
                    { value: "B2", label: "B2 流利" },
                    { value: "C1-C2", label: "C1–C2 精通" },
                  ]}
                />
                <div style={{ position: "relative", width: 200 }}>
                  <VerbaSearch
                    placeholder="搜索标题、主题或目标词…"
                    value={librarySearch}
                    onChange={setLibrarySearch}
                  />
                </div>
              </div>
            </div>

            {loadingArticles ? (
              <div className="shimmer" style={{ height: 320, borderRadius: 18 }} />
            ) : filteredArticles.length === 0 ? (
              <div className="surface-card" style={{ padding: 48, textAlign: "center" }}>
                <p style={{ fontWeight: 700, fontSize: 16 }}>未找到匹配的文章</p>
                <p style={{ color: "var(--ink-secondary)", marginTop: 6, fontSize: 13.5 }}>
                  试试切换筛选条件，或点击右上角「AI 生成短文」/「导入文章」。
                </p>
              </div>
            ) : (
              <ReadingShelf
                articles={filteredArticles}
                open={openArticle}
                remove={handleDeleteArticle}
                allowDelete={articles.length > 1}
                resume={
                  !librarySearch.trim() && libraryBandFilter === "all" && librarySourceFilter === "all"
                }
              />
            )}
          </motion.div>
        ) : loadingArticles || !activeArticle ? (
          <div key="reading-loading" className="shimmer" style={{ flex: 1, borderRadius: 20 }} />
        ) : (
          /* ---------- Level 2: Notion-style Unified Single-Canvas Reader ---------- */
          <motion.div
            key="reading-canvas-view"
            initial={{ opacity: 0, y: 12, scale: 0.992 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.992 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="notion-reader-canvas"
          >
            {/* Left: Pure Article Canvas */}
            <ReadingPage
              key={activeArticle.id}
              article={activeArticle}
              visible={visible}
              split={panelOpen}
              focus={focus}
              save={(id, position) =>
                setArticles((prev) => prev.map((a) => (a.id === id ? { ...a, position } : a)))
              }
              failed={() => pushToast("阅读位置未同步，请检查网络", "error")}
            >
              <div
                className="rd-reader-top"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                  flexWrap: "wrap",
                  marginBottom: 16,
                }}
              >
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ paddingLeft: 4, color: "var(--ink-secondary)" }}
                  onClick={() => {
                    stopArticleAudio();
                    setSelectionPopover(null);
                    setReadingView("library");
                  }}
                >
                  <ArrowLeft size={15} /> 返回文章库
                </button>

                <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
                  <span className="tag tag-accent">{activeArticle.band}</span>
                  <span className="tag">{activeArticle.topic}</span>
                  <span className="tag">
                    {activeArticle.sourceType === "ai"
                      ? "AI 词汇定制短文"
                      : activeArticle.sourceType === "custom"
                        ? "导入精读"
                        : "精选示范"}
                  </span>
                </div>
              </div>

              <h2 className="article-title">{activeArticle.title}</h2>
              {bilingual.active === "dual" && (
                <div className="rd-zh-title" data-hidden={bilingual.hidden}>
                  {activeArticle.translation?.titleZh}
                </div>
              )}
              {!activeArticle.translation && bilingual.job?.error && (
                <div className="rd-retry" role="status">
                  {bilingual.job.error}
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => void bilingual.translate(activeArticle, bilingual.job!.mode)}
                  >
                    重试翻译
                  </button>
                </div>
              )}

              {activeArticle.targetWords.length > 0 && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    flexWrap: "wrap",
                    marginBottom: 22,
                    paddingBottom: 18,
                    borderBottom: "1px solid var(--border-subtle)",
                  }}
                >
                  <button
                    className="rd-targets"
                    aria-expanded={targetsOpen}
                    onClick={() => setTargetsOpen((v) => !v)}
                  >
                    目标词 · {activeArticle.targetWords.length} <ChevronDown size={14} />
                  </button>
                  {targetsOpen &&
                    activeArticle.targetWords.map((tw) => (
                      <button
                        key={tw}
                        type="button"
                        className="tag tag-accent"
                        style={{ cursor: "pointer" }}
                        onClick={() => speakEnglish(tw, { accent })}
                      >
                        {tw}
                      </button>
                    ))}
                </div>
              )}

              {/* Interactive Paragraphs & Sentences (supports mouse drag selection popover) */}
              <div
                data-mode={bilingual.active}
                ref={articleBodyRef}
                className="article-prose"
                style={{ fontSize: proseFontSize }}
              >
                {lines.map((paragraph, pIdx) => (
                  <p key={pIdx}>
                    {paragraph.map(({ en: sentence, zh, index }, sIdx) => {
                      const isSelected = selectedSentence === sentence;
                      const isReadingNow = readingSentence === index;
                      return (
                        <ReadingLine
                          key={index}
                          reader={bilingual}
                          index={index}
                          zh={zh}
                          playing={isReadingNow}
                        >
                          <span
                            data-word-lookup={clickMode === "word"}
                            data-sentence={pIdx + "-" + sIdx}
                            className={`sentence-span ${isSelected ? "selected" : ""}`}
                            style={
                              isReadingNow
                                ? {
                                    background: "var(--accent-soft)",
                                    boxShadow: "0 0 0 3px var(--accent-soft)",
                                    borderRadius: 6,
                                  }
                                : undefined
                            }
                            onClick={(e) => {
                              // Ignore click if user just dragged to select text
                              const sel = window.getSelection();
                              if (sel && !sel.isCollapsed && sel.toString().trim().length >= 2) {
                                return;
                              }
                              if (clickMode === "sentence") {
                                const el = e.currentTarget;
                                const box = el.getBoundingClientRect();
                                el.style.setProperty(
                                  "--rd-origin",
                                  ((e.clientX - box.left) / Math.max(box.width, 1)) * 100 + "%",
                                );
                                void analyzeSentence(sentence);
                              }
                            }}
                          >
                            {renderSentenceTokens(sentence)}
                          </span>
                          {bilingual.active === "english" ? " " : null}
                        </ReadingLine>
                      );
                    })}
                  </p>
                ))}
              </div>

              {/* End of Article Prose */}
            </ReadingPage>

            {/* Right: Notion-style 1px Split-Pane AI Grammar & Q&A */}
            <AnimatePresence initial={false}>
              {panelOpen && (
                <motion.aside
                  key="reading-ai-panel"
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 430, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="notion-reader-ai-split"
                >
                  <div
                    style={{
                      padding: "16px 20px",
                      borderBottom: "1px solid var(--border-subtle)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                    }}
                  >
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <button
                          type="button"
                          onClick={() => setPanelTab("current")}
                          style={{
                            fontSize: 13.5,
                            fontWeight: panelTab === "current" ? 750 : 600,
                            color: panelTab === "current" ? "var(--ink-primary)" : "var(--ink-muted)",
                            padding: "3px 8px",
                            borderRadius: 8,
                            background: panelTab === "current" ? "var(--bg-subtle)" : "transparent",
                          }}
                        >
                          AI 句法解析
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            void fetchBookmarkedNotes();
                            setPanelTab("history");
                          }}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                            fontSize: 13,
                            fontWeight: panelTab === "history" ? 750 : 600,
                            color: panelTab === "history" ? "var(--ink-primary)" : "var(--ink-muted)",
                            padding: "3px 8px",
                            borderRadius: 8,
                            background: panelTab === "history" ? "var(--bg-subtle)" : "transparent",
                          }}
                        >
                          <History size={13} /> 历史对话
                        </button>
                      </div>
                      <div
                        style={{
                          fontSize: 11.5,
                          color: "var(--ink-muted)",
                          marginTop: 3,
                          paddingLeft: 8,
                        }}
                      >
                        {panelTab === "history"
                          ? "最近 50 条 · 选择记录回到原文"
                          : selectedSentence
                            ? "正在讨论当前句"
                            : "正在讨论全文"}
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      {activeNote && !activeNote.wholeArticle && (
                        <>
                          <button
                            type="button"
                            className="btn btn-ghost btn-icon"
                            aria-label="朗读本句"
                            data-tip=""
                            onClick={() => speakEnglish(activeNote.sentence, { accent })}
                          >
                            <Volume2 size={16} />
                          </button>
                          <motion.button
                            whileTap={{ scale: 0.9 }}
                            type="button"
                            className={`btn btn-icon ${
                              activeNote.isBookmarked ? "btn-accent" : "btn-secondary"
                            }`}
                            aria-label={activeNote.isBookmarked ? "取消收藏" : "收藏到难句本"}
                            data-tip=""
                            onClick={() => void handleToggleBookmark()}
                          >
                            <Bookmark
                              size={16}
                              fill={activeNote.isBookmarked ? "currentColor" : "none"}
                            />
                          </motion.button>
                        </>
                      )}
                      <button
                        type="button"
                        id="btn-toggle-ai-panel"
                        className="btn btn-ghost btn-icon"
                        aria-label="收起右侧 AI 栏（沉浸阅读）"
                        data-tip=""
                        onClick={() => setPanelOpen(false)}
                      >
                        <PanelRightClose size={17} />
                      </button>
                    </div>
                  </div>

                  {panelTab === "history" && (
                    <div className="rd-history">
                      <VerbaSegmented
                        label="记录范围"
                        value={historyScope}
                        onChange={setHistoryScope}
                        options={[
                          { value: "here", label: "当前文章" },
                          { value: "other", label: "其他文章" },
                        ]}
                      />
                    </div>
                  )}
                  <ReadingPanel
                    key={panelTab === "history" ? "history-" + historyScope : questionKey}
                    scope={panelTab === "history" ? "history-" + historyScope : questionKey}
                    visible={visible}
                    ready={!analyzing}
                    memory={memory}
                    pending={panelTab === "current" ? pending : undefined}
                    count={panelTab === "current" ? (activeNote?.chatHistory.length ?? 0) : 0}
                  >
                    {panelTab === "current" && selectedSentence && (
                      <div className="rd-context">
                        <button onClick={() => setFocus({ sentence: selectedSentence })}>定位原句</button>
                        <button
                          onClick={() => {
                            setSelectedSentence(null);
                            setActiveNote(
                              allNotes.find((n) => n.wholeArticle && n.articleId === activeArticle.id) ??
                                null,
                            );
                          }}
                        >
                          问全文
                        </button>
                      </div>
                    )}
                    {panelTab === "history" ? (
                      historyNotes.length === 0 ? (
                        <div
                          style={{
                            padding: "36px 12px",
                            textAlign: "center",
                            color: "var(--ink-muted)",
                            fontSize: 13,
                          }}
                        >
                          此范围内暂无记录。
                        </div>
                      ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                          {historyNotes.map((n) => (
                            <button
                              key={n.id}
                              type="button"
                              onClick={() => openNote(n)}
                              style={{
                                textAlign: "left",
                                padding: "12px 14px",
                                borderRadius: 12,
                                background:
                                  activeNote?.id === n.id ? "var(--accent-soft)" : "var(--bg-subtle)",
                                border:
                                  activeNote?.id === n.id
                                    ? "1px solid var(--accent)"
                                    : "1px solid var(--border-subtle)",
                              }}
                            >
                              <div
                                style={{
                                  fontFamily: "var(--font-reading)",
                                  fontSize: 13.5,
                                  color: "var(--ink-primary)",
                                  display: "-webkit-box",
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: "vertical",
                                  overflow: "hidden",
                                }}
                              >
                                {historyScope === "other" && !n.wholeArticle && (
                                  <small style={{ display: "block", fontFamily: "var(--font-sans)" }}>
                                    {n.articleTitle || "原文已移除"}
                                  </small>
                                )}
                                {n.sentence}
                              </div>
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  gap: 8,
                                  marginTop: 6,
                                  fontSize: 11.5,
                                  color: "var(--ink-muted)",
                                }}
                              >
                                <span>
                                  {n.chatHistory.length > 0
                                    ? `${Math.ceil(n.chatHistory.length / 2)} 轮追问`
                                    : "句法拆解"}
                                </span>
                                <span>{n.isBookmarked ? "★ 已收藏" : ""}</span>
                              </div>
                            </button>
                          ))}
                        </div>
                      )
                    ) : !selectedSentence && !activeNote && !pending ? (
                      <div style={{ padding: "36px 12px", textAlign: "center" }}>
                        <div
                          style={{
                            width: 48,
                            height: 48,
                            borderRadius: 14,
                            background: "var(--accent-soft)",
                            color: "var(--accent-text)",
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            marginBottom: 14,
                          }}
                        >
                          <Sparkles size={22} />
                        </div>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>想先了解文章的哪一部分？</div>
                        <p
                          style={{
                            fontSize: 13.5,
                            color: "var(--ink-secondary)",
                            marginTop: 6,
                            lineHeight: 1.6,
                          }}
                        >
                          {clickMode === "word"
                            ? "直接提问全文，或切换至点句模式分析句子。"
                            : "直接提问全文，或点击左侧原句查看解析。"}
                        </p>
                        <div className="rd-prompts">
                          {["概括全文", "解释文章结构", "提取重点表达"].map((q) => (
                            <button
                              key={q}
                              className="filter-pill"
                              disabled={qaBusy}
                              onClick={() => void handleAskFollowUp(q)}
                            >
                              {q}
                            </button>
                          ))}
                        </div>
                        {clickMode === "word" && (
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => setClickMode("sentence")}
                          >
                            切换到点句模式
                          </button>
                        )}
                      </div>
                    ) : analyzing ? (
                      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        <div
                          style={{
                            padding: 12,
                            borderRadius: 12,
                            background: "var(--accent-soft)",
                            fontFamily: "var(--font-reading)",
                            fontSize: 15.5,
                          }}
                        >
                          {selectedSentence}
                        </div>
                        <ReadingWait label="正在分析句子结构…" />
                        <div className="shimmer" style={{ height: 76 }} />
                        <div className="shimmer" style={{ height: 110 }} />
                      </div>
                    ) : !activeNote && selectedSentence ? (
                      <div
                        style={{ padding: "20px 6px", display: "flex", flexDirection: "column", gap: 12 }}
                      >
                        <div
                          style={{
                            padding: 12,
                            borderRadius: 12,
                            background: "var(--bg-subtle)",
                            fontFamily: "var(--font-reading)",
                            fontSize: 15.5,
                          }}
                        >
                          {selectedSentence}
                        </div>
                        <p style={{ fontSize: 13.5, color: "var(--ink-secondary)" }}>
                          {analysisError === "demo"
                            ? "AI 服务暂未启用，可试用演示解析"
                            : analysisError || "暂未取得解析结果"}
                        </p>
                        <div style={{ display: "flex", gap: 8 }}>
                          <button
                            type="button"
                            className="btn btn-soft-accent btn-sm"
                            onClick={() =>
                              void analyzeSentence(selectedSentence, analysisError === "demo")
                            }
                          >
                            {analysisError === "demo" ? "试用演示解析" : "重新解析"}
                          </button>
                        </div>
                      </div>
                    ) : (
                      activeNote && (
                        <motion.div
                          key={activeNote.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          style={{ display: "flex", flexDirection: "column", gap: 16 }}
                        >
                          {!activeNote.wholeArticle && (
                            <>
                              <div
                                style={{
                                  padding: 14,
                                  borderRadius: 14,
                                  background: "var(--bg-subtle)",
                                  borderLeft: "3.5px solid var(--accent)",
                                }}
                              >
                                <div
                                  style={{
                                    fontFamily: "var(--font-reading)",
                                    fontSize: 16,
                                    lineHeight: 1.55,
                                    color: "var(--ink-primary)",
                                  }}
                                >
                                  {activeNote.sentence}
                                </div>
                                <div
                                  style={{
                                    fontSize: 13.5,
                                    color: "var(--ink-secondary)",
                                    marginTop: 8,
                                    paddingTop: 8,
                                    borderTop: "1px solid var(--border-subtle)",
                                  }}
                                >
                                  {activeNote.analysis.translation}
                                </div>
                              </div>

                              {/* Skeleton Breakdown */}
                              <div>
                                <div
                                  style={{
                                    fontSize: 11.5,
                                    fontWeight: 700,
                                    color: "var(--ink-muted)",
                                    letterSpacing: "0.06em",
                                    marginBottom: 8,
                                  }}
                                >
                                  主干拆解 SKELETON
                                </div>
                                <div className="skeleton-grid">
                                  <div
                                    className="skeleton-box"
                                    {...link(activeNote.analysis.skeleton.subject)}
                                  >
                                    <div className="skeleton-label">主语 S</div>
                                    <div style={{ fontSize: 13, fontWeight: 650 }}>
                                      {activeNote.analysis.skeleton.subject}
                                    </div>
                                  </div>
                                  <div
                                    className="skeleton-box"
                                    {...link(activeNote.analysis.skeleton.verb)}
                                  >
                                    <div className="skeleton-label">谓语 V</div>
                                    <div style={{ fontSize: 13, fontWeight: 650 }}>
                                      {activeNote.analysis.skeleton.verb}
                                    </div>
                                  </div>
                                  <div
                                    className="skeleton-box"
                                    {...link(activeNote.analysis.skeleton.objectOrComplement)}
                                  >
                                    <div className="skeleton-label">宾/表 O</div>
                                    <div style={{ fontSize: 13, fontWeight: 650 }}>
                                      {activeNote.analysis.skeleton.objectOrComplement}
                                    </div>
                                  </div>
                                </div>
                                <p style={{ fontSize: 13, color: "var(--ink-secondary)", marginTop: 8 }}>
                                  {activeNote.analysis.skeleton.summary}
                                </p>
                              </div>

                              {/* Clause Segments */}
                              {activeNote.analysis.clauses.length > 0 && (
                                <details className="rd-extra">
                                  <summary>从句结构 · {activeNote.analysis.clauses.length}</summary>
                                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                                    {activeNote.analysis.clauses.map((c, idx) => (
                                      <div
                                        key={idx}
                                        {...link(c.segment)}
                                        style={{
                                          padding: "10px 12px",
                                          borderRadius: 11,
                                          background: "var(--bg-subtle)",
                                          border: "1px solid var(--border-subtle)",
                                        }}
                                      >
                                        <span className="tag tag-accent" style={{ marginBottom: 5 }}>
                                          {c.role}
                                        </span>
                                        <div
                                          style={{
                                            fontFamily: "var(--font-reading)",
                                            fontSize: 15,
                                            marginBottom: 3,
                                          }}
                                        >
                                          {c.segment}
                                        </div>
                                        <div style={{ fontSize: 12.5, color: "var(--ink-secondary)" }}>
                                          {c.explanation}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </details>
                              )}

                              {/* IELTS Grammar Points */}
                              {activeNote.analysis.grammarPoints.length > 0 && (
                                <details className="rd-extra">
                                  <summary>
                                    语法与应用 · {activeNote.analysis.grammarPoints.length}
                                  </summary>
                                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                                    {activeNote.analysis.grammarPoints.map((gp, idx) => (
                                      <div
                                        key={idx}
                                        style={{
                                          padding: 13,
                                          borderRadius: 12,
                                          border: "1px solid var(--border-subtle)",
                                          background: "var(--bg-surface)",
                                        }}
                                      >
                                        <div
                                          style={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            gap: 8,
                                          }}
                                        >
                                          <strong style={{ fontSize: 13.5 }}>{gp.title}</strong>
                                          <span className="tag mono">{gp.level}</span>
                                        </div>
                                        <p
                                          style={{
                                            fontSize: 13,
                                            color: "var(--ink-secondary)",
                                            marginTop: 6,
                                          }}
                                        >
                                          {gp.explanation}
                                        </p>
                                        <div
                                          style={{
                                            marginTop: 8,
                                            padding: "7px 10px",
                                            borderRadius: 9,
                                            background: "var(--accent-soft)",
                                            color: "var(--accent-ink)",
                                            fontSize: 12.5,
                                            fontWeight: 550,
                                          }}
                                        >
                                          ✦ 雅思提分：{gp.ieltsTip}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </details>
                              )}

                              {!!activeNote.analysis.keyPhrases?.length && (
                                <details className="rd-extra">
                                  <summary>重点表达 · {activeNote.analysis.keyPhrases.length}</summary>
                                  {activeNote.analysis.keyPhrases.map((p, i) => (
                                    <p key={i}>
                                      <b>{p.phrase}</b> {p.meaning}
                                    </p>
                                  ))}
                                </details>
                              )}
                            </>
                          )}

                          <div
                            style={{
                              paddingTop: 14,
                              borderTop: "1px solid var(--border-subtle)",
                              display: "flex",
                              flexDirection: "column",
                              gap: 10,
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 6,
                                fontSize: 13,
                                fontWeight: 700,
                              }}
                            >
                              <MessageSquare size={15} color="var(--accent-text)" />
                              {activeNote.wholeArticle ? "全文问答" : "针对这句向 AI 追问"}
                            </div>

                            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                              {(activeNote.wholeArticle
                                ? ["概括全文", "解释文章结构", "提取重点表达"]
                                : QUICK_GRAMMAR_QUESTIONS
                              ).map((q) => (
                                <button
                                  key={q}
                                  type="button"
                                  disabled={qaBusy}
                                  className="filter-pill"
                                  style={{ fontSize: 12, padding: "5px 10px" }}
                                  onClick={() => void handleAskFollowUp(q)}
                                >
                                  {q}
                                </button>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )
                    )}
                    {panelTab === "current" && (
                      <Discussion
                        turns={activeNote?.chatHistory ?? []}
                        pending={pending}
                        retry={handleAskFollowUp}
                        history={() => {
                          void fetchBookmarkedNotes();
                          setPanelTab("history");
                        }}
                      />
                    )}
                  </ReadingPanel>

                  {/* Sticky Bottom Follow-up Input Footer (always available in Current tab) */}
                  {panelTab === "current" && (
                    <div className="reading-pane-right-footer rd-composer">
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          void handleAskFollowUp();
                        }}
                        style={{ display: "flex", gap: 8 }}
                      >
                        <MessageField
                          rows={1}
                          aria-label="阅读追问"
                          className="input vb-message"
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                              e.preventDefault();
                              e.currentTarget.form?.requestSubmit();
                            }
                          }}
                          placeholder={
                            selectedSentence
                              ? "继续追问当前句，例如：为什么用 rather than..."
                              : "直接提问关于本文的任何语法或表达问题..."
                          }
                          value={qaInput}
                          onChange={(e) => setQaInput(e.target.value)}
                        />
                        <button
                          type="submit"
                          disabled={qaBusy || analyzing || !qaInput.trim()}
                          className="btn btn-accent btn-icon"
                          style={{ width: 42, height: 42, flexShrink: 0 }}
                          aria-label="发送追问"
                        >
                          <Send size={16} />
                        </button>
                      </form>
                    </div>
                  )}
                </motion.aside>
              )}
            </AnimatePresence>

            {/* Bottom-Left Glassmorphism Expandable Floating Dock */}
            {dockOpen && visible && bilingual.menu && (
              <TranslationMenu reader={bilingual} article={activeArticle} />
            )}
            <div className="notion-floating-dock" role="toolbar" aria-label="阅读悬浮工具栏">
              <motion.button
                whileTap={{ scale: 0.94 }}
                type="button"
                className="dock-icon-btn"
                style={{
                  padding: "7px 9px",
                  background: dockOpen ? "rgba(16,18,20,0.06)" : "var(--accent)",
                  color: dockOpen ? "var(--ink-primary)" : "var(--accent-ink)",
                }}
                onClick={() => {
                  bilingual.setMenu(false);
                  setDockOpen((prev) => !prev);
                }}
                aria-label={dockOpen ? "收起工具栏" : "展开阅读工具栏"}
                data-tip=""
              >
                {dockOpen ? <ChevronLeft size={15} /> : <SlidersHorizontal size={15} />}
              </motion.button>

              <AnimatePresence initial={false}>
                {dockOpen && (
                  <motion.div
                    key="dock-items"
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: "auto", opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 460, damping: 36 }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 3,
                      paddingLeft: 6,
                      overflow: "hidden",
                    }}
                  >
                    <TranslationControl reader={bilingual} />
                    <button
                      type="button"
                      className={`dock-icon-btn ${panelOpen ? "active" : ""}`}
                      onClick={() => setPanelOpen((prev) => !prev)}
                      data-tip="展开或收起右侧 AI 语法解析"
                    >
                      <Sparkles size={14} /> AI 解析
                    </button>

                    <button
                      type="button"
                      className={`dock-icon-btn ${audioVisible ? "active" : ""}`}
                      onClick={() => (audioVisible ? toggleArticlePause() : startArticleAudio())}
                      data-tip="朗读全文"
                    >
                      {audioVisible && !audioPaused ? <Pause size={14} /> : <Volume2 size={14} />}
                      {audioVisible ? (audioPaused ? "继续" : "暂停") : "朗读"}
                    </button>

                    {audioVisible && (
                      <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
                        {[0.75, 0.9, 1.0, 1.2].map((r) => (
                          <button
                            key={r}
                            type="button"
                            className="mono"
                            onClick={() => startArticleAudio(r, readingIndexRef.current)}
                            style={{
                              fontSize: 11,
                              padding: "3px 6px",
                              borderRadius: 999,
                              background: audioRate === r ? "var(--accent-soft)" : "rgba(16,18,20,0.05)",
                              color: audioRate === r ? "var(--accent-text)" : "var(--ink-secondary)",
                            }}
                          >
                            {r}x
                          </button>
                        ))}
                        <button
                          type="button"
                          className="dock-icon-btn"
                          style={{ padding: "5px 7px" }}
                          onClick={stopArticleAudio}
                          aria-label="停止朗读"
                          data-tip=""
                        >
                          <Square size={11} fill="currentColor" />
                        </button>
                      </div>
                    )}

                    <span
                      style={{
                        width: 1,
                        height: 16,
                        background: "var(--border-default)",
                        margin: "0 2px",
                      }}
                    />

                    <button
                      type="button"
                      className="dock-icon-btn"
                      style={{ padding: "5px 8px" }}
                      onClick={() => setProseFontSize((s) => Math.max(14, s - 1))}
                      data-tip="缩小字号"
                    >
                      A-
                    </button>
                    <button
                      type="button"
                      className="dock-icon-btn"
                      style={{ padding: "5px 8px" }}
                      onClick={() => setProseFontSize((s) => Math.min(22, s + 1))}
                      data-tip="放大字号"
                    >
                      A+
                    </button>

                    <button
                      type="button"
                      className="dock-icon-btn"
                      onClick={() => {
                        void fetchBookmarkedNotes();
                        setNotesDrawerOpen(true);
                      }}
                      data-tip="打开难句本"
                    >
                      <BookMarked size={13} /> 难句本
                    </button>
                    <button
                      type="button"
                      className="dock-icon-btn"
                      data-tip={
                        clickMode === "word"
                          ? "当前点词查词，切换为点句解析"
                          : "当前点句解析，切换为点词查词"
                      }
                      onClick={() => setClickMode((v) => (v === "word" ? "sentence" : "word"))}
                    >
                      {clickMode === "word" ? "点词" : "点句"}
                    </button>
                    <button
                      type="button"
                      className="dock-icon-btn"
                      onClick={() => onStartSpeakingFromArticle(activeArticle)}
                    >
                      <Mic size={14} />
                      练口语
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Full-Article Audio Player Bar */}
      <AnimatePresence>
        {audioVisible && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            style={{
              position: "fixed",
              left: "50%",
              bottom: 24,
              transform: "translateX(-50%)",
              zIndex: 65,
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "9px 14px",
              borderRadius: 999,
              background: "var(--ink-primary)",
              color: "#ffffff",
              boxShadow: "var(--shadow-lg)",
              border: "1px solid rgba(255,255,255,0.14)",
            }}
          >
            <button
              type="button"
              className="btn btn-accent btn-sm"
              style={{ borderRadius: 999, padding: "5px 12px" }}
              onClick={toggleArticlePause}
            >
              {audioPaused ? <Play size={13} /> : <Pause size={13} />}
              {audioPaused ? "继续" : "暂停"}
            </button>

            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <span style={{ fontSize: 11.5, opacity: 0.7, marginRight: 2 }}>语速</span>
              {[0.75, 0.9, 1.0, 1.2].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => startArticleAudio(r, readingIndexRef.current)}
                  className="mono"
                  style={{
                    fontSize: 11.5,
                    fontWeight: audioRate === r ? 750 : 500,
                    padding: "3px 7px",
                    borderRadius: 999,
                    background: audioRate === r ? "rgba(0, 224, 101, 0.22)" : "rgba(255,255,255,0.08)",
                    color: audioRate === r ? "var(--accent)" : "rgba(255,255,255,0.85)",
                  }}
                >
                  {r}x
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={stopArticleAudio}
              aria-label="停止朗读"
              data-tip=""
              style={{
                width: 28,
                height: 28,
                borderRadius: 999,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(255,255,255,0.12)",
                color: "#fff",
              }}
            >
              <Square size={12} fill="currentColor" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Draggable & Pinnable Glassmorphism Word Lookup Popover */}
      <AnimatePresence>
        {lookupResult && (
          <motion.div
            drag
            dragMomentum={false}
            initial={{ opacity: 0, scale: 0.95, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 4 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: "fixed",
              left: lookupPos.x,
              top: lookupPos.y,
              width: "min(340px, calc(100vw - 32px))",
              zIndex: 85,
              borderRadius: 16,
              background: "rgba(255, 255, 255, 0.84)",
              backdropFilter: "blur(20px) saturate(160%)",
              WebkitBackdropFilter: "blur(20px) saturate(160%)",
              border: lookupPinned ? "1.5px solid var(--accent)" : "1px solid var(--border-default)",
              boxShadow: "0 14px 36px rgba(16, 18, 20, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.9)",
              padding: "12px 14px 14px",
              cursor: "grab",
            }}
          >
            {/* Top Drag Handle & Pin / Close Controls */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 8,
                paddingBottom: 6,
                borderBottom: "1px solid var(--border-subtle)",
              }}
            >
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  fontSize: 11.5,
                  color: "var(--ink-muted)",
                  fontWeight: 600,
                }}
              >
                <GripHorizontal size={14} />
                <span>{lookupPinned ? "已固定 · 可拖动" : "按住拖动"}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  style={{
                    width: 26,
                    height: 26,
                    color: lookupPinned ? "var(--accent-text)" : "var(--ink-muted)",
                    background: lookupPinned ? "var(--accent-soft)" : "transparent",
                  }}
                  aria-label={lookupPinned ? "取消固定" : "固定在界面上（切词不移位）"}
                  data-tip=""
                  onClick={() => setLookupPinned((p) => !p)}
                >
                  {lookupPinned ? <PinOff size={13} /> : <Pin size={13} />}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  style={{ width: 26, height: 26 }}
                  onClick={() => {
                    setLookupPinned(false);
                    lookupRequest.current++;
                    setLookupResult(null);
                  }}
                  aria-label="关闭查词浮窗"
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
              <strong style={{ fontSize: 17, color: "var(--ink-primary)" }}>{lookupResult.word}</strong>
              {preferredIpa(lookupResult,accent) && (
                <span className="mono" style={{ fontSize: 12, color: "var(--ink-muted)" }}>
                  <Phonetic value={preferredIpa(lookupResult,accent)} />
                </span>
              )}
              {lookupResult.partOfSpeech && (
                <span className="tag" style={{ fontSize: 11 }}>
                  {lookupResult.partOfSpeech}
                </span>
              )}
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                style={{ width: 26, height: 26, marginLeft: "auto" }}
                onClick={() => speakEnglish(lookupResult.word, { accent })}
                aria-label="朗读单词"
                data-tip=""
              >
                <Volume2 size={14} />
              </button>
            </div>

            <div style={{ fontSize: 13.5, color: "var(--ink-primary)", marginTop: 6, lineHeight: 1.5 }}>
              {lookupBusy
                ? "正在查询释义..."
                : lookupResult.meaningZh || "暂无释义，可在词库查词中选择 AI 解析。"}
            </div>
            {lookupResult.meaningEn && !lookupBusy && (
              <div style={{ fontSize: 12, color: "var(--ink-muted)", marginTop: 4, lineHeight: 1.45 }}>
                {lookupResult.meaningEn}
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 10 }}>
              {!lookupBusy && !lookupResult.meaningZh && (
                <button
                  type="button"
                  className="btn btn-soft-accent btn-sm"
                  onClick={() =>
                    window.dispatchEvent(
                      new CustomEvent("verba:open-dict", { detail: lookupResult.word }),
                    )
                  }
                >
                  打开词库查词
                </button>
              )}
              {!lookupBusy && !lookupResult.inVocab && lookupResult.meaningZh && (
                <button
                  type="button"
                  className="btn btn-accent btn-sm"
                  onClick={() => void handleSaveLookedUpWord()}
                >
                  <Plus size={13} /> 加入当前单词书
                </button>
              )}
              {lookupResult.inVocab && (
                <span className="tag tag-accent">
                  <Check size={12} /> 已在词库
                </span>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Text Selection Popover */}
      <AnimatePresence>
        {selectionPopover && (
          <motion.div
            ref={popoverRef}
            className="selection-popover"
            style={{ left: selectionPopover.x, top: selectionPopover.y }}
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.96 }}
            transition={{ duration: 0.14 }}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 6,
                marginBottom: 8,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="btn btn-accent btn-sm"
                  style={{ padding: "3px 9px", fontSize: 12 }}
                  onClick={() => {
                    const txt = selectionPopover.text;
                    setSelectionPopover(null);
                    window.getSelection()?.removeAllRanges();
                    void analyzeSentence(txt);
                  }}
                >
                  <Sparkles size={12} /> 拆解语法
                </button>
                {selectionPopover.text.split(/\s+/).length <= 2 && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{
                      padding: "3px 9px",
                      fontSize: 12,
                    }}
                    onClick={() => {
                      const txt = selectionPopover.text;
                      const pos = { x: selectionPopover.x, y: selectionPopover.y };
                      setSelectionPopover(null);
                      window.getSelection()?.removeAllRanges();
                      void handleWordLookup(txt, activeArticle?.content ?? "", pos);
                    }}
                  >
                    <Search size={12} /> 查词
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{
                    padding: "3px 9px",
                    fontSize: 12,
                  }}
                  onClick={() => speakEnglish(selectionPopover.text, { accent })}
                >
                  <Volume2 size={12} /> 朗读
                </button>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                style={{ width: 24, height: 24 }}
                onClick={() => setSelectionPopover(null)}
                aria-label="关闭浮窗"
              >
                <X size={14} />
              </button>
            </div>

            <form onSubmit={(e) => void handleAskFromPopover(e)} style={{ display: "flex", gap: 6 }}>
              <input
                value={popoverQuestion}
                onChange={(e) => setPopoverQuestion(e.target.value)}
                placeholder="输入问题，回车带入右侧 AI 对话..."
                className="input"
                style={{
                  flex: 1,
                  padding: "6px 10px",
                  fontSize: 12.5,
                  borderRadius: 9,
                  background: "rgba(255, 255, 255, 0.85)",
                }}
              />
              <button
                type="submit"
                className="btn btn-accent btn-sm"
                style={{ padding: "0 10px" }}
                aria-label="带入右侧 AI 对话框提问"
                data-tip=""
              >
                <Send size={13} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---------- Generate Article Modal ---------- */}
      <AnimatePresence>
        {genOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-backdrop"
            onClick={() => setGenOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ type: "spring", stiffness: 440, damping: 32 }}
              className="modal-panel rd-generator"
              role="dialog"
              aria-modal="true"
              aria-label="生成短文"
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
                <h3 style={{ fontSize: 19, fontWeight: 750 }}>生成阅读短文</h3>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  aria-label="关闭"
                  onClick={() => setGenOpen(false)}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="rd-scroll">
                <div>
                  <WordPicker
                    items={plan?.candidates ?? []}
                    selection={selectedGenWords}
                    change={setManual}
                    reset={() => setManual(null)}
                  />
                  <WordSearch
                    candidates={plan?.candidates ?? []}
                    selection={selectedGenWords}
                    change={setManual}
                    max={Infinity}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 650, display: "block", marginBottom: 6 }}>
                    文章话题方向
                  </label>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {[
                      { label: "科技与 AI", value: "Artificial Intelligence & Future of Work" },
                      { label: "职场沟通", value: "Workplace Communication & Productivity" },
                      { label: "日常生活", value: "Modern Daily Life & Habits" },
                      { label: "商业财经", value: "Global Economy & Business Innovation" },
                      { label: "心理成长", value: "Psychology, Focus & Personal Growth" },
                      { label: "考研阅读风", value: "Academic Reading on Society & Culture" },
                      { label: "故事小说", value: "A Short Engaging Story with Twist" },
                    ].map((t) => (
                      <button
                        key={t.label}
                        type="button"
                        className={`filter-pill ${!genCustomTopicOpen && genTopic === t.value ? "active" : ""}`}
                        style={{ fontSize: 12, padding: "5px 11px" }}
                        onClick={() => {
                          setGenCustomTopicOpen(false);
                          setGenTopic(t.value);
                        }}
                      >
                        {t.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      className={`filter-pill ${genCustomTopicOpen ? "active" : ""}`}
                      style={{ fontSize: 12, padding: "5px 11px" }}
                      onClick={() => setGenCustomTopicOpen((v) => !v)}
                    >
                      + 自定义
                    </button>
                  </div>
                  {genCustomTopicOpen && (
                    <input
                      className="input"
                      style={{ marginTop: 8, fontSize: 13 }}
                      placeholder="输入你想读的任意英文或中文话题..."
                      autoFocus
                      value={customTopic}
                      onChange={(e) => setCustomTopic(e.target.value)}
                    />
                  )}
                </div>

                <div className="rd-options">
                  <div>
                    <h4>英语难度</h4>
                    <VerbaSegmented
                      label="英语难度"
                      value={genBand}
                      onChange={setGenBand}
                      options={["A1-A2", "B1", "B2", "C1-C2"].map((value) => ({ value, label: value }))}
                    />
                  </div>
                  <div>
                    <h4>文章篇幅</h4>
                    <VerbaSegmented
                      label="文章篇幅"
                      value={genWordCount}
                      onChange={setGenWordCount}
                      options={
                        [
                          { value: "150", label: "短篇" },
                          { value: "280", label: "标准" },
                          { value: "450", label: "长篇" },
                        ] as const
                      }
                    />
                  </div>
                </div>
              </div>
              <div className="rd-footer">
                <small aria-live="polite">
                  {selectedGenWords.length} 个目标词 · {genBand} · 约 {genWordCount} 词
                </small>
                <button type="button" className="btn btn-secondary" onClick={() => setGenOpen(false)}>
                  {genBusy ? "转入后台" : "取消"}
                </button>
                <button
                  type="button"
                  disabled={genBusy || (genCustomTopicOpen && !customTopic.trim())}
                  className="btn btn-accent"
                  onClick={() => void handleGenerateArticle(false)}
                >
                  {genBusy ? (
                    <>
                      <Loader2 size={15} className="spin" /> 生成中...
                    </>
                  ) : (
                    <>
                      <Sparkles size={15} /> 生成短文
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---------- Paste Custom Article Modal ---------- */}
      <AnimatePresence>
        {pasteOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-backdrop"
            onClick={() => setPasteOpen(false)}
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
                <h3 style={{ fontSize: 19, fontWeight: 750 }}>导入文章</h3>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  onClick={() => setPasteOpen(false)}
                >
                  <X size={18} />
                </button>
              </div>
              <form
                onSubmit={(e) => void handlePasteArticle(e)}
                style={{ display: "flex", flexDirection: "column", gap: 14 }}
              >
                <div>
                  <label style={{ fontSize: 13, fontWeight: 650, display: "block", marginBottom: 6 }}>
                    标题（可选）
                  </label>
                  <input
                    className="input"
                    placeholder="例如：The Economist - AI & Work"
                    value={pasteTitle}
                    onChange={(e) => setPasteTitle(e.target.value)}
                  />
                </div>
                {(() => {
                  const pasteWords = wordCount(pasteContent);
                  const overImport = pasteWords > MAX_IMPORT_WORDS;
                  const overTranslate = pasteWords > MAX_TRANSLATE_WORDS;
                  return (
                    <>
                      <div>
                        <label
                          style={{
                            fontSize: 13,
                            fontWeight: 650,
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: 6,
                          }}
                        >
                          <span>英文正文</span>
                          <span
                            style={{
                              fontSize: 12,
                              fontWeight: 550,
                              fontVariantNumeric: "tabular-nums",
                              color: overImport
                                ? "var(--danger, #be3e38)"
                                : overTranslate
                                  ? "var(--ink-primary)"
                                  : "var(--ink-muted)",
                            }}
                          >
                            {pasteWords.toLocaleString()} / {MAX_IMPORT_WORDS.toLocaleString()} 词
                          </span>
                        </label>
                        <textarea
                          className="textarea"
                          required
                          rows={8}
                          placeholder="粘贴雅思阅读段落、新闻或任意英文材料，系统会自动按句切片..."
                          value={pasteContent}
                          onChange={(e) => setPasteContent(e.target.value)}
                        />
                        {overImport ? (
                          <p style={{ margin: "6px 0 0", fontSize: 12, color: "var(--danger, #be3e38)" }}>
                            单篇最多导入 {MAX_IMPORT_WORDS.toLocaleString()} 词，请按章节拆分后再导入。
                          </p>
                        ) : overTranslate ? (
                          <p style={{ margin: "6px 0 0", fontSize: 12, color: "var(--ink-secondary)" }}>
                            超过 {MAX_TRANSLATE_WORDS.toLocaleString()} 词暂不支持整篇一键翻译，可先导入英文或分段导入。
                          </p>
                        ) : null}
                      </div>
                      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                        <label
                          className="rd-import-zh"
                          style={overTranslate ? { opacity: 0.55 } : undefined}
                        >
                          <VerbaToggle
                            variant="switch"
                            disabled={overTranslate}
                            checked={!overTranslate && translateImport}
                            onChange={(e) => setTranslateImport(e.target.checked)}
                          />
                          同时生成中文翻译
                        </label>
                        <button type="button" className="btn btn-secondary" onClick={() => setPasteOpen(false)}>
                          取消
                        </button>
                        <button
                          type="submit"
                          disabled={pasteBusy || !pasteContent.trim() || overImport}
                          className="btn btn-accent"
                        >
                          {pasteBusy ? "导入中..." : "导入并开始精读"}
                        </button>
                      </div>
                    </>
                  );
                })()}
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---------- Bookmarked Sentences Drawer ---------- */}
      <AnimatePresence>
        {notesDrawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="overlay-backdrop"
            onClick={() => setNotesDrawerOpen(false)}
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 420, damping: 36 }}
              className="drawer-panel"
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <h3 style={{ fontSize: 20, fontWeight: 750 }}>我的难句与句型本</h3>
                  <p style={{ fontSize: 13, color: "var(--ink-muted)" }}>
                    展开查看解析，或回到文章中的原句
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  onClick={() => setNotesDrawerOpen(false)}
                >
                  <X size={18} />
                </button>
              </div>

              <NoteShelf notes={bookmarkedNotes} open={openNote} />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
