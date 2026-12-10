"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { speakEnglish } from "@/lib/speech";
import type { VocabWord } from "@/lib/types";
import { useToast } from "./ToastProvider";

interface GlobalDictBadgeProps {
  accent: "en-GB" | "en-US";
  onWordAdded?: () => void;
  onInspectWord?: (word: VocabWord) => void;
  hideFloatingTrigger?: boolean;
}

interface LookupEntry {
  word: string;
  phonetic?: string;
  partOfSpeech?: string;
  meaningZh?: string;
  meaningEn?: string;
  collocations?: string[];
  band?: string;
  inVocab?: boolean;
}

export function GlobalDictBadge({
  accent,
  onWordAdded,
  onInspectWord,
  hideFloatingTrigger = false,
}: GlobalDictBadgeProps) {
  const { pushToast } = useToast();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [localMatches, setLocalMatches] = useState<VocabWord[]>([]);
  const [ecdictMatches, setEcdictMatches] = useState<LookupEntry[]>([]);
  const [searching, setSearching] = useState(false);
  const [aiResult, setAiResult] = useState<LookupEntry | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [savingWord, setSavingWord] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Ctrl+K / Cmd+K shortcut + custom event from reading floating dock
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape" && open) {
        setOpen(false);
      }
    };
    const onOpenDict = () => setOpen(true);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("verba:open-dict", onOpenDict);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("verba:open-dict", onOpenDict);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open]);

  // Debounced local dictionary search across personal words + 400k offline ECDICT (0 token)
  useEffect(() => {
    const q = query.trim();
    setAiResult(null);
    if (!q) {
      setLocalMatches([]);
      setEcdictMatches([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const [vocabRes, dictRes] = await Promise.all([
          apiFetch(`/api/vocab?wordbookId=all&q=${encodeURIComponent(q)}`),
          /^[a-zA-Z-]+$/.test(q)
            ? apiFetch(`/api/dict/search?q=${encodeURIComponent(q)}`)
            : Promise.resolve(null),
        ]);
        const localWords = vocabRes.ok
          ? ((await vocabRes.json()) as { words?: VocabWord[] }).words ?? []
          : [];
        setLocalMatches(localWords.slice(0, 6));

        if (dictRes && dictRes.ok) {
          const dictData = (await dictRes.json()) as { entries?: LookupEntry[] };
          const existingSet = new Set(localWords.map((w) => w.word.toLowerCase()));
          setEcdictMatches(
            (dictData.entries ?? []).filter(
              (e) => !existingSet.has(e.word.toLowerCase())
            )
          );
        } else {
          setEcdictMatches([]);
        }
      } finally {
        setSearching(false);
      }
    }, 160);
    return () => clearTimeout(timer);
  }, [query]);

  const handleAiLookup = async () => {
    const q = query.trim();
    if (!q || aiBusy) return;
    setAiBusy(true);
    try {
      const res = await apiFetch("/api/vocab/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ word: q, forceAI: true }),
      });
      const data = (await res.json()) as {
        inVocab?: boolean;
        entry?: LookupEntry;
        error?: string;
      };
      if (data.entry) {
        setAiResult({ ...data.entry, inVocab: data.inVocab });
      } else if (data.error) {
        pushToast(data.error, "error");
      }
    } finally {
      setAiBusy(false);
    }
  };

  const handleAddToActiveBook = async (entry: LookupEntry) => {
    if (savingWord) return;
    setSavingWord(true);
    try {
      const res = await apiFetch("/api/vocab", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          word: entry.word,
          phonetic: entry.phonetic,
          partOfSpeech: entry.partOfSpeech,
          meaningZh: entry.meaningZh,
          meaningEn: entry.meaningEn,
          collocations: entry.collocations,
          band: entry.band,
          topic: "Dictionary",
          autoFillWithAI: false,
        }),
      });
      if (res.ok) {
        setAiResult((prev) => (prev ? { ...prev, inVocab: true } : null));
        onWordAdded?.();
        pushToast(`已将 "${entry.word}" 加入当前在背单词书`, "success");
      }
    } finally {
      setSavingWord(false);
    }
  };

  const isEnglishQuery = /^[a-zA-Z-]+$/.test(query.trim());

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            key="dict-spotlight-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setOpen(false)}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 80,
              background: "transparent",
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "center",
              paddingTop: "13vh",
              paddingLeft: 16,
              paddingRight: 16,
            }}
          >
            <motion.div
              key="dict-spotlight-panel"
              drag
              dragMomentum={false}
              initial={{ opacity: 0, y: -18, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 420, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
            style={{
              width: "min(440px, calc(100vw - 32px))",
              background: "rgba(255, 255, 255, 0.56)",
              backdropFilter: "blur(16px) saturate(180%)",
              WebkitBackdropFilter: "blur(16px) saturate(180%)",
              border: "1px solid rgba(15, 23, 42, 0.1)",
              borderRadius: 20,
              boxShadow:
                "0 24px 60px rgba(15, 23, 42, 0.16), 0 4px 16px rgba(15, 23, 42, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.95)",
              overflow: "hidden",
            }}
          >
            {/* Search Input Bar */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "12px 14px",
                borderBottom: "1px solid var(--border-subtle)",
              }}
            >
              <Search size={16} style={{ color: "var(--ink-muted)", flexShrink: 0 }} />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && isEnglishQuery && localMatches.length === 0) {
                    void handleAiLookup();
                  }
                }}
                placeholder="搜本地词库（中/英），或回车 AI 查词..."
                style={{
                  flex: 1,
                  border: "none",
                  outline: "none",
                  background: "transparent",
                  fontSize: 14,
                }}
              />
              {query && (
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  style={{ width: 26, height: 26 }}
                  onClick={() => setQuery("")}
                >
                  <X size={14} />
                </button>
              )}
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                style={{ width: 26, height: 26 }}
                onClick={() => setOpen(false)}
                aria-label="收起查词栏"
              >
                <X size={15} />
              </button>
            </div>

            {/* Results Body */}
            <div style={{ maxHeight: 340, overflowY: "auto", padding: "10px 12px" }}>
              {!query.trim() ? (
                <div style={{ padding: "16px 8px", textAlign: "center", color: "var(--ink-muted)", fontSize: 13 }}>
                  输入英文或中文实时检索全量本地词库（0 Token）；<br />
                  词库未收录时可一键调用 AI 词典查义并加入当前单词书。
                </div>
              ) : searching ? (
                <div style={{ padding: 18, display: "flex", justifyContent: "center" }}>
                  <Loader2 size={18} className="spin" style={{ color: "var(--ink-muted)" }} />
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {localMatches.map((w) => (
                    <div
                      key={w.id}
                      style={{
                        padding: "10px 12px",
                        borderRadius: 12,
                        background: "var(--bg-subtle)",
                        border: "1px solid var(--border-subtle)",
                        display: "flex",
                        alignItems: "flex-start",
                        justifyContent: "space-between",
                        gap: 10,
                        cursor: "pointer",
                      }}
                      onClick={() => {
                        onInspectWord?.(w);
                        setOpen(false);
                      }}
                    >
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                          <strong style={{ fontSize: 14.5 }}>{w.word}</strong>
                          {w.phonetic && (
                            <span className="mono" style={{ fontSize: 11.5, color: "var(--ink-muted)" }}>
                              {w.phonetic}
                            </span>
                          )}
                          {w.partOfSpeech && (
                            <span className="tag" style={{ fontSize: 11 }}>
                              {w.partOfSpeech}
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: 13, color: "var(--ink-secondary)", marginTop: 3 }}>
                          {w.meaningZh}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        style={{ width: 28, height: 28, flexShrink: 0 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          speakEnglish(w.word, { accent });
                        }}
                      >
                        <Volume2 size={14} />
                      </button>
                    </div>
                  ))}

                  {/* Offline ECDICT 400k Dictionary Matches (0 Token) */}
                  {ecdictMatches.map((entry) => (
                    <div
                      key={entry.word}
                      style={{
                        padding: "10px 12px",
                        borderRadius: 12,
                        background: "var(--bg-surface)",
                        border: "1px solid var(--border-subtle)",
                        display: "flex",
                        alignItems: "flex-start",
                        justifyContent: "space-between",
                        gap: 8,
                      }}
                    >
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                          <strong style={{ fontSize: 14.5 }}>{entry.word}</strong>
                          {entry.phonetic && (
                            <span className="mono" style={{ fontSize: 11.5, color: "var(--ink-muted)" }}>
                              {entry.phonetic}
                            </span>
                          )}
                          {entry.band && (
                            <span className="tag" style={{ fontSize: 10.5 }}>
                              {entry.band}
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: 13, color: "var(--ink-secondary)", marginTop: 3 }}>
                          {entry.meaningZh}
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
                        <button
                          type="button"
                          className="btn btn-ghost btn-icon"
                          style={{ width: 28, height: 28 }}
                          onClick={() => speakEnglish(entry.word, { accent })}
                        >
                          <Volume2 size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-soft-accent btn-sm"
                          style={{ padding: "3px 8px", fontSize: 11.5 }}
                          disabled={savingWord}
                          onClick={() => void handleAddToActiveBook(entry)}
                        >
                          <Plus size={12} /> 加入
                        </button>
                      </div>
                    </div>
                  ))}

                  {/* AI Lookup Result */}
                  {aiResult && (
                    <div
                      style={{
                        padding: "12px 14px",
                        borderRadius: 12,
                        background: "var(--ink-primary)",
                        color: "#fff",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                          <strong style={{ fontSize: 15 }}>{aiResult.word}</strong>
                          {aiResult.phonetic && (
                            <span className="mono" style={{ fontSize: 11.5, opacity: 0.75 }}>
                              {aiResult.phonetic}
                            </span>
                          )}
                          {aiResult.partOfSpeech && (
                            <span style={{ fontSize: 11.5, color: "var(--accent)" }}>
                              {aiResult.partOfSpeech}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          style={{ color: "#fff", opacity: 0.85 }}
                          onClick={() => speakEnglish(aiResult.word, { accent })}
                        >
                          <Volume2 size={14} />
                        </button>
                      </div>
                      <div style={{ fontSize: 13.5, marginTop: 6 }}>{aiResult.meaningZh}</div>
                      {aiResult.meaningEn && (
                        <div style={{ fontSize: 12, opacity: 0.75, marginTop: 3 }}>
                          {aiResult.meaningEn}
                        </div>
                      )}
                      <div style={{ marginTop: 10, display: "flex", justifyContent: "flex-end" }}>
                        {aiResult.inVocab ? (
                          <span style={{ fontSize: 12, color: "var(--accent)", display: "inline-flex", alignItems: "center", gap: 4 }}>
                            <Check size={13} /> 已在词库中
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-accent btn-sm"
                            disabled={savingWord}
                            onClick={() => void handleAddToActiveBook(aiResult)}
                          >
                            {savingWord ? <Loader2 size={13} className="spin" /> : <Plus size={13} />}
                            加入当前单词书
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Trigger AI lookup button */}
                  {isEnglishQuery && !aiResult && (
                    <button
                      type="button"
                      className="btn btn-soft-accent btn-sm"
                      style={{ width: "100%", justifyContent: "center" }}
                      disabled={aiBusy}
                      onClick={() => void handleAiLookup()}
                    >
                      {aiBusy ? (
                        <Loader2 size={14} className="spin" />
                      ) : (
                        <Sparkles size={14} />
                      )}
                      {localMatches.length === 0
                        ? `本地未收录 "${query.trim()}"，用 AI 词典查询`
                        : `用 AI 词典深度查询 "${query.trim()}"`}
                    </button>
                  )}
                </div>
              )}
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Glassmorphism Badge Trigger */}
      {!hideFloatingTrigger && (
        <div style={{ position: "fixed", right: 22, bottom: 22, zIndex: 60 }}>
      <motion.button
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        type="button"
        id="btn-global-dict-badge"
        onClick={() => setOpen((prev) => !prev)}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          padding: "9px 15px",
          borderRadius: 999,
          background: "rgba(255, 255, 255, 0.74)",
          backdropFilter: "blur(18px) saturate(160%)",
          WebkitBackdropFilter: "blur(18px) saturate(160%)",
          color: "var(--ink-primary)",
          fontSize: 13.5,
          fontWeight: 700,
          boxShadow:
            "0 8px 28px rgba(16, 18, 20, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.9)",
          border: "1px solid rgba(16, 18, 20, 0.09)",
        }}
        title="全局词库搜索 (Ctrl+K)"
      >
        <Search size={15} style={{ color: "var(--accent-text)" }} />
        <span>词库查词</span>
        <span
          className="mono"
          style={{
            fontSize: 10.5,
            padding: "1px 6px",
            borderRadius: 6,
            background: "rgba(16, 18, 20, 0.06)",
            color: "var(--ink-secondary)",
          }}
        >
          ⌘K
        </span>
      </motion.button>
        </div>
      )}
    </>
  );
}
