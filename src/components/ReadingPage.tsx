"use client";
import { useRef, useLayoutEffect, useEffectEvent, type ReactNode } from "react";
import type { Article, ReadingPosition } from "@/lib/types";
import { apiFetch } from "@/lib/api";

type Props = {
  article: Article;
  visible: boolean;
  split: boolean;
  focus?: { sentence: string };
  children: ReactNode;
  save: (id: number, pos: ReadingPosition) => void;
  failed: () => void;
};
const clamp = (v: number) => Math.max(0, Math.min(1, v));
function top(el: Element, root: HTMLElement) {
  return el.getBoundingClientRect().top - root.getBoundingClientRect().top;
}
function atLine(root: HTMLElement, line: number) {
  const spans = root.querySelectorAll<HTMLElement>("[data-sentence]");
  let l = 0,
    r = spans.length - 1;
  while (l < r) {
    const mid = (l + r) >> 1;
    if (
      (spans[mid].closest(".rd-line") ?? spans[mid]).getBoundingClientRect().bottom -
        root.getBoundingClientRect().top <
      line
    )
      l = mid + 1;
    else r = mid;
  }
  return spans[l];
}
export function ReadingPage({ article, visible, split, focus, children, save, failed }: Props) {
  const root = useRef<HTMLElement>(null);
  const id = article.id;
  const position = useEffectEvent(() => article.position);
  const report = useEffectEvent(save);
  const error = useEffectEvent(failed);
  const initial = useRef(true);
  const applied = useRef<Props["focus"]>(undefined);
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || !visible) return;
    const pos = position();
    const inset = () => (el.querySelector<HTMLElement>(".rd-reader-top")?.offsetHeight ?? 56) + 8;
    if (initial.current && pos) {
      const span = el.querySelector<HTMLElement>(
        '[data-sentence="' + Number(pos.paragraph) + "-" + Number(pos.sentence) + '"]',
      );
      if (pos.progress === 100) el.scrollTop = el.scrollHeight;
      else if (span && pos.progress > 0)
        el.scrollTop += top(span, el) - inset() + span.getBoundingClientRect().height * pos.fraction;
    }
    initial.current = false;
    let timer = 0,
      dirty = false,
      seq = 0;
    let last = el.scrollTop;
    function flush() {
      clearTimeout(timer);
      if (!dirty || !el || !el.clientHeight) return;
      const span = atLine(el, inset());
      if (!span) return;
      const [paragraph, sentence] = span.dataset.sentence!.split("-").map(Number);
      const fraction = clamp(
        (inset() - top(span, el)) / Math.max(1, span.getBoundingClientRect().height),
      );
      const range = el.scrollHeight - el.clientHeight;
      const progress =
        el.scrollTop <= 1
          ? 0
          : el.scrollTop >= range - 1
            ? 100
            : Math.max(1, Math.min(99, Math.round((el.scrollTop / range) * 100)));
      const point = { paragraph, sentence, fraction, progress, updated: Date.now() };
      dirty = false;
      report(id, point);
      const request = ++seq;
      void apiFetch("/api/articles", {
        method: "PATCH",
        keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...point }),
      })
        .then((res) => {
          if (!res.ok) throw Error();
        })
        .catch(() => {
          if (request === seq) {
            dirty = true;
            error();
          }
        });
    }
    function scroll() {
      if (!el || el.scrollTop === last) return;
      last = el.scrollTop;
      dirty = true;
      clearTimeout(timer);
      timer = window.setTimeout(flush, 650);
    }
    el.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("pagehide", flush);
    return () => {
      el.removeEventListener("scroll", scroll);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [id, visible]);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || !visible) return;
    if (!focus || applied.current === focus) return;
    applied.current = focus;
    const target = Array.from(el.querySelectorAll<HTMLElement>("[data-sentence]")).find((s) =>
      s.textContent?.trim().includes(focus.sentence.trim()),
    );
    if (target) el.scrollTop += top(target, el) - el.clientHeight * 0.27;
  }, [focus, visible, id]);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || !visible) return;
    // Reflow during the panel transition must not displace the reader's line.
    const selected = el.querySelector<HTMLElement>(".sentence-span.selected");
    const anchor =
      selected && top(selected, el) >= 0 && top(selected, el) < el.clientHeight - 64
        ? selected
        : atLine(el, 76);
    if (!anchor || (!el.scrollTop && !selected)) return;
    const y = top(anchor, el);
    const observer = new ResizeObserver(() => {
      if (el.clientHeight) el.scrollTop += top(anchor, el) - y;
    });
    observer.observe(el);
    const stop = () => observer.disconnect();
    el.addEventListener("wheel", stop, { once: true });
    el.addEventListener("pointerdown", stop, { once: true });
    const timer = window.setTimeout(stop, 360);
    return () => {
      clearTimeout(timer);
      stop();
      el.removeEventListener("wheel", stop);
      el.removeEventListener("pointerdown", stop);
    };
  }, [split, visible, id, focus]);
  return (
    <article
      ref={root}

      className={"notion-reader-article" + (split ? " with-split" : "")}
    >
      <div className="rd-text">{children}</div>
    </article>
  );
}
