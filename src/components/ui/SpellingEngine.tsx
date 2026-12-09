"use client";

import React, { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, RotateCcw, X } from "lucide-react";

interface SpellingEngineProps {
  word: string;
  /** Whether the engine is actively listening to keyboard input */
  active: boolean;
  /** Optional first character that triggered spelling mode */
  initialChar?: string | null;
  /** Called when the user finishes spelling the entire word */
  onComplete?: (hadMistake: boolean) => void;
  /** Called when the user cancels spelling (Esc or Cancel button) */
  onCancel?: () => void;
  /** Called when user presses Space after completing a word */
  onSpaceAfterComplete?: () => void;
  /** Called when user presses Enter / 1 / 2 after completing a word */
  onRateAfterComplete?: (rating: "unfamiliar" | "fuzzy" | "mastered") => void;
  /** Hide cancel button in dedicated dictation mode */
  hideCancel?: boolean;
  /** Show ghost hint immediately or after 3 consecutive errors */
  alwaysShowGhost?: boolean;
}

export function SpellingEngine({
  word,
  active,
  initialChar,
  onComplete,
  onCancel,
  onSpaceAfterComplete,
  onRateAfterComplete,
  hideCancel = false,
  alwaysShowGhost = false,
}: SpellingEngineProps) {
  const target = word.trim();
  const [typed, setTyped] = useState("");
  const [consecutiveErrors, setConsecutiveErrors] = useState(0);
  const [hadMistake, setHadMistake] = useState(false);
  const [shakeTick, setShakeTick] = useState(0);
  const [errorFlash, setErrorFlash] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);
  const [justCompleted, setJustCompleted] = useState(false);

  const resetSpelling = useCallback(() => {
    setTyped("");
    setConsecutiveErrors(0);
    setHadMistake(false);
    setJustCompleted(false);
  }, []);

  // Reset whenever target word changes
  useEffect(() => {
    resetSpelling();
    setCompletedCount(0);
  }, [target, resetSpelling]);

  // Process an initial character if triggered directly from flashcard keydown
  useEffect(() => {
    if (!active || !initialChar || typed.length > 0 || justCompleted) return;
    const expected = target[0]?.toLowerCase();
    if (initialChar.toLowerCase() === expected) {
      setTyped(target[0]);
      if (target.length === 1) {
        setJustCompleted(true);
        setCompletedCount((c) => c + 1);
        onComplete?.(false);
      }
    } else {
      setConsecutiveErrors(1);
      setHadMistake(true);
      setShakeTick((t) => t + 1);
      setErrorFlash(true);
      setTimeout(() => setErrorFlash(false), 260);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialChar, active]);

  useEffect(() => {
    if (!active) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === "Escape") {
        e.preventDefault();
        onCancel?.();
        return;
      }

      // If just completed: Space flips card, 1/2/Enter rates & advances, or any letter starts a fresh repetition
      if (justCompleted) {
        if (e.code === "Space" && onSpaceAfterComplete) {
          e.preventDefault();
          onSpaceAfterComplete();
          return;
        }
        if ((e.key === "Enter" || e.key === "3") && onRateAfterComplete) {
          e.preventDefault();
          onRateAfterComplete("mastered");
          return;
        }
        if (e.key === "1" && onRateAfterComplete) {
          e.preventDefault();
          onRateAfterComplete("unfamiliar");
          return;
        }
        if (e.key === "2" && onRateAfterComplete) {
          e.preventDefault();
          onRateAfterComplete("fuzzy");
          return;
        }
        if (/^[a-zA-Z-']$/.test(e.key)) {
          e.preventDefault();
          setJustCompleted(false);
          setConsecutiveErrors(0);
          setHadMistake(false);
          const expected = target[0]?.toLowerCase();
          if (e.key.toLowerCase() === expected) {
            setTyped(target[0]);
          } else {
            setTyped("");
            setConsecutiveErrors(1);
            setHadMistake(true);
            setShakeTick((t) => t + 1);
            setErrorFlash(true);
            setTimeout(() => setErrorFlash(false), 260);
          }
        }
        return;
      }

      if (e.key === "Backspace") {
        e.preventDefault();
        setTyped((prev) => prev.slice(0, -1));
        return;
      }

      if (e.key.length === 1 && /^[a-zA-Z\s-']$/.test(e.key)) {
        e.preventDefault();
        const nextIdx = typed.length;
        const expected = target[nextIdx];
        if (!expected) return;

        if (e.key.toLowerCase() === expected.toLowerCase()) {
          const nextTyped = typed + expected;
          setTyped(nextTyped);
          setConsecutiveErrors(0);

          if (nextTyped.length === target.length) {
            setJustCompleted(true);
            setCompletedCount((c) => c + 1);
            onComplete?.(hadMistake);
          }
        } else {
          setConsecutiveErrors((c) => c + 1);
          setHadMistake(true);
          setShakeTick((t) => t + 1);
          setErrorFlash(true);
          setTimeout(() => setErrorFlash(false), 260);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active, target, typed, justCompleted, hadMistake, onComplete, onCancel, onSpaceAfterComplete, onRateAfterComplete]);

  const showGhost = alwaysShowGhost || consecutiveErrors >= 3;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 14,
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Letter-by-letter kinetic slots */}
      <motion.div
        key={shakeTick}
        animate={shakeTick > 0 ? { x: [0, -7, 7, -5, 5, 0] } : { x: 0 }}
        transition={{ duration: 0.28 }}
        style={{
          display: "inline-flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 5,
          padding: "8px 14px",
          borderRadius: 14,
          background: errorFlash ? "var(--danger-soft)" : "transparent",
          transition: "background 0.2s ease",
        }}
      >
        {target.split("").map((ch, idx) => {
          const isTyped = idx < typed.length;
          const isCurrent = idx === typed.length && !justCompleted;

          if (ch === " ") {
            return <span key={idx} style={{ width: 14 }} />;
          }

          return (
            <motion.span
              key={`${idx}-${isTyped ? "ok" : "wait"}`}
              initial={isTyped ? { y: 8, scale: 0.85 } : false}
              animate={
                justCompleted
                  ? {
                      y: [0, -8, 0],
                      scale: [1, 1.12, 1],
                      transition: {
                        delay: idx * 0.032,
                        duration: 0.36,
                        ease: [0.22, 1, 0.36, 1],
                      },
                    }
                  : { y: 0, scale: 1 }
              }
              transition={{ type: "spring", stiffness: 560, damping: 24 }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                minWidth: 28,
                height: 44,
                fontSize: 34,
                fontWeight: 800,
                letterSpacing: "-0.02em",
                borderBottom: isCurrent
                  ? `2.5px solid ${errorFlash ? "var(--danger)" : "var(--accent)"}`
                  : isTyped
                    ? "2px solid transparent"
                    : "2px solid var(--border-default)",
                color: isTyped
                  ? "var(--accent-text)"
                  : showGhost
                    ? "rgba(16, 18, 20, 0.22)"
                    : "transparent",
                userSelect: "none",
              }}
            >
              {isTyped ? typed[idx] : showGhost ? ch : "_"}
            </motion.span>
          );
        })}
      </motion.div>

      {/* Status & Controls Pill */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
        {justCompleted ? (
          <motion.span
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="tag tag-accent"
            style={{ fontSize: 12 }}
          >
            <Check size={13} /> 拼写完成{completedCount > 1 ? ` ×${completedCount}` : ""} · 直接敲字母可再练一遍
          </motion.span>
        ) : showGhost ? (
          <span className="tag tag-warn" style={{ fontSize: 11.5 }}>
            已显示剩余字母虚影，跟着敲完即可
          </span>
        ) : (
          <span style={{ fontSize: 12, color: "var(--ink-muted)" }}>
            直接键盘输入拼写 · 连续错 3 次自动提示虚影
          </span>
        )}

        <button
          type="button"
          className="btn btn-ghost btn-sm"
          style={{ padding: "3px 8px", fontSize: 11.5 }}
          onClick={resetSpelling}
          title="重新拼写"
        >
          <RotateCcw size={12} /> 重来
        </button>

        {!hideCancel && onCancel && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ padding: "3px 8px", fontSize: 11.5 }}
            onClick={onCancel}
            title="退出拼写 (Esc)"
          >
            <X size={12} /> 退出
          </button>
        )}
      </div>
    </div>
  );
}
