"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight, AudioLines, BookMarked, BookOpen, CalendarDays, Check,
  ChevronDown, ChevronRight, Flame, RotateCw, Search, Volume2,
} from "lucide-react";
import { speakEnglish } from "@/lib/speech";
import type { DashboardData, VocabWord } from "@/lib/types";
import { VerbaAnimatedNumber } from "./ui/VerbaMotion";
import styles from "./DailyOverview.module.css";

interface DailyOverviewProps {
  data: DashboardData | null;
  loading: boolean;
  failed: boolean;
  retry: () => void;
  name?: string;
  accent: "en-GB" | "en-US";
  onVocab: (launch: "quick" | "books") => void;
  onArticle: (id: number) => void;
  onSpeaking: () => void;
  onLive: () => void;
  onGenerateTodayArticle: (words: string[]) => void;
  onInspectWord: (word: VocabWord) => void;
}

const ease = [0.22, 1, 0.36, 1] as const;
const dateFormat = new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric" });

// The dashboard stays mounted across tabs. Only the first confirmed plan plays the full entrance.
function entrance(reduced: boolean, delay: number, distance = 6) {
  return {
    initial: reduced ? false as const : { opacity: 0, y: distance },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduced ? 0 : 0.32, ease, delay: reduced ? 0 : delay },
  };
}

const silk = Array.from({ length: 33 }, (_, i) => (
  <path key={i} d={`M-30 ${100+i*2.3} C165 ${46+i*5.2} 140 ${279-i*2} 310 ${186+i*.8} S495 ${35+i*4.9} 638 ${136-i*1.9}`}
    opacity={.09 + .13 * Math.sin(i / 32 * Math.PI)} />
));

const wave = Array.from({ length: 61 }, (_, i) => {
  const x = 4.8 * i;
  const bell = (center: number, width: number) => Math.exp(-(((x - center) / width) ** 2));
  const height = 4 + (.36 + .64 * Math.abs(Math.sin(i * 9.2 + .5))) *
    (46 * bell(72,22) + 143 * bell(134,28) + 87 * bell(194,21) + 33 * bell(246,15));
  return <rect key={i} x={x} y={92 + Math.sin(x / 38) * 9 - height / 2} width="2.7"
    height={height} rx="1.35" opacity={.16 + .81 * bell(140,92)}
    fill={`hsl(${150 + 17 * Math.sin(i / 8)} 80% ${35 + 12 * Math.cos(i / 7)}%)`}
    style={{ "--peak": 1 + .24 * Math.sin(i / 2), transitionDelay: i * 2 + "ms" } as CSSProperties} />;
});

function BrandArt({ reduced }: { reduced: boolean }) {
  return (
    <div className={styles.art} aria-hidden="true">
      <motion.svg viewBox="0 0 600 300" fill="none" stroke="#28b686" strokeWidth=".7"
        initial={reduced ? false : { opacity: 0, x: -18, scaleY: .68 }}
        animate={{ opacity: 1, x: 0, scaleY: 1 }}
        transition={{ duration: reduced ? 0 : .56, ease }}>
        {silk}
      </motion.svg>
      <motion.div className={styles.mark}
        initial={reduced ? false : { opacity: 0, scale: .94, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : .45, ease, delay: reduced ? 0 : .035 }}>
        <Image src="/brand/glass-v.svg" alt="" width={216} height={225} unoptimized loading="eager" />
        {!reduced && <motion.span className={styles.polish}
          initial={{ backgroundPositionX: "110%" }}
          animate={{ backgroundPositionX: "-10%" }}
          transition={{ duration: .64, delay: .09, ease: [.35, 0, .25, 1] }} />}
      </motion.div>
    </div>
  );
}

function Progress({ label, count, goal, reduced, free }: {
  label: string; count: number; goal: number; reduced: boolean; free?: boolean;
}) {
  return <div className={styles.metric}>
    <div>{label}<span><strong><VerbaAnimatedNumber value={count} /></strong>
      {free ? " 词 · 自由学习" : goal ? ` / ${goal}` : " 词"}
    </span></div>
    <div className={styles.track}>
      <motion.div initial={reduced ? false : { scaleX: 0 }}
        animate={{ scaleX: free || !goal ? 0 : Math.min(count / goal, 1) }}
        transition={{ duration: reduced ? 0 : .42, ease }} />
    </div>
  </div>;
}

