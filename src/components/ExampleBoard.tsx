import type {ComponentType,ReactNode} from "react";
import type {PracticeGuide} from "@/lib/grammar/lesson-guide";
import type {Classroom,PracticeAudio} from "./grammarClassrooms";
import {narratedBoard} from "./LessonBoard";
import {WordEntry} from "./ContinuousBoard";
import {Part} from "./StructureBoard";
import {Lines,Prompt,timeBoard,type TimeFrame} from "./TimeBoard";
import s from "./ExampleBoard.module.css";

type Guided=Extract<Classroom["presentation"],{kind:"guided"}>;
type Lesson=Parameters<typeof narratedBoard>[0];
type Recording=Parameters<typeof narratedBoard>[1];
type Layout={
  stages?:Record<number,ComponentType<TimeFrame>>;
  beats?:Record<string,number[]>;
  captions?:Record<string,readonly [number,number][]>;
  entries?:Record<number,[base:string,meaning:string,mode?:"recall"]>;
  question?:Guided["questionInput"];
  frame?:Guided["questionFrame"];
  Reading?:Guided["Reading"];
};

// Retain the original line when the teacher adds a mark, a gloss or a second
// example. A new sentence enters on its own. Chapter-specific scenes may
// supply their own rows, or take over the whole board.
export function ExampleLine({line,hidden=false}:{line:string;hidden?:boolean}){
  const [source,note]=line.split("::");
  if(/[一-龥]/.test(source))return <div data-hold={hidden} aria-hidden={hidden}><Prompt>{source}</Prompt></div>;
  return <div className={s.sentence} lang="en" data-hold={hidden} aria-hidden={hidden}
    data-long={source.length>=44} data-note={!!note}>
    {source.split(/(\*[^*]+\*|~[^~]+~)/g).map((part,i)=>{
      if(i%2===0)return part;
      return <Part key={i} tone={part.startsWith("*")?"focus":"reference"} note={note}>{part.slice(1,-1)}</Part>;
    })}
  </div>;
}

export function Examples({p,rows,label,children}:{p:TimeFrame["p"];rows?:string[];label?:ReactNode;children?:ReactNode}){
  const lines=rows??p.cues.find(c=>c.id===p.id)!.lines;
  return <Lines label={label} compact={lines.length>2}>
    {children}
    {lines.map((line,i)=><ExampleLine key={line.split("::")[0].replace(/[*~]/g,"")+i} line={line}/>)}
  </Lines>;
}

function Example({p}:TimeFrame){return <Examples p={p}/>;}

export function exampleClass(
  chapter:number,id:string,recording:PracticeAudio,lesson:Lesson,practice:PracticeGuide,
  audio:Recording,{stages,beats,captions,entries,question,frame,Reading}:Layout
):Classroom{
  const {timing,Board}=timeBoard(beats??{},audio.tracks.map((_,i)=>stages?.[i]??Example),captions);
  const input:Guided["questionInput"]=(phase,step,value,choose,locked)=>{
    const entry=entries?.[step];
    if(!entry)return question?.(phase,step,value,choose,locked)??null;
    const [base,meaning,mode]=entry;
    const sentence=(audio.checks as Guided["checks"])[step].sentence;
    return <WordEntry key={step} base={base} meaning={meaning} recall={mode==="recall"} sentence={sentence} value={value} choose={choose} locked={locked}/>;
  };
  const {presentation,...sections}=narratedBoard(lesson,audio,timing,Board,entries||question?input:undefined);
  return {id,point:id,chapter,...sections,presentation:{...presentation,questionFrame:frame,Reading},
    practice:{...practice,recording,markRange:true}};
}

export type LessonLayout=Layout;
