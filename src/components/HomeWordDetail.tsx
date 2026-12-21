"use client";

import {useRef, useState} from "react";
import {mergeMemory, saveMemory} from "@/lib/manual-memory";
import type {StudyPlan} from "@/lib/study";
import type {VocabWord, Wordbook} from "@/lib/types";
import type {Level} from "@/lib/learning-profile";
import {catalogEntry} from "@/lib/wordbook-catalog";
import {WordDetail} from "./WordDetail";
import {STATUS_LABELS, useDetailContent} from "./useDetailContent";
import {useToast} from "./ToastProvider";

type Props = {
  initial:VocabWord; plan:StudyPlan; book:Wordbook|null; level?:Level|null;
  accent:"en-US"|"en-GB"; rate:number; pending:boolean;
  close:()=>void; refresh:()=>void;
};

export default function HomeWordDetail({initial,plan,book,level,accent,rate,pending,close,refresh}:Props){
  const [word,setWord]=useState(initial);
  const [saving,setSaving]=useState(false);
  const lock=useRef(false);
  const {pushToast}=useToast();
  const content=useDetailContent(word.word,setWord,refresh);
  const exampleLevel=level??catalogEntry(book?.catalogTag,book?.name,book?.description)?.suggestedLevel;
  async function grade(value:Parameters<typeof saveMemory>[1]){
    if(lock.current||pending)return;
    lock.current=true;
    setSaving(true);
    try {
      const result=await saveMemory(word,value,plan);
      const after=result.word;
      if(after)setWord(prev=>mergeMemory(prev,word,after));
      if(result.ok && after)pushToast(word.word+" · "+STATUS_LABELS[after.status].label,"success");
      else {
        if(result.missing||after&&after.createdAt!==word.createdAt)close();
        pushToast(result.error??"未能更新学习状态","error");
      }
    }catch{
      pushToast("保存未确认，正在重新获取学习状态","error");
    }finally{
      lock.current=false;
      setSaving(false);
      refresh();
    }
  }
  return <WordDetail {...content} word={word} status={STATUS_LABELS[word.status].label}
    book={book} level={exampleLevel} accent={accent} rate={rate}
    grade={grade} rating={saving||pending} close={close} changed={()=>{close();refresh()}}/>;
}