function HomeContent({ data, name, accent, onVocab, onLive, onGenerateTodayArticle, onInspectWord,
  onArticle, onSpeaking }: DailyOverviewProps & { data: DashboardData }) {
  const reduced = !!useReducedMotion();
  const [wordsOpen, setWordsOpen] = useState(false);
  const [weekOpen, setWeekOpen] = useState(false);
  const { plan: p, todayTargetWords: words, latestArticle: article } = data;
  const hour = new Date().getHours();
  const date = new Date(data.today + "T12:00:00");
  const greeting = hour < 6 ? "夜深了" : hour < 11 ? "早上好" : hour < 14 ? "中午好" : hour < 18 ? "下午好" : "晚上好";
  const pending = !!(p.queue.review.length || p.retry.length || p.queue.learn.length);
  const reviews = Math.max(0, p.cap - p.review);
  const fresh = Math.max(0, p.target - p.learn);
  const remaining = [
    reviews && `复习 ${reviews} 个词`,
    p.retry.length && `重试 ${p.retry.length} 个词`,
    fresh && `学习 ${fresh} 个新词`,
  ].filter(Boolean).join("，");
  const book = data.activeWordbook?.name;
  const read = () => onGenerateTodayArticle(words.map(w => w.word));
  const books = () => onVocab("books");
  const canRead = p.complete && words.length > 0;
  const action = pending ? (p.learn || p.review ? "继续学习" : "开始学习") : canRead ? "去读短文" : "选择词书";
  const intro = pending
    ? remaining ? `今天还需${remaining}。` : "自由学习中，按自己的节奏继续。"
    : canRead ? "今天的单词学完了，试着在语境里用一用。" : "暂无可学新词，换一本词书继续吧。";

  return <>
    <motion.header className={styles.top} {...entrance(reduced, 0, 3)}>
      <div><CalendarDays size={16} />{dateFormat.format(date)}<span>星期{"日一二三四五六"[date.getDay()]}</span></div>
      <div className={styles.streak}>
        {p.checked && <span><Check size={15} />已打卡</span>}
        {data.streakDays > 0 && <><Flame size={18} />连续学习 <b>{data.streakDays}</b> 天</>}
      </div>
    </motion.header>
    <section className={styles.hero}>
      <BrandArt reduced={reduced} />
      <motion.h1 {...entrance(reduced, .025, 8)}>{greeting}{name && `，${name}`}</motion.h1>
      <motion.p className={styles.intro} {...entrance(reduced, .055)}>{intro}</motion.p>
      <motion.div className={styles.stats} {...entrance(reduced, .08)}>
        <Progress label="复习" count={p.review} goal={p.cap} reduced={reduced} />
        <Progress label="新词" count={p.learn} goal={p.target} reduced={reduced} free={p.free} />
      </motion.div>
      <motion.div className={styles.actions} {...entrance(reduced, .105)}>
        <button type="button" id="btn-quick-vocab" className="btn btn-accent"
          onClick={pending ? () => onVocab("quick") : canRead ? read : books}>
          {action}<ArrowRight size={18} />
        </button>
        {(pending || canRead) && <button type="button" className={styles.book} onClick={books} title={book}>
          <BookMarked size={16} /><span>{book || "选择词书"}</span><ChevronRight size={14} />
        </button>}
      </motion.div>
    </section>
    <motion.section className={styles.section} {...entrance(reduced, .135, 9)}>
      <div className={styles.head}>
        <h2>把单词用起来</h2>
        {!!words.length && <button className={styles.link} type="button" aria-expanded={wordsOpen}
          aria-controls="home-targets" onClick={() => setWordsOpen(!wordsOpen)}>
          推荐词汇 · {words.length} 词 <ChevronDown size={15} />
        </button>}
      </div>
      <div className={styles.fold} id="home-targets" inert={!wordsOpen} data-open={wordsOpen && !!words.length}>
        <div><div className={styles.words}>
          {words.map(w => <div key={w.id}>
            <button type="button" onClick={() => onInspectWord(w)}>{w.word}</button>
            <button type="button" aria-label={`朗读 ${w.word}`} onClick={() => speakEnglish(w.word, { accent })}><Volume2 size={15} /></button>
          </div>)}
        </div></div>
      </div>
      <div className={styles.features}>
        <button type="button" className={styles.feature} onClick={read} id="btn-home-generate-article">
          <strong>语境阅读</strong><small>{words.length ? "在短文里理解单词的用法" : "选择话题，读一篇英语短文"}</small>
          <span className={styles.go}>准备短文 <ArrowRight size={16} /></span>
          <span className={styles.paper} aria-hidden="true"><em>A fresh start</em><br/>It takes time to<br/>
            <mark>adapt</mark> to a new<br/>routine. At first,<br/>even a small change</span>
        </button>
        <button type="button" className={styles.feature + " " + styles.live} onClick={onLive} id="btn-home-start-speaking">
          <strong>Live 实时对话</strong><small>{words.length ? "用这些词，聊聊你的生活" : "挑一个场景，开口聊几句"}</small>
          <span className={styles.go}>去练口语 <ArrowRight size={16} /></span>
          <svg className={styles.wave} viewBox="0 0 280 180" aria-hidden="true">{wave}</svg>
        </button>
      </div>
      {!data.hasConfiguredProvider && <p className={styles.notice}>智能服务暂未配置，仍可学习单词和阅读已有文章。</p>}
    </motion.section>
    <motion.section className={styles.section} {...entrance(reduced, .165)}>
      <div className={styles.head}>
        <h2>学习足迹</h2>
        <button className={styles.link} type="button" aria-expanded={weekOpen} aria-controls="home-week"
          onClick={() => setWeekOpen(!weekOpen)}>近 7 天 <ChevronDown size={15} /></button>
      </div>
      <div className={styles.fold} id="home-week" inert={!weekOpen} data-open={weekOpen}>
        <div><div className={styles.week}>
          {data.weeklyActivity.map(day => <div key={day.date}><b>{day.label}</b><span>{day.words} 词</span>
            <span>口语 {day.speaking} 轮</span><span>解析 {day.sentences} 句</span></div>)}
        </div></div>
      </div>
      {article && <button type="button" data-guide="article" className={styles.entry} onClick={() => onArticle(article.id)}>
        <span className={styles.tile}><BookOpen size={19} /></span>
        <span><strong>{article.title}</strong><small>最近添加 · 打开阅读</small></span><ChevronRight size={17} />
      </button>}
      {!!data.speakingSessionsCount && <button type="button" className={styles.entry} onClick={onSpeaking}>
        <span className={styles.tile}><AudioLines size={19} /></span>
        <span><strong>口语练习</strong><small>今天对话 {data.todaySpeakingTurns} 轮 · 共 {data.speakingSessionsCount} 个会话</small></span><ChevronRight size={17} />
      </button>}
      {!article && !data.speakingSessionsCount && <p className={styles.notice}>
        {p.studied.length ? `今天已学 ${p.learn} 个新词，复习 ${p.review} 个词。` : "开始学习后，可以在这里回顾最近的练习。"}
      </p>}
    </motion.section>
  </>;
}

export function DailyOverview(props: DailyOverviewProps) {
  const { data, loading, failed, retry } = props;
  return (
    <div className={styles.page}>
      <div className={styles.mobile}>
        <Image src="/brand/wordmark.svg" alt="Verba" width={96} height={25} unoptimized />
        <button type="button" aria-label="查词" onClick={() => window.dispatchEvent(new Event("verba:open-dict"))}>
          <Search size={19} />
        </button>
      </div>
      {failed && <div className={styles.error} role="alert">
        {data ? "更新失败，暂时显示上次的学习记录。" : "暂时无法加载学习记录。"}
        <button type="button" disabled={loading} onClick={retry}><RotateCw size={15} />{loading ? "重试中…" : "重试"}</button>
      </div>}
      {data ? <HomeContent {...props} data={data} /> : loading && (
        <div className={styles.skeleton} role="status" aria-label="加载学习记录">
          <div className="shimmer" /><div className="shimmer" /><div className="shimmer" />
          <div className="shimmer" /><div className="shimmer" />
        </div>
      )}
    </div>
  );
}
