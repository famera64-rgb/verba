"use client";
import { TeachingGloss, coreGloss } from "./TeachingGloss";
import {preferredIpa} from "@/lib/phonetics";
import {dottedHeadwordAt, isLookupText} from "@/lib/word-match";
import { LookupExample } from "./WordReference";
import { WordNote } from "./WordNote";
import { Phonetic } from "./ui/Phonetic";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  GripHorizontal,
  Loader2,
  Lock,
  Pin,
  PinOff,
  Plus,
  Send,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { narrationVoice } from "@/lib/speaking-presets";
import { speakEnglish } from "@/lib/speech";
import type { SentenceNote } from "@/lib/types";
import { useToast } from "./ToastProvider";
import { FormattedAIText } from "./ui/FormattedAIText";

// Both text highlights must stay behind the card, including while dragging.
const lookupLayer = { hover: 86, selection: 87, card: 88 } as const;

interface GlobalSelectionPopoverProps {
  accent: "en-GB" | "en-US";
  onWordAdded?: () => void;
}

interface LookupEntry {
  word: string;
  ipa?: {uk?: string; us?: string}; phonetic?: string;
  partOfSpeech?: string;
  meaningZh?: string;
  meaningEn?: string;
  collocations?: string[];
  band?: string;
  inVocab?: boolean;
}

