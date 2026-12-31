import type {ReactNode} from "react";
import {motion,useReducedMotion} from "framer-motion";
import {BookOpen,Clock3,Sunrise} from "lucide-react";
import {formTiming} from "./FormBoard";
import time from "./TenseBoard.module.css";
import s from "./A08Board.module.css";

// Seeking, stepping and playback use the same word and timeline positions.
export const timing=formTiming({
  "0:friend":[3.05],"0:peopleWhy":[3.7,7],
  "1:turn":[2.6],"1:past":[1.3,2.78,4.82],"1:finite":[7.75,9.55],
  "1:nonfinite":[5.3],"1:join":[1.3],
  "2:bookWhy":[5.1,8.5],"2:bookPair":[3.25],"2:waitWhy":[4.15,6.07],
  "3:samZh":[3.8,5.45],"3:theyZh":[3.6],"3:same":[3.3],
  "3:ranZh":[2.5,6.05],"3:limit":[6.45],
  "4:single":[1.1,4.57],"4:two":[1.25,4.25],"4:method":[3.45,6.62,9.4]
});

// Static silhouettes show the number of people. Movement stops before comparison.
function Runner({friend=false}:{friend?:boolean}){
  return <g transform={friend?"translate(91 3) scale(.95)":"translate(141 0)"}>
    <ellipse cx="-6" cy="70" rx="27" ry="2.4" fill="#205335" opacity=".1"/>
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 16 7 22" stroke="#db9c63" strokeWidth="6"/>
      <path d="M5 25 15 34 28 26" stroke="#c08e5b" strokeWidth="5.5"/>
      <path d="M-3 42 -16 55 -32 49" stroke="#3e7666" strokeWidth="7.2"/>
      <path d="M-4 42 14 46 6 65" stroke="#194638" strokeWidth="7.3"/>
      <path d="M6 66 13 68M-33 48 -35 54" stroke="#192f27" strokeWidth="4.5"/>
    </g>
    <path d="M-10 42 0 22Q5 16 12 23L3 46Z" fill={friend?"#74ab94":"#219760"}/>
    <circle cx="12" cy="13" r="7" fill="#edbc84"/>
    <path d="M18 11Q16 3 8 6Q2 8 6 17L11 16 12 12Z" fill="#173e32"/>
    {!friend&&<path d="M7 8C-1 5-1 15-11 12Q-2 21 7 8" fill="#173e32"/>}
    <path d="M2 25 -12 24 -21 33" fill="none" stroke="#e7b278" strokeWidth="5.5" strokeLinejoin="round" strokeLinecap="round"/>
    <path d="M4 25 -5 24" stroke={friend?"#467a6c":"#167348"} strokeWidth="8" strokeLinecap="round"/>
  </g>;
}

function Track({two}:{two:boolean}){
  return <svg viewBox="0 0 280 82" className={s.track} role="img" aria-label={two?"两个人在跑步":"米娅在跑步"} data-two={two}>
    <path d="M1 66H279L265 81H15Z" fill="#dae9e1"/>
    <path d="M1 66H279M8 74H272M15 81H265M60 66 50 81M230 66 220 81" stroke="#adcab8" fill="none"/>
    <g className={s.mia}><Runner/></g>
    <g className={s.friend}><Runner friend/></g>
  </svg>;
}

export function runnerQuestionFrame(phase:number,input:ReactNode){
  return phase===0?<div className={s.scene}><Track two/><div className={s.note} lang="en">Mia → They</div>{input}</div>:input;
}

