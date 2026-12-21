"use client";
import {isDottedHeadword} from "@/lib/word-match";
import {useEffect,useRef,useState} from "react";
import {NotebookPen,PenLine} from "lucide-react";
import {apiFetch,accountId} from "@/lib/api";
import {useToast} from "./ToastProvider";

type Note={word:string;body:string;quote:string;revision:string};
type Draft={value:Note; dirty:boolean; pending:boolean; error:string; conflict?:Note; original:Note};
const drafts=new Map<string,Draft>();
const refresh="verba-note-updated";
function warnUnsaved(event:BeforeUnloadEvent){
  if([...drafts.entries()].some(([key,d])=>key.startsWith(accountId()+":")&&d.dirty)){
    event.preventDefault();
    event.returnValue=true;
  }
}
function signal(key:string){
  window.addEventListener("beforeunload",warnUnsaved);
  window.dispatchEvent(new CustomEvent(refresh,{detail:key}));
}

async function flush(key:string,d:Draft,owner:number,fail:()=>void){
  if(d.pending||!d.dirty||d.conflict||owner!==accountId())return;
  d.pending=true;
  d.error="";
  const sent=d.value;
  signal(key);
  try {
    const res=await apiFetch("/api/word-notes",{method:"PUT",keepalive:true,
      headers:{"Content-Type":"application/json"},body:JSON.stringify(sent)});
    const remote:Note=await res.json();
    if(res.status===409 && (remote.body!==sent.body||remote.quote!==sent.quote)){
      d.conflict=remote;
      fail();
    }else{
      if(!res.ok&&res.status!==409)throw Error();
      d.dirty=d.value!==sent;
      d.value={...d.value,revision:remote.revision};
    }
  }catch{
    d.error="未保存，请重试";
    fail();
  }finally{
    d.pending=false;
    signal(key);
    if(!d.dirty)drafts.delete(key);
    else if(!d.error&&!d.conflict)void flush(key,d,owner,fail);
  }
}

