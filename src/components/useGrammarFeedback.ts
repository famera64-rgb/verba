"use client";

import { useCallback, useEffect, useRef } from "react";
import { claimSpeechFocus } from "@/lib/speech";
import mix from "@/lib/grammar/relative-guided.json";

export type GrammarCue = keyof typeof mix.voice.feedback|"right";

// Only a new action can request feedback. A restored answer is always silent.
export function useGrammarFeedback(muted:boolean,step:number) {
  const current=useRef<(()=>void)|null>(null);
  const played=useRef(new Set<GrammarCue>());
  const enabled=useRef(false);
  const stop=useCallback(()=>current.current?.(),[]);

  useEffect(()=>{
    enabled.current=!muted;
    const hide=()=>{if(document.hidden)stop();};
    document.addEventListener("visibilitychange",hide);
    return ()=>{
      enabled.current=false;
      stop();
      document.removeEventListener("visibilitychange",hide);
    };
  },[muted,step,stop]);

  const play=useCallback((cue:GrammarCue)=>{
    if(!enabled.current||document.hidden)return;
    // One voice prompt of each kind per visit. Keep subsequent successes short.
    if(played.current.has(cue)){
      if(cue==="again")return;
      cue="right";
    }
    const clip=new Audio(cue==="right"?"/grammar/feedback/right.mp3":"/grammar/relative/"+mix.voice.feedback[cue]);
    const finish=()=>{
      if(current.current!==finish)return;
      current.current=null;
      clip.pause();
      release();
    };
    const release=claimSpeechFocus(finish);
    current.current=finish;
    clip.onended=clip.onerror=finish;
    clip.onplaying=()=>played.current.add(cue);
    void clip.play().catch(finish);
  },[]);
  return {play,stop};
}
