"use client";

import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { ArrowRight, Pause, Play, RotateCcw, SkipBack, SkipForward, Volume2, VolumeX } from "lucide-react";
import { useRecording } from "./ClauseAudio";
import type {CheckpointId} from "@/lib/grammar/relative";
import s from "./ClauseOpening.module.css";

type Stop={step:CheckpointId;at:number;openAt:number;resume:number;label:string;review:number;continues?:boolean};
type Track={file:string;seconds:number;beats:number[];checkpoints:Stop[]};
export type LessonControls={
  muted:boolean;mute:(value:boolean)=>void;busy:boolean;next:()=>void;
  answered:CheckpointId[];remember:(step:CheckpointId)=>void;
};
type Props=LessonControls & {
  section:{index:number;title:string};
  track:Track;initial?:number;cover?:boolean;overview?:string;goal?:string;autoNext?:boolean;nextLabel:string;
  board:(time:number,playing:boolean,pause:()=>void)=>ReactNode;
  question:(step:CheckpointId,done:(resumeAt?:number)=>void,replay:(from?:number)=>void,finishPrompt:()=>void)=>ReactNode;
};
function QuestionSlot({render,step,done,replay,finishPrompt}:{render:Props["question"];step:CheckpointId;done:(at?:number)=>void;replay:(from?:number)=>void;finishPrompt:()=>void}){
  return <>{render(step,done,replay,finishPrompt)}</>;
}
const clock=(n:number)=>Math.floor(n/60)+":"+String(Math.floor(n%60)).padStart(2,"0");
// A range thumb travels between its two inset centres, not edge to edge.
function trackPosition(fraction:number){
  return `calc(${fraction*100}% + ${1-2*fraction} * var(--thumb-radius))`;
}

