"use client";

import { useEffect, useState, useRef } from "react";
import { apiFetch } from "@/lib/api";
import type { Entry } from "@/lib/lexicon";
import { VerbaSelect } from "./ui/VerbaSelect";
import { VerbaSegmented } from "./ui/VerbaMotion";
import { catalog } from "@/lib/wordbook-catalog";

const filters = [
  {value:"all",label:"全部单词"}, {value:"missing",label:"缺少英文释义"},
  {value:"synonyms",label:"有近义词"}, {value:"phrases",label:"有搭配"}, {value:"gaps",label:"缺少搭配"},
];
const metrics = {total:"单词",definitions:"英文释义",synonyms:"近义词",antonyms:"反义词",phrases:"常用搭配"};
const pos:Record<string,string>={n:"名词",v:"动词",r:"副词",s:"形容词",a:"形容词"};
type Summary = {stats:Record<string,number>;words:string[]};

export function LexiconAdmin() {
  const [group,setGroup] = useState<"0"|"1">("0");
  const [filter,setFilter] = useState("all");
  const [summary,setSummary] = useState<Summary>();
  const [word,setWord] = useState("");
  const [item,setItem] = useState<Entry>();
  const [zh,setZh]=useState("");
  const [sense,setSense] = useState("");
  const [phrases,setPhrases] = useState<string[]>([]);
  const [release,setRelease] = useState("");
  const [notice,setNotice] = useState("");
  const [saving,setSaving] = useState(false);
  const seq = useRef(0);
  useEffect(()=>{
    let stale=false;
    apiFetch("/api/admin/lexicon?pilot="+group+"&filter="+filter)
      .then(res=>{if(!res.ok) throw Error();return res.json()})
      .then(data=>{if(!stale)setSummary(data)})
      .catch(()=>{if(!stale)setNotice("词库统计暂时无法加载")});
    return ()=>{stale=true};
  },[group,filter]);

  async function load(key:string,save=false,withdraw=false){
    if(saving || !key.trim())return;
    const id=++seq.current;
    if(save)setSaving(true);
    else {setWord(key);setItem(undefined)}
    setNotice(save?"正在保存…":"正在查询…");
    try {
      const res=await apiFetch("/api/admin/lexicon?word="+encodeURIComponent(key), save ? {
        method:"PUT",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({word:item?.word,release,updated:item?.review?.updated??0,
          zh:withdraw?"":zh,sense:withdraw?"":sense,phrases:withdraw?[]:phrases})
      } : {});
      const data=await res.json();
      if(id!==seq.current)return;
      if(!res.ok){setNotice(data.error || "操作未完成");return}
      setItem(data.item);setRelease(data.release);
      setZh(data.item?.review?.zh??"");
      setSense(data.item?.review?.sense??"");setPhrases(data.item?.review?.phrases??[]);
      setNotice(!data.item?"当前共享词库未收录这个词":save?(withdraw?"已撤回":"已发布，重新打开单词详情即可查看"):"");
    }catch{if(id===seq.current)setNotice("操作未完成，请重试")}
    finally{if(save)setSaving(false)}
  }
  const published=item?.review && (item.review.zh || item.review.sense || item.review.phrases.length>0);
  return <section className="surface-card vb-settings-card" style={{display:"grid",gap:16}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:12}}>
      <h2>词库管理</h2>
      <VerbaSegmented label="统计范围" value={group} options={[{value:"0",label:"11 本词书"},{value:"1",label:"100 词体验"}] as const}
        onChange={v=>{setGroup(v);setSummary(undefined)}} />
    </div>
    <div style={{display:"flex",gap:24,flexWrap:"wrap"}}>
      {Object.entries(metrics).map(([k,v])=><div key={k}><small>{v}</small>
        <div style={{fontSize:22,fontWeight:700}}>{summary?.stats[k]?.toLocaleString()??"—"}</div></div>)}
    </div>
    <small>统计开放资源中的候选词条，按单词去重。下方展示前 40 个匹配项，也可以直接搜索整个共享词库。</small>
    <form style={{display:"flex",gap:8,flexWrap:"wrap"}} onSubmit={e=>{e.preventDefault();void load(word.trim())}}>
      <VerbaSelect ariaLabel="内容筛选" value={filter} options={filters} onChange={v=>{setFilter(v);setSummary(undefined)}}/>
      <input className="input" style={{flex:"1 1 160px"}} aria-label="查找词条" placeholder="输入英文单词" value={word}
        disabled={saving} onChange={e=>setWord(e.target.value)} />
      <button className="btn btn-secondary" disabled={saving||!word.trim()}>查询</button>
    </form>
    <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
      {summary?.words.map(w=><button type="button" key={w} disabled={saving} onClick={()=>void load(w)}
        className={item?.word===w?"btn btn-sm btn-soft-accent":"btn btn-sm btn-ghost"}>{w}</button>)}
      {summary?.words.length===0 && <small>当前筛选没有匹配项</small>}
    </div>
    <div role="status">{notice}</div>
    {item && <>
      <h2>{item.word} <span className="tag">{published?"已发布":item.review?"已撤回":"待审核"}</span></h2>
      <p>{item.zh || "暂无中文释义"} · ECDICT</p>
      <label>标准中文释义
        <textarea className="input" rows={3} maxLength={600} value={zh} disabled={saving}
          placeholder={item.standard} onChange={e=>setZh(e.target.value)} />
      </label>
      <small>当前展示　{item.standard} · 留空使用默认释义，撤回会同时取消该词全部已发布补充。</small>
      <small>{item.books.map(tag=>catalog.find(b=>b.tag===tag)?.name).join("、") || "体验词书"}</small>
      <small>分级参考　{item.levels.join(" / ")||"未分级"}　·　CEFR-J / Octanove　{item.pilot && "· 双语例句与音标来自体验版"}</small>
      {!!item.plan.length && <details key={item.word}>
        <summary style={{cursor:"pointer"}}>词义规划 · {item.plan.filter(s=>s.priority==="main"||s.priority==="candidate").length} 项优先义（含候选）</summary>
        <small>此处只读，发布按钮仅用于下方编辑内容。候选顺序不能代表实际使用频率。</small>
        {item.triage && <p>{item.triage.public_zh?"词库已收录":"暂缓采用"} · {item.triage.suggestion}
          {item.triage.related && <> · 关联形式 {item.triage.related}</>}</p>}
        {item.plan.map(s=><div key={s.id} style={{marginTop:10}}>
          <span className="tag">{{main:"已编排",candidate:"规则候选",pending:"待核对",secondary:"次要或专业"}[s.priority]}</span>
          {s.review!=="unreviewed" && <small> {s.review==="verified"?"已复审":s.review==="local"?"本地审校":"待复审"} · {s.publication==="public"?"已发布":s.publication==="retired"?"已停用":"草稿"}</small>}
          {" "}{s.pos==="unknown"||s.pos==="domain"?"":s.pos+". "}{s.gloss}
          {s.examples.map(ex=><p key={ex.difficulty}>{ex.difficulty==="basic"?"基础":ex.difficulty==="advanced"?"进阶":ex.difficulty}　{ex.en}<br/>{ex.zh}</p>)}
        </div>)}
      </details>}
      <details>
        <summary style={{cursor:"pointer"}}>质量检查 · {item.audit.issues||"无规则告警"} · {item.audit.candidates.length} 条候选例句</summary>
        <p>专业释义　{item.audit.specialty||"无"}</p>
        <p>音标原始匹配　UK {item.audit.rawUK||"缺失"}　US {item.audit.rawUS||"缺失"}</p>
        <small>例句来自 Tatoeba / ManyThings。难度为初筛结果，本页发布操作不包含这些候选。</small>
        {item.audit.candidates.map(c=><div key={c.slot} style={{marginTop:10}}>
          <strong>{c.slot==="basic"?"基础":"进阶"}</strong>　{c.en}<p>{c.zh}</p><small>{c.credit}</small>
        </div>)}
      </details>
      <strong>选择一个常用词义 · Open English WordNet 2025</strong>
      {!item.senses.length && <small>没有匹配词义</small>}
      {item.senses.map(s=><button type="button" key={s.id} disabled={saving} aria-pressed={sense===s.id}
        onClick={()=>setSense(sense===s.id?"":s.id)}
        style={{display:"grid",gap:5,padding:12,textAlign:"left",color:"inherit",borderRadius:12,cursor:"pointer",
          background:sense===s.id?"var(--accent-soft)":"var(--bg-subtle)",border:"1px solid var(--border-subtle)"}}>
        <span>{sense===s.id?"✓ ":""}{pos[s.pos]??s.pos} · {s.definition}</span>
        {!!s.synonyms.length && <small>近义　{s.synonyms.join(" · ")}</small>}
        {!!s.antonyms.length && <small>反义　{s.antonyms.join(" · ")}</small>}
      </button>)}
      <strong>选择搭配 · EnglishCue 2026</strong>
      <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
        {!item.phrases.length && <small>没有匹配搭配</small>}
        {item.phrases.map(p=><button key={p} type="button" disabled={saving} aria-pressed={phrases.includes(p)}
          className={phrases.includes(p)?"btn btn-sm btn-soft-accent":"btn btn-sm btn-secondary"}
          onClick={()=>setPhrases(old=>old.includes(p)?old.filter(v=>v!==p):[...old,p])}>{p}</button>)}
      </div>
      <small>发布会更新所有用户的单词详情。请先核对所选词义及其全部近反义词，私人内容不变。</small>
      <div style={{display:"flex",gap:8}}>
        <button className="btn btn-accent" disabled={saving||(!zh.trim()&&!sense&&!phrases.length)} onClick={()=>void load(item.word,true)}>发布所选内容</button>
        {published && <button className="btn btn-secondary" disabled={saving} onClick={()=>void load(item.word,true,true)}>撤回发布</button>}
      </div>
    </>}
  </section>;
}
