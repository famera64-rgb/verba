"use client";

import type {ReactNode} from "react";
import {motion,useReducedMotion} from "framer-motion";
import {formTiming} from "./FormBoard";
import GrammarRelation from "./GrammarRelation";
import common from "./SecondBoard.module.css";
import sheet from "./SubjectBoard.module.css";
import s from "./Q07Board.module.css";

type Props={
  cues:{id:string;at:number;lines:string[]}[];
  phase:number;id:string;elapsed:number;
};

export const timing=formTiming({
  "0:photo":[1.72,3.08,4.48],"0:which":[3.91],"0:noun":[2.18],"0:attribute":[5.5],"0:catWhy":[2.14,5.72],
  "1:move":[2.75,4.55],"1:place":[2.38],"1:adverbial":[4.3],"1:napWhy":[2.05,5.18],
  "2:when":[4.16],"2:quiet":[1.48,5.02],"2:slow":[1.12,5.49],"2:names":[3.87],"2:songWhy":[1.25,5.64],
  "3:coatWhy":[2.96,5.12],"3:voice":[3.92],"3:key":[4.37]
});

// Keep the same photo in view as the teacher narrows the reference to one boy.
function GardenPhoto({focus}:{focus?:"garden"|"room"}){
  return <svg className={s.photo} viewBox="0 0 320 142" role="img" aria-label="花园里和屋里各有一个男孩">
    <g>
      <rect x="2" y="2" width="316" height="138" rx="9" fill="#fffef9" stroke="#cedbd4"/>
      <rect x="11" y="10" width="298" height="121" rx="3" fill="#dfefec"/>
      <circle cx="135" cy="31" r="12" fill="#ffda89"/>
      <path d="M11 87Q29 76 46 87Q66 64 96 87Q154 64 182 84V131H11Z" fill="#90c7a2"/>
      <path d="M12 110Q104 96 180 108V131H12Z" fill="#b9deb2"/>
      <path d="M39 104V42M39 80l-14-13m14-4 13-11" fill="none" stroke="#856144" strokeWidth="5" strokeLinecap="round"/>
      <path d="M45 15c11 3 12 18 16 26 19 33-36 40-44 20-4-11 2-24 8-31 4-10 12-17 20-15Z" fill="#418367"/>
      <path d="M39 79V47m0 14-9-9m9 14 12-11" fill="none" stroke="#265e47" strokeWidth="3.5" strokeLinecap="round"/>
      <g className={s.figure} data-muted={focus==="room"}>
        <ellipse cx="101" cy="120" rx="35" ry="4" fill="#47785e" opacity=".24"/>
        <path d="M74 115q0-34 26-34t26 34" fill="#317b5d"/>
        <circle cx="100" cy="70" r="18" fill="#efb981"/>
        <path d="M81 70q-4-27 21-23 23-3 16 27l-8-14q-11 9-29 10Z" fill="#263d37"/>
        <path d="M92 72h3m7 0h3" fill="none" stroke="#323d30" strokeWidth="2" strokeLinecap="round"/>
        <path d="M78 87l22 5 22-5-2 19-20 6-20-6Z" fill="#fffcdf" stroke="#9d643e" strokeWidth="2"/>
        <path d="M100 92v19" stroke="#d49e72" strokeWidth="1.75"/>
        <path d="M81 102h-5m44 0h5" stroke="#efb981" strokeWidth="7" strokeLinecap="round"/>
        <path d="M83 114h34" stroke="#25483c" strokeWidth="10" strokeLinecap="round"/>
      </g>
      <g className={s.figure} data-muted={focus==="garden"}>
        <path d="M167 10h142v121H167Z" fill="#f1debb"/>
        <rect x="188" y="23" width="100" height="83" rx="2" fill="#fff5dd"/>
        <rect x="195" y="30" width="86" height="71" fill="#a4c5c0"/>
        <path d="M195 30h21l-6 36 6 33h-21ZM281 30h-21l6 36-6 33h21Z" fill="#5c8a80"/>
        <g>
          <path d="M216 101q0-25 22-25t22 25" fill="#c9774c"/>
          <circle cx="238" cy="64" r="16" fill="#d79368"/>
          <path d="M222 64q-10-15 3-18 2-10 13-5 13-2 16 7 7 4 0 17l-5-13q-13 5-22 0Z" fill="#423531"/>
          <path d="M231 64v2m12-2v2" stroke="#423531" strokeWidth="2.5" strokeLinecap="round"/>
          <path d="M232 72q5 4 10-1" fill="none" stroke="#874d3a" strokeWidth="1.5" strokeLinecap="round"/>
        </g>
        <path d="M184 104h108" stroke="#fff6dd" strokeWidth="8" strokeLinecap="round"/>
      </g>
    </g>
  </svg>;
}