export function useQuietControls(started:boolean,playing:boolean,toggle:()=>void){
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


// Each chapter has one recording. Seeking only moves the playhead.
// Only natural playback and explicit checkpoint buttons open an interaction.
export default function ClauseGuided({section,track,initial=0,cover=false,overview,goal,autoNext=false,nextLabel,board,question,
  muted,mute,busy,next,answered,remember}:Props){
  const {file,seconds,beats,checkpoints}=track;
  const player=useRecording(file);
  const reduced=useReducedMotion();
  const [started,start]=useState(!cover);
  const [time,update]=useState(initial);
  const [stop,ask]=useState<Stop|null>(null);
  const [review,setReview]=useState<Stop|null>(null);
  const beforeReview=review&&checkpoints[checkpoints.indexOf(review)-1];
  const [ended,finish]=useState(false);
  const position=useRef(initial);
  const autoResume=useRef(true);
  const failed=player.status==="error";
  const move=(at:number)=>{position.current=at;update(at);};
  const begin=useEffectEvent(()=>{
    if(cover)return;
    if(document.hidden)player.seek(initial);
    else player.play(initial);
  });
  useEffect(()=>{begin();},[]);

  function go(at:number,play=player.active,returnTo:Stop|null=null){
    const target=Math.max(0,Math.min(seconds,Math.round(at*1000)/1000));
    ask(null);
    setReview(returnTo);
    finish(target>=seconds);
    move(target);
    if(target>=seconds||!play)player.pause();
    if(play&&target<seconds)player.play(target);
    else player.seek(target);
  }
  function hold(item:Stop){
    player.pause();
    player.seek(item.at);
    move(item.at);
  }
  function check(item:Stop,resume:boolean){
    if(stop===item)return;
    autoResume.current=resume;
    hold(item);
    finish(false);
    setReview(null);
    ask(item);
  }
  // During a review, return to the requested blank even if it was previously solved.
  // Normal playback only pauses on new questions. Scrubbing cancels a review.
  function shouldAsk(item:Stop){
    return review?item.step===review.step:!answered.includes(item.step);
  }
  function onTime(audio:HTMLAudioElement){
    if(ended||audio.error||audio.seeking||audio.ended)return;
    // Browsers round media seeks. Match the millisecond precision of the cue sheet.
    const at=Math.round(audio.currentTime*1000)/1000;
    // The same question stays mounted while its instructions play and after the pause.
    if(!audio.paused){
      // Replaying the second half of a linked question needs the example,
      // then its own prompt. Jump during the quiet tail before the first prompt.
      if(!stop&&review&&beforeReview?.continues&&at>=beforeReview.openAt-.32&&at<review.openAt){
        autoResume.current=true;
        setReview(null);
        ask(review);
        move(review.openAt);
        player.play(review.openAt);
        return;
      }
      const hit=stop??checkpoints.find(c=>at>=c.openAt&&(position.current<c.at||at<c.at)&&shouldAsk(c));
      if(hit){
        if(!stop){
          autoResume.current=true;
          setReview(null);
          ask(hit);
        }
        if(at>=hit.at){
          hold(hit);
          return;
        }
      }
    }else if(stop)return;
    move(at);
  }
  function done(at?:number){
    if(!stop)return;
    if(!answered.includes(stop.step))remember(stop.step);
    const play=autoResume.current&&!document.hidden&&!failed;
    // Keep the next blank live through the spoken bridge. Both markers still
    // work independently, including when reopening a previously solved pair.
    const follow=stop.continues&&checkpoints[checkpoints.indexOf(stop)+1];
    if(follow){
      ask(follow);
      setReview(null);
      if(play){move(stop.resume);player.play(stop.resume);}
      else hold(follow);
      return;
    }
    go(at??stop.resume,play);
  }
  function replay(from?:number){
    if(!stop)return;
    go(from??stop.review,true,stop);
  }
  function toggle(){
    if(stop)return;
    if(ended)go(0,true);
    else if(player.active)player.pause();
    else player.play(time);
  }
  const {panel,quiet}=useQuietControls(started,player.status==="playing"&&!stop&&!ended,toggle);
  const sound=<button onClick={()=>mute(!muted)} aria-label={muted?"开启声音":"静音"} title={muted?"开启声音":"静音"}>
    {muted?<VolumeX size={19}/>:<Volume2 size={19}/>}</button>;
  const label=ended?"重播":failed?"重试音频":player.active?"暂停":"继续播放";
  function step(forward:boolean){
    const at=forward?beats.find(t=>t>time+.05)??seconds:beats.filter(t=>t<time-.35).at(-1)??0;
    const hit=checkpoints.find(c=>time<c.at&&at>=c.openAt&&shouldAsk(c));
    if(forward&&review&&beforeReview?.continues&&at>=beforeReview.openAt)check(review,player.active);
    else if(forward&&hit)check(hit,player.active);
    else go(at,player.active,review);
  }
  return <div className={s.opening} data-started={started}>
    <audio {...player.events} muted={muted} preload="metadata" onTimeUpdate={e=>onTime(e.currentTarget)}
      onEnded={e=>{
        if(stop||ended||!e.currentTarget.ended)return;
        move(seconds);finish(true);
        if(autoNext&&!busy)next();
      }}/>
    {/* Keep one heading mounted while the example switches to a question and back. */}
    <h2 className={s.sectionTitle}>
      <span aria-hidden="true">{String(section.index+1).padStart(2,"0")}</span>{section.title}
    </h2>
    {stop?<QuestionSlot key={stop.step} render={question} step={stop.step} done={done} replay={replay}
      finishPrompt={()=>player.finishPrompt(()=>hold(stop))}/>:board(time,player.active,player.pause)}
    {!started?<div className={s.start}>
      <p className={s.goal}>{goal??"学会找出从句修饰的名词，读懂长句的主干。"}</p>
      <button className="btn btn-accent" onClick={()=>{start(true);go(0,true);}}><Play size={17} fill="currentColor"/>开始上课</button>
      {reduced&&<button className="btn btn-ghost" onClick={()=>start(true)}>逐句阅读</button>}
      <div className={s.meta}>{sound}{muted?"静音 · ":""}{overview}</div>
    </div>:<div className={s.transport} ref={panel} data-quiet={quiet} data-question={!!stop}>
      {failed&&!ended&&<p role="status">音频加载失败，可重试或用前后按钮阅读讲解。</p>}
      <div className={s.scrub}>
        <span>{clock(time)}</span>
        <div className={s.timeline}>
          <input type="range" min={0} max={seconds} step=".001" value={time} aria-label="讲解进度"
            aria-valuetext={clock(time)} onChange={e=>go(Number(e.target.value))}
            onKeyDown={e=>{
              if(e.key!=="ArrowLeft"&&e.key!=="ArrowRight")return;
              e.preventDefault();go(time+(e.key==="ArrowLeft"?-5:5));
            }} style={{backgroundSize:trackPosition(time/seconds)+" 3px,100% 3px"}}/>
          {checkpoints.map(item=><button key={item.step} className={s.node}
            style={{left:trackPosition(item.at/seconds)}} aria-label={"互动 · "+item.label}
            data-done={answered.includes(item.step)} aria-current={stop===item?"step":undefined}
            onClick={()=>check(item,stop?autoResume.current:player.active)}>
              <span style={{transform:`translateX(${-100*item.at/seconds}%)`}}>{clock(item.at)} · {item.label}</span>
            </button>)}
        </div>
        <span>{clock(seconds)}</span>
      </div>
      {!stop&&<div className={s.actions}>
        <div>{sound}{!ended&&<button title="从头播放" aria-label="从头播放" onClick={()=>go(0,true)}><RotateCcw size={17}/></button>}</div>
        <div>
          <button aria-label="上一句" title="上一句" onClick={()=>step(false)}><SkipBack size={17}/></button>
          <button className={s.play} aria-keyshortcuts="Space" aria-label={label} title={label} onClick={toggle}>
            {ended||failed?<RotateCcw size={18}/>:player.active?<Pause size={18}/>:<Play size={18} fill="currentColor"/>}
          </button>
          <button aria-label="下一句" title="下一句" disabled={ended} onClick={()=>step(true)}><SkipForward size={17}/></button>
        </div>
        {ended?<button disabled={busy} className="btn btn-accent" onClick={next}>{nextLabel} <ArrowRight size={15}/></button>:
          <button className={s.skip} onClick={()=>go(seconds,false)}>跳过讲解 <ArrowRight size={15}/></button>}
      </div>}
      {player.status==="loading"&&<small role="status">正在加载音频…</small>}
    </div>}
  </div>;
}
