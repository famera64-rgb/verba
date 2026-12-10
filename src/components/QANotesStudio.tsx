"use client";

import React, { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  BookMarked,
  Loader2,
  MessageSquareText,
  Search,
  Trash2,
  Volume2,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { speakEnglish } from "@/lib/speech";
import type { QANote } from "@/lib/types";
import { FormattedAIText } from "./ui/FormattedAIText";
import { useToast } from "./ToastProvider";

interface QANotesStudioProps {
  accent: "en-GB" | "en-US";
}

export function QANotesStudio({ accent }: QANotesStudioProps) {
  const { pushToast } = useToast();
  const [notes, setNotes] = useState<QANote[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const loadNotes = useCallback(async (q = "") => {
    setLoading(true);
    try {
      const url = q.trim()
        ? `/api/qa/history?q=${encodeURIComponent(q.trim())}`
        : "/api/qa/history";
      const res = await apiFetch(url);
      if (res.ok) {
        const data = (await res.json()) as { notes?: QANote[] };
        const list = data.notes ?? [];
        setNotes(list);
        setSelectedId((prev) =>
          prev && list.some((n) => n.id === prev) ? prev : list[0]?.id ?? null
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNotes();
  }, [loadNotes]);

  const handleDelete = async (id: number) => {
    const res = await apiFetch(`/api/qa/history?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setNotes((prev) => {
        const next = prev.filter((n) => n.id !== id);
        if (selectedId === id) setSelectedId(next[0]?.id ?? null);
        return next;
      });
      pushToast("已删除该条问答记录", "info");
    }
  };

  const activeNote = notes.find((n) => n.id === selectedId) ?? null;

  return (
    <div style={{ maxWidth: 1120, margin: "0 auto", padding: "28px 24px 64px" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 14,
          marginBottom: 22,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <MessageSquareText size={22} style={{ color: "var(--accent)" }} />
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 24,
              fontWeight: 700,
              color: "var(--ink-primary)",
              margin: 0,
            }}
          >
            AI 问答笔记
          </h1>
          <span
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: "var(--ink-muted)",
              background: "var(--bg-subtle)",
              padding: "3px 9px",
              borderRadius: 999,
            }}
          >
            {notes.length} 条记录
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            background: "#fff",
            border: "1px solid var(--border-subtle)",
            borderRadius: 12,
            padding: "7px 12px",
            minWidth: 260,
          }}
        >
          <Search size={15} style={{ color: "var(--ink-muted)" }} />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              void loadNotes(e.target.value);
            }}
            placeholder="搜索划词、句子或提问内容..."
            style={{
              border: "none",
              outline: "none",
              fontSize: 13,
              width: "100%",
              background: "transparent",
            }}
          />
        </div>
      </div>

      {loading ? (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            padding: 80,
            color: "var(--ink-muted)",
          }}
        >
          <Loader2 size={18} className="spin" />
          <span>加载问答笔记...</span>
        </div>
      ) : notes.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "72px 24px",
            borderRadius: 20,
            border: "1px dashed var(--border-subtle)",
            background: "rgba(255,255,255,0.6)",
          }}
        >
          <BookMarked size={32} style={{ color: "var(--ink-muted)", marginBottom: 12 }} />
          <div style={{ fontSize: 15, fontWeight: 600, color: "var(--ink-primary)" }}>
            还没有问答记录
          </div>
          <div style={{ fontSize: 13, color: "var(--ink-muted)", marginTop: 6 }}>
            在全站任意页面用鼠标选中英文单词或句子，在浮窗中向 AI 提问，回答会自动归档到这里。
          </div>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(260px, 340px) minmax(0, 1fr)",
            gap: 20,
            alignItems: "start",
          }}
        >
          {/* Left list */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {notes.map((item) => {
              const isSelected = item.id === activeNote?.id;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  whileHover={{ y: -1 }}
                  onClick={() => setSelectedId(item.id)}
                  style={{
                    textAlign: "left",
                    padding: "13px 15px",
                    borderRadius: 14,
                    border: isSelected
                      ? "1.5px solid var(--accent)"
                      : "1px solid var(--border-subtle)",
                    background: isSelected ? "rgba(47, 111, 94, 0.05)" : "#fff",
                    cursor: "pointer",
                    transition: "all 0.16s ease",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 8,
                      marginBottom: 4,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 13.5,
                        fontWeight: 700,
                        color: "var(--ink-primary)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {item.selectedText || item.question}
                    </span>
                    <span
                      style={{
                        fontSize: 11,
                        color: "var(--ink-muted)",
                        flexShrink: 0,
                      }}
                    >
                      {item.sourcePage || "浮窗"}
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: "var(--ink-secondary)",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {item.question}
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Right detail */}
          {activeNote && (
            <div
              style={{
                background: "#fff",
                border: "1px solid var(--border-subtle)",
                borderRadius: 18,
                padding: "22px 24px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  gap: 12,
                  marginBottom: 14,
                }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span
                      style={{
                        fontFamily: "var(--font-display)",
                        fontSize: 20,
                        fontWeight: 700,
                        color: "var(--ink-primary)",
                      }}
                    >
                      {activeNote.selectedText || "问答详情"}
                    </span>
                    {activeNote.selectedText && (
                      <button
                        type="button"
                        onClick={() => speakEnglish(activeNote.selectedText, { accent })}
                        style={{
                          border: "none",
                          background: "var(--bg-subtle)",
                          borderRadius: 8,
                          padding: 6,
                          cursor: "pointer",
                          color: "var(--ink-secondary)",
                          display: "flex",
                        }}
                      >
                        <Volume2 size={14} />
                      </button>
                    )}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--ink-muted)", marginTop: 4 }}>
                    {activeNote.sourcePage || "全站浮窗"} · {activeNote.createdAt}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleDelete(activeNote.id)}
                  title="删除记录"
                  style={{
                    border: "1px solid var(--border-subtle)",
                    background: "#fff",
                    borderRadius: 9,
                    padding: "6px 10px",
                    cursor: "pointer",
                    color: "var(--ink-muted)",
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                    fontSize: 12,
                  }}
                >
                  <Trash2 size={13} />
                  <span>删除</span>
                </button>
              </div>

              {activeNote.contextSentence &&
                activeNote.contextSentence !== activeNote.selectedText && (
                  <div
                    style={{
                      background: "var(--bg-subtle)",
                      borderRadius: 12,
                      padding: "10px 14px",
                      fontSize: 13,
                      color: "var(--ink-secondary)",
                      marginBottom: 14,
                      lineHeight: 1.6,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 600,
                        color: "var(--ink-muted)",
                        marginBottom: 4,
                      }}
                    >
                      所在原句语境
                    </div>
                    {activeNote.contextSentence}
                  </div>
                )}

              <div
                style={{
                  fontSize: 13.5,
                  fontWeight: 600,
                  color: "var(--ink-primary)",
                  marginBottom: 12,
                  paddingBottom: 10,
                  borderBottom: "1px solid var(--border-subtle)",
                }}
              >
                提问：{activeNote.question}
              </div>

              <div style={{ fontSize: 14, lineHeight: 1.75, color: "var(--ink-primary)" }}>
                <FormattedAIText text={activeNote.answer} />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
