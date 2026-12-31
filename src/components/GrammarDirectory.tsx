"use client";

import { useState,type ReactNode,type RefObject } from "react";
import { ArrowRight,Check,ChevronDown,ChevronRight,Search,X } from "lucide-react";
import { VerbaSelect } from "./ui/VerbaSelect";
import type { CourseRow } from "@/lib/grammar/engine";
import type { Point } from "@/lib/grammar/outline";
import { unitId } from "@/lib/grammar/relative";
import { tenseId } from "@/lib/grammar/tense";
import { questionsId } from "@/lib/grammar/questions";
import { subjectId } from "@/lib/grammar/subject";
import { grammarPath,relativePoints } from "./grammarChapters";
import s from "./GrammarDirectory.module.css";

const common=["说出一句话","把意思说清楚","看清句子关系","读懂复杂表达","连起来读"];
const exams=["读出句子核心","主从、并列和被动","看清名词后的修饰","解开嵌套与插入","逻辑与作者立场"];
const routes=[{value:"all",label:"全部语法"},{value:"exam",label:"考研英语"}];
const num=(n:number)=>String(n).padStart(2,"0");
const group=(n:number,exam:boolean)=>(exam?[12,24,35,47,60]:[4,10,19,22,24]).findIndex(max=>n<=max);
export const directoryAt=(chapter:number)=>({...initialDirectory,chapter,stage:group(chapter,false)});
export type DirectoryState={exam:boolean;stage:number;chapter:number;query:string};
export const initialDirectory={exam:false,stage:0,chapter:1,query:""};

function PointRow({point,course,busy,load,order,elective}:{elective?:boolean;point:Point;course?:CourseRow;busy:boolean;load:(id:string)=>void;order:number}){
  const [open,setOpen]=useState(false);
  const label=relativePoints.has(point.id)?(elective?"文字补习":"文字课"):elective?"选学":undefined;
  return <div className={s.entry}>
    <button disabled={busy} className={s.point} data-available={!!course} aria-expanded={course?undefined:open}
      onClick={()=>course?load(course.id):setOpen(!open)}>
      <span>{num(order)}</span><span>{point.name}{label&&<span className={s.elective}>{label}</span>}</span>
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
  startTraining:(id:string)=>void;state:DirectoryState;change:(s:DirectoryState)=>void;openReview:(chapter:number)=>void};
export default function GrammarDirectory({rows,points,load,busy,retry,title,state,change,openReview,startTraining}:Props){
  const {stage,exam,query,chapter}=state;
  const stages=exam?exams:common;
  const {byPoint:courses,examLead,examPoints,longLead,recommended,reviewFor,progressFor,electives}=grammarPath(rows,points);
  const classroom=courses.get(unitId);
  const questions=courses.get(questionsId);
  const subject=courses.get(subjectId);
  const lead=exam?examLead:recommended;
  const other=!exam&&lead?.id===unitId?courses.get(tenseId):classroom;
  const combined=classroom&&<button className={s.lesson} disabled={busy} onClick={()=>load(unitId)}>
    定语从句 · 互动课堂 <small>{classroom.status}</small><ArrowRight size={16}/></button>;
  const search=query.trim().toLowerCase();
  const list=(exam?examPoints:points)
    .filter(p=>search?[p.name,p.unit,courses.get(p.id)?.title].some(v=>v?.toLowerCase().includes(search)):
      group(exam?p.priority:p.chapter,exam)===stage);
  const chapters=[...new Set(list.map(p=>p.chapter))];
  // Search keeps the original chapter numbering, including optional lessons.
  const positions=new Map<string,number>();
  if(search&&!exam){
    const counts=new Map<number,number>();
    for(const p of points){
      const number=(counts.get(p.chapter)??0)+1;
      counts.set(p.chapter,number);
      positions.set(p.id,number);
    }
  }
  const trainingProgress=progressFor(24);
  const trainingReview=reviewFor(24);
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
        <button className={s.long} disabled={busy||(!longLead&&!trainingReview)}
          onClick={()=>longLead?startTraining(longLead.id):openReview(24)}>
          <span className={s.tag}>综合训练{trainingProgress&&" · "+trainingProgress.done+" / "+trainingProgress.total}</span>
          <strong>长难句训练</strong>
          <span>{longLead?.title??(trainingReview?"末班车试行记录":"拆句、辨析和翻译")}</span>
          <span>{trainingReview?"进入章节回顾":longLead?.status==="学习中"||trainingProgress?.done?"继续训练":"开始训练"} <ArrowRight size={16}/></span>
        </button>
      </div>
      <section className={s.directory}>
        <header><h2>语法目录</h2>
          <label className={s.search}><Search size={16}/><input aria-label="搜索知识点" placeholder="搜索知识点" value={query} onChange={e=>change({...state,query:e.target.value})}/>
            {query&&<button aria-label="清空搜索" onClick={()=>change({...state,query:""})}><X size={15}/></button>}
          </label>
        </header>
        <div className={s.layout}>
          <nav aria-label="学习阶段">{stages.map((label,i)=><button key={label} aria-current={!search&&stage===i?"step":undefined}
            onClick={()=>change({exam,query:"",stage:i,chapter:[1,5,11,20,23][i]})}><span>{num(i+1)}</span>{label}</button>)}</nav>
          <div className={s.list} key={String(exam)+stage}>
            {(search||exam)&&list.some(p=>relativePoints.has(p.id))&&combined}
            {search&&!list.length&&<p className={s.empty}>这条路线中没有找到相关知识点</p>}
            {search||exam?list.map(p=><PointRow key={p.id} point={p} course={courses.get(p.id)} order={exam?p.priority:positions.get(p.id)!} elective={!exam&&electives.has(p.id)} load={load} busy={busy}/>):
            chapters.map(ch=>{
              const subset=list.filter(p=>p.chapter===ch);
              const open=ch===chapter;
              const review=reviewFor(ch);
              const progress=progressFor(ch);
              return <div key={ch} className={s.chapter}>
                <button aria-expanded={open} onClick={()=>change({...state,chapter:open?0:ch})}>
                  <span>{num(ch)}</span>{subset[0].unit}<small>{progress?<>{progress.done} / {progress.total} 核心课</>:<>{subset.length} 项</>}</small><ChevronDown size={16}/>
                </button>
                <div className={s.expand} inert={!open} aria-hidden={!open}><div>
                  {ch===14&&combined}
                  {subset.map((p,i)=><PointRow key={p.id} point={p} course={courses.get(p.id)} busy={busy} order={i+1} elective={electives.has(p.id)} load={load}/>)}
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
