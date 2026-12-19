"use client";
import { coreGloss } from "@/components/TeachingGloss";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { createPortal } from "react-dom";
import { Check, ChevronUp, Plus, Search, X } from "lucide-react";
import { WordList } from "./WordList";
import { apiFetch } from "@/lib/api";

type Entry = { word: string; meaningZh?: string };
type Props = {
  candidates: { word: string }[];
  selection: string[];
  max: number;
  change: (words: string[]) => void;
};

export function WordSearch({ candidates, selection, max, change }: Props) {
  const id = useId();
  const reduce = useReducedMotion();
  const trigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [status, setStatus] = useState("");
  const [active, setActive] = useState(-1);
  const full = selection.length >= max;
  const extras = selection.filter(
    (word) => !candidates.some((c) => c.word === word),
  );
  const query = value.trim();
  const visible = open && !!query && !full;
  const picked = (word: string) =>
    selection.some((s) => s.toLowerCase() === word.toLowerCase());

  const edit = useCallback((text: string) => {
    setValue(text);
    setEntries([]);
    setActive(-1);
    setStatus("正在查词…");
  }, []);

  const close = useCallback((restore = false) => {
    setOpen(false);
    edit("");
    if (restore)
      requestAnimationFrame(() =>
        trigger.current?.focus({ preventScroll: true }),
      );
  }, [edit]);

  function add(entry: Entry) {
    if (full || picked(entry.word)) return;
    const word =
      candidates.find((c) => c.word.toLowerCase() === entry.word.toLowerCase())
        ?.word ?? entry.word;
    change([...selection, word]);
    edit("");
    input.current?.focus();
  }

  useEffect(() => {
    if (!visible) return;
    const controller = new AbortController();
    const { signal } = controller;
    const timer = window.setTimeout(async () => {
      try {
        const response = await apiFetch(
          "/api/dict/search?q=" + encodeURIComponent(query),
          { signal },
        );
        if (!response.ok) throw new Error();
        const data: { entries: Entry[] } = await response.json();
        if (signal.aborted) return;
        const results = data.entries.slice(0, 6);
        setEntries(results);
        setStatus(results.length ? "" : "未找到匹配单词，试试其他拼写");
      } catch {
        if (!signal.aborted) setStatus("暂时无法查词，请检查网络后重新输入");
      }
    }, 140);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [visible, query]);

  useLayoutEffect(() => {
    if (open) {
      input.current?.focus({ preventScroll: true });
      field.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  }, [open, selection.length]);

  useLayoutEffect(() => {
    if (!visible) return;
    function position() {
      const anchor = field.current;
      const popup = menu.current;
      if (!anchor || !popup) return;
      const rect = anchor.getBoundingClientRect();
      const viewport = window.visualViewport;
      const bounds = anchor.closest(".vb-vocab-canvas")?.getBoundingClientRect();
      const viewportTop = viewport?.offsetTop ?? 0;
      const top = Math.max(viewportTop, bounds?.top ?? 0);
      const bottom = Math.min(viewportTop + (viewport?.height ?? window.innerHeight), bounds ? bounds.bottom - 78 : Infinity);
      popup.hidden = rect.bottom < top || rect.top > bottom;
      const above = rect.top - top - 16;
      const below = bottom - rect.bottom - 16;
      const up = below < 245 && above > below;
      Object.assign(popup.style, {
        left: rect.left + "px",
        width: rect.width + "px",
        top: up ? "auto" : rect.bottom + 6 + "px",
        bottom: up ? window.innerHeight - rect.top + 6 + "px" : "auto",
        maxHeight: Math.max(0, Math.min(268, up ? above : below)) + "px",
      });
    }
    position();
    const observer = new ResizeObserver(position);
    observer.observe(field.current!);
    window.addEventListener("scroll", position, true);
    window.addEventListener("resize", position);
    window.visualViewport?.addEventListener("resize", position);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", position, true);
      window.removeEventListener("resize", position);
      window.visualViewport?.removeEventListener("resize", position);
    };
  }, [visible, selection.length]);

  useEffect(() => {
    if (!open) return;
    function outside(event: Event) {
      const target = event.target as Node;
      if (!field.current?.contains(target) && !menu.current?.contains(target))
        close();
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open, close]);

  return (
    <div className="vb-add-words">
      <WordList>
        <AnimatePresence initial={false} mode="popLayout">
          {extras.map((word) => (
            <motion.button
              layout="position"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: reduce ? 0 : 0.18 }}
              type="button"
              key={word}
              className="filter-pill vb-word active"
              aria-label={"移除 " + word}
              onClick={() => change(selection.filter((s) => s !== word))}
            >
              <Check size={14} />
              <span>{word}</span>
              <X size={12} />
            </motion.button>
          ))}
        </AnimatePresence>
      </WordList>
      <div className="vb-search-slot" data-open={open}>
        <button
          inert={open}
          ref={trigger}
          type="button"
          className="vb-add-trigger"
          disabled={full}
          onClick={() => setOpen(true)}
        >
          <Plus size={15} />
          {full ? "已选满 " + max + " 词" : "添加词汇"}
        </button>
        <div
          inert={!open}
          ref={field}
          className="vb-word-search"
          onKeyDown={(e) => {
            if (e.key === "Escape" && !e.nativeEvent.isComposing) {
              e.stopPropagation();
              close(true);
            }
          }}
        >
          <Search size={16} />
          <input
            ref={input}
            role="combobox"
            aria-label="搜索并添加英文单词"
            aria-expanded={visible}
            aria-controls={visible ? id : undefined}
            aria-autocomplete="list"
            aria-activedescendant={active >= 0 ? id + "-" + active : undefined}
            autoComplete="off"
            spellCheck={false}
            value={value}
            readOnly={full}
            placeholder={
              full
                ? "已选满 " + max + " 词，可移除后再添加"
                : "搜索并添加英文单词…"
            }
            onChange={(e) => {
              const next = e.target.value;
              if (next.trim() === query) setValue(next);
              else edit(next);
            }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing || !entries.length) return;
              if (e.key === "Enter") {
                e.preventDefault();
                add(entries[Math.max(0, active)]);
              } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                const next =
                  e.key === "ArrowDown"
                    ? (active + 1) % entries.length
                    : active <= 0
                      ? entries.length - 1
                      : active - 1;
                setActive(next);
                document
                  .getElementById(id + "-" + next)
                  ?.scrollIntoView({ block: "nearest" });
              }
            }}
          />
          {value && (
            <button
              type="button"
              aria-label="清空搜索"
              data-tip=""
              onClick={() => {
                edit("");
                input.current?.focus();
              }}
            >
              <X size={16} />
            </button>
          )}
          <button
            type="button"
            data-tip=""
            aria-label="收起查词"
            onClick={() => close(true)}
          >
            <ChevronUp size={16} />
          </button>
        </div>
      </div>
      {typeof document !== "undefined" && createPortal(
        <AnimatePresence>
          {visible && <motion.div
            initial={{ opacity: 0, y: reduce ? 0 : -3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, pointerEvents: "none" }}
            transition={{ duration: reduce ? 0 : 0.15 }}
            ref={menu}
            id={id}
            className="vb-word-results"
            role="listbox"
            aria-label="词典建议"
          >
            {status && <div role="status">{status}</div>}
            {entries.map((entry, i) => {
              const selected = picked(entry.word);
              return (
                <button
                  type="button"
                  role="option"
                  id={id + "-" + i}
                  key={entry.word}
                  aria-selected={selected}
                  aria-disabled={selected}
                  tabIndex={-1}
                  data-active={i === active}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => add(entry)}
                >
                  <strong>{entry.word}</strong>
                  <span>{coreGloss(entry)}</span>
                  {selected ? <Check size={15} /> : <Plus size={15} />}
                </button>
              );
            })}
          </motion.div>}
        </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}
