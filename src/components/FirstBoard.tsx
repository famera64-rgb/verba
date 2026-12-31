"use client";

import recordings from "@/lib/grammar/first-guided.json";
import {first,firstUnits,classroomId,pairedTasks,firstHint,type FirstUnit} from "@/lib/grammar/first";
import type { Scene } from "@/lib/grammar/relative";
import {firstCheck} from "@/lib/grammar/first-feedback";
import {verbBoard} from "./VerbForms";
import {negativeBoard} from "./NegativeForms";
import {nounBoard,beBoard} from "./IntroForms";
import {subjectBoard,objectBoard,partsQuestionFrame} from "./SentenceParts";
import type { Classroom } from "./grammarClassrooms";
import {LessonBoard,boardTrack,type BoardScript} from "./LessonBoard";

const boards:Partial<Record<FirstUnit,BoardScript>>={
  A01:nounBoard,Q01:beBoard,Q02:subjectBoard,Q03:objectBoard,
  Q04:verbBoard,Q05:negativeBoard,
};

export const firstClassrooms:Classroom[]=firstUnits.map(unit=>{
  const {tracks,checks,phases}=recordings[unit];
  const {title,goal,summary,topics}=first[unit];
  const seconds=Math.round(tracks.reduce((n,t)=>n+t.seconds,0));
  const overview=`讲解 ${Math.floor(seconds/60)} 分 ${seconds%60} 秒 · ${Object.keys(checks).length} 次互动 · ${topics.length} 道练习`;
  const skills=phases.flatMap((name,step)=>{
    const matches=topics.flatMap(([label,stage],i)=>stage===step?[[i,label,step] as const]:[]);
    return matches.length?[{title:name,topics:matches}]:[];
  });
  const scenes=Object.fromEntries(Object.entries(checks).map(([key,value])=>[key,firstCheck(unit,Number(key),value as Scene)]));
  const guidedTracks=tracks.map((track,phase)=>{
    // Leo is the only two-step transformation. Mia's new examples each start with the helper in place.
    const checkpoints=track.checkpoints.map(stop=>unit==="Q05"&&stop.step===3?{...stop,continues:true}:stop);
    return boardTrack({...track,checkpoints},phase,boards[unit]);
  });
  return {
    id:classroomId(unit),basic:unit,point:unit,chapter:1,title,
    phases:[...phases,"课后练习","课堂回顾"],starts:Array.from({length:tracks.length+1},(_,i)=>i),
    summary:[...summary],skills,
    practice:{pairs:pairedTasks[unit],markRange:unit==="Q02"||unit==="Q03",
      hint:(index,choice,fallback)=>firstHint(unit,index,choice,fallback)},
    presentation:{kind:"guided",tracks:guidedTracks,checks:scenes,goal,overview,review:topics.map(([,,cue])=>"c"+cue),
      questionFrame:unit==="Q02"||unit==="Q03"?partsQuestionFrame:undefined,
      Board:props=><LessonBoard {...props} cues={guidedTracks[props.phase].cues} board={boards[unit]}
        final={props.phase===phases.length-1}
        cover={props.phase===0?first[unit].cover:undefined}/>}
  };
});
