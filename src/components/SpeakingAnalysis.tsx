"use client";

import { useEffect,useId, useRef, useState, type ReactNode } from "react";
import {motion,useReducedMotion,animate} from "framer-motion";
import { ChevronDown, Volume2, AudioLines, TextQuote } from "lucide-react";
import type { SpeakingMessage, PronunciationResult } from "@/lib/types";
import "./speaking-analysis.css";

type Props = {
  feedback: SpeakingMessage["feedback"];
  status: SpeakingMessage["coachState"];
  score?: PronunciationResult;
  reading?: NonNullable<SpeakingMessage["feedback"]>["reading"];
  phase?: "pending"|"failed"|"done";
  retry:()=>void;
  refresh:()=>void;
  repairing:boolean;
  repair:()=>void;
  inspect:()=>void;
  onSpeak: (text: string, slow?: boolean) => void;
};

function Count({value}:{value:number}){
  const el=useRef<HTMLSpanElement>(null);
  const reduced=useReducedMotion();
  useEffect(()=>{
    if(reduced)return;
    const a=animate(0,value,{duration:0.42,onUpdate:n=>{if(el.current)el.current.textContent=String(Math.round(n));}});
    return ()=>a.stop();
  },[value,reduced]);
  return <span ref={el}>{value}</span>;
}
export function SpeakingAnalysis({ feedback: f, status, score, onSpeak,reading,phase,retry,refresh,inspect,repairing,repair }: Props) {
  const [waiting,setWaiting]=useState(false);
  useEffect(()=>{
    const timer=setTimeout(()=>setWaiting(phase==="pending"),phase==="pending"?150:0);
    return ()=>clearTimeout(timer);
  },[phase]);
  const attempts=reading?.attempts??[];
  const scores=attempts.filter(a=>a.result.engine==="tencent_soe").map(a=>a.result.overallScore);
  const delta=scores.length>1?scores.at(-1)!-scores.at(-2)!:0;
  const id = useId();
  const header = useRef<HTMLButtonElement>(null);
  const [open, expand] = useState(false);
  const [selected, select] = useState<string | null>(null);
  const [more, showAll] = useState(false);
  const notes = f?.grammarNotes ?? [];
  const acoustic = score?.engine === "tencent_soe";
  const weak = score?.words.filter(w => w.status !== "good").sort((a,b) => a.accuracy-b.accuracy) ?? [];
  const groups: { key:string; title:string; hint:string; content:ReactNode }[] = [];

  function example(text:string, zh?:string, slow=false) {
    return <div className="sa-example">
      <div><strong lang="en">{text}</strong>{zh && <p>{zh}</p>}</div>
      <button type="button" aria-label={(slow ? "慢速示范 " : "朗读 ") + text}
        onClick={() => onSpeak(text,slow)}><Volume2 size={15}/></button>
    </div>;
  }

  if (f && (notes.length || f.hasError && f.corrected)) {
    groups.push({key:"grammar",title:"语法纠错",hint:notes.length ? notes.length+" 处" : "查看修改",
      content:<>
        {f.corrected && example(f.corrected)}
        {notes.slice(0,more ? undefined : 3).map((n,i)=><div className="sa-item" key={i}>
          <del>{n.original}</del> → <strong>{n.fix}</strong><p>{n.reason}</p>
        </div>)}
        {notes.length>3 && <button type="button" onClick={()=>showAll(!more)}>{more?"收起多余建议":"再看 "+(notes.length-3)+" 处"}</button>}
      </>});
  }

  if (score) {
    const metrics = [["准确度",score.accuracyScore],["流利度",score.fluencyScore],["完整度",score.completenessScore]] as const;
    groups.push({key:"score",title:acoustic?"发音评测":"跟读核对",hint:acoustic?score.overallScore+" 分":"文字匹配",
      content:acoustic?<><div className="sa-metrics">{metrics.map(([title,value])=>
        <div key={title}>{title} <b>{value}</b><div><i style={{width:Math.min(100,Math.max(0,value))+"%"}}/></div></div>)}</div>
        {weak.length>0&&<p>展开「发音改善」可听慢速示范。</p>}</>:<>
        <p>{score.notice} 本次仅核对识别文字，无法判断真实发音与流利度。</p>
        {score.transcript && <div>识别结果 · {score.transcript}</div>}
        {weak.length>0 && <p>建议核对 · {weak.map(w=>w.word).join(" / ")}</p>}
      </>});
  }
  const upgrade=f?.bandUpgrade;
  const alternatives=f?.nativeAlternatives?.filter(a=>a.en && a.en!==upgrade?.expression)??[];
  if (upgrade?.expression || alternatives.length) {
    groups.push({key:"phrasing",title:"地道表达",hint:(alternatives.length+Number(!!upgrade?.expression))+" 种说法",
      content:<>
        {upgrade?.expression && example(upgrade.expression,upgrade.expressionZh)}
        {upgrade?.reason && <p>{upgrade.reason}</p>}
        {alternatives.map((a,i)=><div key={i}>{example(a.en,a.zh)}</div>)}
      </>});
  }
  if (acoustic && (weak.length || score.phonemeTips?.length)) {
    groups.push({key:"sounds",title:"发音改善",hint:"慢速示范",content:<>
      {weak.slice(0,3).map((w,i)=><div key={i}>{example(w.word,w.status==="missing"?"可能漏读":w.accuracy+" 分",true)}</div>)}
      {score.phonemeTips?.map((t,i)=><p key={i}><b>{t.word} /{t.phone}/</b>　{t.tip}</p>)}
    </>});
  }
  if (score?.linkingTips?.length) {
    groups.push({key:"link",title:"连读示范",hint:score.linkingTips.length+" 组",
      content:score.linkingTips.map((t,i)=><div key={i}>{example(t.phrase,t.hint,true)}</div>)});
  }
  if(attempts.length>0)groups.push({key:"history",title:"练习记录",hint:attempts.length+" 次",content:<>
    {!!scores.length&&<p>首次发音评分 {scores[0]} · 最佳 {Math.max(...scores)} · 最近 {scores.at(-1)}</p>}
    {attempts.slice().reverse().map((a,i)=><div className="sa-item" key={a.id}>
      第 {attempts.length-i} 次{(i<attempts.length-1 || !f) && " · 匹配 "+a.match+"%"} · {a.result.engine==="tencent_soe"?a.result.overallScore+" 分":"仅文字核对"}
      <p lang="en">{a.transcript}</p>
    </div>)}
  </>});
  const analyzing=phase==="pending" && waiting;
  if (!groups.length && !f && !status && !analyzing && phase!=="failed") return null;
  const summary = notes.length ? notes.length+" 处可改善" : f?.hasError ? "建议修改" :
    acoustic ? score.overallScore+" 分" : score ? "文字核对" : f ? "表达自然" :
    status==="pending"?"整理中…":"建议未完成";
  const enabled = !!(groups.length || f?.encouragement || f?.usedTargetWords?.length);
  return <div className="sa" data-open={open} onKeyDown={e=>{
    if (e.key==="Escape" && open) {
      e.stopPropagation(); expand(false); header.current?.focus({preventScroll:true});
    }
  }}>
    <button ref={header} type="button" className="sa-head" disabled={!enabled}
      aria-expanded={open} aria-controls={id} onClick={()=>{
        if(!open && selected===null)select(groups[0]?.key??"");
        if(!open)inspect();
        expand(!open);
      }}>
      {score?<AudioLines size={15}/>:<TextQuote size={15}/>}
      <b>{!f&&!status?"跟读分析":"表达分析"}</b><motion.span role="status" key={attempts.length} initial={{opacity:0}} animate={{opacity:1}}>
        {acoustic?<><Count value={score.overallScore}/> 分{delta!==0 && (delta>0?" ↑ ":" ↓ ")+Math.abs(delta)}</>:score?"文字核对":null}
        {f && <>{score?" · ":""}{notes.length || f.hasError ? summary : "未发现明显语法问题"}</>}
      </motion.span>
      {enabled && <ChevronDown className="sa-arrow" size={15}/>}
    </button>
    {analyzing&&<div className="sa-wait" role="status"><AudioLines size={16}/>正在分析发音…</div>}
    {phase==="failed"&&<div className="sa-wait">发音分析未完成 <button type="button" onClick={retry}>重新分析</button></div>}
    {status==="unavailable" ? <div className="sa-wait">暂未取得语法分析<button type="button" onClick={refresh}>重新获取</button></div>
      :status&&<div className="sa-wait" role="status">{status==="pending"?"正在分析语法…":<>语法分析未完成 <button type="button" disabled={repairing} onClick={repair}>{repairing?"正在分析…":"重新分析语法"}</button></>}</div>}
    <div id={id} className="sa-fold" inert={!open} data-open={open}><div>
      {groups.map(g=>{
        const active=selected===g.key;
        return <div className="sa-group" key={g.key}>
          <button type="button" aria-controls={id+g.key} aria-expanded={active}
            onClick={()=>select(active?"":g.key)}>
            <b>{g.title}</b><span>{g.hint}</span><ChevronDown className="sa-arrow" size={14}/>
          </button>
          <div id={id+g.key} inert={!active} className="sa-fold" data-open={active}>
            <div><div className="sa-body">{g.content}</div></div>
          </div>
        </div>;
      })}
      {!!f?.usedTargetWords?.length && <p className="sa-foot">已使用 · {f.usedTargetWords.join(" / ")}</p>}
      {f?.encouragement && <p className="sa-foot">{f.encouragement}</p>}
    </div></div>
  </div>;
}
