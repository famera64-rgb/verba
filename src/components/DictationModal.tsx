"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, CheckCircle2, Headphones, RotateCcw, Volume2 } from "lucide-react";
import { speakEnglish, stopSpeaking } from "@/lib/speech";
import type { VocabWord } from "@/lib/types";
import { SpellingEngine } from "./ui/SpellingEngine";
import { VerbaSelect } from "./ui/VerbaSelect";

interface DictationModalProps {
  open: boolean;
  onClose: () => void;
  accent: "en-GB" | "en-US";
  todayWords: VocabWord[];
  allWords: VocabWord[];
  initialScope?: string; // 'today' | '0' | '1' ...
  onMarkMistake?: (word: VocabWord) => void;
}

export function DictationModal({
  open,
  onClose,
  accent,
  todayWords,
  allWords,
  initialScope = "today",
  onMarkMistake,
}: DictationModalProps) {
  const [scope, setScope] = useState(initialScope);
  const [repeatCount, setRepeatCount] = useState("2");
  const [intervalSec, setIntervalSec] = useState("1.5");
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<Array<{ word: VocabWord; clean: boolean }>>([]);
  const [finished, setFinished] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const playTokenRef = useRef(0);

  useEffect(() => {
    if (open) {
      setScope(initialScope);
      setIndex(0);
      setResults([]);
      setFinished(false);
    } else {
      playTokenRef.current += 1;
      stopSpeaking();
      if (timerRef.current) clearTimeout(timerRef.current);
    }
  }, [open, initialScope]);

  const scopeOptions = useMemo(() => {
    const opts = [{ value: "today", label: `今日单词 (${todayWords.length})` }];
    const unitSize = 50;
    const totalUnits = Math.ceil(allWords.length / unitSize);
    for (let i = 0; i < totalUnits; i++) {
      const start = i * unitSize + 1;
      const end = Math.min((i + 1) * unitSize, allWords.length);
      opts.push({ value: String(i), label: `List ${i + 1} (${start}–${end})` });
    }
    return opts;
  }, [todayWords.length, allWords.length]);

  const targetList = useMemo(() => {
    if (scope === "today") return todayWords;
    const unitIdx = Number(scope);
    if (Number.isNaN(unitIdx)) return todayWords;
    return allWords.slice(unitIdx * 50, (unitIdx + 1) * 50);
  }, [scope, todayWords, allWords]);

  const currentWord = targetList[index] ?? null;

  const playCurrentWord = useCallback(
    (wordText: string) => {
      const token = ++playTokenRef.current;
      stopSpeaking();
      if (timerRef.current) clearTimeout(timerRef.current);

      const repeats = Math.max(1, Number(repeatCount) || 2);
      const gapMs = Math.max(500, Math.round((Number(intervalSec) || 1.5) * 1000));

      const speakRound = (remaining: number) => {
        if (playTokenRef.current !== token) return;
        speakEnglish(wordText, {
          accent,
          onEnd: () => {
            if (playTokenRef.current !== token) return;
            if (remaining > 1) {
              timerRef.current = setTimeout(() => speakRound(remaining - 1), gapMs);
            }
          },
        });
      };

      speakRound(repeats);
    },
    [accent, repeatCount, intervalSec]
  );

  // Auto-read whenever currentWord changes
  useEffect(() => {
    if (!open || finished || !currentWord) return;
    playCurrentWord(currentWord.word);
    return () => {
      playTokenRef.current += 1;
      stopSpeaking();
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [open, finished, currentWord, playCurrentWord]);

  const handleWordComplete = useCallback(
    (hadMistake: boolean) => {
      if (!currentWord) return;
      if (hadMistake) {
        onMarkMistake?.(currentWord);
      }
      setResults((prev) => [...prev, { word: currentWord, clean: !hadMistake }]);

      setTimeout(() => {
        if (index + 1 < targetList.length) {
          setIndex((i) => i + 1);
        } else {
          setFinished(true);
        }
      }, 650);
    },
    [currentWord, index, targetList.length, onMarkMistake]
  );

  if (!open) return null;

  const cleanCount = results.filter((r) => r.clean).length;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 95,
          background: "var(--bg-canvas)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Top Immersive Dictation Controls */}
        <header
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            padding: "14px 28px",
            background: "var(--bg-surface)",
            borderBottom: "1px solid var(--border-subtle)",
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={onClose}
            >
              <ArrowLeft size={15} /> 退出听写
            </button>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 800, fontSize: 15 }}>
              <Headphones size={16} style={{ color: "var(--accent-text)" }} />
              听写专注模式
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <VerbaSelect
              size="sm"
              width={160}
              value={scope}
              onChange={(v) => {
                setScope(v);
                setIndex(0);
                setResults([]);
                setFinished(false);
              }}
              ariaLabel="选择听写范围"
              options={scopeOptions}
            />
            <VerbaSelect
              size="sm"
              width={106}
              value={repeatCount}
              onChange={setRepeatCount}
              ariaLabel="朗读遍数"
              options={[
                { value: "1", label: "读 1 遍" },
                { value: "2", label: "读 2 遍" },
                { value: "3", label: "读 3 遍" },
              ]}
            />
            <VerbaSelect
              size="sm"
              width={112}
              value={intervalSec}
              onChange={setIntervalSec}
              ariaLabel="朗读间隔"
              options={[
                { value: "1", label: "间隔 1 秒" },
                { value: "1.5", label: "间隔 1.5 秒" },
                { value: "2.5", label: "间隔 2.5 秒" },
              ]}
            />
          </div>
        </header>

        {/* Main Focus Stage */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: 28,
          }}
        >
          {targetList.length === 0 ? (
            <div className="surface-card" style={{ padding: 40, textAlign: "center", maxWidth: 420 }}>
              <p style={{ fontWeight: 750, fontSize: 16 }}>当前范围暂无单词</p>
              <p style={{ fontSize: 13.5, color: "var(--ink-secondary)", marginTop: 6 }}>
                请在右上角切换其他 List 或先去背诵今日单词。
              </p>
            </div>
          ) : finished ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="surface-card"
              style={{ padding: "32px 36px", maxWidth: 500, width: "100%", textAlign: "center" }}
            >
              <CheckCircle2 size={42} style={{ color: "var(--accent-text)", marginBottom: 10 }} />
              <h2 style={{ fontSize: 22, fontWeight: 800 }}>听写完成！</h2>
              <p style={{ fontSize: 14, color: "var(--ink-secondary)", marginTop: 6 }}>
                共听写 <strong>{results.length}</strong> 词，一次拼对{" "}
                <strong style={{ color: "var(--accent-text)" }}>{cleanCount}</strong> 词（正确率{" "}
                {results.length > 0 ? Math.round((cleanCount / results.length) * 100) : 100}%）
              </p>
              <div style={{ display: "flex", justifyContent: "center", gap: 10, marginTop: 22 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setIndex(0);
                    setResults([]);
                    setFinished(false);
                  }}
                >
                  <RotateCcw size={15} /> 再听写一遍
                </button>
                <button type="button" className="btn btn-accent" onClick={onClose}>
                  返回词库
                </button>
              </div>
            </motion.div>
          ) : currentWord ? (
            <div
              className="surface-card"
              style={{
                maxWidth: 620,
                width: "100%",
                padding: "36px 32px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 20,
              }}
            >
              <div style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="mono" style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>
                  第 {index + 1} / {targetList.length} 词
                </span>
                <button
                  type="button"
                  className="btn btn-soft-accent btn-sm"
                  onClick={() => playCurrentWord(currentWord.word)}
                >
                  <Volume2 size={14} /> 重听一遍
                </button>
              </div>

              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 18, fontWeight: 700, color: "var(--ink-primary)" }}>
                  {currentWord.meaningZh}
                </div>
                <div className="mono" style={{ fontSize: 13, color: "var(--ink-muted)", marginTop: 4 }}>
                  {currentWord.partOfSpeech} {currentWord.phonetic}
                </div>
              </div>

              <SpellingEngine
                word={currentWord.word}
                active={open && !finished}
                hideCancel
                onComplete={handleWordComplete}
              />
            </div>
          ) : null}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
