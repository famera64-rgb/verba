"use client";
import {useEffect,useState,useCallback} from "react";
import {apiFetch} from "@/lib/api";
type Status={ready:number;total:number;bytes:number;teachers:Record<string,{ready:number;total:number}>;busy:boolean;failed:number};
export function SpeechAdmin(){
 const [info,setInfo]=useState<Status>();
 const [loading,setLoading]=useState(false);
 const [error,note]=useState("");
 const check=useCallback(async(fill=false)=>{
  setLoading(true);
  try{
   const res=await apiFetch("/api/admin/speech",{method:fill?"POST":"GET"});
   if(!res.ok)throw Error();
   setInfo(await res.json());note("");
  }catch{note("未能确认音频状态，请重新检查。")}
  finally{setLoading(false)}
 },[]);
 useEffect(()=>{
  if(info&&!info.busy||loading||error)return;
  const timer=setTimeout(()=>void check(),info?5000:0);
  return ()=>clearTimeout(timer);
 },[info,loading,error,check]);
 return <section className="live-admin">
  <h2>固定口语音频</h2>
  <p>预设场景、跟读示范与常用开场白。仅补齐缺失或损坏的文件，不包含个人录音。</p>
  {info&&<>
   <p role="status">{info.busy?"正在后台补齐":info.ready===info.total?"全部就绪":"待补齐"}　{info.ready} / {info.total}　·　{(info.bytes/1048576).toFixed(1)} MB</p>
   <div className="speech-meter"><div style={{width:info.ready/info.total*100+"%"}}/></div>
   <fieldset>{Object.entries(info.teachers).map(([name,n])=><span key={name}>{name}　{n.ready} / {n.total}</span>)}</fieldset>
   {!!info.failed&&!info.busy&&info.ready<info.total&&<p>部分音频未完成，请检查微软语音服务连接后重试。</p>}
  </>}
  <button className="btn btn-secondary" disabled={loading} onClick={()=>check()}>检查完整性</button>{" "}
  <button className="btn btn-dark" disabled={loading||info?.busy||info?.ready===info?.total} onClick={()=>check(true)}>补齐缺失音频</button>
  <p role="alert">{error}</p>
 </section>
}
