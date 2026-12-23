"use client";

import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Pause, Play, RotateCcw, SkipBack, SkipForward, Volume2, VolumeX } from "lucide-react";
import { opening } from "@/lib/grammar/relative-narration";
import tracks from "@/lib/grammar/relative-audio.json";
import { useRecording } from "./ClauseAudio";
import c from "./ClauseClass.module.css";
import s from "./ClauseOpening.module.css";

type Props = {title:string;relation:ReactNode;next:()=>void;busy:boolean;muted:boolean;mute:(value:boolean)=>void};
const {seconds,starts:t,file}=tracks.lesson;
const beats=opening.map(([id])=>t[id]);
const clock=(n:number)=>Math.floor(n/60)+":"+String(Math.floor(n%60)).padStart(2,"0");
const arrive={opacity:0,y:6};
const rest={opacity:1,y:0};

type Checkpoint={choose:(word:string)=>void;hint:string};
const stopAt=t.notice-.84;
function Blackboard({time,relation,title,checkpoint}:Pick<Props,"relation"|"title">&{time:number;checkpoint?:Checkpoint}){
  const index=beats.findLastIndex(at=>at<=time);
  const [id,,line]=opening[Math.max(index,0)];
  const compare=time>=t.refer;
  const replaced=time>=t.move-.96;
  const joined=time>=t.listenAgain-.7;
  const hidden=time>=t.hide+.46&&time<t.restore+.55;
  const highlight=time>=t.focus&&!hidden;
  const showFirst=time>=t.first;
  const describing=time>=t.girl&&!replaced;
  // Don't repeat a sentence in the subtitle when it is already on the board.
  const subtitle=["invite","listen","first","firstZh","second","secondZh","joined","joinedZh","main","whole"].includes(id)?"":line;
  return <>
    <div className={s.board}>
      {time<t.invite?<div className={s.cover}>
        <em lang="en">Relative clauses</em>
        <h1>{title.slice(0,2)}<span className={s.mark}>{title.slice(2)}</span></h1>
      </div>:!showFirst?<p key={id} className={s.invite}>{line}</p>:
        <div className={s.pair}>
          <motion.div className={s.row} initial={arrive} animate={rest} lang="en">
            {checkpoint?["I","met","a","girl"].map(word=><button key={word} className={s.pick}
              onClick={()=>checkpoint.choose(word)}>{word}{word==="girl"&&"."}</button>):<motion.span layout="position">I met a <span data-from="true"
              className={time>=t.girl&&!highlight&&!hidden?c.ink:undefined}>girl</span>{(!joined||hidden)&&"."}</motion.span>}
            {joined&&!hidden&&<motion.span layoutId="relative-tail" initial={arrive} animate={rest}
              className={highlight?c.ink:undefined}>who speaks French.</motion.span>}
          </motion.div>
          {!compare&&time>=t.firstZh&&<p>我遇到了一个女孩。</p>}
          {!joined&&<div className={s.second}>
            {time>=t.second&&<div className={s.row} lang="en">
              <motion.span layoutId="relative-tail" initial={arrive} animate={rest}>
                <span key={replaced?"who":"she"} data-to="true" className={compare?c.ink:undefined}>{replaced?"who":"She"}</span> speaks French{!replaced&&"."}
              </motion.span>
            </div>}
            {!compare&&time>=t.secondZh&&<p>她会说法语。</p>}
          </div>}
          {describing&&relation}
          {time>=t.joinedZh&&<p key={hidden?"short":"full"}>{hidden?"我遇到了一个女孩。":"我遇到了一个会说法语的女孩。"}</p>}
          {time>=t.rule&&!hidden&&<strong>定语从句<span/>修饰前面的名词 girl</strong>}
        </div>}
    </div>
    <div className={s.subtitle} aria-live="polite"><p key={id}>{checkpoint?checkpoint.hint||"She 指的是谁？点一下第一句里表示这个人的名词。":subtitle}</p></div>
  </>;
}

// Hide only during uninterrupted playback. Keep the layout and keyboard order intact.
function useQuietControls(started:boolean,playing:boolean,toggle:()=>void){
  const panel=useRef<HTMLDivElement>(null);
  const [idle,setIdle]=useState(false);
  const onSpace=useEffectEvent(toggle);
  useEffect(()=>{
    if(!started)return;
    const controls=panel.current!;
    let timeout:number;
    let pressing=false;
    const wake=()=>{
      window.clearTimeout(timeout);
      setIdle(false);
      if(playing&&!pressing)timeout=window.setTimeout(()=>setIdle(true),2300);
    };
    const down=(event:PointerEvent)=>{
      pressing=controls.contains(event.target as Node);
      wake();
    };
    const up=()=>{pressing=false;wake();};
    const move=(event:PointerEvent)=>{
      if(event.pointerType==="mouse"&&(event.movementX||event.movementY))wake();
    };
    const key=(event:KeyboardEvent)=>{
      wake();
      if(event.code!=="Space"||event.repeat||event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey)return;
      const target=event.target as HTMLElement;
      if(target!==document.body&&!target.contains(controls))return;
      event.preventDefault();
      onSpace();
    };
    const abort=new AbortController();
    const options={signal:abort.signal};
    window.addEventListener("pointermove",move,options);
    window.addEventListener("pointerdown",down,options);
    window.addEventListener("pointerup",up,options);
    window.addEventListener("pointercancel",up,options);
    window.addEventListener("keydown",key,options);
    controls.addEventListener("focusin",wake,options);
    if(playing)timeout=window.setTimeout(()=>setIdle(true),2300);
    return ()=>{
      abort.abort();
      window.clearTimeout(timeout);
      setIdle(false);
    };
  },[playing,started]);
  return {panel,quiet:playing&&idle};
}

