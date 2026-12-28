import type {ReactNode} from "react";
import s from "./VerbForms.module.css";

// Playback, manual stepping and seeking all use the same points within a cue.
export function formTiming(offsets:Record<string,number[]>){
  const points=(phase:number,id:string)=>offsets[phase+":"+id]??[];
  return {
    beats:(phase:number,cues:{id:string;at:number}[])=>
      cues.flatMap(c=>points(phase,c.id).map(offset=>c.at+offset)),
    beat:(phase:number,id:string,elapsed:number)=>
      points(phase,id).filter(at=>elapsed+.01>=at).length
  };
}

export function Line({children,note,hidden=false}:{children:ReactNode;note?:ReactNode;hidden?:boolean}){
  return <p lang="en" className={s.example} data-hidden={hidden} aria-hidden={hidden}>
    {children}
    {note&&<small lang="zh">{note}</small>}
  </p>;
}

export function Focus({children,on}:{children:ReactNode;on:boolean}){
  return <span data-ending={on}>{children}</span>;
}
