"use client";
import { useEffect, useId, useRef, useState, type ReactNode, type RefObject } from "react";
import { Check, Languages, Eye, EyeOff, Loader2, ChevronsDownUp } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { apiFetch } from "@/lib/api";
import type { Article } from "@/lib/types";

const modes = { english: "纯英文", sentence: "按句翻译", dual: "双语对照" } as const;
type Mode = keyof typeof modes;
type Job = { busy: boolean; error?: string; mode: Mode };

export function useBilingual(
  account: number,
  article: Article | null,
  body: RefObject<HTMLDivElement | null>,
  save: (a: Article) => void,
) {
  const pref = "verba.read.mode." + account;
  const [mode, setMode] = useState<Mode>("english");
  const [jobs, setJobs] = useState<Record<number, Job>>({});
  const requests = useRef(new Set<number>());
  const intent = useRef(0);
  const [expanded, setExpanded] = useState<Record<number, number[]>>({});
  const [hidden, setHidden] = useState(false);
  const [menu, setMenu] = useState(false);
  const [hover, setHover] = useState(-1);
  const id = article?.id ?? 0;
  const job = jobs[id];
  const active = article?.translation ? mode : "english";
  const opened = expanded[id] ?? [];
  const group = useId();
  const latest = useRef(id);
  useEffect(() => {
    latest.current = id;
  }, [id]);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(pref);
      queueMicrotask(() => setMode(saved === "dual" || saved === "sentence" ? saved : "english"));
    } catch {}
  }, [pref]);
  const pendingAnchor = useRef<{ el: HTMLElement; y: number } | null>(null);
  function anchor() {
    const root = body.current?.closest("article");
    if (!root || !root.scrollTop) return;
    const line =
      (root.querySelector(".rd-reader-top")?.getBoundingClientRect().bottom ??
        root.getBoundingClientRect().top) + 10;
    const el = Array.from(root.querySelectorAll<HTMLElement>("[data-sentence]")).find(
      (s) => s.getBoundingClientRect().bottom > line,
    );
    if (el) pendingAnchor.current = { el, y: el.getBoundingClientRect().top };
  }
  function restore() {
    const point = pendingAnchor.current;
    pendingAnchor.current = null;
    const root = point?.el.closest("article");
    if (root && point) root.scrollTop += point.el.getBoundingClientRect().top - point.y;
  }
  function choose(next: Mode) {
    intent.current++;
    anchor();
    setMode(next);
    setMenu(false);
    setHidden(false);
    setHover(-1);
    try {
      localStorage.setItem(pref, next);
    } catch {}
  }
  async function translate(item: Article, next: Mode) {
    if (requests.current.has(item.id)) return;
    const ticket = ++intent.current;
    requests.current.add(item.id);
    const update = (job: Job) => setJobs((prev) => ({ ...prev, [item.id]: job }));
    update({ busy: true, mode: next });
    try {
      const res = await apiFetch("/api/articles/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ articleId: item.id }),
      });
      const data = await res.json();
      if (!res.ok || !data.article?.translation) throw Error(data.error || "未收到译文");
      save(data.article);
      update({ busy: false, mode: next });
      if (latest.current === item.id && ticket === intent.current) choose(next);
    } catch (err) {
      update({ busy: false, mode: next, error: err instanceof Error ? err.message : "翻译未完成" });
    } finally {
      requests.current.delete(item.id);
    }
  }
  function toggle(index: number) {
    anchor();
    setExpanded((prev) => ({
      ...prev,
      [id]: opened.includes(index) ? opened.filter((i) => i !== index) : [...opened, index],
    }));
  }
  return {
    active,
    group,
    menu,
    setMenu,
    choose,
    translate,
    hidden,
    setHidden,
    opened,
    toggle,
    hover,
    setHover,
    job,
    restore,
    collapse: () => {
      anchor();
      setExpanded((prev) => ({ ...prev, [id]: [] }));
    },
    reset: () => {
      intent.current++;
      setMenu(false);
      setHidden(false);
      setHover(-1);
    },
  };
}
type Reader = ReturnType<typeof useBilingual>;
export function TranslationMenu({ reader: r, article }: { reader: Reader; article: Article }) {
  const box = useRef<HTMLDivElement>(null);
  const close = r.setMenu;
  useEffect(() => {
    function dismiss(e: PointerEvent) {
      if (
        !box.current?.contains(e.target as Node) &&
        !(e.target as Element).closest("[data-translation-trigger]")
      )
        close(false);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        close(false);
        document.querySelector<HTMLElement>("[data-translation-trigger]")?.focus();
      }
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    box.current?.querySelector<HTMLButtonElement>("[aria-pressed=true]")?.focus();
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [close]);
  return (
    <div className="rd-languages" ref={box} role="group" aria-label="阅读模式">
      {(Object.keys(modes) as Mode[]).map((m) => (
        <button
          key={m}
          aria-pressed={r.active === m}
          disabled={!!r.job?.busy && m !== "english"}
          onClick={() => {
            if (m === "english" || article.translation) r.choose(m);
            else void r.translate(article, m);
          }}
        >
          <span>{modes[m]}</span>
          {r.active === m && <Check size={15} />}
        </button>
      ))}
      {!article.translation && (
        <small>
          {r.job?.busy
            ? "正在生成逐句译文…"
            : r.job?.error || "选择翻译模式会调用 AI，译文保存后可重复查看。"}
        </small>
      )}
    </div>
  );
}
export function TranslationControl({ reader: r }: { reader: Reader }) {
  return (
    <>
      <button
        type="button"
        data-translation-trigger=""
        className={"dock-icon-btn" + (r.active !== "english" ? " active" : "")}
        aria-expanded={r.menu}
        aria-label="选择阅读模式"
        onClick={() => r.setMenu((v) => !v)}
      >
        {r.job?.busy ? <Loader2 size={14} className="spin" /> : <Languages size={15} />}
        {r.job?.busy ? "翻译中" : r.active === "english" ? "翻译" : modes[r.active]}
      </button>
      {r.active === "dual" && (
        <button className="dock-icon-btn" aria-pressed={r.hidden} onClick={() => r.setHidden(!r.hidden)}>
          {r.hidden ? <Eye size={14} /> : <EyeOff size={14} />}
          {r.hidden ? "显示中文" : "隐藏中文"}
        </button>
      )}
      {r.active === "sentence" && r.opened.length > 0 && (
        <button className="dock-icon-btn" onClick={r.collapse}>
          <ChevronsDownUp size={14} />
          全部收起
        </button>
      )}
    </>
  );
}
export function ReadingLine({
  reader: r,
  index,
  zh,
  playing,
  children,
}: {
  reader: Reader;
  index: number;
  zh: string;
  playing: boolean;
  children: ReactNode;
}) {
  const reduce = useReducedMotion();
  const open = r.active === "dual" || (r.active === "sentence" && r.opened.includes(index));
  const interactive = r.active === "sentence";
  return (
    <span
      className="rd-line"
      data-playing={playing}
      onMouseEnter={interactive ? () => r.setHover(index) : undefined}
    >
      {children}
      {interactive && (
        <button
          type="button"
          className="rd-reveal"
          aria-label={(open ? "收起" : "查看") + "第" + (index + 1) + "句译文"}
          aria-expanded={open}
          onClick={() => r.toggle(index)}
        >
          {r.hover === index && (
            <motion.span
              layoutId={r.group}
              className="rd-glide"
              transition={{ duration: reduce ? 0 : 0.18 }}
            />
          )}
          <Languages size={15} />
        </button>
      )}
      {r.active !== "english" && (
        <span className="rd-zh-wrap" data-open={open} aria-hidden={!open || r.hidden}>
          <span>
            <span lang="zh-CN" className="rd-zh" data-hidden={r.hidden}>
              {zh}
            </span>
          </span>
        </span>
      )}
    </span>
  );
}
