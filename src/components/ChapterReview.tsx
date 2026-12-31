"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { useRouter } from "next/navigation";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, ChevronRight, Pause, Play, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import type { CourseRow } from "@/lib/grammar/engine";
import tracks from "@/lib/grammar/first-review.json";
import { classrooms } from "./grammarClassrooms";
import { useRecording } from "./ClauseAudio";
import { useQuietControls } from "./ClauseGuided";
import s from "./ChapterReview.module.css";

export type ChapterReviewProps={
  rows?:CourseRow[];
  resultsOnly?:boolean;
  nextChapter?:{title:string;open:()=>void};
  busy?:boolean;
  retry?:ReactNode;
  exit?:()=>void;
  revisit?:(id:string,question:number)=>void;
};
const tasks=[
  {prompt:"当面问 Ben，他打不打网球？",choices:[
    ["Does Ben play tennis?","这句适合向别人打听 Ben。当面问他，用「你」。"],
    ["Do you play tennis?",""]]},
  {prompt:"把第二句改成「Ben 不打网球」。",choices:[
    ["does not play",""],
    ["does not plays","有了 does，后面的动词要用原形。"],
    ["do not play","这里的主语是 Ben，想想 he 搭配 do 还是 does。"]]},
  {prompt:"补上「他打篮球」。",choices:[
    ["play","Ben 说的是 I，现在你用 He 来介绍他，动词也要跟着变。"],
    ["plays",""]]},
];
const parts=[["He","主语"],["plays","动词"],["basketball","宾语"]];
const skills=[
  ["介绍身份","Ben is a student."],["当面提问","Do you play tennis?"],["简短回答","No, I don’t."],
  ["表达否定","Ben does not play tennis."],["描述习惯","He plays basketball."],
];
const labels=["当面提问","改为否定","第三人称","整句核对"];
const enter={opacity:0,y:7};
const show={opacity:1,y:0};

// A small two-colour spot illustration for the sports column.
function SportsPrint({confirmed}:{confirmed:boolean}){
  return <svg className={s.print} viewBox="0 0 220 148" fill="none" aria-hidden="true">
    <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <path d="M5 97 Q26 39 51 65 T88 98 T144 40" strokeDasharray="4 6"/>
      <path d="M64 127h135m-146 0h5m118 6h17" opacity=".45"/>
      <ellipse cx="145" cy="122" rx="51" ry="4" fill="#dcece0" stroke="none"/>
      <motion.g animate={{rotate:confirmed?18:-14,y:confirmed?0:-6}} transition={{duration:.65,ease:"easeOut"}}>
        <circle cx="144" cy="74" r="46" fill={confirmed?"#bde8c9":"#e1f3bd"} strokeWidth="2.5"/>
        <AnimatePresence mode="wait">
          {confirmed?<motion.g key="basket" initial={{opacity:0}} animate={{opacity:1}} strokeWidth="2">
            <path d="M98 74h92M144 28v92M113 40c27 16 27 52 0 68m62-68c-27 16-27 52 0 68"/>
          </motion.g>:<motion.g key="tennis" exit={{opacity:0}} strokeWidth="5" stroke="#fff">
            <path d="M111 46c25 5 27 45 0 55m66-55c-25 5-27 45 0 55"/>
          </motion.g>}
        </AnimatePresence>
      </motion.g>
      <path d="m188 26 11-13m-6 23 18-5m-34-10 2-10" strokeWidth="2.5"/>
    </g>
  </svg>;
}

function Draft({step,cue,part}:{step:number;cue:string;part:number}){
  const corrected=step>=2,final=step===3;
  const reduced=useReducedMotion();
  const showLast=final||cue==="sport";
  return <article className={s.paper} aria-label="班刊运动专栏">
    <div className={s.mast}><b lang="en">The Class Post</b><span>运动专栏　/　{final?"定稿":"校样"}</span></div>
    <div className={s.copy} lang="en">
      <p>Ben is a student.</p>
      <p>Ben <span className={s.edit}>
        <span className={s.old} data-strike={cue==="check"||corrected} data-hidden={corrected} aria-hidden={corrected}>plays</span>
        {corrected&&<motion.span initial={{opacity:0,y:4}} animate={show} transition={{delay:reduced?0:.32,duration:.3}}
          data-focus={cue==="negative"}>does not play</motion.span>}
      </span>{" "}<motion.span layout={reduced?false:"position"} className={s.ballWord}>tennis.</motion.span></p>
      <p className={s.last}>
        {showLast&&parts.map(([word,label],i)=><motion.span key={word} initial={enter} animate={show}
          data-focus={(cue==="ready"&&i===1)||(cue!=="end"&&i===part)}>
          {i===1?<span className={s.slot} data-filled={final}>
            {final&&<motion.span initial={enter} animate={show}>plays</motion.span>}
          </span>:word}{i===2&&"."}
          <small lang="zh" data-show={part>=i} aria-hidden={part<i}>{label}</small>
        </motion.span>)}
      </p>
      <SportsPrint confirmed={corrected||cue==="check"||cue==="ben"}/>
    </div>
  </article>;
}

