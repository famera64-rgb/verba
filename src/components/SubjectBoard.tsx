"use client";

import recordings from "@/lib/grammar/subject-guided.json";
import {subjectPhases} from "@/lib/grammar/subject";
import o from "./ClauseOpening.module.css";
import s from "./SubjectBoard.module.css";

const stops=[
  {step:1,pick:"pickDog",review:"model",label:"圈出主语"},
  {step:2,pick:"pickHead",review:"catHead",label:"点出中心词"},
  {step:3,pick:"pickBag",review:"blue",label:"判断位置"},
  {step:4,pick:"pickWalls",review:"key",label:"先圈主语"},
  {step:5,pick:"pickColor",review:"nearest",label:"再找中心词"}
];
export const subjectTracks=recordings.map(track=>({
  ...track,beats:[0,...track.cues.map(c=>c.at)],
  checkpoints:stops.flatMap(({step,pick,review,label})=>{
    const i=track.cues.findIndex(c=>c.id===pick);
    if(i<0)return [];
    const resume=track.cues[i+1].at;
    return [{step,label,openAt:track.cues[i].at,at:resume-.9,resume,review:track.cues.find(c=>c.id===review)!.at}];
  })
}));
const duration=Math.round(subjectTracks.reduce((n,t)=>n+t.seconds,0));
export const subjectOverview="讲解 "+Math.floor(duration/60)+" 分 "+duration%60+" 秒 · 4 组互动 · 5 道练习";

function emphasis(text:string){
  return text.split(/(\*[^*]+\*|~[^~]+~)/).map((part,i)=>
    part.startsWith("*")?<b key={i}>{part.slice(1,-1)}</b>:
    part.startsWith("~")?<span key={i} className={s.focus}>{part.slice(1,-1)}</span>:part);
}
function Sentence({line}:{line:string}){
  const [start,rest]=line.split("]");
  if(rest!==undefined)return <p lang="en"><span className={s.range}>{emphasis(start.slice(1))}</span>{emphasis(rest)}</p>;
  const [before,detail,after]=line.split(/[{}]/);
  if(detail)return <p lang="en">{before}<span className={s.fold} aria-hidden="true">{detail} </span>{after.trimStart()}</p>;
  return <p lang={/[\u4e00-\u9fff]/.test(line)?"zh":"en"}>{emphasis(line)}</p>;
}
export function SubjectBoard({phase,time}:{phase:number;time:number}){
  const track=subjectTracks[phase];
  const current=track.cues.findLast(c=>c.at<=time+.01);
  if(!phase&&!current)return <><div className={o.board}><div className={o.cover}>
    <em lang="en">The subject and its head noun</em>
    <h1>句子变长了，<br/><span className={o.mark}>怎么找到主语？</span></h1>
  </div></div><div className={o.subtitle}/></>;
  const {lines,id}=current??track.cues[0];
  const final=["method","summaryKey","last","practice"].includes(id);
  return <>
    <div className={o.board}><div className={s.sheet} data-final={final}>
      <div className={s.tag}>{final?"先找完整主语，再找中心词":subjectPhases[phase]}</div>
      {lines.map((line,i)=><Sentence key={i+line.replace(/[\[\]*~]/g,"")} line={line}/>)}
      {final&&track.cues.at(-1)!.lines.slice(lines.length).map(line=>
        <p key={line} aria-hidden="true" style={{visibility:"hidden"}}>{line.replace(/[\[\]*]/g,"")}</p>)}
      {final&&<div className={s.legend}><span className={s.range}>完整主语</span><b>中心词</b></div>}
    </div></div>
    <div className={o.subtitle}><p key={id}>{current?.caption}</p></div>
  </>;
}
