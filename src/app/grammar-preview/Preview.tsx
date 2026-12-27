"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import ClauseClass, { rehearsalView } from "@/components/ClauseClass";
import type { LessonView } from "@/lib/grammar/engine";
import { blankAnswer, nextOpen, respond } from "@/lib/grammar/practice";
import { course, questions } from "./a01";

// Development only. Reuse the review player without loading or updating an account.
const intro=course.starts.at(-1)!;
const count=questions.length;
const source:LessonView={
  id:course.id,version:1,revision:"preview",generation:"preview",active:false,updatedEdition:false,
  rule:"",examples:[],step:0,question:null,practiceCount:count,items:[],complete:false,helpedSteps:[],total:intro+count,
  review:questions.map(([prompt,sentence,options,answer,hint,explanation,kind="choice",pieces=[]])=>({
    prompt,sentence,options,hint,kind,pieces,first:null,selected:null,feedback:{answer,explanation,independent:true}
  }))
};
export default function Preview(){
  const router=useRouter();
  const [{step,answers},update]=useState(()=>({step:0,answers:questions.map(blankAnswer)}));
  function view(at:number,result:typeof answers){
    const lesson=rehearsalView(source,{cursor:at-intro,answers:result});
    return at===source.total?lesson:{...lesson,review:[]};
  }
  const lesson=view(step,answers);
  return <main style={{padding:"24px clamp(14px,4vw,52px)"}}>
    <p style={{textAlign:"center",marginBottom:12}}>A01 · 课堂验证稿 · 无配音，刷新后重置</p>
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
