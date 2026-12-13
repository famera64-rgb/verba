"use client";

import { useId, useState } from "react";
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
}: {
  items: StudyPlan["candidates"];
  selection: string[];
  change: (words: string[]) => void;
  reset: () => void;
  max?: number;
}) {
  const [open, toggle] = useState<string[]>([]);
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
            <div className="vb-word-list" id={listId}>
              {(expanded ? group : preview).map((w) => {
                const picked = pickedWords.has(w.word);
                return (
                  <button
                    key={w.id}
                    type="button"
                    aria-pressed={picked}
                    title={w.meaningZh}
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
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
