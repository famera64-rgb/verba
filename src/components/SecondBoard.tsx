"use client";

import recordings from "@/lib/grammar/second-guided.json";
import {motion} from "framer-motion";
import {second,secondUnits,practiceSelection,secondPairs} from "@/lib/grammar/second";
import type {Scene} from "@/lib/grammar/relative";
import type {Classroom} from "./grammarClassrooms";
import {LessonBoard,Speaker,boardTrack} from "./LessonBoard";
import GrammarRelation from "./GrammarRelation";
import s from "./SecondBoard.module.css";

// Keep the sentence mounted as the teacher changes focus. Only the marked words and notes change.
function Examples({lines}:{lines:string[]}){
  const linked=lines.some(line=>line.includes("["));
  return <div className={s.examples} data-dialogue={lines[0].includes("|")}>
    {lines.map((raw,i)=>{
      const [speaker,body]=raw.includes("|")?raw.split("|"):["",raw];
      const [text,note]=body.split("::");
      const plain=text.replace(/[\[\]{}*]/g,"");
      return <motion.div key={i} className={s.example} layout="position" transition={{duration:.42,ease:[.2,.75,.2,1]}}>
        {speaker&&<Speaker label={speaker}/>}
        <p key={plain} lang={/[一-龥]/.test(plain)?"zh":"en"}>{text.split(/(\[[^\]]+\]|\{[^}]+\}|\*[^*]+\*)/).map((part,j)=>{
          if(!j||j%2===0)return part;
          return <span key={j} data-from={part.startsWith("[")} data-to={part.startsWith("{")}
            className={part.startsWith("{")?undefined:s.emphasis}>{part.slice(1,-1)}</span>;
        })}</p>
        {note&&<small key={note} className={s.note}>{note}</small>}
      </motion.div>;
    })}
    {linked&&<GrammarRelation key={lines.join("\n")}/>}
  </div>;
}

export const secondClassrooms:Classroom[]=secondUnits.map(id=>{
  const {phases,tracks,checks}=recordings[id];
  const {title,goal,cover,topics,summary}=second[id];
  const guided=tracks.map((track,i)=>boardTrack(track,i));
  const duration=Math.round(tracks.reduce((total,t)=>total+t.seconds,0));
  const skills=phases.flatMap((name,step)=>{
    const matches=topics.flatMap(([label,stage],i)=>stage===step?[[i,label,step] as const]:[]);
    return matches.length?[{title:name,topics:matches}]:[];
  });
  return {
    id,point:id,chapter:2,title,summary:[...summary],skills,
    phases:[...phases,"课后练习","课堂回顾"],starts:Array.from({length:tracks.length+1},(_,i)=>i),
    changed:id==="A02"?"1":undefined,
    practice:{selection:practiceSelection[id],pairs:secondPairs[id],recording:`second/${id}`},
    presentation:{kind:"guided",tracks:guided,checks:checks as unknown as Record<number,Scene>,goal,
      overview:`讲解 ${Math.floor(duration/60)} 分 ${duration%60} 秒 · ${Object.keys(checks).length} 次互动 · ${topics.length} 道练习`,
      review:topics.map(([,,cue])=>cue),
      Board:({phase,time})=>{
        const cues=guided[phase].cues;
        return <LessonBoard phase={phase} time={time} cues={cues} heading={phases[phase]}
          cover={phase===0?{label:"第二章 · "+title,title:cover}:undefined}
          board={{frame:(_,key)=><Examples lines={cues.find(c=>c.id===key)!.lines}/>}}/>;
      }
    }
  };
});
