"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { RotateCcw } from "lucide-react";
import styles from "./ProductTour.module.css";

const home = "#nav-today, .mobile-nav-item:first-child";
const steps = {
  start: ["#btn-quick-vocab", 1, "先学一个词", "点击亮起的按钮，打开第一张词卡。"],
  flip: [".progressive-card.compact", 2, "想一想它的意思", "先试着回忆，再点一下卡片空白处，看看释义和例句。"],
  rate: ["[data-guide=rating]", 3, "这个词记住了吗？", "按真实感受选一个熟悉程度。Verba 会据此安排复习。"],
  next: ["[data-guide=next]", 3, "确认这次选择", "点「下一个」，保存这次学习记录。"],
  back: [home, 4, "学习记录已保存", "点这里回到首页，试试在阅读中查词。"],
  resume: [home, 1, "回到学习起点", "点击首页，找到今天的学习任务。"],
  read: ["[data-guide=article]", 5, "在文章里遇见它", "点击这篇准备好的短文。以后也可以用当天学过的词生成短文。"],
  lookup: [".sentence-span .target-word-mark", 6, "点一下高亮词", "阅读时遇到生词，直接点它就能查词，不用离开文章。"],
  close: ["[data-guide=lookup-panel]", 7, "随时回到原文", "看完释义，点查词窗右上角的 ×，继续阅读。"],
  return: [home, 8, "再试试开口表达", "点击这里回到首页，找到 Live 实时对话。"],
  live: ["#btn-home-start-speaking", 9, "打开 Live", "点这里先看看对话设置，这一步不会开启麦克风。"],
  level: [".spk-cefr-stepper", 10, "选一个对话难度", "点击一个可用等级。灰色等级低于所选词汇的难度，暂时不能选。"],
  finish: [".vb-start-rail button", 11, "准备好了就能开口", "正式使用时，从这里进入实时对话，需要麦克风权限和额度。体验到这里就完成了。"],
} as const;
type Step = keyof typeof steps;
type Hint = { step: Step; target: HTMLElement };
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

function Spotlight({ hint, end }: { hint: Hint; end: () => void }) {
  const ring = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const { step, target } = hint;
  const [, index, title, detail] = steps[step];
  useLayoutEffect(() => {
    const box = tip.current!, focus = ring.current!;
    let frame = 0, until = 0;
    function measure() {
      const r = target.getBoundingClientRect();
      const w = box.offsetWidth, h = box.offsetHeight;
      const vw = window.innerWidth, vh = window.innerHeight;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const gap = 24;
      const side = step === "close" && r.top > h + gap + 12 ? "top" :
        r.right + gap + w <= vw - 12 ? "right" :
        r.left > w + gap + 12 ? "left" :
        vh - r.bottom >= h + gap + 12 || vh - r.bottom >= r.top ? "bottom" : "top";
      const x = clamp(side === "right" ? r.right + gap : side === "left" ? r.left - gap - w : cx - w / 2, 12, vw - w - 12);
      const y = clamp(side === "bottom" ? r.bottom + gap : side === "top" ? r.top - gap - h : cy - h / 2, 12, vh - h - 12);
      Object.assign(focus.style, { left: r.left - 5 + "px", top: r.top - 5 + "px",
        width: r.width + 10 + "px", height: r.height + 10 + "px",
        borderRadius: Math.max(9, parseFloat(getComputedStyle(target).borderRadius) + 5 || 14) + "px" });
      box.dataset.side = side;
      box.style.left = x + "px";
      box.style.top = y + "px";
      const close = target.querySelector("[data-guide=close-lookup]")?.getBoundingClientRect();
      box.style.setProperty("--x", clamp((close ? close.left + close.width / 2 : cx) - x, 20, w - 20) + "px");
      box.style.setProperty("--y", clamp(cy - y, 20, h - 20) + "px");
      frame = performance.now() < until ? requestAnimationFrame(measure) : 0;
    }
    function settle() {
      until = performance.now() + 550;
      if (!frame) frame = requestAnimationFrame(measure);
    }
    const rect = target.getBoundingClientRect();
    if (rect.top < 24 || rect.bottom > innerHeight - 24 || rect.left < 0 || rect.right > innerWidth)
      target.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
    measure();
    settle();
    const observer = new ResizeObserver(settle);
    observer.observe(target);
    observer.observe(box);
    const drag = new MutationObserver(settle);
    if (step === "close") drag.observe(target, { attributes: true, attributeFilter: ["style"] });
    window.addEventListener("resize", settle);
    window.addEventListener("scroll", settle, true);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      drag.disconnect();
      window.removeEventListener("resize", settle);
      window.removeEventListener("scroll", settle, true);
    };
  }, [target, step]);

  return <>
    <div ref={ring} className={styles.ring} />
    <div ref={tip} data-guide-box={step} className={styles.tip} role="region" aria-label="初次体验">
      <header><span>上手引导　{index} / {steps.finish[1]}</span>
        {step !== "finish" && <button onClick={end}>跳过引导</button>}
      </header>
      <div key={step} aria-live="polite"><strong>{title}</strong><p>{detail}</p></div>
      {step === "finish" && <button className="btn btn-accent" onClick={end}>完成引导</button>}
    </div>
  </>;
}

