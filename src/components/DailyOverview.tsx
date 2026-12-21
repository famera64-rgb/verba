"use client";

import BrandLogo from "./BrandLogo";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight, AudioLines, BookMarked, BookOpen, CalendarDays, Check,
  ChevronDown, ChevronRight, Flame, RotateCw, Search,
} from "lucide-react";
import { ExamplePlay, highlightWordInSentence } from "./WordUsage";
import { coreGloss } from "./TeachingGloss";
import { exampleTarget } from "@/lib/word-match";
import { suggestedLiveWords } from "@/lib/learning-content";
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
  rate:number;
  onVocab: (launch: "quick" | "books") => void;
  onArticle: (id: number) => void;
  onSpeaking: () => void;
  onLive: () => void;
  onGenerateTodayArticle: (words: string[]) => void;
  onInspectWord: (word: VocabWord, trigger:HTMLButtonElement) => void;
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

const readingLines = [[28,14,21,18], [16,27,11,24,9], [21,11,30,19], [13,23,18]];

function ReadingArt({example,word,preview,reduced}:{
  example:DashboardData["homeExample"]; word?:string; preview?:string; reduced:boolean;
}){
  const target=example && exampleTarget(example.word,example.senseId);
  const text=preview || target || word;
  const line=(index:number)=><motion.span key={index} className={styles.line}
    initial={reduced?false:{scaleX:0,opacity:0}} animate={{scaleX:1,opacity:1}}
    transition={{duration:reduced?0:.38,delay:reduced?0:.18+index*.05,ease}}>
    {readingLines[index].map((width,i)=><i key={i} style={{width:width+"%"}}/>)}
  </motion.span>;
  return <span className={styles.readingArt} aria-hidden="true" lang="en">
    {line(0)}{line(1)}
    <span className={styles.readingText}>
      <span className={styles.excerpt} key={preview??""}>
        {preview?<mark>{preview}</mark>:example && target && example.en.length<=46
          ? highlightWordInSentence(example.en,target,true)
          :text?<mark>{text}</mark>:<i/>}
      </span>
    </span>
    {line(2)}{line(3)}
  </span>;
}

