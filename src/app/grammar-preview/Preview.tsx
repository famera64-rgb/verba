"use client";

import { secondLessons } from "@/lib/grammar/second-lessons";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ClauseClass, { rehearsalView } from "@/components/ClauseClass";
import type { LessonView } from "@/lib/grammar/engine";
import { blankAnswer, nextOpen, respond } from "@/lib/grammar/practice";
import { course as demo, questions as examples } from "./a01";
import { prepareClassroom } from "@/components/advancedClassrooms";
import { classrooms, type Classroom } from "@/components/grammarClassrooms";
import type { Question } from "@/lib/grammar/content";

// Development only. Reuse the review player without loading or updating an account.
export default function Preview(){
  return <LessonPreview course={demo} questions={examples} label="A01 · 课堂验证稿 · 无配音，刷新后重置"/>;
}

export function LessonPreview({course,questions,label}:{course:Classroom;questions:Question[];label:string}){
  const intro=course.starts.at(-1)!;
  const count=questions.length;
  const source:LessonView={
    id:course.id,version:1,revision:"preview",generation:"preview",active:false,updatedEdition:false,
    rule:"",examples:[],step:0,question:null,practiceCount:count,items:[],complete:false,helpedSteps:[],total:intro+count,
    review:questions.map(([prompt,sentence,options,answer,hint,explanation,kind="choice",pieces=[]])=>({
      prompt,sentence,options,hint,kind,pieces,first:null,selected:null,feedback:{answer,explanation,independent:true}
    }))
  };
  const router=useRouter();
  const [{step,answers},update]=useState(()=>({step:0,answers:questions.map(blankAnswer)}));
  function view(at:number,result:typeof answers){
    return rehearsalView(source,{cursor:at-intro,answers:result});
  }
  const lesson=view(step,answers);
  return <main style={{padding:"24px clamp(14px,4vw,52px)"}}>
    <p style={{textAlign:"center",marginBottom:12}}>{label}</p>
    <ClauseClass course={course} accent="en-US" lesson={lesson} busy={false} retry={null}
      exit={()=>router.push("/")} send={async(op,choice)=>{
        let target=step;
        const i=step-intro;
        const next=answers.slice();
        if(op==="jump")target=choice!;
        else if(op==="summary"&&lesson.complete)target=source.total;
        else if(op==="next")target=intro+nextOpen(lesson.items.map(item=>item.done),i);
        else if(op==="answer"||op==="hint")next[i]=respond(answers[i],op==="hint"?null:choice!,questions[i][3]);
        else return;
        update({step:target,answers:next});
        return view(target,next);
      }}/>
  </main>;
}


export function RecordedPreview({unit,questions}:{unit:string;questions:Question[]}){
  const [course,setCourse]=useState(()=>classrooms.get(unit));
  const [error,fail]=useState(false);
  useEffect(()=>{
    let live=true;
    void prepareClassroom(unit).then(()=>{if(live)setCourse(classrooms.get(unit));}).catch(()=>{if(live)fail(true);});
    return ()=>{live=false;};
  },[unit]);
  if(error)return <div role="alert">课堂加载失败。<button onClick={()=>location.reload()}>重试</button></div>;
  if(!course)return <div role="status">正在准备课堂…</div>;
  return <LessonPreview course={course} questions={questions} label={course.title+"试学 · 不记进度，刷新后重置"}/>;
}

export function SecondLessonPreview({unit}:{unit:"A06"|"A07"}){
  return <RecordedPreview unit={unit} questions={secondLessons.find(item=>item.id===unit)!.questions}/>;
}