type Emphasis="subject"|"verb"|"action"|"group";
type Point={focus?:Emphasis;row?:number;note?:string};
function explain(id:string,b:number):Point{
  switch(id){
    case "together":return {focus:"verb",row:1};
    case "peopleWhy":return b===0?{focus:"subject"}:b===1?{focus:"verb",note:"一个人 → 两个人"}:
      {focus:"action",note:"动作相同，running 不变"};
    case "past":return b===0?{}:{focus:"verb",row:b===1?0:b===2?1:undefined,note:b===3?"are → were":undefined};
    case "finite":return {focus:b?"verb":undefined,note:b===2?"限定动词 · 承担时态":undefined};
    case "action":return {focus:"action",note:"表示跑步的动作"};
    case "nonfinite":return {focus:"action",note:b?"非限定形式 · 不独立承担时态":undefined};
    case "join":return b?{focus:"group",row:1,note:"当时正在跑步"}:{};
    case "bookWhy":return {focus:"verb",note:["","助动词 · 帮助表达进行","限定动词 · 承担时态"][b]};
    case "bookPair":return b?{focus:"group",note:"正在读书"}:{focus:"action",note:"读书"};
    case "waitWhy":return b===2?{focus:"verb",note:"限定动词 · 过去"}:
      {focus:"action",note:b?"非限定形式 · 等待":undefined};
    case "samZh":return b?{focus:"verb",note:b===2?"表示动作，也承担时态":undefined}:{};
    case "theyZh":return b?{focus:"verb",note:"runs → run"}:{};
    case "same":return b?{focus:"verb",note:"主语不同，写法相同"}:{};
    case "ranZh":return b?{focus:"verb",row:b===1?1:undefined,note:b===1?"过去式":"run → ran"}:{};
    case "limit":return {focus:"verb",row:0,note:b?"限定动词 · 一般现在时":undefined};
    case "single":return b?{focus:"verb",row:0,note:b===2?"一个动词自己承担时态":undefined}:{};
    case "two":return b===0?{}:b===1?{focus:"action",row:1}:{focus:"verb",row:1,note:"助动词承担时态"};
    case "method":return b===0?{}:b===1?{focus:"group",row:1,note:"先找动词，连起来读"}:
      {focus:b===3?"verb":undefined,note:"主语不变，换时间看动词"};
    default:return {};
  }
}

function Timeline({id,beat}:{id:string;beat:number}){
  const now=id==="keep"||id==="now"||id==="turn"&&!beat||id==="past"&&beat===1;
  const compare=id==="listen"||id==="past"&&(beat===0||beat===3)||["finite","action","nonfinite"].includes(id);
  return <div className={s.timeline} data-compare={compare}>
    <div className={time.axis}>
      <span className={s.past}>昨天那时</span>
      <span className={s.present}>现在</span>
      <span className={s.pin} data-now={now} aria-hidden="true"/>
    </div>
  </div>;
}

function Sentence({line,focus}:{line:string;focus?:Emphasis}){
  const words=line.split(" ");
  const split=words[0]==="The"?2:1;
  const subject=words.slice(0,split).join(" "),verb=words[split],rest=words.slice(split+1).join(" ");
  return <div lang="en" className={s.sentence} data-focus={focus}>
    <span className={s.subject}><span key={subject}>{subject}</span></span>{" "}
    <span className={s.group}>
      <span key={verb} className={s.verb}>{verb}</span>{" "}<span className={s.action}>{rest}</span>
    </span>
  </div>;
}

type Props={phase:number;id:string;elapsed:number;cues:{id:string;at:number;lines:string[]}[]};
export default function A08Board({phase,id,elapsed,cues}:Props){
  const reduced=useReducedMotion();
  const {lines}=cues.find(c=>c.id===id)!;
  const beat=timing.beat(phase,id,elapsed);
  const point=explain(id,beat);
  const intro=/[一-龥]/.test(lines[0]);
  const Icon=id==="library"?BookOpen:id==="outside"?Clock3:Sunrise;
  const two=id==="friend"?beat>0:lines.length===2;
  // In the habit example "They run …" stays visible as it moves up for comparison.
  const identity=(line:string,i:number)=>phase!==3?i:line.startsWith("They run ")?1:line.startsWith("They ran ")?2:0;
  return <div className={s.scene} data-single={phase===2} key={phase}>
    {phase===0&&<Track two={two}/>}
    {phase===1&&<Timeline id={id} beat={beat}/>}
    {intro?<div className={s.lead} key={id}>{phase!==0&&<Icon size={31} strokeWidth={1.5} aria-hidden="true"/>}{lines[0]}</div>:
      <div className={s.rows} data-phase={phase}>
        {lines.map((line,i)=><motion.div key={identity(line,i)}
          layout={phase===3&&!reduced?"position":false} layoutDependency={i}
          transition={{layout:{duration:.62,ease:[.3,.1,.2,1]}}}>
          <Sentence line={line} focus={point.row===undefined||point.row===i?point.focus:undefined}/>
        </motion.div>)}
      </div>}
    <div className={s.note}>{point.note&&<span key={point.note}>{point.note}</span>}</div>
  </div>;
}
