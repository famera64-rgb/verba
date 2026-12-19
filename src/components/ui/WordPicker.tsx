"use client";
import { coreGloss } from "@/components/TeachingGloss";

import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { WordList } from "./WordList";
import { Check, ChevronDown, RefreshCw, RotateCcw, X } from "lucide-react";
import type { StudyPlan } from "@/lib/study";

const groups = {
  review: "今日复习",
  learn: "今日新学",
  legacy: "此前记录",
  pending: "待学习候选",
};
const previewSize = 8;

export function WordPicker({
  items,
  selection,
  change,
  reset,
  max = Infinity,
  expandInitially = false,
}: {
  items: StudyPlan["candidates"];
  selection: string[];
  change: (words: string[]) => void;
  reset: () => void;
  max?: number;
  expandInitially?: boolean;
}) {
  const [open, toggle] = useState<string[]>(() => expandInitially ? Object.keys(groups) : []);
  const reduce = useReducedMotion();
  const id = useId();
  const pickedWords = new Set(selection);
  return (
    <div className="word-picker">
      <header>
        <span aria-live="polite">
          已选 {selection.length}
          {Number.isFinite(max) ? " / " + max : ""} 词
        </span>
        <div className="vb-picker-actions">
          <button
            className="vb-text-action"
            type="button"
            disabled={!selection.length}
            onClick={() => change([])}
          >
            <X size={13} />
            清空
          </button>
          <button className="vb-text-action" type="button" onClick={reset}>
            <RotateCcw size={13} />
            恢复智能推荐
          </button>
        </div>
      </header>
      {Object.entries(groups).map(([key, title]) => {
        const group = items.filter((w) => w.kind === key);
        if (!group.length) return null;
        const preview = group.filter(
          (w, i) => i < previewSize || pickedWords.has(w.word),
        );
        const expanded = open.includes(key);
        const listId = id + key;
        return (
          <section key={key}>
            <div className="vb-group-heading">
              <h4>
                {title} · {group.length}
              </h4>
              {preview.length < group.length && (
                <button
                  type="button"
                  className="vb-text-action"
                  aria-expanded={expanded}
                  aria-controls={listId}
                  onClick={() =>
                    toggle(
                      expanded ? open.filter((x) => x !== key) : [...open, key],
                    )
                  }
                >
                  {expanded ? "收起" : "展开全部"}
                  <ChevronDown size={14} />
                </button>
              )}
            </div>
            <WordList id={listId}>
              <AnimatePresence initial={false} mode="popLayout">
              {(expanded ? group : preview).map((w) => {
                const picked = pickedWords.has(w.word);
                return (
                  <motion.button
                    exit={{ opacity: 0, pointerEvents: "none" }}
                    transition={{ duration: reduce ? 0 : 0.14 }}
                    key={w.id}
                    type="button"
                    aria-pressed={picked}
                    aria-label={w.word + " · " + coreGloss(w)}
                    data-tip={coreGloss(w)}
                    disabled={!picked && selection.length >= max}
                    className={
                      "filter-pill vb-word" + (picked ? " active" : "")
                    }
                    onClick={() =>
                      change(
                        picked
                          ? selection.filter((x) => x !== w.word)
                          : [...selection, w.word],
                      )
                    }
                  >
                    <Check size={14} strokeWidth={2.5} aria-hidden />
                    <span>{w.word}</span>
                    {w.rank <= 4 && (
                      <small>
                        <RefreshCw size={11} aria-hidden />
                        待巩固
                      </small>
                    )}
                  </motion.button>
                );
              })}
              </AnimatePresence>
            </WordList>
          </section>
        );
      })}
    </div>
  );
}
