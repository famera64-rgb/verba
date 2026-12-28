"use client";

import recordings from "@/lib/grammar/first-guided.json";
import {first,firstUnits,classroomId,revisedPractice,pairedTasks,firstHint,type FirstUnit} from "@/lib/grammar/first";
import type { Scene } from "@/lib/grammar/relative";
import {firstCheck} from "@/lib/grammar/first-feedback";
import {verbBeats,verbFrame} from "./VerbForms";
import {negativeBeats,negativeFrame} from "./NegativeForms";
import {nounBoard,beBoard} from "./IntroForms";
import {subjectBoard,objectBoard} from "./SentenceParts";
import type { Classroom } from "./grammarClassrooms";
import {LessonBoard,boardTrack,type BoardScript} from "./LessonBoard";

const boards:Partial<Record<FirstUnit,BoardScript>>={
  A01:nounBoard,Q01:beBoard,Q02:subjectBoard,Q03:objectBoard,
  Q04:{frame:verbFrame,beats:verbBeats},Q05:{frame:negativeFrame,beats:negativeBeats},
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
  if(unit==="Q05"){
    // Keep the source sentence in sight when the learner transforms it.
    for(const [step,source] of [[4,"Leo walks to school."],[9,"The boys are tired."],[10,"The boys play tennis."]] as const){
      scenes[step]={...scenes[step],sentence:source+"\n"+scenes[step].sentence.split("\n")[0]};
    }
  }
  const guidedTracks=tracks.map((track,phase)=>{
    const checkpoints=track.checkpoints.map(stop=>{
      if(unit!=="Q05"||![3,5,7].includes(stop.step))return stop;
      // Use the same two lines and blank positions for both parts.
      const follow=scenes[stop.step+1];
      const target=follow.sentence.replace(scenes[stop.step].answer,"___");
      scenes[stop.step]={...scenes[stop.step],sentence:target};
      return {...stop,continues:true};
    });
    return boardTrack({...track,checkpoints},phase,boards[unit]);
  });
  return {
    id:classroomId(unit),basic:unit,point:unit,chapter:1,title,
    changed:revisedPractice[unit]===undefined?undefined:String(revisedPractice[unit]+1),
    phases:[...phases,"课后练习","课堂回顾"],starts:Array.from({length:tracks.length+1},(_,i)=>i),
    summary:[...summary],skills,
    practice:{pairs:pairedTasks[unit],markRange:unit==="Q02"||unit==="Q03",
      hint:(index,choice,fallback)=>firstHint(unit,index,choice,fallback)},
    presentation:{kind:"guided",tracks:guidedTracks,checks:scenes,goal,overview,review:topics.map(([,,cue])=>"c"+cue),
      Board:props=><LessonBoard {...props} cues={guidedTracks[props.phase].cues} board={boards[unit]}
        heading={phases[props.phase]} final={props.phase===phases.length-1}
        cover={props.phase===0?{label:"第一章 · "+title,title:first[unit].cover}:undefined}/>}
  };
});
