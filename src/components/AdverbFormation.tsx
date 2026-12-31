"use client";

import {formTiming} from "./FormBoard";
import {SentenceAssembly} from "./VerbSpelling";
import s from "./VerbSpelling.module.css";

export const adverbTiming=formTiming({
  "0:roomCheck":[2.3,4.83],
  "2:slowBuild":[4.1,5.4,6.45],
  "2:happyZh":[3.9],"2:happyBuild":[2,3.15,5.3,9.5,10.42,11.45,12.05,13.16],
  "2:waveZh":[1.7,3.36],"2:easyBuild":[2.25,3.36,4.12,4.8,5.91]
});

const forms=[
  {base:"slow",prefix:"The train moves",result:"slowly",ids:["slowBuild","train"]},
  {base:"happy",prefix:"She waves",result:"happily",ids:["happy","happyZh","happyBuild","wave","waveZh"]},
  {base:"easy",prefix:"She lifts the bag",result:"easily",ids:["easyBuild","easily","easilyZh"]}
];

export function adverbFrame(phase:number,id:string,elapsed:number){
  const form=forms.find(item=>item.ids.includes(id));
  if(!form)return null;
  const {base,prefix,result}=form;
  const beat=adverbTiming.beat(phase,id,elapsed);
  const happy=base==="happy";
  const showAction=id!=="happy"&&(id!=="happyZh"||beat>0);
  const compare=id==="waveZh"&&beat===1;
  // The same stages follow the teacher's words, including when stepping backwards.
  const step=id==="happyBuild"?beat-3:id==="easyBuild"?beat:id==="slowBuild"?beat+2:
    id==="happy"||id==="happyZh"?0:5;
  const inspect=id==="happyBuild"&&beat===1?"last":id==="happyBuild"&&beat===2?"before":undefined;
  const note=inspect==="last"?"看末尾的 y":inspect==="before"?"y 前的 p 是辅音字母":
    id==="happyBuild"&&beat===3?"happy 有两个音节":step===1||step===2?"把 y 换成 i":
    step===3||step===4?"加上 -ly":"";
  return <div className={s.board} key={base} data-compare={compare}>
    {happy&&<div className={s.sentence} lang="en">The girl is <span data-lit={compare||!showAction&&id==="happyZh"}>happy</span>.</div>}
    <div className={s.action} data-show={showAction} aria-hidden={!showAction}>
      <SentenceAssembly base={base} result={result} prefix={prefix}
        change={base==="slow"?undefined:"replace"} inspect={inspect}
        pendingEnding="ly" ending={step>=3?"ly":""} edit={step>=1} join={step>=2} attached={step>=4} placed={step>=5}/>
    </div>
    <div className={s.note} key={note}>{note}</div>
  </div>;
}