export function ReviewResults({rows,busy,revisit,again,exit,nextChapter,heading,chapter,skills}:ChapterReviewProps&{
  again:()=>void;heading:string;chapter:string;skills:readonly (readonly string[])[];
}){
  const count=rows?.reduce((n,r)=>n+r.completed,0)??0;
  const helped=rows?.flatMap(row=>row.helpedSteps.map(i=>({row,i})))??[];
  return <motion.div initial={enter} animate={show} className={s.results}>
    <h2>{heading}</h2>
    <p>{rows?<>{chapter} · {rows.length} 节核心课　完成 {count} 题，独立答对 {count-helped.length} 题</>:"本地预览 · 不读取个人成绩"}</p>
    <dl>{skills.map(([skill,en],i)=><motion.div key={skill} initial={enter} animate={show} transition={{delay:i*.07}}>
      <dt>{skill}</dt><dd lang="en">{en}</dd>
    </motion.div>)}</dl>
    {helped.length>0&&<details className={s.weak}>
      <summary>再看一看 · {helped.length} 题</summary>
      {helped.map(({row,i})=>{
        const topic=classrooms.get(row.id)?.skills.flatMap(group=>group.topics).find(([n])=>n===i);
        return <button key={row.id+i} disabled={busy} onClick={()=>revisit?.(row.id,i)}>
          <span>{row.title} · 第 {i+1} 题</span>{topic?.[1]}<ChevronRight size={15}/>
        </button>;
      })}
    </details>}
    <div className={s.actions}>
      <button className="btn btn-secondary" disabled={busy} onClick={again}><RotateCcw size={15}/>再试一次</button>
      {nextChapter?<button className="btn btn-accent" disabled={busy} onClick={nextChapter.open}>{nextChapter.title} <ArrowRight size={16}/></button>:
        <button className="btn btn-accent" disabled={busy} onClick={exit}>返回目录 <ArrowRight size={16}/></button>}
    </div>
  </motion.div>;
}