export function GlobalSelectionPopover({
  accent,
  onWordAdded,
}: GlobalSelectionPopoverProps) {
  const { pushToast } = useToast();
  const [mode, setMode] = useState<"word" | "sentence" | "chat" | null>(null);
  const [selectedText, setSelectedText] = useState("");
  const [contextSentence, setContextSentence] = useState("");
  const [fromReadingCanvas, setFromReadingCanvas] = useState(false);
  const dictionaryRequest=useRef(0);
  const [entry, setEntry] = useState<LookupEntry | null>(null);
  const [busy, setBusy] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [pos, setPos] = useState({ x: 280, y: 180 });
  const [hoverRect, setHoverRect] = useState<{
    detail:boolean;
    left: number;
    top: number;
    width: number;
    height: number;
  } | null>(null);
  const [activeRect, setActiveRect] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
  } | null>(null);

  // Floating AI Chat Window state
  const [chatNote, setChatNote] = useState<SentenceNote | null>(null);
  const [questionInput, setQuestionInput] = useState("");
  const [chatBusy, setChatBusy] = useState(false);

  const cardRef = useRef<HTMLDivElement | null>(null);
  const mouseDownPosRef = useRef<{ x: number; y: number } | null>(null);
  const isMouseDownRef = useRef(false);
  const hoverRafRef = useRef<number | null>(null);

  useEffect(() => {
    const extractWordAtPoint = (
      clientX: number,
      clientY: number
    ): { word: string; range: Range; rect: DOMRect } | null => {
      let node: Node | null = null;
      let offset = 0;

      const docAny = document as Document & {
        caretRangeFromPoint?: (x: number, y: number) => Range | null;
        caretPositionFromPoint?: (
          x: number,
          y: number
        ) => { offsetNode: Node; offset: number } | null;
      };

      if (typeof docAny.caretRangeFromPoint === "function") {
        const r = docAny.caretRangeFromPoint(clientX, clientY);
        if (r) {
          node = r.startContainer;
          offset = r.startOffset;
        }
      } else if (typeof docAny.caretPositionFromPoint === "function") {
        const pos = docAny.caretPositionFromPoint(clientX, clientY);
        if (pos) {
          node = pos.offsetNode;
          offset = pos.offset;
        }
      }

      if (!node || node.nodeType !== Node.TEXT_NODE) return null;
      const text = node.textContent || "";
      if (!text.trim()) return null;

      const isWordChar = (ch: string) => /[a-zA-Z'’-]/.test(ch);
      let idx = Math.min(offset, text.length - 1);
      if (idx < 0) return null;
      const dotted = dottedHeadwordAt(text, idx);
      let start = dotted?.start ?? idx;
      let end = dotted?.end ?? idx + 1;
      if (!dotted) {
        if (!isWordChar(text[idx]) && idx > 0 && isWordChar(text[idx - 1])) {
          idx -= 1;
        }
        if (!isWordChar(text[idx])) return null;

        start = idx;
        while (start > 0 && isWordChar(text[start - 1])) start--;
        end = idx + 1;
        while (end < text.length && isWordChar(text[end])) end++;

        while (start < end && (text[start] === "'" || text[start] === "-")) start++;
        while (end > start && (text[end - 1] === "'" || text[end - 1] === "-")) end--;
      }
      // A highlighted affix may be in a separate text node from the stem.
      const whole = node.parentElement?.closest("[data-lookup-whole]");
      const word = whole?.textContent || text.slice(start, end);
      if (!isLookupText(word)) return null;

      const range = document.createRange();
      range.setStart(node, start);
      range.setEnd(node, end);
      if (whole) range.selectNodeContents(whole);
      const rect = range.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return null;

      // Guard against clicking empty line whitespace far from the word
      const pad = 6;
      if (
        clientX < rect.left - pad ||
        clientX > rect.right + pad ||
        clientY < rect.top - pad ||
        clientY > rect.bottom + pad
      ) {
        return null;
      }

      return { word, range, rect };
    };

    const onMouseUp = (e: MouseEvent) => {
      isMouseDownRef.current = false;
      if (e.button !== 0) return;
      if (cardRef.current && cardRef.current.contains(e.target as Node)) return;
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest("input, textarea, select, button, a, [role='button'], [data-private-note]")) return;
      const inReader = Boolean(targetEl?.closest(".notion-reader-canvas"));
      const inWordLookupZone = Boolean(targetEl?.closest("[data-word-lookup='true']"));
      const downPos = mouseDownPosRef.current;
      const isClick =
        downPos !== null &&
        Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) < 6;
      const clickX = e.clientX;
      const clickY = e.clientY;

      setTimeout(async () => {
        const sel = window.getSelection();
        let raw = "";
        let range: Range | null = null;
        let rect: DOMRect | null = null;

        if (sel && !sel.isCollapsed && sel.rangeCount > 0) {
          raw = sel.toString().trim();
          if (!/[a-zA-Z]/.test(raw)) return;
          range = sel.getRangeAt(0);
          rect = range.getBoundingClientRect();
        } else if (isClick && inWordLookupZone) {
          const hit = extractWordAtPoint(clickX, clickY);
          if (!hit) return;
          raw = hit.word;
          range = hit.range;
          rect = hit.rect;
        } else {
          return;
        }

        if (!range || !rect || (rect.width === 0 && rect.height === 0)) return;

        // Auto-capture surrounding sentence context for word/phrase lookups
        let capturedContext = "";
        try {
          const anchorNode = range.startContainer;
          const blockEl =
            anchorNode.nodeType === Node.ELEMENT_NODE
              ? (anchorNode as HTMLElement).closest("p, li, blockquote, div")
              : anchorNode.parentElement?.closest("p, li, blockquote, div");
          const safeBlock = blockEl?.cloneNode(true) as HTMLElement | undefined;
          safeBlock?.querySelectorAll("[data-private-note]").forEach(el=>el.remove());
          const fullText = (safeBlock?.textContent || anchorNode.textContent || "")
            .replace(/\s+/g, " ")
            .trim();
          if (fullText.length > raw.length + 6) {
            const sentences = fullText.split(/(?<=[.!?。！？])\s+/);
            const matched = sentences.find((s) =>
              s.toLowerCase().includes(raw.toLowerCase())
            );
            capturedContext = (matched || fullText).slice(0, 320);
          }
        } catch {
          // ignore DOM context extraction failure
        }

        const isShortWord = isLookupText(raw);
        const request = ++dictionaryRequest.current;
        if (!pinned) {
          const cardW = isShortWord ? 340 : 380;
          const x = Math.max(16, Math.min(rect.left + 10, window.innerWidth - cardW - 16));
          const y = Math.max(16, Math.min(rect.bottom + 10, window.innerHeight - (isShortWord ? 480 : 250)));
          setPos({ x, y });
        }

        setSelectedText(raw);
        setContextSentence(capturedContext);
        setFromReadingCanvas(inReader);
        setQuestionInput("");
        setHoverRect(null);
        setActiveRect({
          left: rect.left - 2,
          top: rect.top - 1,
          width: rect.width + 4,
          height: rect.height + 2,
        });

        if (isShortWord) {
          setMode("word");
          setBusy(true);
          setEntry({ word: raw.toLowerCase() });
          try {
            const res = await apiFetch("/api/vocab/lookup", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ word: raw }),
            });
            const data = (await res.json()) as {
              inVocab?: boolean;
              entry?: LookupEntry;
            };
            if(!res.ok)throw Error();
            if (request===dictionaryRequest.current && data.entry) {
              setEntry({
                ...data.entry,
                word: raw.includes(" ") ? raw : data.entry.word || raw,
                inVocab: data.inVocab,
              });
            }
          } catch {
            if(request===dictionaryRequest.current)pushToast("查词失败，请重新选择","error");
          } finally {
            if(request===dictionaryRequest.current)setBusy(false);
          }
        } else {
          setBusy(false);
          setMode("sentence");
          setEntry(null);
          setChatNote(null);
        }
      }, 15);
    };

    const onMouseDown = (e: MouseEvent) => {
      isMouseDownRef.current = true;
      setHoverRect(null);
      mouseDownPosRef.current = { x: e.clientX, y: e.clientY };
      if (pinned || mode === "chat") return;
      if (cardRef.current && cardRef.current.contains(e.target as Node)) return;
      setMode(null);
      setActiveRect(null);
    };

    const onMouseMove = (e: MouseEvent) => {
      if (isMouseDownRef.current) return;
      const targetEl = e.target as HTMLElement | null;
      if (
        (cardRef.current && cardRef.current.contains(targetEl)) ||
        targetEl?.closest("input, textarea, select, button, a, [role='button']") ||
        !targetEl?.closest("[data-word-lookup='true']")
      ) {
        if (hoverRafRef.current) {
          cancelAnimationFrame(hoverRafRef.current);
          hoverRafRef.current = null;
        }
        setHoverRect((prev) => (prev ? null : prev));
        return;
      }

      const cx = e.clientX;
      const cy = e.clientY;
      if (hoverRafRef.current) cancelAnimationFrame(hoverRafRef.current);
      hoverRafRef.current = requestAnimationFrame(() => {
        hoverRafRef.current = null;
        const hit = extractWordAtPoint(cx, cy);
        if (!hit) {
          setHoverRect((prev) => (prev ? null : prev));
          return;
        }
        const next = {
          detail: Boolean(targetEl?.closest(".vb-word-detail")),
          left: Math.round(hit.rect.left) - 2,
          top: Math.round(hit.rect.top) - 1,
          width: Math.round(hit.rect.width) + 4,
          height: Math.round(hit.rect.height) + 2,
        };
        setHoverRect((prev) =>
          prev &&
          prev.detail === next.detail &&
          prev.left === next.left &&
          prev.top === next.top &&
          prev.width === next.width &&
          prev.height === next.height
            ? prev
            : next
        );
      });
    };

    const onScroll = () => {
      setHoverRect(null);
      setActiveRect(null);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mode && !pinned) {
        setMode(null);
        setActiveRect(null);
      }
    };

    document.addEventListener("mouseup", onMouseUp);
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      if (hoverRafRef.current) cancelAnimationFrame(hoverRafRef.current);
      document.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [pinned, mode, pushToast]);

  const handleSaveWord = async () => {
    if (!entry) return;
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
        topic: "Lookup",
        autoFillWithAI: false,
      }),
    });
    if (res.ok) {
      setEntry((prev) => (prev ? { ...prev, inVocab: true } : null));
      onWordAdded?.();
      pushToast(`已将 "${entry.word}" 加入当前单词书`, "success");
    }
  };

  const handleAskOrAnalyze = async (initialQuestion?: string) => {
    const excerpt = selectedText.trim();
    if (!excerpt || chatBusy) return;
    const q = (initialQuestion ?? questionInput).trim();

    // If selected inside the Reading Canvas, seamlessly hand off to the integrated 1px right split-pane!
    if (fromReadingCanvas && mode !== "chat") {
      window.dispatchEvent(
        new CustomEvent("verba:reading-ask", {
          detail: { sentence: excerpt, question: q },
        })
      );
      if (!pinned) setMode(null);
      setQuestionInput("");
      return;
    }

    setMode("chat");
    setChatBusy(true);
    setQuestionInput("");

    try {
      const effectiveSentence =
        contextSentence && excerpt.split(/\s+/).length <= 3 ? contextSentence : excerpt;
      let note = chatNote;
      if (!note || note.sentence !== effectiveSentence) {
        const res = await apiFetch("/api/grammar/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sentence: effectiveSentence }),
        });
        const data = (await res.json()) as { note?: SentenceNote; error?: string };
        if (!res.ok || !data.note) {
          pushToast(data.error ?? "解析失败，请检查大模型配置", "error");
          return;
        }
        note = data.note;
        setChatNote(note);
      }

      const effectiveQuestion =
        q ||
        (contextSentence && excerpt.split(/\s+/).length <= 3
          ? `结合原句语境，详细解释「${excerpt}」在这里的意思、用法和搭配`
          : "");

      if (effectiveQuestion && note) {
        const askRes = await apiFetch("/api/grammar/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            noteId: note.id,
            question: effectiveQuestion,
            context: contextSentence || undefined,
          }),
        });
        const askData = (await askRes.json()) as { note?: SentenceNote; error?: string };
        if (askRes.ok && askData.note) {
          setChatNote(askData.note);
          const lastAssistant = [...askData.note.chatHistory]
            .reverse()
            .find((t) => t.role === "assistant");
          if (lastAssistant) {
            void apiFetch("/api/qa/history", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                selectedText: excerpt,
                contextSentence,
                question: effectiveQuestion,
                answer: lastAssistant.content,
                sourcePage: fromReadingCanvas ? "阅读与语法" : "全站浮窗",
              }),
            });
          }
        } else if (askData.error) {
          pushToast(askData.error, "error");
        }
      } else if (note) {
        void apiFetch("/api/qa/history", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            selectedText: excerpt,
            contextSentence,
            question: "句法与语义解析",
            answer: `${note.analysis.translation}\n\n${note.analysis.skeleton.summary}`,
            sourcePage: fromReadingCanvas ? "阅读与语法" : "全站浮窗",
          }),
        });
      }
    } finally {
      setChatBusy(false);
    }
  };

  const closeAll = () => {
    setPinned(false);
    setMode(null);
    setChatNote(null);
    setEntry(null);
    setActiveRect(null);
  };

  return (
    <>
      {hoverRect && (
        <div
          aria-hidden="true"
          style={{
            position: "fixed",
            left: hoverRect.left,
            top: hoverRect.top,
            width: hoverRect.width,
            height: hoverRect.height,
            borderRadius: 4,
            background: hoverRect.detail ? "rgba(30, 38, 48, 0.065)" : "rgba(26, 127, 90, 0.08)",
            borderBottom: hoverRect.detail ? "none" : "1.5px dashed rgba(26, 127, 90, 0.55)",
            pointerEvents: "none",
            zIndex: lookupLayer.hover,
            transition: "left 0.07s ease-out, top 0.07s ease-out, width 0.07s ease-out, height 0.07s ease-out",
          }}
        />
      )}
      {mode && activeRect && (
        <div
          aria-hidden="true"
          style={{
            position: "fixed",
            left: activeRect.left,
            top: activeRect.top,
            width: activeRect.width,
            height: activeRect.height,
            borderRadius: 5,
            background: "rgba(26, 127, 90, 0.14)",
            border: "1px solid rgba(26, 127, 90, 0.48)",
            boxShadow: "0 0 0 2px rgba(26, 127, 90, 0.08)",
            pointerEvents: "none",
            zIndex: lookupLayer.selection,
          }}
        />
      )}
      <AnimatePresence>
      {mode && (
        <motion.div
          ref={cardRef}
          data-guide="lookup-panel"
          drag={!pinned}
          dragMomentum={false}
          initial={{ opacity: 0, scale: 0.96, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 4 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          style={{
            position: "fixed",
            left: pos.x,
            top: pos.y,
            width:
              mode === "chat"
                ? "min(420px, calc(100vw - 32px))"
                : "min(360px, calc(100vw - 32px))",
            maxHeight: mode === "chat" ? "72vh" : "min(75vh, 460px)",
            overflowY: mode === "word" ? "auto" : undefined,
            display: "flex",
            flexDirection: "column",
            zIndex: lookupLayer.card,
            borderRadius: 16,
            background: "rgba(255, 255, 255, 0.88)",
            backdropFilter: "blur(20px) saturate(160%)",
            WebkitBackdropFilter: "blur(20px) saturate(160%)",
            border: pinned
              ? "1.5px solid var(--accent)"
              : "1px solid var(--border-default)",
            boxShadow:
              "0 14px 38px rgba(16, 18, 20, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.92)",
            padding: "11px 14px 13px",
            cursor: pinned ? "default" : "grab",
          }}
        >
          {/* Top Handle + Pin (locks dragging when pinned) + Close */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 8,
              paddingBottom: 5,
              borderBottom: "1px solid var(--border-subtle)",
              flexShrink: 0,
            }}
          >
            <div style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, color: "var(--ink-muted)", fontWeight: 600 }}>
              {pinned ? <Lock size={12} style={{ color: "var(--accent-text)" }} /> : <GripHorizontal size={13} />}
              <span>
                {pinned
                  ? "已固定位置"
                  : mode === "chat"
                    ? "悬浮 AI 对话 · 可拖动"
                    : "按住拖动"}
              </span>
            </div>
            <div style={{ display: "flex", gap: 3 }}>
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                style={{
                  width: 24,
                  height: 24,
                  color: pinned ? "var(--accent-text)" : "var(--ink-muted)",
                  background: pinned ? "var(--accent-soft)" : "transparent",
                }}
                onClick={() => setPinned((p) => !p)}
                aria-label={pinned ? "取消固定（恢复可拖动）" : "固定位置（锁定不可拖动）"}
                data-tip=""
              >
                {pinned ? <PinOff size={12} /> : <Pin size={12} />}
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                style={{ width: 24, height: 24 }}
                onClick={closeAll}
                aria-label="关闭"
                data-guide="close-lookup"
              >
                <X size={13} />
              </button>
            </div>
          </div>

          {/* Mode 1: Instant Word / Phrase Lookup Card */}
          {mode === "word" && entry && (
            <>
              <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
                <strong style={{ fontSize: 17, color: "var(--ink-primary)" }}>
                  {entry.word || selectedText}
                </strong>
                {entry.partOfSpeech && (
                  <span className="tag" style={{ fontSize: 11 }}>
                    {entry.partOfSpeech}
                  </span>
                )}
                {preferredIpa(entry,accent) && (
                  <span className="mono" style={{ fontSize: 12, color: "var(--ink-muted)" }}>
                    <Phonetic value={preferredIpa(entry,accent)} />
                  </span>
                )}
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  style={{ width: 25, height: 25, marginLeft: "auto" }}
                  onClick={() => speakEnglish(entry.word || selectedText, { accent })}
                >
                  <Volume2 size={14} />
                </button>
              </div>

              <div style={{ fontSize: 13.5, color: "var(--ink-primary)", marginTop: 5, lineHeight: 1.55 }}>
                {busy ? "查询中..." : entry.meaningZh ? <TeachingGloss entry={{word:entry.word || selectedText, meaningZh:entry.meaningZh}} /> : "暂无释义，可点击下方按钮询问 AI。"}
              </div>
              {!busy && <LookupExample meaning={coreGloss({word:entry.word || selectedText, meaningZh:entry.meaningZh})} word={entry.word || selectedText} accent={accent} />}
                {!busy && <WordNote word={selectedText} quote={contextSentence} />}

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10, gap: 6 }}>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ padding: "3px 8px", fontSize: 12 }}
                  onClick={() => void handleAskOrAnalyze()}
                >
                  <Sparkles size={12} /> 问 AI 用法
                </button>
                {!busy && !entry.inVocab && entry.meaningZh && (
                  <button
                    type="button"
                    className="btn btn-accent btn-sm"
                    onClick={() => void handleSaveWord()}
                  >
                    <Plus size={12} /> 加入单词书
                  </button>
                )}
                {entry.inVocab && (
                  <span className="tag tag-accent">
                    <Check size={12} /> 已在词库
                  </span>
                )}
              </div>
            </>
          )}

          {/* Mode 2: Refined Apple/Notion Quote + Quick Ask */}
          {mode === "sentence" && (
            <>
              <div
                style={{
                  position: "relative",
                  fontFamily: "var(--font-reading)",
                  fontSize: 13.5,
                  lineHeight: 1.55,
                  color: "var(--ink-primary)",
                  background: "rgba(16, 18, 20, 0.035)",
                  border: "1px solid var(--border-subtle)",
                  padding: "9px 32px 9px 12px",
                  borderRadius: 11,
                  marginBottom: 10,
                }}
              >
                <span
                  style={{
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  &ldquo;{selectedText}&rdquo;
                </span>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  style={{ position: "absolute", right: 5, top: 6, width: 24, height: 24 }}
                  onClick={() => speakEnglish(selectedText, { accent, voice:narrationVoice(accent) })}
                  aria-label="朗读选中内容"
                  data-tip=""
                >
                  <Volume2 size={13} />
                </button>
              </div>

              <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
                <button
                  type="button"
                  className="btn btn-accent btn-sm"
                  style={{ padding: "4px 10px", fontSize: 12 }}
                  onClick={() => void handleAskOrAnalyze("")}
                >
                  <Sparkles size={12} /> 拆解语法
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleAskOrAnalyze();
                }}
                style={{ display: "flex", gap: 6 }}
              >
                <input
                  className="input"
                  style={{ flex: 1, padding: "6px 10px", fontSize: 12.5, background: "rgba(255,255,255,0.85)" }}
                  placeholder="输入关于这段话的问题，回车对话..."
                  value={questionInput}
                  onChange={(e) => setQuestionInput(e.target.value)}
                />
                <button type="submit" className="btn btn-accent btn-sm" style={{ padding: "0 10px" }}>
                  <Send size={13} />
                </button>
              </form>
            </>
          )}

          {/* Mode 3: Floating Multi-turn AI Chat Window (Formatted Markdown, zero asterisks) */}
          {mode === "chat" && (
            <div style={{ display: "flex", flexDirection: "column", minHeight: 0, flex: 1 }}>
              <div
                style={{
                  overflowY: "auto",
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                  paddingRight: 2,
                  marginBottom: 10,
                }}
              >
                <div
                  style={{
                    fontFamily: "var(--font-reading)",
                    fontSize: 13,
                    color: "var(--ink-primary)",
                    background: "rgba(16, 18, 20, 0.035)",
                    border: "1px solid var(--border-subtle)",
                    padding: "9px 11px",
                    borderRadius: 11,
                  }}
                >
                  &ldquo;{selectedText}&rdquo;
                  {chatNote?.analysis?.translation && (
                    <div
                      style={{
                        fontFamily: "var(--font-ui)",
                        fontSize: 12,
                        color: "var(--ink-secondary)",
                        marginTop: 5,
                        paddingTop: 5,
                        borderTop: "1px solid var(--border-subtle)",
                      }}
                    >
                      {chatNote.analysis.translation}
                    </div>
                  )}
                </div>

                {chatNote?.analysis?.skeleton?.summary && (
                  <div style={{ fontSize: 12.5, color: "var(--ink-secondary)", lineHeight: 1.6 }}>
                    <strong style={{ color: "var(--ink-primary)" }}>结构：</strong>
                    {chatNote.analysis.skeleton.summary}
                  </div>
                )}

                {chatNote?.chatHistory.map((turn, idx) => (
                  <div
                    key={idx}
                    className={`qa-bubble ${turn.role}`}
                    style={{ fontSize: 12.5 }}
                  >
                    {turn.role === "assistant" ? (
                      <FormattedAIText text={turn.content} />
                    ) : (
                      turn.content
                    )}
                  </div>
                ))}

                {chatBusy && (
                  <div className="ai-shiny-text" style={{ fontSize: 12.5 }}>
                    <Loader2 size={13} className="spin" style={{ color: "var(--accent-text)" }} />
                    AI 正在思考回答...
                  </div>
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!questionInput.trim()) return;
                  void handleAskOrAnalyze(questionInput);
                }}
                style={{ display: "flex", gap: 6, flexShrink: 0 }}
              >
                <input
                  className="input"
                  style={{ flex: 1, padding: "6px 10px", fontSize: 12.5, background: "rgba(255,255,255,0.85)" }}
                  placeholder="继续追问..."
                  value={questionInput}
                  onChange={(e) => setQuestionInput(e.target.value)}
                />
                <button
                  type="submit"
                  disabled={chatBusy || !questionInput.trim()}
                  className="btn btn-accent btn-sm"
                  style={{ padding: "0 10px" }}
                >
                  <Send size={13} />
                </button>
              </form>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
    </>
  );
}
