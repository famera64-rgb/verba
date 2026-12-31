import type {ComponentType,ReactNode} from "react";
import type {StructureProps} from "./StructureBoard";
import {pagedTiming} from "./FormBoard";
import {Line,Part} from "./StructureBoard";
import board from "./PredicateBoard.module.css";
import lesson from "./TimeLesson.module.css";
import s from "./TimeBoard.module.css";

export type TimeFrame={p:StructureProps;b:number};

// Offsets are in seconds from the start of the current spoken cue. Keep one
// source for the animation, the next/previous buttons and restoring a seek.
export function timeBoard(
  offsets:Record<string,number[]>,stages:ComponentType<TimeFrame>[],
  // Each pair is [board beat, number of complete sentences already heard].
  pages:Record<string,readonly [number,number][]>={}
){
  const timing=pagedTiming(offsets,pages);
  function Board(p:StructureProps){
    const Stage=stages[p.phase];
    return <div className={board.board+" "+lesson.lesson+" "+s.stage} data-playing={p.playing}>
      <Stage p={p} b={timing.beat(p.phase,p.id,p.elapsed)}/>
    </div>;
  }
  return {timing,Board};
}

export function Lines({children,label,compact=false}:{children:ReactNode;label?:ReactNode;compact?:boolean}){
  return <div className={s.lines} data-compact={compact}>
    {label&&<div className={s.caption} lang="zh">{label}</div>}
    {children}
  </div>;
}

// Only mark the phrase we are talking about. Keep the punctuation and the
// surrounding words in the same DOM positions when a mark comes or goes.
export function TextLine({text,focus,note,hidden=false}:{text:string;focus?:string|false;note?:string;hidden?:boolean}){
  const at=focus?text.indexOf(focus):-1;
  return <Line hidden={hidden}>{focus&&at>=0?<>{text.slice(0,at)}<Part tone="focus" note={note}>{focus}</Part>{text.slice(at+focus.length)}</>:text}</Line>;
}

export function Prompt({children}:{children:ReactNode}){
  return <span lang="zh" className={lesson.ask}>{children}</span>;
}

export function ScriptLines({p}:{p:StructureProps}){
  const lines=p.cues.find(c=>c.id===p.id)?.lines??[];
  return <Lines>{lines.map(t=>/[一-龥]/.test(t)?<Prompt key={t}>{t}</Prompt>:<Line key={t}>{t}</Line>)}</Lines>;
}
