"use client";

import { useRef,useState,type ReactNode,type RefObject } from "react";
import { ArrowRight,Check,ChevronDown,ChevronRight,Search,X } from "lucide-react";
import { VerbaSelect } from "./ui/VerbaSelect";
import type { CourseRow } from "@/lib/grammar/engine";
import type { Point } from "@/lib/grammar/outline";
import { unitId } from "@/lib/grammar/relative";
import { tenseId } from "@/lib/grammar/tense";
import { questionsId } from "@/lib/grammar/questions";
import { subjectId } from "@/lib/grammar/subject";
import { grammarPath } from "./grammarChapters";
import s from "./GrammarDirectory.module.css";

const common=["说出一句话","把意思说清楚","看清句子关系","读出隐含条件","连起来读"];
const exams=["读出句子核心","主从、并列和被动","看清名词后的修饰","解开嵌套与插入","逻辑与作者立场"];
const routes=[{value:"all",label:"全部语法"},{value:"exam",label:"考研英语"}];
const num=(n:number)=>String(n).padStart(2,"0");
const group=(n:number,exam:boolean)=>(exam?[12,24,35,47,60]:[4,10,19,22,24]).findIndex(max=>n<=max);
export const directoryAt=(chapter:number)=>({...initialDirectory,chapter,stage:group(chapter,false)});
export type DirectoryState={exam:boolean;stage:number;chapter:number;query:string};
export const initialDirectory={exam:false,stage:0,chapter:1,query:""};

function PointRow({point,course,busy,load,order}:{point:Point;course?:CourseRow;busy:boolean;load:(id:string)=>void;order:number}){
  const [open,setOpen]=useState(false);
  return <div className={s.entry}>
    <button disabled={busy} className={s.point} data-available={!!course} aria-expanded={course?undefined:open}
      onClick={()=>course?load(course.id):setOpen(!open)}>
      <span>{num(order)}</span><span>{point.name}</span>
      <small data-state={course?.status}>
        {course?.status==="已完成"&&<Check size={15}/>}
        {course?.status==="学习中"?course.completed+" / "+course.practice:course?.status??"未开放"}
      </small>
      {course?<ChevronRight size={15}/>:<ChevronDown size={14}/>}
    </button>
    {!course&&<div className={s.expand} aria-hidden={!open}><div><p>{point.goal}</p></div></div>}
  </div>;
}

type Props={rows:CourseRow[];points:Point[];load:(id:string)=>void;busy:boolean;retry:ReactNode;title:RefObject<HTMLHeadingElement|null>;
  state:DirectoryState;change:(s:DirectoryState)=>void;openReview:(chapter:number)=>void};
