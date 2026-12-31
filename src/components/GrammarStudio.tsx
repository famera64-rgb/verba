"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronRight, Lightbulb, RotateCcw } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { CourseRow, LessonView } from "@/lib/grammar/engine";
import s from "./GrammarStudio.module.css";
import GrammarDirectory,{initialDirectory,directoryAt} from "./GrammarDirectory";
import type { Point } from "@/lib/grammar/outline";
import ClauseClass from "./ClauseClass";
import { prepareClassroom } from "./advancedClassrooms";
import { classrooms } from "./grammarClassrooms";
import { grammarPath } from "./grammarChapters";

const url="/api/grammar/course";
type ChapterScreen={chapter:number;resultsOnly?:boolean};

function Demonstration({item}: {item:LessonView["examples"][number]}) {
  const [open,setOpen]=useState(false);
  const [en,zh,note,contrast]=item;
  const [before,focus,after]=en.split(/[\[\]]/);
  return <div className={s.demo} aria-live="polite">
    <p className={s.english} lang="en">{before}<mark>{focus}</mark>{after}</p>
    <p className={s.zh}>{zh}</p>
    <button className={s.compare} aria-expanded={open} onClick={()=>setOpen(!open)}>
      {open?"收起对照":contrast?"对照另一句，观察动词":"去掉修饰，看主干"} <ChevronRight size={14}/>
    </button>
    {open&&<p className={s.note} lang="en">{contrast??(before.trimEnd()+after)}</p>}
    <p className={s.note}>{note}</p>
  </div>;
}

