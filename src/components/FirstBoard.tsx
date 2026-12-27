"use client";

import recordings from "@/lib/grammar/first-guided.json";
import {first,firstUnits,classroomId,revisedPractice,type FirstUnit} from "@/lib/grammar/first";
import type { Scene } from "@/lib/grammar/relative";
import type { Classroom } from "./grammarClassrooms";
import o from "./ClauseOpening.module.css";
import s from "./SubjectBoard.module.css";

function FirstBoard({phase,time,unit}:{phase:number;time:number;unit:FirstUnit}){
  const {phases,tracks}=recordings[unit];
  const {cues}=tracks[phase];
  const cue=cues.findLast(c=>c.at<=time+.01);
  if(!phase&&!cue)return <>
    <div className={o.board}><div className={o.cover}>
      <em>第一章 · {first[unit].title}</em>
      <h1>{first[unit].cover}</h1>
    </div></div><div className={o.subtitle}/>
  </>;
  const {lines,caption,id}=cue??cues[0];
  const final=phase===phases.length-1;
  const slots=final?Math.max(...cues.map(c=>c.lines.length)):lines.length;
  return <>
    <div className={o.board} data-review={final}><div className={s.sheet} data-final={final}>
      <div className={s.tag}>{phases[phase]}</div>
      {lines.map((row,i)=>{
        const [line,note]=row.split("::");
        return <p key={i+line.replace(/[*~]/g,"")} lang={/[一-龥]/.test(line)?"zh":"en"}>
          {line.split(/([*~][^*~]+[*~])/).map((part,j)=>part.startsWith("~")?<span key={j} className={s.range}>{part.slice(1,-1)}</span>:part.startsWith("*")?<b key={j}>{part.slice(1,-1)}</b>:part)}
          {note&&<small className={s.reviewNote} lang="zh">{note}</small>}
        </p>;
      })}
      {Array.from({length:slots-lines.length},(_,i)=><p key={i} aria-hidden="true" style={{visibility:"hidden"}}>Aa</p>)}
    </div></div>
    <div className={o.subtitle}><p key={id}>{caption}</p></div>
  </>;
}

// Start before the relevant demonstration, not during an answer or its prompt.
const reviewStarts:Record<FirstUnit,number[]>={
  A01:[0,7,0,0,0],Q01:[0,4,7,13,7],Q02:[0,0,0,0,4],
  Q03:[0,0,8,0,3],Q04:[0,9,0,9,0],Q05:[5,0,0,0,5]
};

export const firstClassrooms:Classroom[]=firstUnits.map(unit=>{
  const {tracks,checks,phases}=recordings[unit];
  const {title,goal,summary,topics}=first[unit];
  const seconds=Math.round(tracks.reduce((n,t)=>n+t.seconds,0));
  const overview=`讲解 ${Math.floor(seconds/60)} 分 ${seconds%60} 秒 · ${Object.keys(checks).length} 次互动 · 5 道练习`;
  const skills=phases.flatMap((name,step)=>{
    const matches=topics.flatMap(([label,stage],i)=>stage===step?[[i,label,step] as const]:[]);
    return matches.length?[{title:name,topics:matches}]:[];
  });
  const scenes=Object.fromEntries(Object.entries(checks).map(([key,value])=>[key,{...value,basic:true}])) as Record<number,Scene>;
  return {
    id:classroomId(unit),basic:unit,point:unit,chapter:1,title,
    changed:revisedPractice[unit]===undefined?undefined:String(revisedPractice[unit]+1),
    phases:[...phases,"课后练习","课堂回顾"],starts:Array.from({length:tracks.length+1},(_,i)=>i),
    summary:[...summary],skills,
    presentation:{kind:"guided",tracks,checks:scenes,goal,overview,review:reviewStarts[unit].map(n=>"c"+n),
      Board:props=><FirstBoard unit={unit} {...props}/>}
  };
});