export function WordNote({word,quote="",detail=false}:{word:string;quote?:string;detail?:boolean}){
  const normalized=word.trim().toLowerCase().replaceAll("’","'").replace(/\s+/g," ");
  if(normalized.length>120 || (!isDottedHeadword(normalized) && !/^[a-z]+(?:[' -][a-z]+)*$/.test(normalized)))return null;
  return <Editor detail={detail} key={normalized} word={normalized} quote={quote.trim().slice(0,500)}/>;
}

function Editor({word,quote,detail}:{word:string;quote:string;detail:boolean}){
  const {pushToast}=useToast();
  const [editing,setEditing]=useState(false);
  const [saved,setSaved]=useState(false);
  const [expanded,setExpanded]=useState(false);
  const [undo,setUndo]=useState<Note>();
  const [retry,setRetry]=useState(0);
  const [failed,setFailed]=useState(false);
  const [note,setNote]=useState<Note>();
  const owner=accountId();
  const key=note?owner+":"+note.word:"";
  const draft=drafts.get(key);
  const alert=useRef(()=>{});
  useEffect(()=>{
    alert.current=()=>pushToast(word+" 的笔记尚未保存，请在当前页面重新打开该词处理","error");
  },[word,pushToast]);
  useEffect(()=>{
    if(owner===null)return;
    let active=true, bound="";
    let count=0;
    const sync=(e:Event)=>{
      if(!bound||(e as CustomEvent).detail!==bound)return;
      count++;
      const latest=drafts.get(bound);
      if(latest){
        setNote({...latest.value});
        if(!latest.pending&&!latest.dirty)setEditing(false);
      }
    };
    async function read(){
      const request=++count;
      if(bound&&drafts.has(bound))return;
      try{
        const res=await apiFetch("/api/word-notes?word="+encodeURIComponent(word),{cache:"no-store"});
        if(!res.ok)throw Error();
        const data:Note=await res.json();
        if(!active||request!==count||owner!==accountId())return;
        bound=owner+":"+data.word;
        setNote(drafts.get(bound)?.value??data);
        if(drafts.has(bound))setEditing(true);
        setFailed(false);
      }catch{if(active&&request===count)setFailed(true)}
    }
    window.addEventListener(refresh,sync);
    window.addEventListener("focus",read);
    void read();
    return ()=>{
      active=false;
      window.removeEventListener(refresh,sync);
      window.removeEventListener("focus",read);
    };
  },[word,owner,retry]);
  if(!note||owner===null)return failed?<button className="btn btn-ghost btn-sm" type="button" onClick={()=>setRetry(v=>v+1)}>重试加载笔记</button>:null;
  function change(patch:Partial<Note>,immediate=false){
    if(!note||owner===null)return;
    setSaved(false);
    const d:Draft=drafts.get(key)??{original:note,value:note,pending:false,dirty:false,error:""};
    d.value={...d.value,...patch};
    d.dirty=true;
    d.error="";
    drafts.set(key,d);
    signal(key);
    if(immediate)void flush(key,d,owner,alert.current);
  }
  function cancel(){
    const latest=drafts.get(key);
    if(latest&&!latest.pending){
      drafts.set(key,{...latest,value:latest.original,dirty:false,error:""});
      signal(key);
      drafts.delete(key);
    }
    setEditing(false);
  }
  async function save(){
    if(!draft||owner===null||draft.pending)return;
    await flush(key,draft,owner,alert.current);
    if(!draft.dirty)setSaved(true);
  }
  function resolve(remote:Note,replace:boolean){
    const d=drafts.get(key);
    if(!d||d.conflict?.revision!==remote.revision)return;
    d.conflict=undefined;
    if(replace){
      d.original=remote;
      change({revision:remote.revision},true);
    }else{
      d.value=remote;
      d.dirty=false;
      signal(key);
      drafts.delete(key);
      setUndo(undefined);
    }
  }
  const has=!!(note.body||note.quote);
  const current=draft?.conflict;
  const show=editing||!!current||!!draft?.error;
  const titled=detail&&(show||has);
  return <div className="vb-word-note" data-detail-note={titled||undefined} data-private-note="true"
    onPointerDown={e=>e.stopPropagation()} onMouseDown={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()} onKeyDown={e=>{if(e.key!=="Tab")e.stopPropagation()}}>
    <div className="vb-note-actions">
      {titled&&<strong><NotebookPen size={16}/>我的笔记{note.word!==word?" · "+note.word:""}</strong>}
      <button type="button" className="btn btn-ghost btn-sm" aria-expanded={show} onClick={()=>{
        setSaved(false);
        setEditing(!show);
      }}>{titled?<PenLine size={14}/>:<NotebookPen size={14}/>}{show?"收起":has?(titled?"编辑":"编辑笔记"):"添加笔记"}{!titled&&note.word!==word?" · "+note.word:""}</button>
      {quote&&!note.quote&&!draft?.pending&&<button type="button" className="btn btn-ghost btn-sm" onClick={()=>{change({quote});setEditing(true)}}>引用当前句</button>}
      <small role="status">{current?"其他设备已修改":draft?.error||(draft?.pending?"保存中…":draft?.dirty?"未保存":saved?"已保存":"")}</small>
      {undo&&!has&&<button className="btn btn-ghost btn-sm" type="button" onClick={()=>{change({body:undo.body,quote:undo.quote},true);setUndo(undefined)}}>撤销删除</button>}
    </div>
    {show ? <div className="vb-note-edit">
      <textarea className="input" aria-label="我的单词笔记" rows={3} maxLength={2000} placeholder="写下自己的理解，仅自己可见"
        value={note.body} onChange={e=>{setUndo(undefined);change({body:e.target.value})}}
        disabled={draft?.pending} onKeyDown={e=>{if((e.ctrlKey||e.metaKey)&&e.key==="Enter"&&!current)void save()}}/>
      {note.quote&&<div>“{note.quote}” <button className="btn btn-ghost btn-sm" type="button" disabled={draft?.pending} onClick={()=>change({quote:""})}>移除引用</button></div>}
      {current?<div>最新版本　{current.body} {current.quote}
        <div className="vb-note-actions">
          <button type="button" className="btn btn-secondary btn-sm" onClick={()=>resolve(current,false)}>采用最新版本</button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={()=>resolve(current,true)}>用我的内容覆盖</button>
        </div></div>:<div className="vb-note-actions">
        <small>{note.body.length} / 2000</small>
        {has&&!draft&&<button className="btn btn-ghost btn-sm" type="button" onClick={()=>{setUndo(note);change({body:"",quote:""},true);setEditing(false)}}>删除笔记</button>}
        <button type="button" className="btn btn-ghost btn-sm" disabled={draft?.pending} onClick={cancel}>取消</button>
        <button type="button" className="btn btn-accent btn-sm" disabled={!draft?.dirty||draft.pending} onClick={()=>void save()}>{draft?.error?"重试保存":"保存"}</button>
      </div>}
    </div>:has?<button type="button" className="vb-note-preview" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}>{[note.body,note.quote&&"“"+note.quote+"”"].filter(Boolean).join("\n")}</button>:null}
  </div>;
}