export default function GrammarStudio({accent}:{accent:"en-US"|"en-GB"}){
  const [points,setPoints]=useState<Point[]>([]);
  const [directory,setDirectory]=useState(initialDirectory);
  // A shortcut temporarily follows the training sequence without replacing
  // the route, stage, open chapter or search the reader will return to.
  const [training,setTraining]=useState(false);
  const [rows,setRows]=useState<CourseRow[]>([]);
  const [lesson,setLesson]=useState<LessonView|null>(null);
  const [reviewing,setReviewing]=useState<ChapterScreen>();
  const [initialQuestion,setInitialQuestion]=useState<number>();
  const [mode,setMode]=useState<"read"|"practice">("read");
  const [busy,setBusy]=useState(true);
  const [error,setError]=useState("");
  const [example,setExample]=useState(0);
  const pending=useRef(false);
  const activeLoad=useRef<AbortController|null>(null);
  const retryLoad=useRef<(()=>void)|undefined>(undefined);
  const title=useRef<HTMLHeadingElement>(null);

  // A learner can finish several lessons in a row without revisiting the directory.
  const showLesson=useCallback((value:LessonView)=>{
    setLesson(value);
    if(value.complete)setRows(old=>old.map(r=>r.id!==value.id?r:{...r,completed:value.practiceCount,
      helpedSteps:value.helpedSteps,status:value.helpedSteps.length?"需要巩固":"已完成"}));
  },[]);
  const fetchCourse=useCallback(function requestCourse(id?:string,signal?:AbortSignal,review?:ChapterScreen,question?:number,fromTraining=false){
    const query=id?"?id="+encodeURIComponent(id)+(question!==undefined?"&review=1":""):"?directory=1";
    activeLoad.current?.abort();
    const handle=new AbortController();
    activeLoad.current=handle;
    signal?.addEventListener("abort",()=>handle.abort(),{once:true});
    const aborted=()=>handle.signal.aborted;
    retryLoad.current=undefined;
    return Promise.all([apiFetch(url+query,{signal:handle.signal}),prepareClassroom(id??review?.chapter)]).then(async ([res])=>{
      const body=await res.json();
      if(aborted())return;
      if(!res.ok)throw Error(body.error);
      setTraining(fromTraining);
      setReviewing(review);
      setInitialQuestion(question!==undefined&&body.review?.[question]?question:undefined);
      if(id){
        showLesson(body);
        setExample(0);
        setMode(body.active?"practice":"read");
      }else{
        setRows(body.rows);
        setPoints(body.points);
        if(signal){
          const {recommended}=grammarPath(body.rows,body.points);
          if(recommended){
            const chapter=classrooms.get(recommended.id)?.chapter??body.points.find((p:Point)=>p.id===recommended.id)?.chapter;
            if(chapter)setDirectory(directoryAt(chapter));
          }
        }
        setLesson(null);
      }
    }).catch(()=>{
      if(aborted())return;
      retryLoad.current=()=>{
        setBusy(true);
        setError("");
        void requestCourse(id,signal,review,question,fromTraining);
      };
      setError("课程加载失败，请稍后重试。");
    }).finally(()=>{if(!aborted())setBusy(false);});
  },[showLesson]);
  function load(id?:string,review?:ChapterScreen,question?:number,fromTraining=training&&!!(id||review)){
    setBusy(true);
    setError("");
    return fetchCourse(id,undefined,review,question,fromTraining);
  }
  useEffect(()=>{
    const controller=new AbortController();
    void fetchCourse(undefined,controller.signal);
    return ()=>{controller.abort();activeLoad.current?.abort();};
  },[fetchCourse]);
  useEffect(()=>{
    title.current?.focus({preventScroll:true});
    title.current?.closest(".main-viewport")?.scrollTo({top:0});
  },[lesson?.id,mode,lesson?.step]);

  async function send(op:string,choice?:number){
    if(!lesson||pending.current||busy)return;
    pending.current=true;
    setBusy(true);
    setError("");
    const {id,version,revision,generation}=lesson;
    try{
      const res=await apiFetch(url,{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({id,version,revision,generation,op,choice})});
      if(res.status===409){
        await load(id);
        setError("进度发生变化，请核对最新状态。");
        return;
      }
      if(!res.ok)throw Error();
      const confirmed:LessonView=await res.json();
      showLesson(confirmed);
      return confirmed;
    }catch{setError("未能确认保存，请重新同步后继续。");}
    finally{pending.current=false;setBusy(false);}
  }

  const row=rows.find(r=>r.id===lesson?.id);
  const q=lesson?.question;
  const feedback=q?.feedback;
  const retry=error&&<div className={s.notice} role="alert">{error}
    <button className="btn btn-secondary btn-sm" disabled={busy} onClick={()=>retryLoad.current?retryLoad.current():load(lesson?.id)}>重新同步</button></div>;

  const openReview=(chapter:number)=>load(undefined,{chapter});
  if(reviewing){
    const path=grammarPath(rows,points);
    const review=path.reviewFor(reviewing.chapter);
    const next=path.afterChapter(reviewing.chapter);
    if(review)return <review.Screen rows={review.rows} busy={busy} exit={()=>load()} retry={retry}
      nextChapter={next?{title:"下一章 · "+next.title,open:()=>{setDirectory(directoryAt(reviewing.chapter+1));load(next.id);}}:undefined}
      resultsOnly={reviewing.resultsOnly} revisit={(id,i)=>load(id,undefined,i)}/>;
  }
  if(!lesson||!row)return <GrammarDirectory title={title} rows={rows} points={points} load={load} retry={retry} busy={busy} state={directory} change={setDirectory} openReview={openReview} startTraining={id=>load(id,undefined,undefined,true)}/>;

  const course=classrooms.get(lesson.id);
  if(!course&&row.unit==="互动课堂")return <div role="alert" className={s.notice}>
    这节课的互动配置暂时不可用。
    <button className="btn btn-secondary" onClick={()=>load()}>返回目录</button>
  </div>;
  const path=lesson.complete?grammarPath(rows,points):undefined;
  // A question opened through the chapter results belongs to that review,
  // even when the reader originally launched the shortcut from the exam tab.
  const onExam=directory.exam&&!training&&initialQuestion===undefined;
  const next=onExam?path?.nextExam(lesson.id):path?.nextAfter(lesson.id);
  if(course){
    const review=onExam?undefined:path?.reviewFor(course.chapter);
    return <ClauseClass course={course} key={lesson.id} accent={accent} lesson={lesson} send={send}
      chapterReview={review?{title:review.title,open:()=>openReview(review.chapter)}:undefined} initialQuestion={initialQuestion}
      nextCourse={next?{title:next.title,resume:next.status==="学习中",open:()=>load(next.id)}:undefined}
      exit={()=>initialQuestion!==undefined?load(undefined,{chapter:course.chapter,resultsOnly:true}):load()} retry={retry} busy={busy}/>;
  }
  const done=lesson.step>=lesson.total;
  return <section className={s.page} aria-busy={busy}>
    <div className={s.bar}>
      <button disabled={busy} onClick={()=>load()}><ArrowLeft size={16}/>课程目录</button>
      <span>{row.unit}</span>
      <button disabled={busy} onClick={()=>setMode(mode==="read"?"practice":"read")}>
        {mode==="read"?(done?"练习回顾":"课后练习"):"回看讲解"}</button>
    </div>
    <div className={s.paper}>
      <h1 className="page-title" ref={title} tabIndex={-1}>{row.title}</h1>
      {retry}
      {mode==="read"?<>
        <p className={s.rule}>{lesson.rule}</p>
        <div className={s.tabs}>{lesson.examples.map((_,i)=><button key={i} aria-pressed={i===example} onClick={()=>setExample(i)}>例 {i+1}</button>)}</div>
        <Demonstration key={example} item={lesson.examples[example]}/>
        <div className={s.actions}>
          <button className="btn btn-ghost" disabled={!example} onClick={()=>setExample(example-1)}>上一个例子</button>
          <button className="btn btn-accent" disabled={busy} onClick={()=>example+1<lesson.examples.length?setExample(example+1):setMode("practice")}>
            {example+1<lesson.examples.length?"下一个例子":done?"练习回顾":"课后练习"} <ArrowRight size={16}/></button>
        </div>
      </>:q?<div className={s.exercise} key={lesson.step}>
        <p className={s.label}>{"课后练习 · "+(lesson.step+1)+" / "+lesson.practiceCount}</p>
        {lesson.replacedQuestion&&<p className={s.note}>第 {lesson.replacedQuestion} 题已更新，其他题的作答已保留。</p>}
        <p className={s.rule}>{q.prompt}</p>
        <p className={s.english}>{q.sentence}</p>
        <div className={s.options}>{q.options.map((option,i)=><button key={i} disabled={busy||!!feedback||i===q.first}
          data-result={feedback?.answer===i?"right":i===q.first||i===q.selected?"wrong":undefined}
          onClick={()=>send("answer",i)}>
          <span>{String.fromCharCode(65+i)}</span>{option}
          {feedback?.answer===i?<Check size={16} aria-label="正确答案"/>:i===q.first||i===q.selected?<small>再想想</small>:null}
        </button>)}</div>
        <div aria-live="polite">{feedback?<p className={s.note}>
          <strong>{q.selected!==feedback.answer?"看一下正确用法":feedback.independent?"回答正确":"在提示下答对了"}</strong>
          {feedback.explanation}</p>:q.hint?<p className={s.note}>{q.first!==null?"再试一次。":""}{q.hint}</p>:null}</div>
        <div className={s.actions}>
          {!feedback&&!q.hint&&<button disabled={busy} className="btn btn-ghost" onClick={()=>send("hint")}><Lightbulb size={16}/>给我提示</button>}
          {feedback&&<button disabled={busy} className="btn btn-accent" onClick={()=>send("next")}>
            {lesson.complete?"完成练习":"下一题"}<ArrowRight size={16}/></button>}
        </div>
      </div>:<>
        <p role="status" className={s.rule}>已完成 {lesson.practiceCount} 道练习，独立答对 {lesson.practiceCount-lesson.helpedSteps.length} 道。</p>
        {lesson.review.map((item,i)=><div key={i} className={s.note}><strong>{i+1}. {item.prompt}</strong>
          <p>{item.sentence}</p>{item.feedback?.explanation}</div>)}
        <div className={s.actions}><button className="btn btn-ghost" onClick={()=>setMode("read")}><RotateCcw size={15}/>重看讲解</button>
          <button className={"btn "+(next?"btn-secondary":"btn-accent")} disabled={busy} onClick={()=>load()}>返回目录</button>
          {next&&<button className="btn btn-accent" disabled={busy} onClick={()=>load(next.id)}>
            {next.status==="学习中"?"继续下一课":"学习下一课"} · {next.title}<ArrowRight size={16}/></button>}</div>
      </>}
    </div>
  </section>;
}
