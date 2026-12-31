import {useId,useLayoutEffect,useState,type ReactNode} from "react";
import {motion,useReducedMotion} from "framer-motion";
import LessonDoor from "./LessonDoor";
import s from "./PredicateBoard.module.css";
import board from "./StructureBoard.module.css";

export type Tone="focus"|"reference"|false;
export type StructureProps={phase:number;id:string;elapsed:number;playing:boolean;cues:{id:string;lines:string[]}[]};
export function Line({children,hidden=false}:{children:ReactNode;hidden?:boolean}){
  return <div className={s.line} lang="en" aria-hidden={hidden}>{children}</div>;
}

export function Part({children,tone,note}:{children:ReactNode;tone:Tone;note?:string}){
  return <span className={s.part} data-tone={tone}>{children}
    {note&&<span className={s.note} aria-hidden={!tone} lang="zh">{note}</span>}
  </span>;
}

// Keep each phrase whole, including its label. On a narrow board only the
// phrases wrap. The final stop travels with the last phrase as the line grows.
export function Writing({parts,count,extend=false}:{parts:ReactNode[];count:number;extend?:boolean}){
  const reduced=useReducedMotion();
  const period=useId();
  return <div className={board.writing} lang="en" data-extend={extend}>
    {parts.slice(0,count).map((part,i)=><motion.span key={i} className={board.word}
      layout={reduced?false:"position"} transition={{layout:{duration:.43,ease:[.2,.7,.2,1]}}}>
      {part}{i===count-1&&<motion.span layoutId={reduced?undefined:period} transition={{duration:.4,ease:[.2,.7,.2,1]}} className={board.period}>.</motion.span>}
    </motion.span>)}
  </div>;
}

export function Intro({text}:{text:string}){
  return <p key={text} lang="zh">{text}</p>;
}

// Audio time updates are coarse. Only interpolate the small moving graphic
// between two samples. Pausing, stepping or seeking always restores the supplied time.
export function useBoardTime({elapsed,playing}:Pick<StructureProps,"elapsed"|"playing">,active:boolean,start:number,span:number){
  const [sample,advance]=useState({at:-1,time:0});
  const moving=playing&&active&&elapsed>=start-.4&&elapsed<start+span;
  useLayoutEffect(()=>{
    if(!moving)return;
    const base=performance.now();
    let frame:number;
    function tick(now:number){
      const delta=Math.max(0,(now-base)/1000);
      advance({at:elapsed,time:elapsed+Math.min(.33,delta)});
      if(delta<.33)frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[elapsed,moving]);
  return moving&&sample.at===elapsed?sample.time:elapsed;
}

export function useBoardMotion(p:Pick<StructureProps,"elapsed"|"playing">,active:boolean,start:number,span:number){
  const reduced=useReducedMotion();
  const time=useBoardTime(p,active&&!reduced,start,span);
  if(!active)return 0;
  const t=Math.min(1,Math.max(0,(time-start)/span));
  return reduced?Number(time>=start):t*t*(3-2*t);
}

export function Door({kind,id,elapsed,playing,fixedWide=false}:Pick<StructureProps,"id"|"elapsed"|"playing">&{kind:"lift"|"room";fixedWide?:boolean}){
  const opening=id==="opens",pulling=kind==="room"&&id==="pull";
  const start=opening ? .52 : 1.18,span=opening ? .93 : 1.54;
  const progress=useBoardMotion({elapsed,playing},opening||pulling,start,span);
  const closed=id==="lift"||id==="close";
  return <LessonDoor kind={kind} open={opening?progress:closed?0:1}
    wide={fixedWide?1:pulling?progress:closed||opening?0:1}/>;
}
