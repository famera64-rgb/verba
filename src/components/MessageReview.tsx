"use client";

import {useLayoutEffect,useRef,useState,type ReactNode} from "react";
import {useRouter} from "next/navigation";
import {motion,MotionConfig} from "framer-motion";
import {useRecording} from "./ClauseAudio";
import {ArrowRight,Check,ChevronRight,X,Pause,Volume2} from "lucide-react";
import {ReviewResults,type ChapterReviewProps} from "./ChapterReview";
import ReviewMessage from "./ReviewMessage";
import s from "./ChapterReview.module.css";
import card from "./StationReview.module.css";

import type {ReviewTask,ReviewContext} from "@/lib/grammar/advanced-reviews";
import {WordSelection} from "./ClauseClass";

type Review={
  context?:ReviewContext;
  chapter:string;heading:string;skills:string[][];title:string;intro:string;
  message:readonly string[];questions:ReviewTask[];reference?:ReactNode;
  audio:{file:string;label:string;title:string;glossary:string};
  response?:{actionLabel?:string;source?:string;recall?:boolean;intro:string;glossary:string;prompt:string;request:string;sample:string;requestFile:string;sampleFile:string;reason:string};
};

export default function MessageReview({exit:onExit,chapter,heading,skills,title:sceneTitle,intro,message,questions,audio,context,reference,response,...props}:ChapterReviewProps&Review){
  const end=questions.length+(response?1:0);
  const router=useRouter();
  const exit=onExit??(()=>router.push("/"));
  const [index,setIndex]=useState(props.resultsOnly?end:0);
  const [drafting,draft]=useState(!props.resultsOnly&&!!context?.firstRead);
  const [picked,choose]=useState<number>();
  const [phrase,select]=useState("");
  const [show,setShow]=useState(false);
  const title=useRef<HTMLHeadingElement>(null);
  const prompt=useRef<HTMLHeadingElement>(null);
  const task=questions[index];
  const done=index>=end;
  const range=task?.kind==="span";
  const correct=!!task&&(range?phrase.replace(/[.,?!;:]$/,"")===task.evidence:picked===task.answer);
  const solved=correct||show;
  const wrong=(range?!!phrase:picked!==undefined)&&!solved;
  const focus=!task?"":solved?task.evidence:wrong?task.action:"";
  function go(to:number){
    choose(undefined);
    select("");
    setShow(false);
    draft(to===0&&!!context?.firstRead);
    setIndex(to);
  }
  useLayoutEffect(()=>{
    const heading=done?title.current:prompt.current;
    heading?.focus({preventScroll:true});
    heading?.scrollIntoView({block:"nearest"});
  },[done,index,solved,drafting]);

  return <MotionConfig reducedMotion="user" transition={{duration:.32,ease:"easeOut"}}>
    <section className={s.page} aria-busy={props.busy}>
      <header className={s.bar}>
        <button onClick={exit} disabled={props.busy}><X size={17}/>返回目录</button>
        <h1 ref={title} tabIndex={-1}>{chapter}回顾</h1>
        {!done&&<button onClick={()=>go(end)}>直接看成果 <ChevronRight size={15}/></button>}
      </header>
      {props.retry}
      {done?<ReviewResults {...props} exit={exit} chapter={chapter} heading={heading} skills={skills}
        again={()=>go(0)}/>:<div className={s.scene}>
        <div className={card.intro}>
          <h2>{sceneTitle}</h2>
          <p>{task?intro:response?.intro}</p>
        </div>
        {reference}
        {task?<><ReviewMessage {...audio} medium={context?.source}>
          {message.map((line,i)=>{
            if(!drafting&&i===task.line&&range&&!solved)return <WordSelection key={index+"-select"} kind="span"
              embedded stationary basicRange pieces={[]} sentence={line} locked={false}
              onPick={select} value={phrase} mistake={wrong}/>;
            if(i!==task.line||!focus)return <p key={line}>{line}</p>;
            const at=line.indexOf(focus);
            const start=line.slice(0,at),end=line.slice(at+focus.length);
            return <p key={line}>{start}<span data-focus>{focus}</span>{end}</p>;
          })}
        </ReviewMessage>
        {drafting?<motion.div className={card.task} key="first" initial={{opacity:0,y:4}} animate={{opacity:1,y:0}}>
          <h3 ref={prompt} tabIndex={-1}>{context?.firstRead}</h3>
          <p>先自己想一想，准备好再对照。不录音，不计分。</p>
          <button className="btn btn-accent" onClick={()=>draft(false)}>{context?.ready}<ArrowRight size={16}/></button>
        </motion.div>:<motion.div className={card.task} key={index+"-"+solved} initial={{opacity:0,y:4}} animate={{opacity:1,y:0}}>
          <h3 ref={prompt} tabIndex={-1}>{solved?<>{correct&&<Check size={17} className={card.tick} aria-label="答对了"/>}{task.result}</>:task.prompt}</h3>
          {solved?<><p>{task.reason}</p>
            <button className="btn btn-accent" onClick={()=>go(index+1)}>{index+1===end?"查看本章成果":index+1===questions.length?context?.action??response?.actionLabel??"回复朋友":context?"继续核对":"继续看留言"} <ArrowRight size={16}/></button></>:
            <>{!range&&<div className={s.choices}>
              {task.choices.map((choice,i)=><button key={choice} lang="zh" aria-pressed={picked===i}
                data-tried={picked===i} onClick={()=>choose(i)}>{choice}</button>)}
            </div>}
            <div role="status" className={card.hint}>{range?wrong&&task.hint:picked!==undefined&&task.clues[picked]}</div>
            <button className="btn btn-ghost" onClick={()=>setShow(true)}>查看解释 <ChevronRight size={15}/></button></>}
        </motion.div>}</>:response&&<>
          <ReviewMessage key="reply" file={response.requestFile} label={response.source??"朋友的新留言"} title={context?.followUpTitle??"One more thing"}
            medium={context?.followUp} originalName={context?.source}
            glossary={response.glossary} original={response.recall?message:undefined}>
            <p>{response.request}</p>
          </ReviewMessage>
          <motion.div className={card.task} key={"respond-"+show} initial={{opacity:0,y:4}} animate={{opacity:1,y:0}}>
            <h3 ref={prompt} tabIndex={-1}>{show?context?.sampleHeading??"一种回应":response.prompt}</h3>
            {show?<><Sample text={response.sample} file={response.sampleFile}/><p>{response.reason}</p>
              {context?.translation&&<details className={card.translation}><summary>对照整段译法</summary><p>{context.translation}</p></details>}
              <button className="btn btn-accent" onClick={()=>go(end)}>查看本章成果 <ArrowRight size={16}/></button></>:
              <><p>先试着开口回答。这里不录音，也不计分。</p>
                <button className="btn btn-accent" onClick={()=>setShow(true)}>对照一种说法 <ChevronRight size={16}/></button></>}
          </motion.div>
        </>}
      </div>}
    </section>
  </MotionConfig>;
}

// The reply has a separate player and is only mounted after the learner
// elects to compare. useRecording arbitrates focus with the incoming message.
function Sample({text,file}:{text:string;file:string}){
  const player=useRecording(file);
  return <div className={card.sample}>
    <span lang="en">{text}</span>
    <button type="button" className={card.listen} onClick={()=>player.active?player.pause():player.play()}>
      {player.active?<Pause size={16}/>:<Volume2 size={16}/>}
      {player.status==="error"?"重试":player.status==="loading"?"正在加载":player.active?"暂停示范":"听示范"}
    </button>
    <audio preload="none" {...player.events} onEnded={player.pause}/>
  </div>;
}
