"use client";
import { memo, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Check, Mic, Square, Volume2, AudioLines, Gauge } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { LIVE_PERSONAS, SPEAKING_PERSONAS } from "@/lib/speaking-presets";
import { speakEnglish, stopSpeaking } from "@/lib/speech";

import type {createWordClock} from "@/lib/word-clock";

export function PlayingText({ clock, text, demo = false }: {
  clock: ReturnType<typeof createWordClock>; text: string; demo?: boolean;
}) {
  const current = useSyncExternalStore(clock.subscribe, clock.read, clock.read);
  return <div lang="en" aria-label={demo ? "标准读法" : undefined} style={{lineHeight:1.65}}>
    {text.trim().split(/(\s+)/).map((token,i) => i%2 ? token :
      <span key={i} className="spk-read-word" data-stage={i/2===current?"current":i/2>current?"next":"past"}>{token}</span>)}
  </div>;
}

function Wave() {
  return <span className="spk-wave" aria-hidden="true"><i/><i/><i/></span>;
}

export const TeacherPicker = memo(function TeacherPicker({live, value, select, rate, visible = true}:{
  live:boolean; value:string; select:(id:string)=>void; rate:number; visible?:boolean;
}) {
  const reduce=useReducedMotion();
  const [preview,setPreview]=useState("");
  const current=useRef("");
  const stop=useCallback(()=>{
    if(current.current) stopSpeaking();
    current.current="";
    setPreview("");
  },[]);
  useEffect(()=>{
    if(!visible && current.current) {
      stopSpeaking();
      current.current="";
      queueMicrotask(()=>setPreview(""));
    }
  },[visible]);
  useEffect(()=>()=>{
    if(current.current) stopSpeaking();
    current.current="";
  },[]);
  return <div className={live?"spk-persona-grid spk-live-grid":"spk-persona-grid"}>
    {(live?LIVE_PERSONAS:SPEAKING_PERSONAS).map(p=>{
      const selected=value===p.id;
      const playing=preview===p.id;
      const hint=playing?"停止试听":p.name+" · "+(p.accent==="en-GB"?"英音试听":"美音试听");
      return <div key={p.id} className={"spk-persona-card"+(selected?" is-selected":"")+(playing?" is-previewing":"")}
        onPointerMove={e=>{
          if(reduce || e.pointerType==="touch")return;
          const el=e.currentTarget, rect=el.getBoundingClientRect();
          el.style.setProperty("--mx",e.clientX-rect.left+"px");
          el.style.setProperty("--my",e.clientY-rect.top+"px");
        }}>
        <button type="button" className="spk-pick" aria-pressed={selected}
          aria-label={p.name+" · "+p.role} onClick={()=>{if(current.current!==p.id)stop();select(p.id);}}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.avatarUrl} decoding="async" style={{backgroundColor:p.avatarBg}} alt="" className="spk-persona-img"/>
          <span className="spk-persona-sheen" aria-hidden="true"/>
          <span className="spk-persona-scrim" aria-hidden="true"/>
          {selected&&!reduce&&<motion.span className="spk-persona-edge-sweep" aria-hidden="true"
            initial={{x:"-120%",opacity:.9}} animate={{x:"140%",opacity:0}} transition={{duration:.65,ease:[.22,1,.36,1]}}/>}
          {selected&&<motion.span className="spk-persona-check" initial={reduce?false:{scale:.5,opacity:0}}
            animate={{scale:1,opacity:1}} transition={{type:"spring",stiffness:520,damping:24}}>
            <Check size={12} strokeWidth={3}/>
          </motion.span>}
          <span className="spk-persona-footer"><span style={{minWidth:0}}>
            <span className="spk-persona-name">{p.name}<span className="spk-persona-accent">{p.accent==="en-GB"?"UK":"US"}</span></span>
            <span className="spk-persona-role">{p.role}</span>
          </span></span>
        </button>
        {!live&&<button type="button" className={"spk-voice-btn"+(playing?" is-playing":"")}
          aria-label={hint} data-tip={hint} onClick={()=>{
            const toggle=current.current===p.id;
            stop();
            if(toggle)return;
            select(p.id);
            current.current=p.id;
            const done=()=>{if(current.current===p.id){current.current="";setPreview("");}};
            speakEnglish("Hi! I'm "+p.name+". Ready to practice English together?",{
              accent:p.accent,voice:p.voice,rate,onStart:()=>{if(current.current===p.id)setPreview(p.id);},
              onInterrupted:done,onEnd:done,
            });
          }}>{playing?<Wave/>:<Volume2 size={14}/>}</button>}
      </div>;
    })}
  </div>;
});

type Actions = {
  demo:boolean; slow:boolean; original:boolean; retrying:boolean;
  disabled:boolean; busy:boolean; rate:number;
  play:(slow:boolean)=>void; replay?:()=>void; retry?:()=>void;
};
export function MessageActions({demo,slow,original,retrying,disabled,busy,rate,play,replay,retry}:Actions) {
  return <div className="spk-actions" role="group" aria-label="练习操作">
    <span className="spk-demo-pair">
      <button type="button" disabled={busy} aria-pressed={demo} aria-label={demo?"停止示范":"听标准读法"} data-tip="" onClick={()=>play(false)}>
        {demo?<Wave/>:<Volume2/>}<span>示范</span>
      </button>
      <button type="button" disabled={busy} aria-pressed={slow} data-tip="" aria-label={slow?"停止慢读":"慢速示范"} onClick={()=>play(true)}>
        {slow?<Wave/>:<Gauge/>}{Math.round(Math.min(.8,rate)*100)/100}×
      </button>
    </span>
    {replay&&<button type="button" disabled={busy} aria-pressed={original} aria-label={original?"停止原声":"听我的原声"} data-tip="" onClick={replay}>
      {original?<Wave/>:<AudioLines/>}<span>原声</span>
    </button>}
    {retry&&<button type="button" disabled={disabled} aria-pressed={retrying} aria-label={retrying?"取消重读":"重新练习"} data-tip="" onClick={retry}>
      {retrying?<Square/>:<Mic/>}<span>{retrying?"取消":"重练"}</span>
    </button>}
  </div>;
}
