"use client";
import {useCallback,useRef,useState} from "react";
import {speakEnglish,stopSpeaking} from "@/lib/speech";
import {createWordClock} from "@/lib/word-clock";

type Options={
  accent:"en-US"|"en-GB"; voice:string; speechRate:number; visible:boolean;
  epoch:()=>number; canPlay:(ticket:number)=>boolean;
};

// Both browser boundaries and MP3 playback update the same monotonic word clock.
function track(text:string,clock:ReturnType<typeof createWordClock>,valid:()=>boolean) {
  const tokens=[...text.matchAll(/\S+/g)];
  let total=0,index=-1;
  const ends=tokens.map(([word])=>{
    const letters=word.replace(/[^a-z0-9]/gi,"").length;
    total+=Math.max(2,letters*.85+1.2)+(/[.!?]$/.test(word)?4.5:/[,;:]$/.test(word)?2.4:0);
    return total;
  });
  clock.set(-1);
  return {
    onProgress(at:number,duration:number){
      if(!valid()||duration<=0)return;
      const goal=(at+.08)/duration*total;
      while(index<ends.length-1 && (index<0 || ends[index]<goal))index++;
      clock.set(index);
    },
    onBoundary(offset:number){
      if(!valid())return;
      while(index+1<tokens.length && tokens[index+1].index<=offset)index++;
      clock.set(index);
    }
  };
}
export function useSpeakingPlayback({accent,voice,speechRate,visible,epoch,canPlay}:Options){
  const audioTurn=useRef(0);
  const generation=useRef(0);
  const playbackTrace=useRef<{id:number;start:number;ready:number;label:string}|null>(null);
  const holdReply=useRef(false);
  const cancelPending=useCallback(()=>++audioTurn.current,[]);
  const isHeld=useCallback(()=>holdReply.current,[]);
  const setHeld=useCallback((held:boolean)=>{holdReply.current=held;},[]);
  const isCurrent=useCallback((turn:number)=>audioTurn.current===turn,[]);
  const tracePlayback=useCallback((value:typeof playbackTrace.current)=>{playbackTrace.current=value;},[]);
  const [failedAudio,failAudio]=useState<number|null>(null);
  const [timing,setTiming]=useState("");
  const [sample,setSample]=useState<number|null>(null);
  const [speakingMsgId,setSpeakingMsgId]=useState<number|null>(null);
  const [clock]=useState(createWordClock);
  const original=useRef<HTMLAudioElement|null>(null);
  const [playingUserAudioId,setOriginal]=useState<number|null>(null);

  const stopUserAudioPlayback=useCallback(()=>{
    const audio=original.current;
    original.current=null;
    if(audio){
      audio.onended=audio.onerror=null;
      audio.pause();
      setOriginal(null);
    }
  },[]);
  const resetPlayback=useCallback(()=>{
    generation.current++;
    stopUserAudioPlayback();
    stopSpeaking();
    setSample(null);
    setSpeakingMsgId(null);
    playbackTrace.current=null;
  },[stopUserAudioPlayback]);
  function togglePlayUserAudio(id:number,url:string){
    holdReply.current=true;
    audioTurn.current++;
    resetPlayback();
    if(playingUserAudioId===id)return;
    const audio=new Audio(url);
    original.current=audio;
    audio.onplaying=()=>{if(original.current===audio)setOriginal(id);};
    const done=()=>{if(original.current===audio)stopUserAudioPlayback();};
    audio.onended=audio.onerror=done;
    void audio.play().catch(done);
  }
  const play=useCallback((id:number,text:string,demo:boolean,slow:boolean,onFinished?:()=>void)=>{
    if(!visible||document.hidden)return;
    const ticket=epoch();
    audioTurn.current++;
    const run=++generation.current;
    stopUserAudioPlayback();
    stopSpeaking();
    setSpeakingMsgId(null);
    setSample(null);
    if((demo?sample:speakingMsgId)===id){onFinished?.();return;}
    const valid=()=>run===generation.current&&canPlay(ticket);
    let ended=false;
    const done=()=>{
      if(ended)return;
      ended=true;
      if(valid()){
        generation.current++;
        setSample(null);
        setSpeakingMsgId(null);
      }
      onFinished?.();
    };
    const clean=text.trim();
    if(!clean){done();return;}
    failAudio(null);
    if(!demo)setSpeakingMsgId(id);
    const progress=track(clean,clock,valid);
    speakEnglish(clean,{accent,voice,rate:slow?Math.min(.8,speechRate):speechRate,...progress,
      onStart(){
        if(!valid())return;
        if(demo)setSample(id);
        progress.onBoundary(0);
        const trace=playbackTrace.current;
        if(!demo&&trace?.id===id){
          const now=performance.now();
          setTiming(trace.label+" · 起播 "+Math.round(now-trace.ready)+"ms · 总计 "+Math.round(now-trace.start)+"ms");
          playbackTrace.current=null;
        }
      },onError(){if(valid())failAudio(id);done()},onEnd:done,onInterrupted:done});
  },[visible,epoch,canPlay,stopUserAudioPlayback,sample,speakingMsgId,clock,accent,voice,speechRate]);
  const speakWithSync=useCallback((id:number,text:string,end?:()=>void)=>play(id,text,false,false,end),[play]);
  function playSample(id:number,text:string,slow=false){
    holdReply.current=true;
    play(id,text,true,slow);
  }
  return {failedAudio,failAudio,cancelPending,isHeld,setHeld,isCurrent,tracePlayback,timing,setTiming,sample,speakingMsgId,clock,playingUserAudioId,
    stopUserAudioPlayback,togglePlayUserAudio,resetPlayback,speakWithSync,playSample};
}
