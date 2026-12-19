"use client";

import {useEffect, useState} from "react";
import {accountId, apiFetch} from "@/lib/api";
import {StudyOutbox, conflictBranch, emptySnapshot, type Snapshot} from "@/lib/study-outbox";
import type {StudyPlan} from "@/lib/study";
import {useToast} from "./ToastProvider";

export type StudySync = Snapshot & {box?:StudyOutbox};

export function useStudySync(owner:number|null,accept:(plan:StudyPlan)=>void,refresh:()=>void){
  const [state,setState]=useState<StudySync>(emptySnapshot);
  useEffect(()=>{
    if(owner===null)return;
    let storage:Storage;
    try{ storage=window.localStorage; }
    catch{
      queueMicrotask(()=>setState({...emptySnapshot,phase:"storage"}));
      return;
    }
    const box=new StudyOutbox(owner,storage,async (action,compact,signal)=>{
      if(accountId()!==owner)throw Error("Owner changed");
      const start=performance.now();
      const res=await apiFetch("/api/study",{
        method:"POST",headers:{"Content-Type":"application/json","X-Study-Reply":compact?"patch-v1":"full-v1"},
        body:JSON.stringify(action),signal,
      });
      const ms=Math.round(performance.now()-start);
      if(ms>=800) console.info("[study] slow response",{ms,server:res.headers.get("Server-Timing")});
      return res;
    },accept);
    const unsubscribe=box.subscribe(()=>setState({...box.read(),box}));
    const changed=(event:StorageEvent)=>{
      if(event.key?.startsWith("verba:study:v1:"+owner+":") && event.newValue===null){
        if(box.read().phase==="conflict")box.retry();
        refresh();
      }
    };
    box.start();
    window.addEventListener("online",box.retry);
    window.addEventListener("storage",changed);
    return ()=>{
      unsubscribe();
      box.stop();
      window.removeEventListener("online",box.retry);
      window.removeEventListener("storage",changed);
    };
  },[owner,accept,refresh]);
  return state.box && state.box.owner!==owner ? emptySnapshot : state;
}

export function StudySyncStatus({sync}:{sync:StudySync}){
  const {confirmAction}=useToast();
  const {phase,items,box}=sync;
  if(phase==="ready")return null;
  const blocked=phase==="conflict";
  return <div className={"study-sync "+phase} role="status">
    {phase==="storage" ? "本机暂时无法缓存答题，需联网确认保存" :
      blocked ? "学习计划已变化，"+items.length+" 条本地答题待核对" :
      phase==="offline" ? items.length+" 条答题已暂存，正在重试" :
      items.length+" 条答题正在同步"}
    {phase!=="sending" && box && <button type="button" onClick={box.retry}>重试</button>}
    {blocked && box && <button type="button" onClick={()=>confirmAction({
      title:"以服务器进度为准？", tone:"warning",action:"放弃未同步答题",
      detail:"跨设备、恢复备份或跨天后，旧答题不会强行写入。确认会清除本机这批待核对记录，未保存的单词需要重新学习。",
      subject:items[0].day+" · "+conflictBranch(items).length+" 条",
      run:async()=>{box.discardConflict(items);return "已保留服务器进度"},
    })}>核对</button>}
  </div>;
}