function CatPhoto(){
  return <svg className={s.photo} viewBox="0 0 320 142" role="img" aria-label="地板上的猫和椅子上的猫">
    <rect x="2" y="2" width="316" height="138" rx="9" fill="#fffef9" stroke="#cedbd4"/>
    <rect x="11" y="10" width="298" height="121" rx="3" fill="#f9eacb"/>
    <path d="M11 90h298v41H11Z" fill="#e2be93"/>
    <path d="M11 88h298" stroke="#fff8e8" strokeWidth="6"/>
    <rect x="41" y="14" width="91" height="49" fill="#acd7d6" stroke="#fffef7" strokeWidth="5"/>
    <path d="M43 51q17-26 43 0 28-32 43-8v17H43Z" fill="#8fbf9b"/>
    <path d="M86 14v49M37 64h100" stroke="#fffef7" strokeWidth="5"/>
    <path d="M86 67h43l29 57H113Z" fill="#fff5da" opacity=".42"/>
    <ellipse cx="102" cy="115" rx="50" ry="7" fill="#b48660" opacity=".41"/>
    <path d="M135 110q21 1 8-18" fill="none" stroke="#b96135" strokeWidth="6" strokeLinecap="round"/>
    <path d="M76 111q1-34 34-29t26 31H77Z" fill="#d68445"/>
    <path d="M100 83l-2 9m13-9-3 9m14-6-4 8" stroke="#ad582e" strokeWidth="4" strokeLinecap="round"/>
    <path d="M68 108q-8-6-6-17l-1-15 12 8q5-2 11 0l11-8-1 18q1 14-13 16Z" fill="#e79851"/>
    <path d="M75 101h7l-4 4Z" fill="#8a4b39"/>
    <path d="M70 95v1m16-1v1" stroke="#392d2a" strokeWidth="3.5" strokeLinecap="round"/>
    <path d="M66 101l-11-3m11 7-10 1m36-5 10-3m-10 7 10 1" stroke="#874827" strokeWidth="1.1"/>
    <path d="M68 113h13m7 0h9" stroke="#fff1ce" strokeWidth="6" strokeLinecap="round"/>
    <ellipse cx="222" cy="119" rx="55" ry="6" fill="#b48660" opacity=".4"/>
    <path d="M188 115l10-41h53l9 41M190 26v45m66-45v45" fill="none" stroke="#366751" strokeWidth="7" strokeLinecap="round"/>
    <rect x="184" y="19" width="78" height="27" rx="10" fill="#5c9880"/>
    <rect x="178" y="69" width="91" height="12" rx="5" fill="#366751"/>
    <rect x="179" y="64" width="89" height="10" rx="5" fill="#92c7a2"/>
    <path d="M190 64q3-24 29-24 25 0 28 25Z" fill="#566361"/>
    <path d="M212 65q17 1 19-13" fill="none" stroke="#364644" strokeWidth="7" strokeLinecap="round"/>
    <path d="M220 55l-1-16 11 7q5-2 9 0l9-8 1 16q0 13-15 13t-14-12Z" fill="#71807d"/>
    <path d="M225 55q2 3 5 0m8 0q2 3 5 0" fill="none" stroke="#253932" strokeWidth="1.7" strokeLinecap="round"/>
    <path d="M231 59h6l-3 3Z" fill="#f5b299"/>
  </svg>;
}

export function q07QuestionFrame(phase:number,input:ReactNode){
  return phase===0?<div className={sheet.sheet}><div className={s.single}>
    <CatPhoto/>{input}
  </div></div>:input;
}

type Mark={start:number;end:number;target?:number;label?:string};
const garden={start:2,end:4,target:1};
const place={start:4,end:6,target:3};

