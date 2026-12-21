"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion, useIsPresent } from "framer-motion";
import { ArrowLeft, CheckCircle2, Headphones, RotateCcw } from "lucide-react";
import { stopSpeaking } from "@/lib/speech";
import type { VocabWord } from "@/lib/types";
import { ReviewInput } from "./ReviewInput";
import { VerbaSelect } from "./ui/VerbaSelect";

interface DictationModalProps {
  active?: boolean;
  onClose: () => void;
  accent: "en-GB" | "en-US";
  words: VocabWord[];
  label: string;
  repeats: number;
  gap: number;
}

export function DictationModal({
  active = true, onClose, accent, words, label, repeats, gap,
}: DictationModalProps) {
  const present = useIsPresent();
  const [scope, setScope] = useState("0");
  const [repeatCount, setRepeatCount] = useState(String(repeats));
  const [intervalSec, setIntervalSec] = useState(String(gap));
  const [skipped, setSkipped] = useState(0);
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<Array<{ word: VocabWord; clean: boolean }>>([]);
  const [finished, setFinished] = useState(false);

  useEffect(() => () => stopSpeaking(), []);
  const scopeOptions = useMemo(() => Array.from({ length: Math.ceil(words.length / 50) }, (_, i) => {
    const range = words.length <= 50 ? String(words.length)
      : (i * 50 + 1) + "–" + Math.min((i + 1) * 50, words.length);
    return { value: String(i), label: label + " (" + range + ")" };
  }), [words.length, label]);
  const targetList = useMemo(() => words.slice(+scope * 50, (+scope + 1) * 50), [words, scope]);

  const [retry, setRetry] = useState<VocabWord[]>([]);
  const list = retry.length ? retry : targetList;
  const currentWord = list[index] ?? null;

  const handleWordComplete = useCallback(
    (hadMistake: boolean | null) => {
      if (!currentWord) return;

      if (hadMistake === null) setSkipped(v => v + 1);
      const next = hadMistake === null ? results : [...results, { word: currentWord, clean: !hadMistake }];
      if (!retry.length) setResults(next);

      if (index + 1 < list.length) {
        setIndex((i) => i + 1);
      } else {
        const mistakes = next.filter((x) => !x.clean).map((x) => x.word);
        if (!retry.length && mistakes.length) {
          for (let i = mistakes.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [mistakes[i], mistakes[j]] = [mistakes[j], mistakes[i]];
          }
          setRetry(mistakes);
          setIndex(0);
        } else setFinished(true);
      }
    },
    [currentWord, index, list.length, results, retry.length],
  );


  const cleanCount = results.filter((r) => r.clean).length;

  return (
      <motion.div
        role="dialog" aria-modal="true" aria-label="自由听写"
        onKeyDown={e => {
          if (e.key === "Escape" && !e.defaultPrevented && !e.nativeEvent.isComposing &&
              !e.currentTarget.querySelector('[aria-expanded="true"]')) onClose();
        }}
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
            <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
              <ArrowLeft size={15} /> 退出听写
            </button>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontWeight: 800,
                fontSize: 15,
              }}
            >
              <Headphones size={16} style={{ color: "var(--accent-text)" }} />
              自由听写 · 不计任务
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <VerbaSelect
              size="sm"
              width={188}
              disabled={scopeOptions.length === 1}
              value={scope}
              onChange={(v) => {
                if (v === scope) return;
                setScope(v);
                setSkipped(0);
                setIndex(0);
                setResults([]);
                setRetry([]);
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
                { value: "2", label: "间隔 2 秒" },
                { value: "2.5", label: "间隔 2.5 秒" },
                { value: "3", label: "间隔 3 秒" },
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
              <h2 style={{ fontSize: 22, fontWeight: 800 }}>{skipped ? "本组练习结束" : "听写完成！"}</h2>
              <p style={{ fontSize: 14, color: "var(--ink-secondary)", marginTop: 6 }}>
                首轮已答 <strong>{results.length}</strong> 词，一次拼对{" "}
                <strong style={{ color: "var(--accent-text)" }}>{cleanCount}</strong> 词
                {results.length > 0 && "（正确率 " + Math.round(cleanCount / results.length * 100) + "%）"}
                {skipped > 0 && <span> · 暂跳 {skipped} 次，未计分</span>}
              </p>
              <div style={{ display: "flex", justifyContent: "center", gap: 10, marginTop: 22 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setSkipped(0);
                    setIndex(0);
                    setResults([]);
                    setRetry([]);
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
              style={{
                maxWidth: 820,
                width: "100%",
                padding: "6px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 20,
              }}
            >
              <div
                style={{
                  width: "100%",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span className="mono" style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>
                  {retry.length ? "错词强化 · " : ""}第 {index + 1} / {list.length} 词
                </span>
              </div>
              <ReviewInput
                active={active && present}
                key={scope + ":" + index + ":" + retry.length}
                word={currentWord}
                accent={accent}
                mode="dictation"
                repeats={Number(repeatCount)}
                gap={Number(intervalSec)}
                skip={() => handleWordComplete(null)}
                finish={(a) => handleWordComplete(a.errors > 0)}
              />
            </div>
          ) : null}
        </div>
      </motion.div>
  );
}
