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

// Reuse the board clock for caption changes, including manual steps and seeks.
export function pagedTiming(
  offsets:Record<string,number[]>,
  // Each pair is [board beat, number of complete sentences already heard].
  pages:Record<string,readonly [number,number][]>={}
){
  const motion=formTiming(offsets);
  function caption(phase:number,id:string,elapsed:number,source:string){
    const cuts=pages[phase+":"+id];
    if(!cuts||!source)return source;
    const beat=motion.beat(phase,id,elapsed);
    const from=cuts.findLast(([at])=>at<=beat)?.[1]??0;
    const to=cuts.find(([at])=>at>beat)?.[1];
    const sentences=source.match(/[^。？！]+[。？！]?/gu);
    return sentences?.slice(from,to).join("")||source;
  }
  return {...motion,caption};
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
