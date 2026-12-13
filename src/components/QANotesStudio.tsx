"use client";
import { useTaskTarget } from "./TaskProvider";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUp,
  Loader2,
  MessageSquarePlus,
  Pencil,
  Search,
  Sparkles,
  Trash2,
  Volume2,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { speakEnglish } from "@/lib/speech";
import type { ChatTurn } from "@/lib/types";
import { FormattedAIText } from "./ui/FormattedAIText";
import { ShinyText } from "./ui/ShinyText";
import { ActionError } from "./ui/VerbaConfirm";
import { useToast } from "./ToastProvider";

interface UnifiedQAItem {
  uid: string;
  kind: "qa" | "reading";
  rawId: number;
  title: string;
  selectedText: string;
  contextSentence: string;
  sourcePage: string;
  turns: ChatTurn[];
  createdAt: string;
  updatedAt: string;
}

interface QANotesStudioProps {
  accent: "en-GB" | "en-US";
}

const QUICK_PROMPTS = [
  "affect 和 effect 在实际句子里怎么快速区分？",
  "帮我用 B2 水平润色一句英文邮件表达",
  "英语里虚拟语气最常用的 3 种句型是什么？",
  "recommend 后面什么时候用 doing，什么时候用 that 从句？",
];

export function QANotesStudio({ accent }: QANotesStudioProps) {
  const { pushToast, confirmAction } = useToast();
  const [items, setItems] = useState<UnifiedQAItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [activeUid, setActiveUid] = useState<string | null>(null);
  const [editingUid, setEditingUid] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [drafts, setDrafts] = useState<Record<string,string>>({});
  const key = activeUid ?? "new";
  const input = drafts[key] ?? "";
  const setInput = (text:string) => setDrafts(prev=>({...prev,[key]:text}));
  const restore = (text:string) => setDrafts(prev=>prev[key] ? prev : {...prev,[key]:text});
  const revision = useRef(0);
  const loadSequence = useRef(0);
  const latestQuery = useRef("");
  function select(uid:string|null) {
    revision.current++;
    setActiveUid(uid);
  }

  const handleRename = async (uid: string) => {
    const nextTitle = editingTitle.trim();
    setEditingUid(null);
    if (!nextTitle) return;
    const res = await apiFetch("/api/qa/history", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ uid, title: nextTitle }),
    });
    if (res.ok) {
      setItems((prev) =>
        prev.map((item) => (item.uid === uid ? { ...item, title: nextTitle } : item))
      );
    }
  };
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  const loadItems = useCallback(async (q = "", keepUid?: string | null) => {
    const seq = ++loadSequence.current;
    const start = revision.current;
    try {
      const url = q.trim()
        ? `/api/qa/history?q=${encodeURIComponent(q.trim())}`
        : "/api/qa/history";
      const res = await apiFetch(url);
      if (res.ok) {
        const data = (await res.json()) as { items?: UnifiedQAItem[] };
        const list = data.items ?? [];
        if(seq!==loadSequence.current)return;
        setItems(list);
        if (start===revision.current && keepUid !== undefined) {
          setActiveUid(keepUid);
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  useTaskTarget("qa",task=>{
    latestQuery.current="";
    setQuery("");
    select(task.target);
    void loadItems("");
  });

  const activeItem = items.find((i) => i.uid === activeUid) ?? null;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeItem?.turns.length]);

  const handleSend = async (overrideText?: string) => {
    const q = (overrideText ?? input).trim();
    if (!q || sending) return;
    const origin=revision.current;
    setSending(true);
    setInput("");
    try {
      const res = await apiFetch("/api/qa/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          askAI: true,
          uid: activeUid ?? undefined,
          question: q,
        }),
      });
      const data = (await res.json()) as { uid?: string; error?: string };
      if (!res.ok) {
        pushToast(data.error || "提问失败，请检查模型配置", "error");
        restore(q);
        return;
      }
      await loadItems(latestQuery.current, origin===revision.current ? data.uid ?? activeUid : undefined);
    } catch {
      restore(q);
      pushToast("请核对问答记录后重试","error");
    } finally {
      setSending(false);
    }
  };

  const handleDelete = (item: UnifiedQAItem) => {
    const reading = item.kind === "reading";
    confirmAction({
      tone: "danger",
      title: reading ? "删除这条难句笔记？" : "删除这条问答？",
      subject: item.title,
      detail: reading ? "难句本中的原笔记和相关对话也会一并删除，无法直接撤销。" : "此问答中的全部对话将被删除，无法直接撤销。",
      action: reading ? "删除笔记" : "删除问答",
      run: async () => {
        const res = await apiFetch("/api/qa/history?uid=" + encodeURIComponent(item.uid), { method: "DELETE" });
        if (!res.ok || !(await res.json()).ok) throw new ActionError("删除失败，请稍后重试。");
        setItems(prev => prev.filter(i => i.uid !== item.uid));
        if(activeUid===item.uid)select(null);
        return reading ? "已删除难句笔记" : "已删除问答";
      },
    });
  };

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "272px minmax(0, 1fr)",
        height: "100%",
        minHeight: "calc(100vh - 24px)",
        background: "var(--bg-canvas)",
      }}
    >
      {/* Left History Sidebar */}
      <aside
        style={{
          borderRight: "1px solid var(--border-subtle)",
          background: "rgba(255,255,255,0.65)",
          display: "flex",
          flexDirection: "column",
          height: "100%",
          overflow: "hidden",
        }}
      >
        <div style={{ padding: "14px 12px 10px", borderBottom: "1px solid var(--border-subtle)" }}>
          <div
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: "var(--ink-muted)",
              letterSpacing: "0.03em",
              marginBottom: 8,
              paddingLeft: 2,
            }}
          >
            历史问答 ({items.length})
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              background: "#fff",
              border: "1px solid var(--border-subtle)",
              borderRadius: 10,
              padding: "6px 10px",
            }}
          >
            <Search size={13} style={{ color: "var(--ink-muted)" }} />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                latestQuery.current=e.target.value;
                setQuery(e.target.value);
                void loadItems(e.target.value);
              }}
              placeholder="搜索全部问答与阅读解析..."
              style={{
                border: "none",
                outline: "none",
                fontSize: 12.5,
                width: "100%",
                background: "transparent",
              }}
            />
          </div>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "10px 10px 20px", display: "flex", flexDirection: "column", gap: 4 }}>
          {loading ? (
            <div style={{ padding: 24, textAlign: "center", color: "var(--ink-muted)", fontSize: 12.5 }}>
              <Loader2 size={16} className="spin" />
            </div>
          ) : items.length === 0 ? (
            <div style={{ padding: 20, textAlign: "center", color: "var(--ink-muted)", fontSize: 12 }}>
              暂无历史问答
            </div>
          ) : (
            items.map((item) => {
              const selected = item.uid === activeUid;
              return (
                <div
                  key={item.uid}
                  onClick={() => select(item.uid)}
                  style={{
                    padding: "10px 11px",
                    borderRadius: 11,
                    cursor: "pointer",
                    background: selected ? "var(--accent-soft)" : "transparent",
                    border: selected ? "1px solid rgba(47,111,94,0.22)" : "1px solid transparent",
                    transition: "all 0.15s ease",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                    {editingUid === item.uid ? (
                      <input
                        autoFocus
                        value={editingTitle}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        onBlur={() => void handleRename(item.uid)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") void handleRename(item.uid);
                          if (e.key === "Escape") setEditingUid(null);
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
                          setEditingUid(item.uid);
                          setEditingTitle(item.title);
                        }}
                        title="双击或点右侧铅笔重命名"
                        style={{
                          fontSize: 12.5,
                          fontWeight: selected ? 700 : 550,
                          color: "var(--ink-primary)",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          flex: 1,
                        }}
                      >
                        {item.title}
                      </span>
                    )}
                    <div style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
                      <button
                        type="button"
                        title="重命名"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingUid(item.uid);
                          setEditingTitle(item.title);
                        }}
                        style={{
                          border: "none",
                          background: "transparent",
                          color: "var(--ink-muted)",
                          opacity: 0.55,
                          cursor: "pointer",
                          padding: 2,
                          display: "flex",
                        }}
                      >
                        <Pencil size={11} />
                      </button>
                      <span
                        style={{
                          fontSize: 10,
                          padding: "2px 6px",
                          borderRadius: 999,
                          background: item.kind === "reading" ? "rgba(59,130,246,0.1)" : "var(--bg-subtle)",
                          color: item.kind === "reading" ? "#1d4ed8" : "var(--ink-muted)",
                        }}
                      >
                        {item.sourcePage}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div style={{ padding: "10px 12px 14px", borderTop: "1px solid var(--border-subtle)" }}>
          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.985 }}
            type="button"
            onClick={() => select(null)}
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
            <MessageSquarePlus size={14} />
            <span>新建 AI 问答</span>
          </motion.button>
        </div>
      </aside>

      {/* Right ChatGPT-Style Main Area */}
      <div style={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>
        {activeItem && (
          <div
            style={{
              padding: "12px 24px",
              borderBottom: "1px solid var(--border-subtle)",
              background: "rgba(255,255,255,0.72)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: "var(--ink-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {activeItem.title}
                </span>
                {activeItem.selectedText && (
                  <button
                    type="button"
                    onClick={() => speakEnglish(activeItem.selectedText, { accent })}
                    style={{ border: "none", background: "var(--bg-subtle)", borderRadius: 7, padding: 5, cursor: "pointer", color: "var(--ink-secondary)", display: "flex" }}
                  >
                    <Volume2 size={13} />
                  </button>
                )}
              </div>
              <div style={{ fontSize: 11.5, color: "var(--ink-muted)", marginTop: 2 }}>
                来源：{activeItem.sourcePage} · 共 {activeItem.turns.length} 条对话
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(activeItem)}
              style={{
                border: "1px solid var(--border-subtle)",
                background: "#fff",
                borderRadius: 8,
                padding: "5px 9px",
                cursor: "pointer",
                color: "var(--ink-muted)",
                display: "flex",
                alignItems: "center",
                gap: 4,
                fontSize: 12,
              }}
            >
              <Trash2 size={13} /> 删除
            </button>
          </div>
        )}

        {/* Messages Stream */}
        <div style={{ flex: 1, overflowY: "auto", padding: "24px 28px" }}>
          {!activeItem ? (
            <div style={{ maxWidth: 640, margin: "48px auto 0", textAlign: "center" }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 16,
                  background: "var(--accent-soft)",
                  color: "var(--accent)",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 14,
                }}
              >
                <Sparkles size={22} />
              </div>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 750, margin: 0 }}>
                Verba AI 问答
              </h2>
              <p style={{ fontSize: 13.5, color: "var(--ink-muted)", marginTop: 8 }}>
                直接提问任何英语词汇、语法、写作或翻译问题；左侧已自动同步你全站浮窗与阅读解析的全部历史对话。
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 24, textAlign: "left" }}>
                {QUICK_PROMPTS.map((p) => (
                  <motion.button
                    key={p}
                    whileHover={{ y: -2 }}
                    type="button"
                    onClick={() => void handleSend(p)}
                    style={{
                      padding: "13px 15px",
                      borderRadius: 14,
                      border: "1px solid var(--border-subtle)",
                      background: "#fff",
                      cursor: "pointer",
                      fontSize: 13,
                      color: "var(--ink-primary)",
                      lineHeight: 1.5,
                    }}
                  >
                    {p}
                  </motion.button>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ maxWidth: 760, margin: "0 auto", display: "flex", flexDirection: "column", gap: 16 }}>
              {activeItem.contextSentence &&
                activeItem.contextSentence !== activeItem.selectedText && (
                  <div
                    style={{
                      padding: "10px 14px",
                      borderRadius: 12,
                      background: "var(--bg-subtle)",
                      fontSize: 12.5,
                      color: "var(--ink-secondary)",
                    }}
                  >
                    <strong style={{ color: "var(--ink-muted)", marginRight: 6 }}>原句语境：</strong>
                    {activeItem.contextSentence}
                  </div>
                )}

              {activeItem.turns.map((turn, idx) => (
                <div
                  key={idx}
                  style={{
                    display: "flex",
                    justifyContent: turn.role === "user" ? "flex-end" : "flex-start",
                  }}
                >
                  <div
                    style={{
                      maxWidth: turn.role === "user" ? "76%" : "90%",
                      padding: turn.role === "user" ? "11px 15px" : "14px 18px",
                      borderRadius: 16,
                      background: turn.role === "user" ? "#f1f5f9" : "#fff",
                      color: "var(--ink-primary)",
                      border: turn.role === "user" ? "1px solid #e2e8f0" : "1px solid var(--border-subtle)",
                      fontSize: 14,
                      lineHeight: 1.7,
                    }}
                  >
                    {turn.role === "assistant" ? (
                      <div data-word-lookup="true" style={{ cursor: "text" }}>
                        <FormattedAIText text={turn.content} />
                      </div>
                    ) : (
                      turn.content
                    )}
                  </div>
                </div>
              ))}
              {sending && (
                <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 2px" }}>
                  <ShinyText text="正在构思回答..." />
                </div>
              )}
              <div ref={endRef} />
            </div>
          )}
        </div>

        {/* Bottom Pill Input Bar */}
        <div style={{ padding: "12px 24px 18px", borderTop: "1px solid var(--border-subtle)", background: "rgba(255,255,255,0.8)" }}>
          <div
            style={{
              maxWidth: 760,
              margin: "0 auto",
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
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void handleSend();
                }
              }}
              placeholder={activeItem ? "继续追问这段对话..." : "输入任何英语问题，回车发送..."}
              style={{
                flex: 1,
                border: "none",
                outline: "none",
                fontSize: 14,
                background: "transparent",
                padding: "6px 0",
              }}
            />
            <button
              type="button"
              disabled={sending || !input.trim()}
              onClick={() => void handleSend()}
              style={{
                width: 34,
                height: 34,
                borderRadius: 999,
                border: "none",
                background: input.trim() ? "#0f172a" : "#e2e8f0",
                color: input.trim() ? "#fff" : "#94a3b8",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: sending || !input.trim() ? "not-allowed" : "pointer",
                transition: "all 0.16s ease",
              }}
            >
              {sending ? <Loader2 size={15} className="spin" /> : <ArrowUp size={16} strokeWidth={2.5} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