// Positions are relative to the actual words. The stroke spans a whole phrase.
function Sentence({text,mark,copy,hideTail=false}:{text:string;mark?:Mark;copy?:"from"|"to";hideTail?:boolean}){
  const reduced=useReducedMotion();
  const words=text.replace(/\.$/,"").split(" ");
  return <p lang="en" className={s.sentence}>
    {words.map((word,i)=>{
      if(mark&&i>mark.start&&i<=mark.end)return null;
      const source=i===mark?.start;
      const phrase=source?words.slice(i,mark.end+1).join(" "):word;
      const key=source?"m"+i:i;
      return <span key={key}>{i>0?" ":""}
        <span data-from={source} data-to={i===mark?.target} data-blank={hideTail&&source}
          className={source&&!copy?common.emphasis:s.token}>
          {phrase}
          {copy&&source&&<motion.span aria-hidden="true" className={s.transfer}
            layoutId={reduced?undefined:"q07-garden"} transition={{layout:{duration:.84,ease:[.24,.72,.25,1]}}}>
            {phrase}
          </motion.span>}
        </span>
      </span>;
    })}
    {!hideTail&&"."}
    {mark?.target!==undefined&&<GrammarRelation key={mark.start+"-"+mark.target} wrapped/>}
  </p>;
}

function Note({text}:{text?:string}){
  return <div className={s.note}>{text&&<small key={text} className={common.note}>{text}</small>}</div>;
}

function Compare({id,lines,step}:{id:string;lines:string[];step:number}){
  const moving=id==="move";
  const first=(id==="place"||id==="key")&&step===0;
  const second=((id==="place"||id==="key")&&step===1)||id==="adverbial";
  const final=id==="close";
  const copy=moving&&step<2;
  const showSecond=id!=="where"&&(!moving||step>0);
  return <div className={s.compare}>
    <div data-muted={second}>
      <Sentence text={lines[0]} mark={first?garden:copy?{start:2,end:4}:undefined} copy={copy?"from":undefined}/>
      <Note text={first||second||final?"哪个男孩 · 定语":undefined}/>
    </div>
    <div data-muted={first} className={s.second} data-visible={showSecond} aria-hidden={!showSecond}>
      {lines[1]&&<Sentence text={lines[1]} mark={second?place:moving?{start:4,end:6}:undefined}
        hideTail={copy} copy={moving&&!copy?"to":undefined}/>}
      <Note text={second||final?(id==="place"||id==="adverbial"&&!step?"在哪儿看书":"在哪儿看书 · 地点状语"):undefined}/>
    </div>
  </div>;
}

function emphasis(id:string,step:number):Mark|undefined{
  switch(id){
    case "which":return step?{start:2,end:4}:{start:1,end:1};
    case "noun":return step?{...garden,label:"哪个男孩"}:{start:2,end:4};
    case "attribute":return {...garden,label:step?"定语 · 修饰名词":"哪个男孩"};
    case "catWhy":return step?{...garden,label:step===2?"定语 · 哪只猫":"哪只猫"}:undefined;
    case "napWhy":return step?{...place,label:step===2?"地点状语 · 睡在哪儿":"睡在哪儿"}:undefined;
    case "when":return {start:0,end:1,target:3,label:step?"时间状语 · 什么时候踢球":"什么时候踢球"};
    case "quiet":return step?{start:1,end:1,target:2,label:step===2?"形容词 · 作定语":"什么样的男孩"}:undefined;
    case "slow":return step?{start:4,end:4,target:3,label:step===2?"副词 · 作方式状语":"怎么走"}:undefined;
    case "songWhy":return {start:5,end:5,target:step?2:undefined,label:step===2?"方式状语 · 怎么唱":undefined};
    case "coatWhy":return {start:2,end:5,target:step?1:undefined,label:step===2?"定语 · 哪个女孩":undefined};
    case "silent":return {start:7,end:7};
    case "voice":return {start:7,end:7,target:6,label:step?"方式状语 · 唱得怎么样":"唱得怎么样"};
  }
}

export default function Q07Board({cues,id,elapsed,phase}:Props){
  const lines=cues.find(c=>c.id===id)!.lines;
  const step=timing.beat(phase,id,elapsed);
  if(id==="where"||lines.length===2)return <Compare id={id} lines={lines} step={step}/>;
  const art=["photo","boy","boyZh","which","noun","attribute"].includes(id);
  const focus=id==="photo"&&step===2?"room":id==="photo"&&step===1||id==="noun"||id==="attribute"||id==="which"&&step>0?"garden":undefined;
  const mark=emphasis(id,step);
  const name=id==="names"?(step?"句中作用 · 定语和状语":"词类 · 形容词和副词"):undefined;
  const intro=/[一-龥]/.test(lines[0]);
  return <div className={s.single}>
    {art&&<GardenPhoto focus={focus}/>}
    {phase===0&&!art&&<CatPhoto/>}
    <div className={s.line} key={lines[0]}>
      {intro?<p lang="zh">{lines[0]}</p>:<Sentence text={lines[0]} mark={mark}/>}
      <Note text={mark?.label??name}/>
    </div>
  </div>;
}
