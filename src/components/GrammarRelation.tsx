"use client";

import {useLayoutEffect,useRef,useState} from "react";
import s from "./ClauseClass.module.css";

type Box=Pick<DOMRect,"left"|"top"|"width"|"height">;

// Use the same coordinate system for both endpoints, including during layout transforms.
export function relationPath(box:Box,from:Box,to:Box,width:number,height:number,wrapped=false){
  if(!box.width||!box.height||!width||!height||!from.width||!to.width)return "";
  const local=(r:Box)=>({
    x:(r.left+r.width/2-box.left)*width/box.width,
    y:(r.top+r.height/2-box.top)*height/box.height,
    h:r.height*height/box.height
  });
  const a=local(from),b=local(to);
  const delta=b.y-a.y;
  if(Math.abs(delta)<Math.min(a.h,b.h)*.45){
    const y=Math.min(a.y-a.h*.36,b.y-b.h*.36);
    const rise=Math.min(20,7+Math.abs(a.x-b.x)*.06);
    return `M ${a.x} ${y} Q ${(a.x+b.x)/2} ${y-rise} ${b.x} ${y}`;
  }
  const dir=Math.sign(delta);
  const y=a.y+dir*(a.h/2-3),v=b.y-dir*(b.h/2-3);
  const mid=(y+v)/2;
  // Keep intervening lines clear in a narrow, wrapped sentence.
  if(wrapped&&Math.abs(delta)>Math.max(a.h,b.h)*1.5){
    const edge=a.x+b.x<width?-5:width+5;
    const inset=edge<0?1:-1;
    const radius=Math.min(10,Math.abs(a.x-edge)/2,Math.abs(b.x-edge)/2);
    const turn=edge+inset*radius;
    return `M ${a.x} ${y} H ${turn} Q ${edge} ${y} ${edge} ${y+dir*radius} V ${v-dir*radius} Q ${edge} ${v} ${turn} ${v} H ${b.x}`;
  }
  const bend=dir*Math.min(8,Math.abs(v-y)/4);
  return `M ${a.x} ${y} C ${a.x} ${mid+bend} ${b.x} ${mid-bend} ${b.x} ${v}`;
}

export default function GrammarRelation({wrapped=false}:{wrapped?:boolean}){
  const ref=useRef<SVGSVGElement>(null);
  const [line,setLine]=useState("");
  useLayoutEffect(()=>{
    const svg=ref.current!,board=svg.parentElement!;
    const from=board.querySelector("[data-from=true]");
    const to=board.querySelector("[data-to=true]");
    if(!from||!to||from===to)return;
    let frame=0,until=0;
    const measure=()=>{
      setLine(relationPath(svg.getBoundingClientRect(),from.getBoundingClientRect(),to.getBoundingClientRect(),
        svg.clientWidth,svg.clientHeight,wrapped));
      if(performance.now()<until)frame=requestAnimationFrame(measure);
    };
    const follow=()=>{
      cancelAnimationFrame(frame);
      until=performance.now()+500;
      measure();
    };
    const observer=new ResizeObserver(follow);
    [board,from,to,from.parentElement!,to.parentElement!].forEach(el=>observer.observe(el));
    document.fonts?.addEventListener("loadingdone",follow);
    window.addEventListener("resize",follow);
    follow();
    return ()=>{
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.fonts?.removeEventListener("loadingdone",follow);
      window.removeEventListener("resize",follow);
    };
  },[wrapped]);
  return <svg ref={ref} className={s.relation} aria-hidden="true">
    {line&&<path d={line} pathLength="1"/>}
  </svg>;
}
