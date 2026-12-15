"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { ChevronDown, Volume2, AudioLines, TextQuote } from "lucide-react";
import type { SpeakingMessage, PronunciationResult } from "@/lib/types";
import "./speaking-analysis.css";

type Props = {
  feedback: SpeakingMessage["feedback"];
  status: SpeakingMessage["coachState"];
  score?: PronunciationResult;
  onSpeak: (text: string, slow?: boolean) => void;
};

export function SpeakingAnalysis({ feedback: f, status, score, onSpeak }: Props) {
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
        <p>腾讯云声学评测 · 点击原句单词可听示范</p></>:<>
        <p>本次仅核对识别文字，无法判断真实发音与流利度。</p>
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
  if (!groups.length && !f?.encouragement && !f?.usedTargetWords?.length && !status) return null;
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
        expand(!open);
      }}>
      {score?<AudioLines size={15}/>:<TextQuote size={15}/>}
      <b>{score&&!f?"跟读分析":"表达分析"}</b><span role="status">{summary}</span>
      {enabled && <ChevronDown className="sa-arrow" size={15}/>}
    </button>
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
