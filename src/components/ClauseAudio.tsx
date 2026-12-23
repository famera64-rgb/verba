"use client";

import { useEffectEvent, useEffect, useRef, useState } from "react";
import { Pause, Volume2 } from "lucide-react";
import { claimSpeechFocus } from "@/lib/speech";
import { newExplanations, explanations, type Explanation } from "@/lib/grammar/explanations";
import tracks from "@/lib/grammar/relative-audio.json";
import s from "./ClauseClass.module.css";

export type Accent = Exclude<keyof typeof tracks,"lesson">;

export function useRecording(file:string) {
  const audio=useRef<HTMLAudioElement>(null);
  const release=useRef<(()=>void)|null>(null);
  const [status,setStatus]=useState<"paused"|"loading"|"playing"|"error">("paused");
  const active=status==="playing"||status==="loading";

  useEffect(()=>{
    const player=audio.current!;
    const pause=()=>{if(document.hidden)player.pause();};
    document.addEventListener("visibilitychange",pause);
    return ()=>{
      document.removeEventListener("visibilitychange",pause);
      release.current?.();
      player.pause();
    };
  },[]);

  function fail(){
    release.current?.();
    setStatus("error");
  }
  function play(from?:number){
    const player=audio.current!;
    if(player.error)player.load();
    if(from!==undefined)player.currentTime=from;
    if(!player.paused)return;
    release.current=claimSpeechFocus(()=>player.pause());
    setStatus("loading");
    player.play().catch(e=>{
      if(e.name!=="AbortError"&&player===audio.current)fail();
    });
  }
  const events={
    ref:audio,src:"/grammar/relative/"+file,
    onPlaying:()=>{if(!audio.current?.paused)setStatus("playing");},
    onWaiting:()=>{if(!audio.current?.paused)setStatus("loading");},
    onPause:()=>{
      if(!audio.current?.paused)return;
      release.current?.();
      setStatus(old=>old==="error"?old:"paused");
    },
    onError:fail,
  };
  function seek(at:number){
    const player=audio.current;
    if(player&&!player.error)player.currentTime=at;
  }
  return {events,status,active,play,seek,pause:()=>audio.current?.pause()};
}

export function ReadExample({sentence,accent}:{sentence:string;accent:Accent}){
  const files:Record<string,string>=tracks[accent].examples;
  const file=files[sentence];
  const player=useRecording(file);
  if(!file)return null;
  const label=player.status==="error"?"朗读失败，重试":player.active?"暂停朗读":"朗读原句";
  return <button type="button" aria-label={label} title={label} className={s.read}
    onClick={()=>player.active?player.pause():player.play()}>
    <audio preload="none" {...player.events}/>
    {player.active?<Pause size={16}/>:<Volume2 size={16}/>}
    {player.status==="error"&&label}
  </button>;
}

type ExplanationProps={name:Explanation;auto?:boolean;muted:boolean;delay?:number};
export function ExplanationAudio(props:ExplanationProps){
  if(Object.hasOwn(newExplanations,props.name)&&!Object.hasOwn(tracks.lesson.supplements,"explain-"+props.name+".mp3"))return null;
  return <ExplanationClip key={props.name} {...props}/>;
}
function ExplanationClip({name,auto=false,muted,delay=350}:ExplanationProps){
  const player=useRecording("explain-"+name+".mp3");
  const [show,toggle]=useState(false);
  const manual=useRef(false);
  const start=useEffectEvent(()=>{
    if(!manual.current&&!muted&&!document.hidden)player.play(0);
  });
  useEffect(()=>{
    if(!auto)return;
    const timer=window.setTimeout(start,delay);
    const cancel=()=>clearTimeout(timer);
    document.addEventListener("visibilitychange",cancel);
    return ()=>{cancel();document.removeEventListener("visibilitychange",cancel);};
  },[auto,delay]);
  useEffect(()=>{if(muted)player.events.ref.current?.pause();},[muted,player.events.ref]);
  return <div className={s.explain}>
    <audio preload={auto&&!muted?"metadata":"none"} {...player.events}/>
    <button onClick={()=>{manual.current=true;if(player.active)player.pause();else player.play();}}>
      {player.active?<Pause size={15}/>:<Volume2 size={15}/>}
      {player.active?"暂停讲解":player.status==="error"?"播放失败，重试":"听讲解"}
    </button>
    <button aria-expanded={show} onClick={()=>toggle(!show)}>{show?"收起文字":"看讲解稿"}</button>
    {show&&<p>{explanations[name]}</p>}
  </div>;
}
