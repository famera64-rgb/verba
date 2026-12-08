"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Loader2,
  Plus,
  RotateCw,
  Search,
  Sparkles,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { speakEnglish } from "@/lib/speech";
import type { VocabWord } from "@/lib/types";
import { useToast } from "./ToastProvider";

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

export function VocabStudio({
  accent,
  initialInspectWord,
  onClearInspectWord,
  onDataChanged,
  onOpenSettings,
  onGenerateWithWords,
}: VocabStudioProps) {
  const { pushToast } = useToast();
  const [viewMode, setViewMode] = useState<"flashcards" | "list">("flashcards");
  const [words, setWords] = useState<VocabWord[]>([]);
  const [topics, setTopics] = useState<string[]>([]);
  const [queue, setQueue] = useState<VocabWord[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedTopic, setSelectedTopic] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Flashcard state
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [ratingBusy, setRatingBusy] = useState(false);

  // Detail Drawer
  const [detailWord, setDetailWord] = useState<VocabWord | null>(null);
  const [genExampleBusy, setGenExampleBusy] = useState(false);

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

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [listRes, queueRes] = await Promise.all([
        apiFetch("/api/vocab"),
        apiFetch("/api/vocab?mode=today_queue"),
      ]);
      const listData = (await listRes.json()) as {
        words: VocabWord[];
        topics: string[];
      };
      const queueData = (await queueRes.json()) as { words: VocabWord[] };
      setWords(listData.words ?? []);
      setTopics(listData.topics ?? []);
      setQueue(queueData.words ?? []);
    } catch {
      pushToast("加载词库失败", "error");
    } finally {
      setLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    void fetchAll();
  }, [fetchAll]);

  const filteredWords = useMemo(() => {
    return words.filter((w) => {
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
  }, [words, selectedTopic, selectedStatus, searchQuery]);

  const currentCard = queue[cardIndex] ?? null;

  const handleRate = useCallback(
    async (wordObj: VocabWord, rating: "unfamiliar" | "fuzzy" | "mastered", advanceCard = false) => {
      if (ratingBusy) return;
      setRatingBusy(true);
      try {
        const res = await apiFetch(`/api/vocab/${wordObj.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ rating }),
        });
        const data = (await res.json()) as { word: VocabWord };
        if (data.word) {
          setWords((prev) =>
            prev.map((w) => (w.id === data.word.id ? data.word : w))
          );
          setQueue((prev) =>
            prev.map((w) => (w.id === data.word.id ? data.word : w))
          );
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

          if (advanceCard) {
            setIsFlipped(false);
            setTimeout(() => {
              setCardIndex((prev) => (prev + 1 < queue.length ? prev + 1 : 0));
            }, 140);
          }
        }
      } catch {
        pushToast("更新状态失败", "error");
      } finally {
        setRatingBusy(false);
      }
    },
    [detailWord?.id, onDataChanged, pushToast, queue.length, ratingBusy]
  );

  // Keyboard shortcuts in flashcard mode
  useEffect(() => {
    if (viewMode !== "flashcards" || !currentCard || addOpen || detailWord) return;
    const onKey = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA"
      ) {
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        setIsFlipped((f) => !f);
      } else if (e.key === "1") {
        void handleRate(currentCard, "unfamiliar", true);
      } else if (e.key === "2") {
        void handleRate(currentCard, "fuzzy", true);
      } else if (e.key === "3") {
        void handleRate(currentCard, "mastered", true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [addOpen, currentCard, detailWord, handleRate, viewMode]);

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
      <header className="page-header">
        <div>
          <div className="page-eyebrow">VOCABULARY STUDIO · IELTS CORE</div>
          <h1 className="page-title">词库与间隔记忆</h1>
          <p className="page-desc">
            支持闪卡沉浸记忆与单词表速览；点开任意词可听发音、看搭配、让 AI 生成新例句。
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <div className="segmented" role="tablist">
            {(
              [
                { id: "flashcards", label: "今日记忆卡片" },
                { id: "list", label: `单词表 (${words.length})` },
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

          <button
            type="button"
            id="btn-add-word"
            className="btn btn-dark"
            onClick={() => setAddOpen(true)}
          >
            <Plus size={16} /> 添加生词
          </button>
        </div>
      </header>

      {loading ? (
        <div className="shimmer" style={{ height: 360, borderRadius: 20 }} />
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
              队列进度 {Math.min(cardIndex + 1, queue.length)} / {queue.length}
            </span>
            <div style={{ display: "flex", gap: 8 }}>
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
                  queue.length > 0 ? ((cardIndex + 1) / queue.length) * 100 : 0
                }%`,
              }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            />
          </div>

          {currentCard ? (
            <>
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentCard.id}
                  initial={{ opacity: 0, x: 24, scale: 0.98 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -24, scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="flashcard-perspective"
                >
                  <div
                    className={`flashcard-inner ${isFlipped ? "flipped" : ""}`}
                    onClick={() => setIsFlipped((f) => !f)}
                  >
                    {/* Front Face */}
                    <div
                      className="flashcard-face"
                      style={{ justifyContent: "space-between" }}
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

                      <div style={{ textAlign: "center", padding: "24px 0" }}>
                        <div
                          style={{
                            fontSize: 44,
                            fontWeight: 800,
                            letterSpacing: "-0.035em",
                            lineHeight: 1.12,
                          }}
                        >
                          {currentCard.word}
                        </div>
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
                            <Volume2 size={17} />
                          </button>
                        </div>

                        {currentCard.collocations.length > 0 && (
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "center",
                              gap: 8,
                              flexWrap: "wrap",
                              marginTop: 22,
                            }}
                          >
                            {currentCard.collocations.slice(0, 3).map((col) => (
                              <span
                                key={col}
                                style={{
                                  padding: "5px 11px",
                                  borderRadius: 9,
                                  background: "var(--bg-subtle)",
                                  border: "1px solid var(--border-subtle)",
                                  fontSize: 13,
                                  color: "var(--ink-secondary)",
                                }}
                              >
                                {col}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          color: "var(--ink-muted)",
                          fontSize: 12.5,
                        }}
                      >
                        <span>点击卡片或按 Space 翻面查看释义与例句</span>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDetailWord(currentCard);
                          }}
                        >
                          完整详情
                        </button>
                      </div>
                    </div>

                    {/* Back Face */}
                    <div
                      className="flashcard-face flashcard-back"
                      style={{ gap: 16 }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
                          <span style={{ fontSize: 24, fontWeight: 800 }}>
                            {currentCard.word}
                          </span>
                          <span className="mono" style={{ fontSize: 13, color: "var(--ink-muted)" }}>
                            {currentCard.phonetic}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsFlipped(false);
                          }}
                        >
                          <RotateCw size={14} /> 翻回正面
                        </button>
                      </div>

                      <div>
                        <div style={{ fontSize: 20, fontWeight: 700, color: "var(--ink-primary)" }}>
                          {currentCard.partOfSpeech} {currentCard.meaningZh}
                        </div>
                        {currentCard.meaningEn && (
                          <div style={{ fontSize: 14, color: "var(--ink-secondary)", marginTop: 4 }}>
                            {currentCard.meaningEn}
                          </div>
                        )}
                      </div>

                      {currentCard.examples[0] && (
                        <div
                          style={{
                            padding: 16,
                            borderRadius: 14,
                            background: "var(--bg-subtle)",
                            border: "1px solid var(--border-subtle)",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "flex-start",
                              gap: 10,
                            }}
                          >
                            <p
                              style={{
                                fontFamily: "var(--font-reading)",
                                fontSize: 17,
                                lineHeight: 1.55,
                              }}
                            >
                              {currentCard.examples[0].en}
                            </p>
                            <button
                              type="button"
                              className="btn btn-secondary btn-icon"
                              style={{ flexShrink: 0 }}
                              onClick={(e) => {
                                e.stopPropagation();
                                speakEnglish(currentCard.examples[0].en, { accent });
                              }}
                            >
                              <Volume2 size={15} />
                            </button>
                          </div>
                          <p style={{ fontSize: 13.5, color: "var(--ink-secondary)", marginTop: 8 }}>
                            {currentCard.examples[0].zh}
                          </p>
                        </div>
                      )}

                      <div style={{ marginTop: "auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                          {currentCard.synonyms.map((s) => (
                            <span key={s} className="tag">
                              ≈ {s}
                            </span>
                          ))}
                        </div>
                        <button
                          type="button"
                          className="btn btn-soft-accent btn-sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDetailWord(currentCard);
                          }}
                        >
                          查看更多例句 / AI 造句
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Tactile Mastery Rating Dock */}
              <div className="rating-dock">
                <button
                  type="button"
                  disabled={ratingBusy}
                  className="rating-btn unfamiliar"
                  onClick={() => void handleRate(currentCard, "unfamiliar", true)}
                >
                  <span style={{ fontWeight: 750, fontSize: 15 }}>不认识</span>
                  <span className="mono" style={{ fontSize: 11.5, color: "var(--ink-muted)" }}>
                    快捷键 1 · 今日重练
                  </span>
                </button>
                <button
                  type="button"
                  disabled={ratingBusy}
                  className="rating-btn fuzzy"
                  onClick={() => void handleRate(currentCard, "fuzzy", true)}
                >
                  <span style={{ fontWeight: 750, fontSize: 15 }}>有点模糊</span>
                  <span className="mono" style={{ fontSize: 11.5, color: "var(--ink-muted)" }}>
                    快捷键 2 · 明日复习
                  </span>
                </button>
                <button
                  type="button"
                  disabled={ratingBusy}
                  className="rating-btn mastered"
                  onClick={() => void handleRate(currentCard, "mastered", true)}
                >
                  <span style={{ fontWeight: 800, fontSize: 15 }}>
                    <Check size={15} style={{ display: "inline", verticalAlign: "-2px" }} /> 已掌握
                  </span>
                  <span className="mono" style={{ fontSize: 11.5, opacity: 0.8 }}>
                    快捷键 3 · 拉长间隔
                  </span>
                </button>
              </div>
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
        /* ---------- Word List Table View ---------- */
        <div>
          <div className="vocab-toolbar">
            <div className="filter-strip">
              {["All", ...topics].map((topic) => (
                <button
                  key={topic}
                  type="button"
                  className={`filter-pill ${selectedTopic === topic ? "active" : ""}`}
                  onClick={() => setSelectedTopic(topic)}
                >
                  {topic === "All" ? "全部话题" : topic}
                </button>
              ))}
            </div>

            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <select
                className="select"
                style={{ width: 120, padding: "8px 10px" }}
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                <option value="all">全部状态</option>
                <option value="new">新词</option>
                <option value="learning">需巩固</option>
                <option value="fuzzy">模糊</option>
                <option value="mastered">已掌握</option>
              </select>

              <div style={{ position: "relative", width: 220 }}>
                <Search
                  size={15}
                  style={{
                    position: "absolute",
                    left: 11,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "var(--ink-muted)",
                  }}
                />
                <input
                  className="input"
                  style={{ paddingLeft: 34, paddingTop: 8, paddingBottom: 8 }}
                  placeholder="搜索英文或中文..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="vocab-grid">
            {filteredWords.map((w) => (
              <motion.div
                key={w.id}
                layout
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.985 }}
                className="surface-card interactive vocab-card"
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

                <div style={{ fontSize: 14, color: "var(--ink-primary)", fontWeight: 550 }}>
                  {w.meaningZh}
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginTop: "auto",
                    paddingTop: 6,
                  }}
                >
                  <div style={{ display: "flex", gap: 6 }}>
                    <span className="tag">{w.topic}</span>
                    <span className="tag mono">{w.band}</span>
                  </div>
                  <span className={STATUS_LABELS[w.status]?.cls ?? "tag"}>
                    {STATUS_LABELS[w.status]?.label}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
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
                  <h2 style={{ fontSize: 32, fontWeight: 800, letterSpacing: "-0.03em" }}>
                    {detailWord.word}
                  </h2>
                  <div className="mono" style={{ color: "var(--ink-muted)", marginTop: 4 }}>
                    {detailWord.partOfSpeech} {detailWord.phonetic}
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  onClick={() => setDetailWord(null)}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Dual Accent Pronunciation */}
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => speakEnglish(detailWord.word, { accent: "en-GB" })}
                >
                  <Volume2 size={14} /> 英音 UK
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => speakEnglish(detailWord.word, { accent: "en-US" })}
                >
                  <Volume2 size={14} /> 美音 US
                </button>
                {detailWord.isCustom && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ marginLeft: "auto", color: "var(--danger)" }}
                    onClick={() => void handleDeleteWord(detailWord)}
                  >
                    <Trash2 size={14} /> 删除
                  </button>
                )}
              </div>

              {/* Definitions */}
              <div
                style={{
                  padding: 16,
                  borderRadius: 14,
                  background: "var(--bg-subtle)",
                  border: "1px solid var(--border-subtle)",
                }}
              >
                <div style={{ fontSize: 17, fontWeight: 700 }}>{detailWord.meaningZh}</div>
                {detailWord.meaningEn && (
                  <div style={{ fontSize: 13.5, color: "var(--ink-secondary)", marginTop: 6 }}>
                    {detailWord.meaningEn}
                  </div>
                )}
              </div>

              {/* Collocations */}
              {detailWord.collocations.length > 0 && (
                <div>
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: "var(--ink-muted)",
                      marginBottom: 8,
                      letterSpacing: "0.05em",
                    }}
                  >
                    雅思高频词伙 COLLOCATIONS
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {detailWord.collocations.map((c) => (
                      <button
                        key={c}
                        type="button"
                        className="word-chip"
                        style={{ padding: "6px 11px", fontSize: 13 }}
                        onClick={() => speakEnglish(c, { accent })}
                      >
                        {c}
                        <Volume2 size={12} opacity={0.5} />
                      </button>
                    ))}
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

                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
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
                  <select
                    className="select"
                    value={newTopicInput}
                    onChange={(e) => setNewTopicInput(e.target.value)}
                  >
                    <option value="Custom">Custom（个人生词）</option>
                    <option value="Environment">Environment</option>
                    <option value="Technology">Technology</option>
                    <option value="Education">Education</option>
                    <option value="Society">Society</option>
                    <option value="Economy">Economy</option>
                  </select>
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
