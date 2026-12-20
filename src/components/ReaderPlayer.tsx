"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { motion, useMotionValueEvent, useTransform } from "framer-motion";
import { ChevronDown, Pause, Play, RotateCcw, SkipBack, SkipForward, X } from "lucide-react";
import { VerbaSegmented } from "./ui/VerbaMotion";
import type { ArticlePlayback } from "./useArticlePlayback";

function Wave() {
  return <span className="rd-wave" aria-hidden>{[0,1,2,3,4].map(i=><i key={i} style={{animationDelay:-i*.23+"s"}}/>)}</span>;
}
export function MiniPlayer({player:p}:{player:ArticlePlayback}) {
  return <span className="rd-mini" aria-hidden>
    <svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="16"/>
      <motion.circle cx="18" cy="18" r="16" style={{pathLength:p.progress}}/>
    </svg>
    {p.switching || p.phase==="loading" || p.phase==="playing" ? <Wave/> :
      p.phase==="ended" ? <RotateCcw size={14}/> : <Pause size={13}/>}
  </span>;
}

function Timeline({player:p}:{player:ArticlePlayback}) {
  const [hover,setHover] = useState<number|null>(null);
  const [drag,setDrag] = useState<number|null>(null);
  const [percent,setPercent] = useState(()=>Math.floor(p.progress.get()*100));
  useMotionValueEvent(p.progress,"change",v=>setPercent(Math.floor(v*100)));
  const left = useTransform(p.progress,v=>v*100+"%");
  const count = p.sentences.length;
  const preview = drag ?? hover;
  const fraction = (e:PointerEvent<HTMLDivElement>)=>{
    const rect=e.currentTarget.getBoundingClientRect();
    return Math.max(0, Math.min(1,(e.clientX-rect.left)/rect.width));
  };
  const index = (v:number)=>Math.min(count-1,Math.floor(v*count));
  const selected = drag===null ? p.index : index(drag);
  const status = p.switching ? "切换中" : p.phase==="loading" ? "准备朗读" :
    p.phase==="ended" ? "已读完" : p.phase==="error" ? "加载失败" : p.phase==="paused" ? "已暂停" : "正在朗读";
  const fill = drag===null ? left : drag*100+"%";
  return <>
    <div className="rd-audio-meta">
      <span>第 <strong>{selected+1}</strong> / {count} 句</span>
      <span role="status">{p.retry ? <button onClick={()=>void p.switchAccent(p.retry!)}>切换失败 · 重试</button> :
        <>{(p.switching || p.phase==="loading" || p.phase==="playing") && <Wave/>}{status}</>}</span>
      <span>{drag===null?percent:Math.floor(drag*100)}%</span>
    </div>
    <div className="rd-timeline" tabIndex={0} role="slider" aria-label="朗读进度"
      aria-valuemin={1} aria-valuemax={count} aria-valuenow={selected+1}
      aria-valuetext={`第 ${selected+1} 句，共 ${count} 句`}
      onPointerDown={e=>{
        if(e.button!==0 || !e.isPrimary)return;
        e.currentTarget.setPointerCapture(e.pointerId);
        setDrag(fraction(e));
      }}
      onPointerMove={e=>{
        if(e.currentTarget.hasPointerCapture(e.pointerId)) setDrag(fraction(e));
        else if(e.pointerType==="mouse")setHover(fraction(e));
      }}
      onPointerLeave={()=>setHover(null)}
      onLostPointerCapture={()=>setDrag(null)}
      onPointerCancel={()=>{setDrag(null);setHover(null)}}
      onPointerUp={e=>{
        if(!e.currentTarget.hasPointerCapture(e.pointerId))return;
        e.currentTarget.releasePointerCapture(e.pointerId);
        setDrag(null);setHover(null);
        p.seek(index(fraction(e)));
      }}
      onKeyDown={e=>{
        const next:Record<string,number>={ArrowLeft:p.index-1,ArrowDown:p.index-1,ArrowRight:p.index+1,ArrowUp:p.index+1,Home:0,End:count-1};
        if(e.key==="Escape"){setHover(null);return}
        if(Object.hasOwn(next,e.key)){e.preventDefault();p.seek(next[e.key])}
      }}>
      <div className="rd-rail"><motion.div style={{width:fill}}/><motion.i style={{left:fill}}/></div>
      {preview!==null && <div className="rd-preview" aria-hidden style={{left:`clamp(120px,${preview*100}%,100% - 120px)`}}>
        <small>第 {index(preview)+1} 句</small><span>{p.sentences[index(preview)]}</span>
      </div>}
    </div>
  </>;
}

function Rate({player:p}:{player:ArticlePlayback}) {
  const [open,setOpen]=useState(false);
  const box=useRef<HTMLDivElement>(null);
  const trigger=useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    if(!open)return;
    const close=(e:globalThis.PointerEvent)=>{
      if(!box.current?.contains(e.target as Node))setOpen(false);
    };
    document.addEventListener("pointerdown",close);
    return ()=>document.removeEventListener("pointerdown",close);
  },[open]);
  return <div className="rd-rate" ref={box} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false)}}
    onKeyDown={e=>{if(e.key==="Escape"){setOpen(false);trigger.current?.focus()}}}>
    <button ref={trigger} aria-label={`朗读语速 ${p.rate} 倍`} aria-expanded={open} onClick={()=>setOpen(!open)}>
      {p.rate}×<ChevronDown size={12}/>
    </button>
    {open && <div role="group" aria-label="选择语速">{Array.from(new Set([.75,.9,1,1.1,1.2,1.25,p.rate])).sort((a,b)=>a-b).map(r=>
      <button key={r} aria-pressed={r===p.rate} onClick={()=>{p.setRate(r);setOpen(false);trigger.current?.focus()}}>{r}×</button>)}</div>}
  </div>;
}

export function ReaderPlayer({player:p}:{player:ArticlePlayback}) {
  const playing = p.phase==="playing" || p.phase==="loading";
  const label = playing ? "暂停朗读" : p.phase==="ended" ? "重新朗读" : p.phase==="error" ? "重试朗读" : "继续朗读";
  return <div className="rd-player" role="group" aria-label="文章朗读">
    <Timeline player={p}/>
    <div className="rd-transport">
      <VerbaSegmented label="本文口音" value={p.switching ?? p.accent} disabled={!!p.switching}
        options={[{value:"en-US",label:"US"},{value:"en-GB",label:"UK"}]}
        onChange={v=>void p.switchAccent(v)}/>
      <div className="rd-transport-main">
        <button aria-label="上一句" data-tip="" disabled={!p.index} onClick={()=>p.seek(p.index-1)}><SkipBack size={15} fill="currentColor"/></button>
        <button className="rd-play" disabled={!!p.switching} aria-label={label} data-tip="" onClick={p.toggle}>
          {p.switching ? <Wave/> : playing ? <Pause size={15} fill="currentColor"/> :
           p.phase==="ended" || p.phase==="error" ? <RotateCcw size={16}/> : <Play size={15} fill="currentColor"/>}
        </button>
        <button aria-label="下一句" data-tip="" disabled={p.index===p.sentences.length-1} onClick={()=>p.seek(p.index+1)}><SkipForward size={15} fill="currentColor"/></button>
      </div>
      <div className="rd-transport-end"><Rate player={p}/>
        <button aria-label="停止朗读" data-tip="" onClick={p.stop}><X size={15}/></button>
      </div>
    </div>
  </div>;
}
