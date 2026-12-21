"use client";

import { useEffect, useRef, type ReactNode, type CSSProperties } from "react";
import { Check, Volume2, ArrowRight } from "lucide-react";
import { preferredIpa } from "@/lib/phonetics";
import { speakEnglish, stopSpeaking } from "@/lib/speech";
import type { SpellingPreferences } from "@/lib/spelling-preferences";
import type { VocabWord } from "@/lib/types";
import { Phonetic } from "./Phonetic";
import { coreGloss } from "../TeachingGloss";

export function SpellingLetters({answer, typed, error, ghost, children}:{
  answer:string; typed:string; error:number; ghost?:boolean; children?:ReactNode;
}) {
  const done = typed === answer;
  return <div className="study-letters" data-done={done} aria-live="polite">
    {Array.from(answer).map((letter,i)=>{
      const cursor = i===typed.length;
      const state = done ? "wave" : i<typed.length ? "typed" : cursor && error ? "miss" : "wait";
      return <span key={i+"-"+state+(cursor ? error : "")}
        className={"spell-"+state} data-cursor={cursor} data-space={letter===" " && !cursor}
        style={{"--delay":Math.min(32,240/answer.length)*i+"ms"} as CSSProperties}>
        {typed[i] ?? (ghost ? letter : " ")}
      </span>;
    })}
    {children}
  </div>;
}

export function SpellMeaning({word}:{word:VocabWord}) {
  const meaning=coreGloss(word);
  return <div className="spell-meaning" lang="zh-CN">
    {meaning.split(/；(?=[a-z]+\.)/i).map((line,i)=>{
      const pos=line.match(/^([a-z]+\.)\s*/i);
      const label=pos?.[1] ?? (!i && word.partOfSpeech);
      return <div key={i}>{label && <em>{label}</em>}{line.slice(pos?.[0].length ?? 0)}</div>;
    })}
  </div>;
}

// A read-only snapshot. Leaving this view never submits an answer.
export function SpellingResult({word,accent,rate,preferences,active,advance}:{
  word:VocabWord; accent:"en-US"|"en-GB"; rate:number; preferences:SpellingPreferences;
  active:boolean; advance:()=>void;
}) {
  const button=useRef<HTMLButtonElement>(null);
  const {pause,pronounce,meaning}=preferences;
  const answer=word.word.trim();
  useEffect(()=>{
    if(!active)return;
    button.current?.focus({preventScroll:true});
    if(pronounce && !document.hidden)speakEnglish(answer,{accent,rate});
    return ()=>stopSpeaking();
  },[active,answer,accent,rate,pronounce]);
  useEffect(()=>{
    if(!active)return;
    const key=(e:KeyboardEvent)=>{
      if(e.defaultPrevented || e.isComposing || e.shiftKey || e.code!=="Space" || e.altKey || e.ctrlKey || e.metaKey ||
        (e.target!==document.body && e.target!==button.current))return;
      e.preventDefault();
      if(!e.repeat)advance();
    };
    window.addEventListener("keydown",key);
    const timer=pause==="manual"?undefined:window.setTimeout(advance,pause*1000);
    return ()=>{window.removeEventListener("keydown",key);window.clearTimeout(timer)};
  },[active,pause,advance]);
  return <section className="study-spell spell-result">
    <span className="spell-success" role="status"><Check size={15}/> 拼写正确</span>
    <SpellingLetters answer={answer} typed={answer} error={0}/>
    <button type="button" className="btn btn-ghost spell-audio" aria-label="再听一遍"
      onClick={()=>{speakEnglish(answer,{accent,rate});button.current?.focus({preventScroll:true})}}>
      <Phonetic value={preferredIpa(word,accent)} /><Volume2 size={17}/>
    </button>
    {meaning && <SpellMeaning word={word}/>}
    <button type="button" ref={button} className="btn btn-secondary spell-next" onClick={advance}>
      继续 <kbd>空格</kbd><ArrowRight size={15}/>
      {typeof pause==="number" && <span aria-hidden style={{animationDuration:pause+"s"}}/>}
    </button>
  </section>;
}
