"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Bookmark,
  BookMarked,
  Check,
  ChevronLeft,
  ChevronRight,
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
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import {
  pauseSpeaking,
  resumeSpeaking,
  speakEnglish,
  stopSpeaking,
} from "@/lib/speech";
import type { Article, SentenceNote } from "@/lib/types";
import { useToast } from "./ToastProvider";
import { FormattedAIText } from "./ui/FormattedAIText";
import { VerbaSelect } from "./ui/VerbaSelect";

interface ReadingGrammarLabProps {
  accent: "en-GB" | "en-US";
  pendingGenerateWords?: string[] | null;
  onClearPendingGenerate?: () => void;
  onStartSpeakingFromArticle: (article: Article) => void;
  onDataChanged: () => void;
  onOpenSettings: () => void;
  onReaderModeChange?: (isReader: boolean) => void;
}

function splitIntoSentences(paragraph: string): string[] {
  const matches = paragraph.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g);
  if (!matches) return [paragraph];
  return matches.map((s) => s.trim()).filter(Boolean);
}

const QUICK_GRAMMAR_QUESTIONS = [
  "为什么这里用这个时态/语态？",
  "主从句怎么快速断句理解？",
  "雅思写作如何仿写这个高分句型？",
  "能不能给一个日常口语里的简化说法？",
];

