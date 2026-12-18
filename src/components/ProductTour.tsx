"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { apiFetch } from "@/lib/api";
import { createPortal } from "react-dom";
import { RotateCcw } from "lucide-react";
import styles from "./ProductTour.module.css";

const home = "#nav-today, .mobile-nav-item:first-child";
const steps = {
  start: ["#btn-quick-vocab", 1, "先学一个词", "打开一张词卡试试。评分只保存在本次预览，不影响正式账号。"],
  empty: ["#btn-quick-vocab", 1, "用示例词试一试", "今天没有待学词。想一想 adapt 是什么意思，翻开示例看看。"],
  sample: ["#btn-home-generate-article", 5, "试读一句话", "没有现成短文时，也能先练习查词。点下面的 adapt 看看。"],
  flip: [".progressive-card.compact", 2, "想一想它的意思", "先试着回忆，再点一下卡片空白处，看看释义和例句。"],
  rate: ["[data-guide=rating]", 3, "这个词记住了吗？", "按真实感受选一个熟悉程度。Verba 会据此安排复习。"],
  next: ["[data-guide=next]", 3, "确认这次选择", "点「下一个」，保存这次学习记录。"],
  back: [home, 4, "学习记录已保存", "点这里回到首页，试试在阅读中查词。"],
  resume: [home, 1, "回到学习起点", "点击首页，找到今天的学习任务。"],
  read: ["[data-guide=article]", 5, "读一篇短文", "点击这篇准备好的短文。以后也可以用当天学过的词生成短文。"],
  lookup: [".sentence-span .target-word-mark", 6, "点一下高亮词", "阅读时遇到生词，直接点它就能查词，不用离开文章。"],
  close: ["[data-guide=lookup-panel]", 7, "随时回到原文", "看完释义，点查词窗右上角的 ×，继续阅读。"],
  return: [home, 8, "再试试开口表达", "点击这里回到首页，找到 Live 实时对话。"],
  live: ["#btn-home-start-speaking", 9, "打开 Live", "看看如何设置口语练习。预览不会开启麦克风。"],
  level: [".spk-cefr-stepper", 10, "选一个对话难度", "点击一个可用等级。灰色等级低于所选词汇的难度，暂时不能选。"],
  finish: [".vb-start-rail button", 11, "准备好了就能开口", "试着说一句：I can adapt to a new routine. 正式对话需要麦克风权限和额度，本次不录音。"],
} as const;
type Step = keyof typeof steps;
type Hint = { step: Step; target: HTMLElement };
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

type Phase = "study" | "read" | "live" | "done";
const progressKey = "verba:preview:tour:v2";
function initialPhase(): Phase {
  try {
    const saved = sessionStorage.getItem(progressKey);
    if (saved === "read" || saved === "live" || saved === "done") return saved;
  } catch { /* Private browsing can disable storage. */ }
  return "study";
}

function Practice({ reading, advance }: { reading: boolean; advance: () => void }) {
  const [shown, show] = useState(false);
  return <div className={styles.practice}>
    {reading ? <p lang="en">We must <button type="button" aria-expanded={shown} onClick={() => show(!shown)}>adapt</button> to rising costs.</p>
      : <button type="button" aria-expanded={shown} onClick={() => show(!shown)}>adapt · {shown ? "收起" : "查看释义"}</button>}
    {shown && <p>v. 适应{reading && " · 我们必须适应成本上涨的情况。"}</p>}
    <button type="button" className="btn btn-accent" onClick={advance}>{reading ? "去试口语" : "去读短文"}</button>
  </div>;
}

function Spotlight({ hint, end, advance, preview }: { preview:boolean; hint: Hint; end: () => void; advance: () => void }) {
  const ring = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const { step, target } = hint;
  const [, index, title, detail] = steps[step];
  const example = step === "sample" || step === "empty";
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
      <div key={step} aria-live="polite"><strong>{title}</strong><p>{!preview&&step==="start"?"打开词卡试试。正常评分会记入今天的学习进度。":!preview&&step==="live"?"先选择难度，引导不会开启麦克风。":detail}</p></div>
      {example && <Practice key={"practice-"+step} reading={step === "sample"} advance={advance} />}
      {step === "finish" && <button className="btn btn-accent" onClick={end}>完成引导</button>}
    </div>
  </>;
}