export default function GrammarDirectory({rows,points,load,busy,retry,title,state,change,openReview}:Props){
  const {stage,exam,query,chapter}=state;
  const [preview,setPreview]=useState(false);
  const directory=useRef<HTMLElement>(null);
  const stages=exam?exams:common;
  const {byPoint:courses,examLead,recommended,reviewFor}=grammarPath(rows,points);
  const classroom=courses.get(unitId);
  const questions=courses.get(questionsId);
  const subject=courses.get(subjectId);
  const lead=exam?examLead:recommended;
  const other=!exam&&lead?.id===unitId?courses.get(tenseId):classroom;
  const search=query.trim().toLowerCase();
  const list=(exam?points.filter(p=>p.priority).sort((a,b)=>a.priority-b.priority):points)
    .filter(p=>search?[p.name,p.unit,courses.get(p.id)?.title].some(v=>v?.toLowerCase().includes(search)):
      group(exam?p.priority:p.chapter,exam)===stage);
  const chapters=[...new Set(list.map(p=>p.chapter))];
  const showLong=()=>{
    change({exam:false,stage:4,chapter:24,query:""});
    setPreview(false);
    directory.current?.focus({preventScroll:true});
    directory.current?.scrollIntoView({block:"start",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
  };
  return <div className={s.page} aria-busy={busy}>
    <header><h1 className="page-title" ref={title} tabIndex={-1}>语法</h1>
      <VerbaSelect ariaLabel="学习路线" width={134} value={exam?"exam":"all"} options={routes} onChange={value=>change({...initialDirectory,exam:value==="exam"})}/>
    </header>
    {retry}
    {!lead?busy&&<div role="status" aria-label="加载语法目录" className="shimmer" style={{height:200}}/>:<>
      <div className={s.intro}>
        <div className={s.lead}>
          <div><div className={s.tag}>{lead.status==="未开始"?"推荐学习":lead.status==="学习中"?"继续学习":lead.status==="需要巩固"?"建议巩固":"学习回顾"} · {lead.id===unitId?"互动课堂":lead.unit}</div>
          <h2>{lead.title}</h2><p>{lead.goal}</p>
          <div className={s.entries}><button disabled={busy} className="btn btn-accent" onClick={()=>load(lead.id)}>
            {lead.status==="未开始"?"进入课堂":lead.status==="学习中"?"继续学习":"查看回顾"}<ArrowRight size={16}/></button>
          {other&&other.id!==lead.id&&<button className="btn btn-ghost" disabled={busy} onClick={()=>load(other.id)}>
            {other.title}<ChevronRight size={15}/></button>}
          {!exam&&questions&&lead.id!==questionsId&&<button className="btn btn-ghost" disabled={busy} onClick={()=>load(questions.id)}>
            {questions.title}<ChevronRight size={15}/></button>}
          {subject&&lead.id!==subject.id&&<button className="btn btn-ghost" disabled={busy} onClick={()=>load(subject.id)}>
            {subject.title}<ChevronRight size={15}/></button>}</div>
          </div>
          {lead.id===unitId&&<div className={s.paper} aria-hidden="true" lang="en">
            The <span>woman</span> is a doctor.
            <svg viewBox="0 0 170 36"><path pathLength="1" d="M66 2 C66 20 93 15 93 33"/></svg>
            <em>who lives next door</em>
          </div>}
          {lead.status==="学习中"&&<small><progress value={lead.completed} max={lead.practice} aria-label="练习进度"/>练习 {lead.completed} / {lead.practice}</small>}
        </div>
        <button className={s.long} onClick={()=>setPreview(!preview)} aria-expanded={preview}>
          <span className={s.tag}>综合训练</span><strong>长难句训练</strong>
          <span>从句子主干读到完整句意</span>
          <span>查看训练内容 <ChevronDown size={16}/></span>
        </button>
      </div>
      <div className={s.expand} aria-hidden={!preview} inert={!preview}><div><div className={s.preview}>
        <span>长难句训练筹备中，可先了解拆句、辨析和翻译的学习目标。</span>
        <button onClick={showLong}>查看第 24 章 <ArrowRight size={15}/></button>
      </div></div></div>
      <section ref={directory} tabIndex={-1} className={s.directory}>
        <header><h2>语法目录</h2>
          <label className={s.search}><Search size={16}/><input aria-label="搜索知识点" placeholder="搜索知识点" value={query} onChange={e=>change({...state,query:e.target.value})}/>
            {query&&<button aria-label="清空搜索" onClick={()=>change({...state,query:""})}><X size={15}/></button>}
          </label>
        </header>
        <div className={s.layout}>
          <nav aria-label="学习阶段">{stages.map((label,i)=><button key={label} aria-current={!search&&stage===i?"step":undefined}
            onClick={()=>change({exam,query:"",stage:i,chapter:[1,5,11,20,23][i]})}><span>{num(i+1)}</span>{label}</button>)}</nav>
          <div className={s.list} key={String(exam)+stage}>
            {((!exam&&chapters.includes(14))||(exam&&list.some(p=>p.id==="F01")))&&classroom&&
              <button className={s.lesson} disabled={busy} onClick={()=>load(unitId)}>定语从句 · 互动课堂 <small>{classroom.status}</small><ArrowRight size={16}/></button>}
            {search&&!list.length&&<p className={s.empty}>这条路线中没有找到相关知识点</p>}
            {search||exam?list.map((p,i)=><PointRow key={p.id} point={p} course={courses.get(p.id)} order={exam?p.priority:i+1} load={load} busy={busy}/>):
            chapters.map(ch=>{
              const subset=list.filter(p=>p.chapter===ch);
              const open=ch===chapter;
              const review=reviewFor(ch);
              return <div key={ch} className={s.chapter}>
                <button aria-expanded={open} onClick={()=>change({...state,chapter:open?0:ch})}>
                  <span>{num(ch)}</span>{subset[0].unit}<small>{subset.length} 项</small><ChevronDown size={16}/>
                </button>
                <div className={s.expand} inert={!open} aria-hidden={!open}><div>
                  {subset.map((p,i)=><PointRow key={p.id} point={p} course={courses.get(p.id)} busy={busy} order={i+1} load={load}/>)}
                  {review&&<div className={s.entry}>
                    <button className={s.point} data-available="true" disabled={busy} onClick={()=>openReview(ch)}>
                      <Check size={16}/>{review.title}<small>{review.description}</small><ArrowRight size={16}/>
                    </button>
                  </div>}
                </div></div>
              </div>;
            })}
          </div>
        </div>
      </section>
    </>}
  </div>;
}