export function ReadingGrammarLab({
  accent,
  pendingGenerateWords,
  onClearPendingGenerate,
  onStartSpeakingFromArticle,
  onDataChanged,
  onOpenSettings,
  onReaderModeChange,
}: ReadingGrammarLabProps) {
  const { pushToast } = useToast();

  const [articles, setArticles] = useState<Article[]>([]);
  const [activeArticleId, setActiveArticleId] = useState<number | null>(null);
  const [loadingArticles, setLoadingArticles] = useState(true);

  // Reading interaction mode: 'sentence' (click sentence for grammar) vs 'word' (click word to look up)
  const [clickMode, setClickMode] = useState<"sentence" | "word">("sentence");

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
  const [audioRate, setAudioRate] = useState(0.95);
  const [readingSentence, setReadingSentence] = useState<string | null>(null);
  const readingSessionRef = useRef(0);
  const readingIndexRef = useRef(0);

  // Reading typography size control (A- / A+)
  const [proseFontSize, setProseFontSize] = useState(17);

  // Selected sentence & AI analysis
  const [selectedSentence, setSelectedSentence] = useState<string | null>(null);
  const [activeNote, setActiveNote] = useState<SentenceNote | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  // Follow-up Q&A on selected sentence
  const [qaInput, setQaInput] = useState("");
  const [qaBusy, setQaBusy] = useState(false);

  // Instant word lookup floating card (pinnable & draggable)
  const [lookupResult, setLookupResult] = useState<{
    word: string;
    phonetic?: string;
    partOfSpeech?: string;
    meaningZh?: string;
    meaningEn?: string;
    collocations?: string[];
    band?: string;
    inVocab?: boolean;
  } | null>(null);
  const [lookupBusy, setLookupBusy] = useState(false);
  const [lookupPos, setLookupPos] = useState<{ x: number; y: number }>({ x: 320, y: 180 });
  const [lookupPinned, setLookupPinned] = useState(false);

  // Modals & Drawers
  const [genOpen, setGenOpen] = useState(false);
  const [genTopic, setGenTopic] = useState("Artificial Intelligence & Future of Work");
  const [genCustomTopicOpen, setGenCustomTopicOpen] = useState(false);
  const [genBand, setGenBand] = useState("B2");
  const [genWordCount, setGenWordCount] = useState<"150" | "280" | "450">("280");
  const [selectedGenWords, setSelectedGenWords] = useState<string[]>([]);
  const [availableGenWords, setAvailableGenWords] = useState<string[]>([]);
  const [genWordsText, setGenWordsText] = useState("");
  const [genBusy, setGenBusy] = useState(false);

  useEffect(() => {
    if (!genOpen) return;
    apiFetch("/api/vocab?limit=16")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { words?: Array<{ word: string }> } | null) => {
        if (data?.words && data.words.length > 0) {
          setAvailableGenWords(data.words.slice(0, 14).map((w) => w.word));
        }
      })
      .catch(() => {});
  }, [genOpen]);

  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteTitle, setPasteTitle] = useState("");
  const [pasteContent, setPasteContent] = useState("");
  const [pasteBusy, setPasteBusy] = useState(false);

  const [notesDrawerOpen, setNotesDrawerOpen] = useState(false);
  const [bookmarkedNotes, setBookmarkedNotes] = useState<SentenceNote[]>([]);

  const fetchArticles = useCallback(async () => {
    setLoadingArticles(true);
    try {
      const res = await apiFetch("/api/articles");
      const data = (await res.json()) as { articles: Article[] };
      const list = data.articles ?? [];
      setArticles(list);
      if (list.length > 0) {
        setActiveArticleId((prev) => prev ?? list[0].id);
      }
    } catch {
      pushToast("加载文章列表失败", "error");
    } finally {
      setLoadingArticles(false);
    }
  }, [pushToast]);

  const fetchBookmarkedNotes = useCallback(async () => {
    try {
      const [bookmarkedRes, allRes] = await Promise.all([
        apiFetch("/api/grammar/notes?bookmarked=1"),
        apiFetch("/api/grammar/notes"),
      ]);
      const bookmarkedData = (await bookmarkedRes.json()) as { notes: SentenceNote[] };
      const allData = (await allRes.json()) as { notes: SentenceNote[] };
      setBookmarkedNotes(bookmarkedData.notes ?? []);
      setAllNotes(allData.notes ?? []);
    } catch {
      // ignore
    }
  }, []);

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
    setReadingSentence(current);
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
    const sentences = activeArticle.content
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean)
      .flatMap((p) => splitIntoSentences(p));
    if (sentences.length === 0) return;

    const sessionId = ++readingSessionRef.current;
    setAudioRate(rate);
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
    void fetchArticles();
    void fetchBookmarkedNotes();
  }, [fetchArticles, fetchBookmarkedNotes]);

  // Handle cross-tab trigger ("用今日词生成短文")
  useEffect(() => {
    if (pendingGenerateWords && pendingGenerateWords.length > 0) {
      setGenWordsText(pendingGenerateWords.join(", "));
      setGenOpen(true);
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

  const activeArticle = useMemo(
    () => articles.find((a) => a.id === activeArticleId) ?? articles[0] ?? null,
    [articles, activeArticleId]
  );

  const targetWordRegex = useMemo(() => {
    if (!activeArticle || activeArticle.targetWords.length === 0) return null;
    const escaped = activeArticle.targetWords
      .map((w) => w.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .filter(Boolean);
    if (escaped.length === 0) return null;
    return new RegExp(`\\b(${escaped.join("|")})(?:s|es|ed|d|ing)?\\b`, "gi");
  }, [activeArticle]);

  const analyzeSentence = async (
    sentence: string,
    demoMode = false,
    forceRefresh = false
  ): Promise<SentenceNote | null> => {
    setPanelOpen(true);
    setPanelTab("current");
    setSelectedSentence(sentence);
    setAnalyzing(true);
    try {
      const res = await apiFetch("/api/grammar/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          articleId: activeArticle?.id ?? null,
          sentence,
          context: activeArticle?.content ?? "",
          demoMode,
          forceRefresh,
        }),
      });
      const data = (await res.json()) as {
        note?: SentenceNote;
        error?: string;
        code?: string;
        isDemo?: boolean;
      };
      if (!res.ok) {
        if (data.code === "NO_API_KEY") {
          setActiveNote(null);
          pushToast("未配置大模型 API Key，可去设置填写或先用演示模式体验", "info", {
            label: "演示解析",
            onClick: () => void analyzeSentence(sentence, true),
          });
        } else {
          pushToast(data.error ?? "解析句子失败", "error");
        }
        return null;
      }
      if (data.note) {
        setActiveNote(data.note);
        void fetchBookmarkedNotes();
        onDataChanged();
        return data.note;
      }
      return null;
    } catch {
      pushToast("网络异常，解析失败", "error");
      return null;
    } finally {
      setAnalyzing(false);
    }
  };

  // Listen to unified GlobalSelectionPopover handoff ("verba:reading-ask")
  useEffect(() => {
    const onReadingAsk = (e: Event) => {
      const detail = (e as CustomEvent<{ sentence: string; question?: string }>).detail;
      if (!detail?.sentence) return;
      setPanelOpen(true);
      setPanelTab("current");
      void (async () => {
        const note = await analyzeSentence(detail.sentence);
        if (note && detail.question?.trim()) {
          setQaBusy(true);
          try {
            const res = await apiFetch("/api/grammar/ask", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                noteId: note.id,
                question: detail.question.trim(),
                context: activeArticle?.content ?? "",
              }),
            });
            const data = (await res.json()) as { note?: SentenceNote; error?: string };
            if (res.ok && data.note) {
              setActiveNote(data.note);
            }
          } finally {
            setQaBusy(false);
          }
        }
      })();
    };
    window.addEventListener("verba:reading-ask", onReadingAsk);
    return () => window.removeEventListener("verba:reading-ask", onReadingAsk);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeArticle]);

  const handleAskFromPopover = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!selectionPopover) return;
    const excerpt = selectionPopover.text;
    const question = popoverQuestion.trim();
    setSelectionPopover(null);
    setPopoverQuestion("");
    window.getSelection()?.removeAllRanges();
    setPanelOpen(true);

    const note = await analyzeSentence(excerpt);
    if (note && question) {
      setQaBusy(true);
      try {
        const res = await apiFetch("/api/grammar/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            noteId: note.id,
            question,
            context: activeArticle?.content ?? "",
          }),
        });
        const data = (await res.json()) as { note?: SentenceNote; error?: string };
        if (res.ok && data.note) {
          setActiveNote(data.note);
        } else if (data.error) {
          pushToast(data.error, "error");
        }
      } finally {
        setQaBusy(false);
      }
    }
  };

  const handleAskFollowUp = async (questionText?: string, demoMode = false) => {
    const q = (questionText ?? qaInput).trim();
    if (!q || qaBusy) return;
    setQaBusy(true);
    setQaInput("");
    try {
      let targetNote = activeNote;
      if (!targetNote && activeArticle) {
        const anchor =
          selectedSentence ||
          splitIntoSentences(activeArticle.content.split(/\n+/)[0] ?? activeArticle.title)[0] ||
          activeArticle.title;
        targetNote = await analyzeSentence(anchor, demoMode);
      }
      if (!targetNote) return;

      const res = await apiFetch("/api/grammar/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          noteId: targetNote.id,
          question: q,
          context: activeArticle?.content ?? "",
          demoMode,
        }),
      });
      const data = (await res.json()) as {
        note?: SentenceNote;
        error?: string;
        code?: string;
      };
      if (!res.ok) {
        if (data.code === "NO_API_KEY") {
          pushToast("未配置 API Key，可先试用演示追问或前往设置配置", "info", {
            label: "演示回复",
            onClick: () => void handleAskFollowUp(q, true),
          });
        } else {
          pushToast(data.error ?? "追问失败", "error");
        }
        return;
      }
      if (data.note) {
        setActiveNote(data.note);
      }
    } finally {
      setQaBusy(false);
    }
  };

  const handleToggleBookmark = async () => {
    if (!activeNote) return;
    const nextState = !activeNote.isBookmarked;
    const res = await apiFetch("/api/grammar/notes", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ noteId: activeNote.id, isBookmarked: nextState }),
    });
    const data = (await res.json()) as { note?: SentenceNote };
    if (data.note) {
      setActiveNote(data.note);
      void fetchBookmarkedNotes();
      onDataChanged();
      pushToast(nextState ? "已收藏至难句本" : "已取消收藏", nextState ? "success" : "info");
    }
  };

  const handleWordLookup = async (
    rawWord: string,
    sentence: string,
    coords?: { x: number; y: number }
  ) => {
    const cleaned = rawWord.replace(/^[^a-zA-Z]+|[^a-zA-Z-]+$/g, "");
    if (!cleaned || cleaned.length < 2) return;
    if (coords && !lookupPinned) {
      const x = Math.max(16, Math.min(coords.x + 14, window.innerWidth - 360));
      const y = Math.max(16, Math.min(coords.y + 14, window.innerHeight - 220));
      setLookupPos({ x, y });
    }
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
          phonetic?: string;
          partOfSpeech?: string;
          meaningZh?: string;
          meaningEn?: string;
          collocations?: string[];
          band?: string;
        };
      };
      if (data.entry) {
        setLookupResult({ ...data.entry, inVocab: data.inVocab });
      }
    } finally {
      setLookupBusy(false);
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
    setGenBusy(true);
    try {
      const extraWords = genWordsText
        .split(/[,，\n]+/)
        .map((w) => w.trim())
        .filter(Boolean);
      const words = Array.from(new Set([...selectedGenWords, ...extraWords]));

      const res = await apiFetch("/api/articles/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          words,
          topic: `${genTopic} (target length around ${genWordCount} words)`,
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
          pushToast("未配置 DeepSeek / Kimi API Key，可先用演示模式生成样文", "info", {
            label: "演示生成",
            onClick: () => void handleGenerateArticle(true),
          });
        } else {
          pushToast(data.error ?? "生成短文失败", "error");
        }
        return;
      }
      if (data.article) {
        setArticles((prev) => [data.article!, ...prev]);
        setActiveArticleId(data.article.id);
        setSelectedSentence(null);
        setActiveNote(null);
        setGenOpen(false);
        onDataChanged();
        pushToast(
          data.isDemo
            ? "已生成演示短文（配置 API Key 后可实时定制）"
            : "AI 已为你生成专属雅思语境短文！",
          "success"
        );
      }
    } finally {
      setGenBusy(false);
    }
  };

  const handlePasteArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pasteContent.trim()) return;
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
      const data = (await res.json()) as { article?: Article };
      if (data.article) {
        setArticles((prev) => [data.article!, ...prev]);
        setActiveArticleId(data.article.id);
        setSelectedSentence(null);
        setActiveNote(null);
        setPasteOpen(false);
        setPasteTitle("");
        setPasteContent("");
        onDataChanged();
        pushToast("自定义文章已导入，点击任意句子开始 AI 语法解析", "success");
      }
    } finally {
      setPasteBusy(false);
    }
  };

  const handleDeleteArticle = async (id: number) => {
    await apiFetch(`/api/articles/${id}`, { method: "DELETE" });
    setArticles((prev) => {
      const next = prev.filter((a) => a.id !== id);
      if (activeArticleId === id) {
        setActiveArticleId(next[0]?.id ?? null);
        setSelectedSentence(null);
        setActiveNote(null);
      }
      return next;
    });
    pushToast("文章已移除", "info");
  };

  const renderSentenceTokens = (sentence: string) => {
    if (clickMode === "word") {
      return sentence.split(/(\s+)/).map((token, idx) => {
        if (/^\s+$/.test(token)) return <React.Fragment key={idx}>{token}</React.Fragment>;
        const isTarget =
          targetWordRegex && targetWordRegex.test(token.replace(/[^a-zA-Z-]/g, ""));
        if (targetWordRegex) targetWordRegex.lastIndex = 0;
        return (
          <span
            key={idx}
            className={`clickable-word ${isTarget ? "target-word-mark" : ""}`}
            onClick={(e) => {
              e.stopPropagation();
              void handleWordLookup(token, sentence, { x: e.clientX, y: e.clientY });
            }}
          >
            {token}
          </span>
        );
      });
    }

    if (!targetWordRegex) return sentence;
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    targetWordRegex.lastIndex = 0;
    while ((match = targetWordRegex.exec(sentence)) !== null) {
      if (match.index > lastIndex) {
        parts.push(sentence.slice(lastIndex, match.index));
      }
      const matchedText = match[0];
      parts.push(
        <mark key={`${match.index}-${matchedText}`} className="target-word-mark">
          {matchedText}
        </mark>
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
              <h1 className="page-title" style={{ fontSize: 22 }}>文章库</h1>
              <span className="tag mono">{articles.length} 篇</span>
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
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setPasteOpen(true)}
              >
                <FilePlus2 size={15} /> 导入文章
              </button>
              <button
                type="button"
                id="btn-open-generate-article"
                className="btn btn-accent"
                onClick={() => setGenOpen(true)}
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
                  placeholder="搜索标题、主题或目标词..."
                  value={librarySearch}
                  onChange={(e) => setLibrarySearch(e.target.value)}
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
            <div className="article-book-grid">
              {filteredArticles.map((art) => (
                <motion.div
                  key={art.id}
                  layout
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.988 }}
                  className="article-book-card"
                  onClick={() => {
                    stopArticleAudio();
                    setActiveArticleId(art.id);
                    setSelectedSentence(null);
                    setActiveNote(null);
                    setSelectionPopover(null);
                    setPanelOpen(false);
                    setReadingView("reader");
                  }}
                >
                  {/* Tier 1: Clean Title + Hover-only Delete */}
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
                    <div
                      style={{
                        fontSize: 16.5,
                        fontWeight: 800,
                        letterSpacing: "-0.02em",
                        lineHeight: 1.38,
                        color: "var(--ink-primary)",
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {art.title}
                    </div>
                    {articles.length > 1 && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon book-card-delete"
                        style={{ width: 28, height: 28, flexShrink: 0 }}
                        aria-label="删除文章"
                        onClick={(e) => {
                          e.stopPropagation();
                          void handleDeleteArticle(art.id);
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>

                  {/* Tier 2: Airy 2-line Excerpt */}
                  <p
                    style={{
                      fontSize: 13.5,
                      color: "var(--ink-secondary)",
                      lineHeight: 1.6,
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {art.content}
                  </p>

                  {/* Tier 3: Minimal Footer Metadata */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 8,
                      marginTop: "auto",
                      paddingTop: 6,
                    }}
                  >
                    <div style={{ display: "flex", gap: 6, alignItems: "center", minWidth: 0, flex: 1, overflow: "hidden" }}>
                      <span
                        className="tag tag-accent mono"
                        style={{ whiteSpace: "nowrap", flexShrink: 0 }}
                      >
                        {art.band}
                      </span>
                      <span
                        className="tag"
                        title={art.topic}
                        style={{
                          minWidth: 0,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          display: "inline-block",
                        }}
                      >
                        {art.topic}
                      </span>
                    </div>
                    <span
                      style={{
                        fontSize: 12,
                        color: "var(--ink-muted)",
                        fontWeight: 600,
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                      }}
                    >
                      {art.targetWords.length > 0 ? `${art.targetWords.length} 目标词` : "精读"}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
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
          <article
            data-word-lookup="true"
            className={`notion-reader-article ${panelOpen ? "with-split" : ""}`}
          >
            <div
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
                <span style={{ fontSize: 12, color: "var(--ink-muted)", fontWeight: 600 }}>
                  本文目标词：
                </span>
                {activeArticle.targetWords.map((tw) => (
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
              ref={articleBodyRef}
              className="article-prose"
              style={{ fontSize: proseFontSize }}
            >
              {activeArticle.content
                .split(/\n+/)
                .map((p) => p.trim())
                .filter(Boolean)
                .map((paragraph, pIdx) => (
                  <p key={pIdx}>
                    {splitIntoSentences(paragraph).map((sentence, sIdx) => {
                      const isSelected = selectedSentence === sentence;
                      const isReadingNow = readingSentence === sentence;
                      return (
                        <React.Fragment key={`${pIdx}-${sIdx}`}>
                          <span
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
                            onClick={() => {
                              // Ignore click if user just dragged to select text
                              const sel = window.getSelection();
                              if (sel && !sel.isCollapsed && sel.toString().trim().length >= 2) {
                                return;
                              }
                              if (clickMode === "sentence") {
                                void analyzeSentence(sentence);
                              }
                            }}
                          >
                            {renderSentenceTokens(sentence)}
                          </span>{" "}
                        </React.Fragment>
                      );
                    })}
                  </p>
                ))}
            </div>

            {/* End of Article Prose */}
          </article>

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
                      color:
                        panelTab === "current"
                          ? "var(--ink-primary)"
                          : "var(--ink-muted)",
                      padding: "3px 8px",
                      borderRadius: 8,
                      background:
                        panelTab === "current" ? "var(--bg-subtle)" : "transparent",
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
                      color:
                        panelTab === "history"
                          ? "var(--ink-primary)"
                          : "var(--ink-muted)",
                      padding: "3px 8px",
                      borderRadius: 8,
                      background:
                        panelTab === "history" ? "var(--bg-subtle)" : "transparent",
                    }}
                  >
                    <History size={13} /> 历史对话 ({allNotes.length})
                  </button>
                </div>
                <div style={{ fontSize: 11.5, color: "var(--ink-muted)", marginTop: 3, paddingLeft: 8 }}>
                  {panelTab === "history"
                    ? "点击任意历史记录即可恢复解析与追问"
                    : selectedSentence
                      ? "已锁定当前句 · 支持无限追问"
                      : "点击左侧句子或鼠标划选片段提问"}
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                {activeNote && (
                  <>
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon"
                      title="朗读本句"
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
                      title={activeNote.isBookmarked ? "取消收藏" : "收藏到难句本"}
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
                  title="收起右侧 AI 栏（沉浸阅读）"
                  onClick={() => setPanelOpen(false)}
                >
                  <PanelRightClose size={17} />
                </button>
              </div>
            </div>

            <div className="grammar-panel-scroll">
              {panelTab === "history" ? (
                allNotes.length === 0 ? (
                  <div style={{ padding: "36px 12px", textAlign: "center", color: "var(--ink-muted)", fontSize: 13 }}>
                    暂无历史解析或追问记录，点击左侧句子开始吧。
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {allNotes.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          setSelectedSentence(n.sentence);
                          setActiveNote(n);
                          setPanelTab("current");
                        }}
                        style={{
                          textAlign: "left",
                          padding: "12px 14px",
                          borderRadius: 12,
                          background:
                            activeNote?.id === n.id
                              ? "var(--accent-soft)"
                              : "var(--bg-subtle)",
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
              ) : !selectedSentence ? (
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
                  <div style={{ fontWeight: 700, fontSize: 15 }}>
                    点击左侧任意一句英文
                  </div>
                  <p style={{ fontSize: 13.5, color: "var(--ink-secondary)", marginTop: 6, lineHeight: 1.6 }}>
                    AI 会为你拆解主谓宾主干、从句结构与雅思高分点，你可以像问私教一样追问任何一个困惑点。
                  </p>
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
                  <div className="ai-shiny-text">
                    <Sparkles size={15} style={{ color: "var(--accent-text)" }} />
                    AI 正在深度拆解句子结构与语法逻辑...
                  </div>
                  <div className="shimmer" style={{ height: 76 }} />
                  <div className="shimmer" style={{ height: 110 }} />
                </div>
              ) : !activeNote ? (
                <div style={{ padding: "20px 6px", display: "flex", flexDirection: "column", gap: 12 }}>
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
                    当前尚未配置大模型 API Key。你可以立即去填入 DeepSeek / Kimi Key，或先用演示模式查看解析面板效果。
                  </p>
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
                      className="btn btn-soft-accent btn-sm"
                      onClick={() => void analyzeSentence(selectedSentence, true)}
                    >
                      试用演示解析
                    </button>
                  </div>
                </div>
              ) : (
                <motion.div
                  key={activeNote.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{ display: "flex", flexDirection: "column", gap: 16 }}
                >
                  {/* Selected Sentence + Translation */}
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
                      <div className="skeleton-box">
                        <div className="skeleton-label">主语 S</div>
                        <div style={{ fontSize: 13, fontWeight: 650 }}>
                          {activeNote.analysis.skeleton.subject}
                        </div>
                      </div>
                      <div className="skeleton-box">
                        <div className="skeleton-label">谓语 V</div>
                        <div style={{ fontSize: 13, fontWeight: 650 }}>
                          {activeNote.analysis.skeleton.verb}
                        </div>
                      </div>
                      <div className="skeleton-box">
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
                        成分切片 CLAUSES
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {activeNote.analysis.clauses.map((c, idx) => (
                          <div
                            key={idx}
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
                    </div>
                  )}

                  {/* IELTS Grammar Points */}
                  {activeNote.analysis.grammarPoints.length > 0 && (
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
                        核心语法点 & 雅思活用
                      </div>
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
                            <p style={{ fontSize: 13, color: "var(--ink-secondary)", marginTop: 6 }}>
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
                    </div>
                  )}

                  {/* Targeted Follow-Up Q&A Thread */}
                  <div
                    style={{
                      paddingTop: 14,
                      borderTop: "1px solid var(--border-subtle)",
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 700 }}>
                      <MessageSquare size={15} color="var(--accent-text)" />
                      针对这句向 AI 追问
                    </div>

                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                      {QUICK_GRAMMAR_QUESTIONS.map((q) => (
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

                    {activeNote.chatHistory.length > 0 && (
                      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 4 }}>
                        {activeNote.chatHistory.map((turn, idx) => (
                          <div key={idx} className={`qa-bubble ${turn.role}`}>
                            {turn.role === "assistant" ? (
                              <FormattedAIText text={turn.content} />
                            ) : (
                              turn.content
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </div>

            {/* Sticky Bottom Follow-up Input Footer (always available in Current tab) */}
            {panelTab === "current" && (
              <div className="reading-pane-right-footer">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleAskFollowUp();
                  }}
                  style={{ display: "flex", gap: 8 }}
                >
                  <input
                    className="input"
                    placeholder={
                      activeNote
                        ? "继续追问当前句，例如：为什么用 rather than..."
                        : "直接提问关于本文的任何语法或表达问题..."
                    }
                    value={qaInput}
                    onChange={(e) => setQaInput(e.target.value)}
                  />
                  <button
                    type="submit"
                    disabled={qaBusy || !qaInput.trim()}
                    className="btn btn-accent btn-icon"
                    style={{ width: 42, height: 42, flexShrink: 0 }}
                    aria-label="发送追问"
                  >
                    {qaBusy ? (
                      <Loader2 size={16} className="spin" />
                    ) : (
                      <Send size={16} />
                    )}
                  </button>
                </form>
              </div>
            )}
          </motion.aside>
          )}
          </AnimatePresence>

          {/* Bottom-Left Glassmorphism Expandable Floating Dock */}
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
              onClick={() => setDockOpen((prev) => !prev)}
              title={dockOpen ? "收起工具栏" : "展开阅读工具栏"}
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
                  <button
                    type="button"
                    className={`dock-icon-btn ${panelOpen ? "active" : ""}`}
                    onClick={() => setPanelOpen((prev) => !prev)}
                    title="展开或收起右侧 AI 语法解析"
                  >
                    <Sparkles size={14} /> AI 解析
                  </button>

                  <button
                    type="button"
                    className="dock-icon-btn"
                    onClick={() => window.dispatchEvent(new Event("verba:open-dict"))}
                    title="打开词库查词 (Ctrl+K)"
                  >
                    <Search size={13} /> 查词
                  </button>

                  <button
                    type="button"
                    className={`dock-icon-btn ${audioVisible ? "active" : ""}`}
                    onClick={() =>
                      audioVisible ? toggleArticlePause() : startArticleAudio()
                    }
                    title="朗读全文"
                  >
                    {audioVisible && !audioPaused ? (
                      <Pause size={14} />
                    ) : (
                      <Volume2 size={14} />
                    )}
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
                            background:
                              audioRate === r
                                ? "var(--accent-soft)"
                                : "rgba(16,18,20,0.05)",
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
                        title="停止朗读"
                      >
                        <Square size={11} fill="currentColor" />
                      </button>
                    </div>
                  )}

                  <span style={{ width: 1, height: 16, background: "var(--border-default)", margin: "0 2px" }} />

                  <button
                    type="button"
                    className="dock-icon-btn"
                    style={{ padding: "5px 8px" }}
                    onClick={() => setProseFontSize((s) => Math.max(14, s - 1))}
                    title="缩小字号"
                  >
                    A-
                  </button>
                  <button
                    type="button"
                    className="dock-icon-btn"
                    style={{ padding: "5px 8px" }}
                    onClick={() => setProseFontSize((s) => Math.min(22, s + 1))}
                    title="放大字号"
                  >
                    A+
                  </button>

                  <button
                    type="button"
                    className={`dock-icon-btn ${clickMode === "word" ? "active" : ""}`}
                    onClick={() =>
                      setClickMode((m) => (m === "sentence" ? "word" : "sentence"))
                    }
                    title="切换点句语法 / 点词查义"
                  >
                    <Search size={13} /> {clickMode === "word" ? "点词" : "点句"}
                  </button>

                  <button
                    type="button"
                    className="dock-icon-btn"
                    onClick={() => {
                      void fetchBookmarkedNotes();
                      setNotesDrawerOpen(true);
                    }}
                    title="打开难句本"
                  >
                    <BookMarked size={13} /> 难句本
                  </button>

                  <button
                    type="button"
                    className="dock-icon-btn"
                    onClick={() => onStartSpeakingFromArticle(activeArticle)}
                    title="围绕本文开启口语练习"
                  >
                    <Mic size={13} /> 练口语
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
                    background:
                      audioRate === r
                        ? "rgba(0, 224, 101, 0.22)"
                        : "rgba(255,255,255,0.08)",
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
              title="停止朗读"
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
              border: lookupPinned
                ? "1.5px solid var(--accent)"
                : "1px solid var(--border-default)",
              boxShadow:
                "0 14px 36px rgba(16, 18, 20, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.9)",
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
              <div style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11.5, color: "var(--ink-muted)", fontWeight: 600 }}>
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
                  title={lookupPinned ? "取消固定" : "固定在界面上（切词不移位）"}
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
                    setLookupResult(null);
                  }}
                  aria-label="关闭查词浮窗"
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
              <strong style={{ fontSize: 17, color: "var(--ink-primary)" }}>
                {lookupResult.word}
              </strong>
              {lookupResult.phonetic && (
                <span className="mono" style={{ fontSize: 12, color: "var(--ink-muted)" }}>
                  {lookupResult.phonetic}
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
                title="朗读单词"
              >
                <Volume2 size={14} />
              </button>
            </div>

            <div style={{ fontSize: 13.5, color: "var(--ink-primary)", marginTop: 6, lineHeight: 1.5 }}>
              {lookupBusy ? "正在查询释义..." : lookupResult.meaningZh}
            </div>
            {lookupResult.meaningEn && !lookupBusy && (
              <div style={{ fontSize: 12, color: "var(--ink-muted)", marginTop: 4, lineHeight: 1.45 }}>
                {lookupResult.meaningEn}
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 10 }}>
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

            <form
              onSubmit={(e) => void handleAskFromPopover(e)}
              style={{ display: "flex", gap: 6 }}
            >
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
                title="带入右侧 AI 对话框提问"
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
              className="modal-panel"
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <h3 style={{ fontSize: 19, fontWeight: 750 }}>AI 生成今日词汇专属短文</h3>
                <button type="button" className="btn btn-ghost btn-icon" onClick={() => setGenOpen(false)}>
                  <X size={18} />
                </button>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                    <label style={{ fontSize: 13, fontWeight: 650 }}>
                      选择融入的词汇（不选则自动用今日已学词）
                    </label>
                    {selectedGenWords.length > 0 && (
                      <span style={{ fontSize: 11.5, color: "var(--accent)", fontWeight: 600 }}>
                        已选 {selectedGenWords.length} 词
                      </span>
                    )}
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
                    {(availableGenWords.length > 0
                      ? availableGenWords
                      : ["sustainable", "ubiquitous", "mitigate", "foster", "resilience", "pragmatic"]
                    ).map((w) => {
                      const selected = selectedGenWords.includes(w);
                      return (
                        <button
                          key={w}
                          type="button"
                          className={`filter-pill ${selected ? "active" : ""}`}
                          style={{ fontSize: 12, padding: "4px 10px" }}
                          onClick={() =>
                            setSelectedGenWords((prev) =>
                              selected ? prev.filter((item) => item !== w) : [...prev, w]
                            )
                          }
                        >
                          {selected ? `✓ ${w}` : w}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    className="input"
                    style={{ fontSize: 12.5, padding: "7px 11px" }}
                    placeholder="+ 额外手动补充词汇（可选，用逗号隔开）"
                    value={genWordsText}
                    onChange={(e) => setGenWordsText(e.target.value)}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 13, fontWeight: 650, display: "block", marginBottom: 6 }}>
                    文章话题方向
                  </label>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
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
                      value={genTopic}
                      onChange={(e) => setGenTopic(e.target.value)}
                    />
                  )}
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 13, fontWeight: 650, display: "block", marginBottom: 6 }}>
                      英语难度
                    </label>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                      {[
                        { value: "A1-A2", label: "A1–A2" },
                        { value: "B1", label: "B1" },
                        { value: "B2", label: "B2" },
                        { value: "C1-C2", label: "C1–C2" },
                      ].map((lvl) => (
                        <button
                          key={lvl.value}
                          type="button"
                          className={`filter-pill ${genBand === lvl.value ? "active" : ""}`}
                          style={{ fontSize: 12, padding: "5px 10px" }}
                          onClick={() => setGenBand(lvl.value)}
                        >
                          {lvl.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: 13, fontWeight: 650, display: "block", marginBottom: 6 }}>
                      文章字数
                    </label>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                      {[
                        { value: "150" as const, label: "短篇 ~150词" },
                        { value: "280" as const, label: "标准 ~280词" },
                        { value: "450" as const, label: "长篇 ~450词" },
                      ].map((wc) => (
                        <button
                          key={wc.value}
                          type="button"
                          className={`filter-pill ${genWordCount === wc.value ? "active" : ""}`}
                          style={{ fontSize: 12, padding: "5px 10px" }}
                          onClick={() => setGenWordCount(wc.value)}
                        >
                          {wc.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 8 }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setGenOpen(false)}>
                    取消
                  </button>
                  <button
                    type="button"
                    disabled={genBusy}
                    className="btn btn-accent"
                    onClick={() => void handleGenerateArticle(false)}
                  >
                    {genBusy ? (
                      <>
                        <Loader2 size={15} className="spin" /> 生成中...
                      </>
                    ) : (
                      <>
                        <Sparkles size={15} /> 立即生成短文
                      </>
                    )}
                  </button>
                </div>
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
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <h3 style={{ fontSize: 19, fontWeight: 750 }}>粘贴任意英文文章精读</h3>
                <button type="button" className="btn btn-ghost btn-icon" onClick={() => setPasteOpen(false)}>
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={(e) => void handlePasteArticle(e)} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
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
                <div>
                  <label style={{ fontSize: 13, fontWeight: 650, display: "block", marginBottom: 6 }}>
                    英文正文 *
                  </label>
                  <textarea
                    className="textarea"
                    required
                    rows={8}
                    placeholder="粘贴雅思阅读段落、新闻或任意英文材料，系统会自动按句切片..."
                    value={pasteContent}
                    onChange={(e) => setPasteContent(e.target.value)}
                  />
                </div>
                <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setPasteOpen(false)}>
                    取消
                  </button>
                  <button type="submit" disabled={pasteBusy} className="btn btn-accent">
                    {pasteBusy ? "导入中..." : "导入并开始精读"}
                  </button>
                </div>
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
                    点击任意收藏句子可重新调出完整语法解析与追问记录
                  </p>
                </div>
                <button type="button" className="btn btn-ghost btn-icon" onClick={() => setNotesDrawerOpen(false)}>
                  <X size={18} />
                </button>
              </div>

              {bookmarkedNotes.length === 0 ? (
                <div style={{ textAlign: "center", padding: "48px 16px", color: "var(--ink-muted)" }}>
                  暂无收藏难句。解析句子后点击右上角书签即可加入复习本。
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {bookmarkedNotes.map((n) => (
                    <div
                      key={n.id}
                      className="surface-card interactive"
                      style={{ padding: 16, cursor: "pointer" }}
                      onClick={() => {
                        setSelectedSentence(n.sentence);
                        setActiveNote(n);
                        if (n.articleId) setActiveArticleId(n.articleId);
                        setNotesDrawerOpen(false);
                      }}
                    >
                      <div style={{ fontFamily: "var(--font-reading)", fontSize: 16, lineHeight: 1.5 }}>
                        {n.sentence}
                      </div>
                      <div style={{ fontSize: 13, color: "var(--ink-secondary)", marginTop: 6 }}>
                        {n.analysis.translation}
                      </div>
                      <div style={{ display: "flex", gap: 6, marginTop: 10, flexWrap: "wrap" }}>
                        {n.analysis.grammarPoints.slice(0, 2).map((gp, i) => (
                          <span key={i} className="tag tag-accent">
                            {gp.title}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