export default function ProductTour({ tab, studied, hasTask, hasArticle, preview=true, phaseAtStart, persist=false, onEnd }: {
  preview?:boolean; phaseAtStart?:string; persist?:boolean; onEnd?:()=>void;
  tab: string; studied: { word: string }[]; hasTask: boolean; hasArticle: boolean;
}) {
  const [phase, setPhase] = useState<Phase>(()=>preview?initialPhase():phaseAtStart==="live"||phaseAtStart==="read"?phaseAtStart:"study");
  const [baseline, setBaseline] = useState(() => new Set(studied.map(w => w.word)));
  const learned = studied.find(w => !baseline.has(w.word))?.word.toLowerCase();
  const [hint, setHint] = useState<Hint | null>(null);
  const [missing, setMissing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [selected, setSelected] = useState(false);
  const end = () => setPhase("done");
  const advance = () => {
    setHint(null);
    setMissing(false);
    setPhase(phase === "study" ? "read" : phase === "read" ? "live" : "done");
  };

  useEffect(() => {
    if(preview){try {sessionStorage.setItem(progressKey,phase)}catch{};return}
    if(persist)void apiFetch("/api/auth/protect",{method:"POST",headers:{"Content-Type":"application/json","X-Verba-Form":"1"},
      body:JSON.stringify({action:"tour",phase})}).catch(()=>{ /* Last saved phase resumes on next login. */ });
    if(phase==="done")onEnd?.();
  }, [phase,preview,persist,onEnd]);

  // The loopback guide must not start a real call, even after the user skips it.
  useEffect(() => {
    function guard(e: MouseEvent) {
      if ((!preview&&phase==="done") || tab !== "speaking" || !(e.target instanceof Element)) return;
      if (e.target.closest(".vb-start-rail button")) {
        e.preventDefault();
        e.stopPropagation();
        if (phase === "done") setBlocked(true);
        setSelected(true);
      } else if (e.target.closest(".spk-cefr-node:not(:disabled)")) setSelected(true);
    }
    document.addEventListener("click", guard, true);
    return () => document.removeEventListener("click", guard, true);
  }, [tab, phase,preview]);

  useEffect(() => {
    if (phase === "done") return;
    let frame = 0, opened = false, timer = 0;
    function find(step: Step) {
      const visible = Array.from(document.querySelectorAll<HTMLElement>(steps[step][0]))
        .filter(el => el.getClientRects().length && el.offsetWidth > 0 && !el.closest("[inert],[hidden]"));
      if (step === "lookup") return visible.find(el => el.textContent?.toLowerCase() === learned) ?? visible[0];
      return visible[0];
    }
    function sync() {
      frame = 0;
      let step: Step;
      if (phase === "study") {
        if (learned) {
          setSaved(true);
          setHint(null);
          setPhase("read");
          return;
        }
        step = tab === "today" ? (hasTask ? "start" : "empty") : tab !== "vocab" ? "resume" :
          find("flip") ? "flip" : find("next") ? "next" : "rate";
      } else if (phase === "read") {
        if (tab === "reading") {
          if (find("close")) opened = true;
          else if (opened) {
            setHint(null);
            setPhase("live");
            return;
          }
          step = opened ? "close" : "lookup";
        } else step = tab === "today" ? (hasArticle ? "read" : "sample") : saved ? "back" : "resume";
      } else {
        step = tab === "speaking" ? (selected ? "finish" : "level") : tab === "today" ? "live" : "return";
      }
      const target = find(step);
      setHint(old => old?.target === target && old?.step === step ? old : target ? { step, target } : null);
      if (target) {
        clearTimeout(timer);
        timer = 0;
        setMissing(false);
      } else if (!timer) {
        // Wait for asynchronous page and article rendering before offering a fallback.
        timer = window.setTimeout(() => setMissing(true), 1600);
      }
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(sync); }
    function key(e: KeyboardEvent) {
      if (e.key === "Escape" && !find("close") && !document.querySelector("dialog[open], [aria-modal=true]")) setPhase("done");
    }
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "data-guide", "hidden", "inert"] });
    document.addEventListener("keydown", key);
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("keydown", key);
      window.removeEventListener("resize", schedule);
    };
  }, [phase, learned, tab, selected, hasTask, hasArticle, saved]);
  const restart = () => {
    setBaseline(new Set(studied.map(w => w.word)));
    setSaved(false);
    setBlocked(false);
    setSelected(false);
    setHint(null);
    setMissing(false);
    setPhase("study");
    document.querySelector<HTMLButtonElement>(".brand-header")?.click();
  };
  if(!preview&&phase==="done")return null;
  return createPortal(phase === "done" ?
    <button type="button" className={styles.restart} onClick={restart} aria-live="polite">
      <RotateCcw size={14}/>{blocked && tab === "speaking" ? "预览不开麦 · 重播引导" : "重播引导"}
    </button> :
    hint ? <Spotlight preview={preview} hint={hint} end={end} advance={advance} /> :
    missing ? <div className={styles.tip + " " + styles.fallback} role="region" aria-label="引导帮助">
      <header><span>上手引导</span><button onClick={end}>跳过引导</button></header>
      {phase === "live" ? <><strong>先自己说一句</strong><p>I can adapt to a new routine.</p>
        <button className="btn btn-accent" onClick={end}>完成引导</button></> :
        <><strong>{phase === "read" ? "试试点词查义" : "先用示例词练习"}</strong>
          <Practice key={phase} reading={phase === "read"} advance={advance} /></>}
    </div> : null, document.body);
}