export default function ClauseOpening({title,relation,next,busy,muted,mute}:Props){
  const player=useRecording(file);
  const reduced=useReducedMotion();
  const [started,start]=useState(false);
  const [time,update]=useState(0);
  const [question,ask]=useState(false);
  const [hint,tip]=useState("");
  const [answered,markAnswered]=useState(false);
  const resume=useRef(false);
  const end=time>=seconds;
  const check=(playing:boolean)=>{
    resume.current=playing;
    player.pause();
    player.seek(stopAt);
    update(stopAt);
    tip("");
    ask(true);
  };
  const choose=(word:string)=>{
    if(word==="I")return tip("I 是遇见女孩的人。再找找，被遇见的是谁？");
    if(word==="met")return tip("met 表示遇见。找一个表示人的名词。");
    if(word==="a")return tip("a 后面的词才说出了是谁。");
    markAnswered(true);
    ask(false);
    const at=word==="girl"?t.girl:t.notice;
    update(at);
    if(resume.current&&!failed)player.play(at);
    else player.seek(at);
  };
  const failed=player.status==="error";
  const go=(at:number)=>{
    if(!answered&&at>=stopAt&&at<seconds&&time<stopAt)return check(player.active);
    ask(false);
    if(at>=seconds)player.pause();
    else if(!failed)player.seek(at);
    update(at);
  };
  const begin=()=>{
    start(true);
    update(0);
    player.play(0);
  };
  const toggle=()=>question?undefined:end?begin():player.active?player.pause():player.play(time);
  const {panel,quiet}=useQuietControls(started,player.status==="playing"&&!end,toggle);
  const sound=<button onClick={()=>mute(!muted)} aria-label={muted?"开启声音":"静音"} title={muted?"开启声音":"静音"}>
    {muted?<VolumeX size={19}/>:<Volume2 size={19}/>}</button>;
  const label=failed?"重试音频":player.active?"暂停":"继续播放";
  return <div className={s.opening} data-started={started}>
    <audio {...player.events} muted={muted} preload="metadata"
      onTimeUpdate={e=>{
        const audio=e.currentTarget;
        if(question)return;
        if(!answered&&time<stopAt&&audio.currentTime>=stopAt&&!audio.paused){
          check(true);
          return;
        }
        if(!audio.error&&!audio.ended&&audio.currentTime<seconds){
          const at=Math.round(audio.currentTime*1000)/1000;
          update(old=>old>=seconds?old:at);
        }
      }} onEnded={()=>update(seconds)}/>
    <Blackboard title={title} relation={relation} time={time} checkpoint={question?{choose,hint}:undefined}/>
    {!started?<div className={s.start}>
      <button className="btn btn-accent" onClick={begin}><Play size={17} fill="currentColor"/>开始上课</button>
      {reduced&&<button className="btn btn-ghost" onClick={()=>start(true)}>逐句阅读</button>}
      <div className={s.meta}>{sound}{muted?"静音字幕":"双语讲解"} · {clock(seconds)}</div>
    </div>:<div className={s.transport} ref={panel} data-quiet={quiet}>
      {failed&&!end&&<p role="status">音频加载失败，可重试或用前后按钮阅读讲解。</p>}
      {question?<div className={c.controls}>{sound}
        <button className="btn btn-secondary" onClick={()=>choose("")}>看老师演示 <ArrowRight size={15}/></button>
      </div>:<>
      <div className={s.scrub}>
        <span>{clock(time)}</span>
        <input type="range" min={0} max={seconds} step=".001" value={time} aria-label="讲解进度"
          aria-valuetext={clock(time)} onChange={e=>go(Number(e.target.value))}
          onKeyDown={e=>{
            if(e.key!=="ArrowLeft"&&e.key!=="ArrowRight")return;
            e.preventDefault();
            go(Math.max(0,Math.min(seconds,time+(e.key==="ArrowLeft"?-5:5))));
          }}
          style={{backgroundSize:100*time/seconds+"% 3px,100% 3px"}}/>
        <span>{clock(seconds)}</span>
      </div>
      <div className={s.actions}>
        <div>{sound}{!end&&<button title="从头播放" aria-label="从头播放" onClick={begin}><RotateCcw size={17}/></button>}</div>
        <div>
          <button aria-label="上一句" title="上一句" onClick={()=>go(beats.filter(t=>t<time-.35).at(-1)??0)}><SkipBack size={17}/></button>
          <button className={s.play} aria-keyshortcuts="Space" aria-label={end?"重播":label} title={end?"重播":label}
            onClick={toggle}>
            {end||failed?<RotateCcw size={18}/>:player.active?<Pause size={18}/>:<Play size={18} fill="currentColor"/>}
          </button>
          <button aria-label="下一句" title="下一句" disabled={end} onClick={()=>go(beats.find(t=>t>time+.05)??seconds)}><SkipForward size={17}/></button>
        </div>
        {end?<button disabled={busy} className="btn btn-accent" onClick={next}>跟着拆一句 <ArrowRight size={15}/></button>:
          <button className={s.skip} onClick={()=>go(seconds)}>跳过演示 <ArrowRight size={15}/></button>}
      </div>
      {answered&&time>=t.refer&&time<t.question&&<button className={s.retry} onClick={()=>check(player.active)}>再试一次</button>}
      </>}
      {player.status==="loading"&&<small role="status">正在加载音频…</small>}
    </div>}
  </div>;
}
