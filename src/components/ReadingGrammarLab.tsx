"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bookmark,
  BookMarked,
  Check,
  FilePlus2,
  Loader2,
  MessageSquare,
  Mic,
  Plus,
  Search,
  Send,
  Sparkles,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { speakEnglish } from "@/lib/speech";
import type { Article, SentenceNote } from "@/lib/types";
import { useToast } from "./ToastProvider";

interface ReadingGrammarLabProps {
  accent: "en-GB" | "en-US";
  pendingGenerateWords?: string[] | null;
  onClearPendingGenerate?: () => void;
  onStartSpeakingFromArticle: (article: Article) => void;
  onDataChanged: () => void;
  onOpenSettings: () => void;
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
}: ReadingGrammarLabProps) {
  const { pushToast } = useToast();

  const [articles, setArticles] = useState<Article[]>([]);
  const [activeArticleId, setActiveArticleId] = useState<number | null>(null);
  const [loadingArticles, setLoadingArticles] = useState(true);

  // Reading interaction mode: 'sentence' (click sentence for grammar) vs 'word' (click word to look up)
  const [clickMode, setClickMode] = useState<"sentence" | "word">("sentence");

  // Selected sentence & AI analysis
  const [selectedSentence, setSelectedSentence] = useState<string | null>(null);
  const [activeNote, setActiveNote] = useState<SentenceNote | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  // Follow-up Q&A on selected sentence
  const [qaInput, setQaInput] = useState("");
  const [qaBusy, setQaBusy] = useState(false);

  // Instant word lookup card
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

  // Modals & Drawers
  const [genOpen, setGenOpen] = useState(false);
  const [genTopic, setGenTopic] = useState("Technology, Urban Life & Sustainability");
  const [genBand, setGenBand] = useState("Band 7.5");
  const [genWordsText, setGenWordsText] = useState("");
  const [genBusy, setGenBusy] = useState(false);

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
      const res = await apiFetch("/api/grammar/notes?bookmarked=1");
      const data = (await res.json()) as { notes: SentenceNote[] };
      setBookmarkedNotes(data.notes ?? []);
    } catch {
      // ignore
    }
  }, []);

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

  const analyzeSentence = async (sentence: string, demoMode = false, forceRefresh = false) => {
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
        return;
      }
      if (data.note) {
        setActiveNote(data.note);
        onDataChanged();
      }
    } catch {
      pushToast("网络异常，解析失败", "error");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleAskFollowUp = async (questionText?: string, demoMode = false) => {
    const q = (questionText ?? qaInput).trim();
    if (!q || !activeNote || qaBusy) return;
    setQaBusy(true);
    setQaInput("");
    try {
      const res = await apiFetch("/api/grammar/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          noteId: activeNote.id,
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

  const handleWordLookup = async (rawWord: string, sentence: string) => {
    const cleaned = rawWord.replace(/^[^a-zA-Z]+|[^a-zA-Z-]+$/g, "");
    if (!cleaned || cleaned.length < 2) return;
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
      const words = genWordsText
        .split(/[,，\n]+/)
        .map((w) => w.trim())
        .filter(Boolean);

      const res = await apiFetch("/api/articles/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          words,
          topic: genTopic,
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
              void handleWordLookup(token, sentence);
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
    <div>
      <header className="page-header">
        <div>
          <div className="page-eyebrow">READING & CONTEXTUAL GRAMMAR LAB</div>
          <h1 className="page-title">语境阅读与点句语法实验室</h1>
          <p className="page-desc">
            点击文章中任意句子即可拆解主干与从句，并针对你的具体疑惑向大模型多轮追问。
          </p>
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
            <FilePlus2 size={15} /> 粘贴文章
          </button>
          <button
            type="button"
            id="btn-open-generate-article"
            className="btn btn-accent"
            onClick={() => setGenOpen(true)}
          >
            <Sparkles size={15} /> AI 用今日词写短文
          </button>
        </div>
      </header>

      {/* Article Switcher Strip */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: 18,
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 2, flex: 1 }}>
          {articles.map((art) => (
            <button
              key={art.id}
              type="button"
              className={`filter-pill ${activeArticle?.id === art.id ? "active" : ""}`}
              style={{ maxWidth: 260, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
              onClick={() => {
                setActiveArticleId(art.id);
                setSelectedSentence(null);
                setActiveNote(null);
              }}
            >
              {art.sourceType === "ai" ? "✦ " : ""}
              {art.title}
            </button>
          ))}
        </div>

        <div className="segmented" aria-label="点击阅读模式">
          <button
            type="button"
            className={`segmented-item ${clickMode === "sentence" ? "active" : ""}`}
            onClick={() => {
              setClickMode("sentence");
              setLookupResult(null);
            }}
          >
            {clickMode === "sentence" && (
              <motion.span layoutId="read-click-mode" className="segmented-bg" />
            )}
            点句问语法
          </button>
          <button
            type="button"
            className={`segmented-item ${clickMode === "word" ? "active" : ""}`}
            onClick={() => setClickMode("word")}
          >
            {clickMode === "word" && (
              <motion.span layoutId="read-click-mode" className="segmented-bg" />
            )}
            <Search size={13} /> 点词查生词
          </button>
        </div>
      </div>

      {loadingArticles || !activeArticle ? (
        <div className="shimmer" style={{ height: 420, borderRadius: 20 }} />
      ) : (
        <div className="reading-workspace">
          {/* Left: Editorial Article Reader */}
          <article className="surface-card article-sheet">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
                flexWrap: "wrap",
              }}
            >
              <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
                <span className="tag tag-accent">{activeArticle.band}</span>
                <span className="tag">{activeArticle.topic}</span>
                <span className="tag">
                  {activeArticle.sourceType === "ai"
                    ? "AI 词汇定制短文"
                    : activeArticle.sourceType === "custom"
                      ? "自定义精读"
                      : "雅思示范精读"}
                </span>
              </div>

              <div style={{ display: "flex", gap: 6 }}>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => speakEnglish(activeArticle.content, { accent })}
                >
                  <Volume2 size={14} /> 朗读全文
                </button>
                {articles.length > 1 && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon"
                    aria-label="删除文章"
                    onClick={() => void handleDeleteArticle(activeArticle.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                )}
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

            {/* Instant Word Lookup Popover Bar */}
            <AnimatePresence>
              {lookupResult && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  style={{
                    marginBottom: 18,
                    padding: "14px 16px",
                    borderRadius: 14,
                    background: "var(--ink-primary)",
                    color: "#ffffff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 14,
                    flexWrap: "wrap",
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <strong style={{ fontSize: 17 }}>{lookupResult.word}</strong>
                      {lookupResult.phonetic && (
                        <span className="mono" style={{ fontSize: 12.5, opacity: 0.7 }}>
                          {lookupResult.partOfSpeech} {lookupResult.phonetic}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => speakEnglish(lookupResult.word, { accent })}
                        style={{ color: "var(--accent)", display: "flex" }}
                      >
                        <Volume2 size={15} />
                      </button>
                    </div>
                    <div style={{ fontSize: 13.5, opacity: 0.9, marginTop: 4 }}>
                      {lookupBusy ? "正在查询精准语境释义..." : lookupResult.meaningZh}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    {!lookupBusy &&
                      (lookupResult.inVocab ? (
                        <span className="tag tag-solid-accent">
                          <Check size={12} /> 已在词库
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-accent btn-sm"
                          onClick={() => void handleSaveLookedUpWord()}
                        >
                          <Plus size={14} /> 加入生词本
                        </button>
                      ))}
                    <button
                      type="button"
                      onClick={() => setLookupResult(null)}
                      style={{ color: "rgba(255,255,255,0.65)", display: "flex" }}
                    >
                      <X size={16} />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Interactive Paragraphs & Sentences */}
            <div className="article-prose">
              {activeArticle.content
                .split(/\n+/)
                .map((p) => p.trim())
                .filter(Boolean)
                .map((paragraph, pIdx) => (
                  <p key={pIdx}>
                    {splitIntoSentences(paragraph).map((sentence, sIdx) => {
                      const isSelected = selectedSentence === sentence;
                      return (
                        <React.Fragment key={`${pIdx}-${sIdx}`}>
                          <span
                            className={`sentence-span ${isSelected ? "selected" : ""}`}
                            onClick={() => {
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

            {/* Seamless Handoff to Speaking Studio */}
            <div
              style={{
                marginTop: 28,
                paddingTop: 20,
                borderTop: "1px solid var(--border-subtle)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <span style={{ fontSize: 13, color: "var(--ink-secondary)" }}>
                精读完毕？立刻把这篇文章的话题和词汇带进 AI 口语实战。
              </span>
              <button
                type="button"
                className="btn btn-dark btn-sm"
                onClick={() => onStartSpeakingFromArticle(activeArticle)}
              >
                <Mic size={14} /> 围绕本文开启口语练习
              </button>
            </div>
          </article>

          {/* Right: Intelligent Sentence Grammar Lab & Follow-up Q&A */}
          <aside className="surface-card grammar-panel">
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
                <div style={{ fontSize: 15, fontWeight: 750 }}>AI 句法解析与追问</div>
                <div style={{ fontSize: 12, color: "var(--ink-muted)" }}>
                  {selectedSentence ? "已锁定当前句 · 支持无限追问" : "点击左侧任意句子开始"}
                </div>
              </div>

              {activeNote && (
                <div style={{ display: "flex", gap: 6 }}>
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
                </div>
              )}
            </div>

            <div className="grammar-panel-scroll">
              {!selectedSentence ? (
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
                  <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--ink-secondary)", fontSize: 13.5 }}>
                    <Loader2 size={16} className="spin" /> 正在深度拆解句子结构与语法逻辑...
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
                            {turn.content}
                          </div>
                        ))}
                      </div>
                    )}

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        void handleAskFollowUp();
                      }}
                      style={{ display: "flex", gap: 8, marginTop: 4 }}
                    >
                      <input
                        className="input"
                        placeholder="输入你不理解的点，例如：为什么用 rather than..."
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
                </motion.div>
              )}
            </div>
          </aside>
        </div>
      )}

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
                  <label style={{ fontSize: 13, fontWeight: 650, display: "block", marginBottom: 6 }}>
                    指定融入的词汇（留空则自动读取你今天背的词）
                  </label>
                  <input
                    className="input"
                    placeholder="例如：mitigate, sustainable, ubiquitous, foster"
                    value={genWordsText}
                    onChange={(e) => setGenWordsText(e.target.value)}
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 140px", gap: 10 }}>
                  <div>
                    <label style={{ fontSize: 13, fontWeight: 650, display: "block", marginBottom: 6 }}>
                      文章话题方向
                    </label>
                    <input
                      className="input"
                      value={genTopic}
                      onChange={(e) => setGenTopic(e.target.value)}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 13, fontWeight: 650, display: "block", marginBottom: 6 }}>
                      目标雅思难度
                    </label>
                    <select
                      className="select"
                      value={genBand}
                      onChange={(e) => setGenBand(e.target.value)}
                    >
                      <option value="Band 6.5">Band 6.5</option>
                      <option value="Band 7.0">Band 7.0</option>
                      <option value="Band 7.5">Band 7.5</option>
                      <option value="Band 8.0">Band 8.0</option>
                    </select>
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