export default function ChapterReview({exit:onExit,...props}:ChapterReviewProps){
  const router=useRouter();
  const exit=onExit??(()=>router.push("/"));
  const [step,setStep]=useState(props.resultsOnly?tracks.length:-1);
  const [furthest,setFurthest]=useState(-1);
  const [time,setTime]=useState(0);
  const [wrong,setWrong]=useState<number>();
  const [muted,mute]=useState(false);
  const [ended,setEnded]=useState(false);
  const title=useRef<HTMLHeadingElement>(null);
  const track=tracks[step]??tracks[0];
  const player=useRecording(track.file);
  const error=player.status==="error";
  const finished=ended||error;
  const task=tasks[step];
  const cue=finished?track.cues.at(-1)!:track.cues.findLast(c=>time>=c.at)??track.cues[0];
  const asking=task&&(finished||cue===track.cues.at(-1));
  const talking=step===1||step===2;
  const part=step!==3?-1:finished?2:track.cues.filter(c=>["subject","verb","object"].includes(c.id)&&time>=c.at+(c.id==="subject"?2.15:1)).length-1;
  const answerVisible=step===2||cue.id!=="you";
  const stage=step<0?"cover":step>=tracks.length?"results":"draft";
  useLayoutEffect(()=>{
    title.current?.focus({preventScroll:true});
    const parent=title.current?.closest(".main-viewport");
    if(parent)parent.scrollTo({top:0,behavior:"instant"});
    else title.current?.scrollIntoView({block:"nearest"});
  },[stage]);
  function go(to:number){
    player.pause();
    // Switch the source during the gesture so playback works on touch devices too.
    flushSync(()=>{
      setWrong(undefined);
      setTime(0);
      setEnded(false);
      if(tracks[to])setFurthest(step===tracks.length?to:Math.max(to,furthest));
      setStep(to);
    });
    if(tracks[to])player.play(0);
  }
  const toggle=()=>player.active?player.pause():finished?go(step):player.play();
  const {panel,quiet}=useQuietControls(stage==="draft",player.status==="playing"&&!asking&&!finished,toggle);
  const caption=wrong!==undefined?task.choices[wrong][1]:error||ended?task?.prompt??"主语、动词和宾语，一起说清了他打什么球。":
    ({draft:"Ben 是一名学生。他打网球。",you:"你打网球吗？",ben:"不，我不打网球。我打篮球。",
      negative:"Ben 不打网球。",result:"Ben 是一名学生。他不打网球。他打篮球。"} as Record<string,string>)[cue.id]??cue.text;
  return <MotionConfig reducedMotion="user" transition={{duration:.36,ease:[.22,1,.36,1]}}>
    <section className={s.page} aria-busy={props.busy}>
      <audio {...player.events} muted={muted} preload="metadata" onTimeUpdate={e=>setTime(e.currentTarget.currentTime)}
        onEnded={()=>setEnded(true)}/>
      <header className={s.bar}>
        <button onClick={exit} disabled={props.busy}><X size={17}/>返回目录</button>
        <h1 ref={title} tabIndex={-1}>第一章回顾</h1>
        {stage!=="results"&&<button onClick={()=>go(tracks.length)}>直接看成果 <ChevronRight size={15}/></button>}
      </header>
      {props.retry}
      {stage==="results"?<ReviewResults heading="你已经能用英语介绍一个人了" chapter="第一章" skills={skills} {...props} exit={exit} again={()=>go(0)}/>:<>
        <nav className={s.path} aria-label="回顾进度">{labels.map((label,i)=>
          <button key={label} disabled={i>furthest} data-done={i<step} onClick={()=>go(i)} aria-current={i===step?"step":undefined}>
            <span/>{i<step&&<Check size={13} aria-hidden="true"/>}{label}
          </button>)}</nav>
        <motion.div initial={enter} animate={show} className={s.scene}>
          <Draft step={step} cue={cue.id} part={part}/>
          {stage==="cover"?<div className={s.cover}>
            <h2>这份班刊，交给你来校对</h2>
            <p>问问 Ben 平时做什么运动，再帮他改好这份介绍。</p>
            <button className="btn btn-accent" onClick={()=>go(0)}>开始回顾 <ArrowRight size={17}/></button>
          </div>:<>
            {talking&&<motion.div className={s.dialogue} initial={enter} animate={show}>
              <p><span>你</span><span lang="en" data-speaking={cue.id==="you"}>Do you play tennis?</span></p>
              <motion.p animate={{opacity:answerVisible?1:0}} aria-hidden={!answerVisible}>
                <span>Ben</span><span lang="en" data-speaking={cue.id==="ben"}>No, I don’t. I play basketball.</span>
              </motion.p>
            </motion.div>}
            <div className={s.coach}>
              <div role="status" data-retry={wrong!==undefined}>
                <motion.p key={caption} initial={enter} animate={show}>{caption}</motion.p>
              </div>
              <div className={s.choices}>
                {asking&&task.choices.map(([label,hint],i)=><motion.button key={label} initial={enter} animate={show}
                  data-tried={wrong===i} lang="en" onClick={()=>{
                    if(!hint){go(step+1);return;}
                    player.pause();
                    setWrong(i);
                  }}>{label}</motion.button>)}
                {step===3&&finished&&<motion.button initial={enter} animate={show} className="btn btn-accent"
                  onClick={()=>go(tracks.length)}><Check size={16}/>查看本章成果</motion.button>}
              </div>
            </div>
          </>}
        </motion.div>
        <div className={s.player} ref={panel} data-quiet={quiet}>
          <button aria-label={muted?"打开声音":"静音"} onClick={()=>mute(!muted)}>{muted?<VolumeX/>:<Volume2/>}</button>
          {step<0?<span>约 1 分钟 · 不计分</span>:<>
            <button aria-label="重听本段" onClick={()=>go(step)}><RotateCcw/></button>
            <button aria-label={player.active?"暂停":"播放"} onClick={toggle}>{player.active?<Pause/>:<Play/>}</button>
            <progress value={finished?track.seconds:Math.min(time,track.seconds)} max={track.seconds} aria-label="本段播放进度"/>
            {error?<button onClick={()=>go(step)}>配音加载失败，重试</button>:<span>{player.status==="loading"?"加载中…":labels[step]}</span>}
          </>}
        </div>
      </>}
    </section>
  </MotionConfig>;
}