function HomeContent({ data, name, accent, rate, onVocab, onLive, onGenerateTodayArticle, onInspectWord,
  onArticle, onSpeaking }: DailyOverviewProps & { data: DashboardData }) {
  const reduced = !!useReducedMotion();
  const [wordsOpen, setWordsOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>();
  const [hoverDate, setHoverDate] = useState<string>();
  const { plan: p, todayTargetWords: words, latestArticle: article } = data;
  const selected=data.weeklyActivity.find(d=>d.date===(hoverDate??selectedDate))??data.weeklyActivity.at(-1);
  const example=words.some(w=>w.word===data.homeExample?.word)?data.homeExample:undefined;
  const liveWords=suggestedLiveWords(words);
  const [pointed,setPointed]=useState<string>();
  const [focused,setFocused]=useState<string>();
  const preview=words.find(w=>w.word===(pointed??focused))?.word;
  const highlighted=preview??example?.word??words[0]?.word;
  const pulseWord=preview && liveWords.includes(preview) && !reduced ? preview : undefined;
  const waveRef=useRef<SVGSVGElement>(null);
  useEffect(()=>{
    if(!pulseWord)return;
    const pulse=waveRef.current?.animate(
      [{transform:"scaleY(1)"},{transform:"scaleY(1.15)",offset:.35},{transform:"scaleY(1)"}],
      {duration:460,easing:"ease-in-out"}
    );
    return ()=>pulse?.cancel();
  },[pulseWord]);
  const articleId=example?.articleId;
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

  function wordEntry(w:VocabWord){
    return <div key={w.id} className={styles.word} data-highlighted={highlighted===w.word}
      onPointerEnter={e=>{if(e.pointerType!=="touch")setPointed(w.word)}}
      onPointerLeave={()=>setPointed(undefined)}
      onFocus={e=>{if(e.target.matches(":focus-visible"))setFocused(w.word)}}
      onBlur={()=>setFocused(undefined)}>
      <div className={styles.pronunciation}>
        <button type="button" className={styles.term} aria-haspopup="dialog"
          onClick={event=>onInspectWord(w,event.currentTarget)}>
          <span lang="en">{w.word}</span>
        </button>
        <ExamplePlay text={w.word} label={"朗读 "+w.word} accent={accent} rate={rate}/>
      </div>
      <span className={styles.gloss} aria-hidden={!wordsOpen}><span>{coreGloss(w)}</span></span>
    </div>;
  }

  return <>
    <motion.header className={styles.top} {...entrance(reduced, 0, 3)}>
      <div><CalendarDays size={16} />{dateFormat.format(date)}<span>星期{"日一二三四五六"[date.getDay()]}</span></div>
      <div className={styles.streak}>
        {p.checked && <span><Check size={15} />已打卡</span>}
        {data.streakDays > 0 && <><Flame size={18} />连续学习 <b>{data.streakDays}</b> 天</>}
      </div>
    </motion.header>
    <section className={styles.hero}>
      <div className={styles.task}>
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
      </div>
      {!!words.length && <motion.div className={styles.targets} data-open={wordsOpen}
        {...entrance(reduced,.115,6)}>
        <div className={styles.targetHead}>
          <h2>{p.studied.length?"今日练习词":"今日待学词"}<span>{words.length}</span></h2>
          <button className={styles.link} type="button" aria-expanded={wordsOpen}
            aria-controls="home-targets" onClick={()=>setWordsOpen(v=>!v)}>
            {wordsOpen?"隐藏释义":"显示释义"} <ChevronDown size={15} />
          </button>
        </div>
        <div id="home-targets" className={styles.words}>{words.map(wordEntry)}</div>
      </motion.div>}
    </section>
    <motion.section className={styles.section} {...entrance(reduced, .135, 9)}>
      <div className={styles.head}>
        <h2>把单词用起来</h2>
      </div>
      <div className={styles.features}>
        <button type="button" className={styles.feature} id="btn-home-generate-article"
          title={example && example.en.length>46 ? example.en : undefined}
          onClick={articleId ? ()=>onArticle(articleId) : read}>
          <strong>语境阅读</strong>
          <small>{articleId?"在原文中重温用法":words.length?"在短文中理解这些词":"选择话题，读一篇短文"}</small>
          <span className={styles.go}>{articleId?"打开原文":"准备短文"} <ArrowRight size={15} /></span>
          <ReadingArt example={example} word={words[0]?.word} preview={preview} reduced={reduced}/>
          {example&&<span className={styles.source}>{example.en}</span>}
        </button>
        <button type="button" className={styles.feature + " " + styles.live} onClick={onLive} id="btn-home-start-speaking">
          <strong><span lang="en">Live</span> 实时对话</strong>
          <small>{liveWords.length?"用 "+liveWords.length+" 个词聊聊你的生活":"挑一个场景，开口聊几句"}</small>
          <span className={styles.go}>去练口语 <ArrowRight size={15} /></span>
          <svg ref={waveRef} className={styles.wave} viewBox="0 0 280 180" aria-hidden="true">{wave}</svg>
        </button>
      </div>
      {!data.hasConfiguredProvider && <p className={styles.notice}>智能服务暂未配置，仍可学习单词和阅读已有文章。</p>}
    </motion.section>
    <motion.section className={styles.section} {...entrance(reduced, .165)}>
      <div className={styles.head}>
        <h2>学习足迹</h2>
        <span className={styles.period}>近 7 天</span>
      </div>
      <div className={styles.week} onMouseLeave={()=>setHoverDate(undefined)}>
        {data.weeklyActivity.map(day=>{
          const active=!!(day.words||day.articles||day.speaking||day.sentences);
          return <button key={day.date} type="button" data-active={active}
            aria-pressed={day.date===selected?.date} aria-label={day.label+"，"+(active?"有学习记录":"暂无记录")}
            onMouseEnter={()=>setHoverDate(day.date)} onFocus={()=>setSelectedDate(day.date)}
            onClick={()=>{setHoverDate(undefined);setSelectedDate(day.date)}}>
            <i/>{day.label}
          </button>
        })}
      </div>
      {selected && <p className={styles.summary} aria-live="polite">{selected.label}　{
        selected.words||selected.articles||selected.speaking||selected.sentences
        ? ["单词 "+selected.words+" 个","新增文章 "+selected.articles+" 篇","口语 "+selected.speaking+" 轮",
          selected.sentences?"语法解析 "+selected.sentences+" 句":""].filter(Boolean).join("　·　")
        :"暂无学习记录"
      }</p>}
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
        <BrandLogo compact />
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