export default function ProductTour({ tab, studied }: { tab: string; studied: { word: string }[] }) {
  const [phase, setPhase] = useState<"study" | "read" | "live" | "done">("study");
  const [baseline, setBaseline] = useState(() => new Set(studied.map(w => w.word)));
  const learned = studied.find(w => !baseline.has(w.word))?.word.toLowerCase();
  const [hint, setHint] = useState<Hint | null>(null);
  useEffect(() => {
    if (phase === "done") return;
    let frame = 0, opened = false, selected = false;
    function find(step: Step) {
      const visible = Array.from(document.querySelectorAll<HTMLElement>(steps[step][0]))
        .filter(el => el.getClientRects().length && el.offsetWidth > 0);
      if (step === "lookup") return visible.find(el => el.textContent?.toLowerCase() === learned) ?? visible[0];
      return visible[0];
    }
    function sync() {
      frame = 0;
      let step: Step;
      if (phase === "study") {
        if (learned) return setPhase("read");
        step = tab !== "vocab" ? (tab === "today" ? "start" : "resume") :
          find("flip") ? "flip" : find("next") ? "next" : "rate";
      } else if (phase === "read") {
        if (tab === "reading") {
          if (find("close")) opened = true;
          else if (opened) return setPhase("live");
          step = opened ? "close" : "lookup";
        } else step = tab === "today" ? "read" : "back";
      } else {
        step = tab === "speaking" ? (selected ? "finish" : "level") : tab === "today" ? "live" : "return";
      }
      const target = find(step);
      setHint(old => old?.target === target && old?.step === step ? old : target ? { step, target } : null);
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(sync); }
    function click(e: MouseEvent) {
      if (e.target instanceof Element && e.target.closest(".spk-cefr-node")) selected = true;
      schedule();
    }
    function key(e: KeyboardEvent) {
      if (e.key === "Escape" && !find("close")) setPhase("done");
    }
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "data-guide"] });
    document.addEventListener("click", click, true);
    document.addEventListener("keydown", key);
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("click", click, true);
      document.removeEventListener("keydown", key);
      window.removeEventListener("resize", schedule);
    };
  }, [phase, learned, tab]);
  return createPortal(phase === "done" || !hint ?
    <button className={styles.restart} onClick={() => {
      setBaseline(new Set(studied.map(w => w.word)));
      setPhase("study");
      document.querySelector<HTMLButtonElement>(".brand-header")?.click();
    }}><RotateCcw size={14}/>重新引导</button> :
    <Spotlight hint={hint} end={() => setPhase("done")} />, document.body);
}
