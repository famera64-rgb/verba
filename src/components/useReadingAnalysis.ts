"use client";
import {useRef,useState} from "react";
import {apiFetch} from "@/lib/api";
import {blobToWavBase64} from "@/lib/speech";
import type {SpeakingFeedback,PronunciationResult} from "@/lib/types";

type Reading = NonNullable<SpeakingFeedback["reading"]>;
type Job = {refText:string;transcript:string;audio:Promise<string|null>;attemptId:string};
type State = {phase:"pending"|"failed"|"done";reading?:Reading};
export function prepareReading(refText:string, transcript:string, recording:Promise<Blob|null>|null):Job {
  const audio=Promise.resolve(recording).then(blob=>blob?.size?blobToWavBase64(blob):null).catch(()=>null);
  return {refText,transcript,audio,attemptId:crypto.randomUUID()};
}
export function useReadingAnalysis(update:(id:number,result:PronunciationResult)=>void) {
  const [states,set]=useState<Record<number,State>>({});
  const jobs=useRef(new Map<number,Job>());
  const running=useRef(new Set<number>());
  async function run(id:number,job=jobs.current.get(id)){
    if (!job || running.current.has(id)) return;
    running.current.add(id);
    jobs.current.set(id,job);
    set(old=>({...old,[id]:{...old[id],phase:"pending"}}));
    try {
      const audioBase64=await job.audio;
      const r=await apiFetch("/api/speaking/pronunciation",{
        method:"POST",headers:{"Content-Type":"application/json"},signal:AbortSignal.timeout(150000),
        body:JSON.stringify({messageId:id,attemptId:job.attemptId,refText:job.refText,transcript:job.transcript,audioBase64,voiceFileType:2})
      });
      if(!r.ok) throw Error();
      const data=await r.json();
      if(!data.reading || !data.result) throw Error();
      if(jobs.current.get(id)!==job)return;
      jobs.current.delete(id);
      update(id,data.result);
      set(old=>({...old,[id]:{phase:"done",reading:data.reading}}));
    } catch {
      if(jobs.current.get(id)===job)set(old=>({...old,[id]:{...old[id],phase:"failed"}}));
    } finally {
      running.current.delete(id);
    }
  }
  return {states,run};
}
