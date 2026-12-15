"use client";
import { useEffect, useRef, type Dispatch, type SetStateAction } from "react";
import type { SpeakingMessage } from "@/lib/types";
import { apiFetch } from "@/lib/api";

export function useSpeakingFeedback(
  visible: boolean,
  sessionId: number | undefined,
  messages: SpeakingMessage[],
  setMessages: Dispatch<SetStateAction<SpeakingMessage[]>>,
) {
  const deadlines=useRef(new Map<string,number>());
  // Only refresh outstanding coaching rows. Never replace a newer draft, recording or reply.
  const pendingIds = messages
    .filter((m) => m.coachState === "pending")
    .map((m) => m.id)
    .slice(0, 32)
    .join(",");

  useEffect(() => {
    if (!visible || !pendingIds || !sessionId) return;
    const controller = new AbortController();
    let timer = 0;
    let failures = 0;
    const ids=pendingIds.split(",").map(Number);
    const limits=deadlines.current;
    const key=(id:number)=>sessionId+":"+id;
    const activeKeys=new Set(ids.map(key));
    for(const id of limits.keys())if(!activeKeys.has(id))limits.delete(id);
    for(const id of ids) if(!limits.has(key(id))) limits.set(key(id),Date.now()+60000);
    async function refresh() {
      let rows: SpeakingMessage[]=[];
      let permanent=false;
      try {
        const res=await apiFetch("/api/speaking/sessions/"+sessionId+"?coach="+pendingIds,{
          headers:{"X-Verba-Passive":"1"},
          signal:AbortSignal.any([controller.signal,AbortSignal.timeout(8000)]),
        });
        permanent=res.status===404 || res.status===401 || res.status===403;
        if(!res.ok) throw Error();
        const data=await res.json();
        if(!Array.isArray(data.messages))throw Error();
        rows=data.messages;
        failures=0;
      } catch { failures++; }
      if(controller.signal.aborted)return;
      const completed=new Map(rows.filter(m=>m.sessionId===sessionId && m.coachState!=="pending").map(m=>[m.id,m]));
      const stopped=ids.filter(id=>completed.has(id)||permanent||Date.now()>=(limits.get(key(id))??0));
      if(stopped.length){
        for(const id of stopped)limits.delete(key(id));
        setMessages(list=>list.map(m=>{
          if(m.sessionId!==sessionId||m.coachState!=="pending"||!stopped.includes(m.id))return m;
          const result=completed.get(m.id);
          if(!result)return {...m,coachState:"unavailable"};
          return {...m,feedback:result.feedback,coachState:result.coachState??(result.feedback?undefined:"failed")};
        }));
        return; // changed pendingIds schedules the remaining rows
      }
      timer=window.setTimeout(refresh,Math.min(8000,1500*2**failures));
    }
    timer = window.setTimeout(refresh, 850);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [visible, pendingIds, sessionId, setMessages]);

  return (id:number)=>{
    deadlines.current.delete(sessionId+":"+id);
    setMessages(list=>list.map(m=>m.sessionId===sessionId && m.id===id && m.coachState==="unavailable"
      ? {...m,coachState:"pending"} : m));
  };
}
