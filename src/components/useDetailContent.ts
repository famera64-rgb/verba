"use client";

import React, {useEffect, useState} from "react";
import type {VocabWord} from "@/lib/types";
import {apiFetch} from "@/lib/api";
import {ActionError} from "./ui/VerbaConfirm";
import {useToast} from "./ToastProvider";

export const STATUS_LABELS: Record<string, { label: string; cls: string }> = {
  new: { label: "新词", cls: "tag" },
  learning: { label: "需巩固", cls: "tag tag-danger" },
  fuzzy: { label: "模糊", cls: "tag tag-warn" },
  mastered: { label: "已掌握", cls: "tag tag-accent" },
};

type Forms = {
  inflections: {label:string;form:string}[];
  derivatives: {pos:string;word:string;meaningZh:string}[];
};

export function useDetailContent(word:string|undefined,
  applyExamples:(update:(word:VocabWord)=>VocabWord)=>void,onDataChanged:()=>void){
  const {pushToast}=useToast();
  const key=word?.trim().toLowerCase();
  const [forms,setForms]=useState<{key:string;data:Forms}>();
  useEffect(()=>{
    if(!key)return;
    const controller=new AbortController();
    const {signal}=controller;
    void apiFetch("/api/vocab/forms",{
      method:"POST",headers:{"Content-Type":"application/json"},signal,
      body:JSON.stringify({word:key,fetchDerivatives:false})
    }).then(async res=>{
      if(!res.ok)throw Error();
      const data=await res.json();
      if(!signal.aborted)setForms({key,data:{inflections:data.inflections??[],derivatives:data.derivatives??[]}});
    }).catch(()=>{if(!signal.aborted)pushToast("词形加载失败，请重新打开详情","error")});
    return ()=>controller.abort();
  },[key,pushToast]);
  const [exampleBusy, setExampleBusy] = useState<string>();
  const updatingExample=React.useRef(false);
  const [collocationZhMap, setCollocationZhMap] = useState<Record<string, string>>({});
  const [collocationLoading, setCollocationLoading] = useState<Record<string, boolean>>({});

  const lookupCollocationZh = async (phrase: string) => {
    if (/[\u4e00-\u9fa5]/.test(phrase) || collocationZhMap[phrase] || collocationLoading[phrase]) {
      return;
    }
    setCollocationLoading((prev) => ({ ...prev, [phrase]: true }));
    try {
      const res = await apiFetch("/api/vocab/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ word: phrase, forceAI: true }),
      });
      const data = (await res.json()) as { entry?: { meaningZh?: string } };
      if (data.entry?.meaningZh && !data.entry.meaningZh.includes("暂未收录")) {
        setCollocationZhMap((prev) => ({ ...prev, [phrase]: data.entry!.meaningZh! }));
      }
    } catch {
      pushToast("搭配释义加载失败，请重试","error");
    } finally {
      setCollocationLoading((prev) => ({ ...prev, [phrase]: false }));
    }
  };

  const updateExample = async (word: VocabWord, senseId: string, index?: number) => {
    if(updatingExample.current)throw new ActionError("请等待上一次操作完成");
    updatingExample.current=true;
    setExampleBusy(word.id+":"+senseId);
    try {
      const res = await apiFetch(`/api/vocab/${word.id}/example`, {
        method: index===undefined ? "POST" : "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({word:word.word,createdAt:word.createdAt,senseId,
          count:word.examples.filter(e=>e.senseId===senseId).length,
          index,example:index===undefined?undefined:word.examples[index]}),
      });
      const data = await res.json() as {examples?: VocabWord["examples"];error?:string};
      const examples=data.examples;
      if(examples){
        const sync=(w:VocabWord)=>w.id===word.id && w.createdAt===word.createdAt ? {...w,examples} : w;
        applyExamples(sync);
        onDataChanged();
      }
      if(!res.ok||!examples)throw new ActionError(data.error??"操作未完成，请重试");
      if(index===undefined)pushToast("个人例句已保存","success");
    } catch(error) {
      if(index!==undefined)throw error;
      pushToast(error instanceof ActionError?error.message:"未收到生成结果，请刷新核对","error");
    } finally {
      updatingExample.current=false;
      setExampleBusy(undefined);
    }
  };

  return {
    forms:forms && forms.key===key ? forms.data : undefined,
    translations:collocationZhMap, translating:collocationLoading, translate:lookupCollocationZh,
    busy:exampleBusy, updateExample,
  };
}
