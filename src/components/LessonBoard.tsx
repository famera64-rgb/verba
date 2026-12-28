import type {ReactNode} from "react";
import o from "./ClauseOpening.module.css";
import s from "./SubjectBoard.module.css";

export function Speaker({label}:{label:string}){
  const [from,to]=label.split(" → ");
  return <span className={s.speaker} aria-label={from+" 对 "+to+" 说"}>
    <strong>{from}</strong><span aria-hidden="true">→</span>{to}
  </span>;
}

type Cue={id:string;at:number;caption:string;lines:string[]};
export type BoardScript={
  frame:(phase:number,id:string,elapsed:number)=>ReactNode;
  beats?:(phase:number,cues:Cue[])=>number[];
};
type RecordedTrack={cues:Cue[];checkpoints:{openAt:number;resume:number}[]};

// Keep the frame after an interaction in sync with the pause, the seek bar and manual stepping.
export function boardTrack<T extends RecordedTrack>(track:T,phase:number,board?:BoardScript){
  const cues=track.cues.map((cue,i)=>{
    const stop=track.checkpoints.find(c=>c.openAt===track.cues[i-1]?.at);
    return stop?{...cue,at:stop.resume}:cue;
  });
  const beats=[0,...cues.map(c=>c.at),...(board?.beats?.(phase,cues)??[])].sort((a,b)=>a-b);
  return {...track,cues,beats};
}

// A custom frame can replace just one cue. Other cues use the annotated text.
export function LessonBoard({phase,time,cues,board,heading,cover,final=false,reserveLines=final}:{
  phase:number;time:number;cues:Cue[];board?:BoardScript;heading:string;
  cover?:{label:string;title:string};final?:boolean;reserveLines?:boolean;
}){
  const cue=cues.findLast(c=>c.at<=time+.01);
  if(cover&&!cue)return <>
    <div className={o.board}><div className={o.cover}>
      <em>{cover.label}</em>
      <h1>{cover.title}</h1>
    </div></div><div className={o.subtitle}/>
  </>;
  const {lines,caption,id,at}=cue??cues[0];
  const frame=board?.frame(phase,id,time-at);
  const slots=reserveLines?Math.max(...cues.map(c=>c.lines.length)):lines.length;
  return <>
    <div className={o.board} data-review={final}><div className={s.sheet} data-final={final}>
      <div className={s.tag}>{heading}</div>
      {frame??lines.map((row,i)=>{
        const [line,note]=row.split("::");
        return <p key={i+line.replace(/[*~]/g,"")} lang={/[一-龥]/.test(line)?"zh":"en"}>
          {line.split(/([*~][^*~]+[*~])/).map((part,j)=>part.startsWith("~")?<span key={j} className={s.range}>{part.slice(1,-1)}</span>:part.startsWith("*")?<b key={j}>{part.slice(1,-1)}</b>:part)}
          {note&&<small className={s.reviewNote} lang="zh">{note}</small>}
        </p>;
      })}
      {!frame&&Array.from({length:slots-lines.length},(_,i)=><p key={i} aria-hidden="true" style={{visibility:"hidden"}}>Aa</p>)}
    </div></div>
    <div className={o.subtitle}><p key={id}>{caption}</p></div>
  </>;
}
