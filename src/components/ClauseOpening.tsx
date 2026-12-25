"use client";

import {useEffect,useState,useEffectEvent,type ReactNode} from "react";
import {motion} from "framer-motion";
import ClauseSuccess,{successMs} from "./ClauseSuccess";
import {opening} from "@/lib/grammar/relative-narration";
import {closing,interactionCount,lessonMinutes} from "@/lib/grammar/relative-guided";
import mix from "@/lib/grammar/relative-guided.json";
import ClauseGuided,{type LessonControls} from "./ClauseGuided";
import c from "./ClauseClass.module.css";
import s from "./ClauseOpening.module.css";

const {seconds,file,captions:t}=mix.opening;
const intro=opening.flatMap(([id,,line])=>id==="turn"||id==="task"?[]:[{id,line,at:t[id]}]);
const beats=[...intro.map(c=>c.at),...closing.map(c=>c.at)];

const arrive={opacity:0,y:6};
const rest={opacity:1,y:0};

type Checkpoint={choose:(word:string)=>void;hint:string};
const stopAt=t.notice-.84;
function Blackboard({time,relation,title,checkpoint,solved}:{relation:ReactNode;title:string}&{time:number;checkpoint?:Checkpoint;solved?:boolean}){
  const index=beats.findLastIndex(at=>at<=time);
  const ending=closing.findLast(c=>c.at<=time+.01);
  const {id,line}=intro[Math.max(0,Math.min(index,intro.length-1))];
  const naming=ending?.frame==="define"||ending?.frame==="named";
  const compare=time>=t.refer;
  const replaced=time>=t.move-.96;
  const joined=time>=t.listenAgain-.7;
  const hidden=time>=t.hide+.46&&time<t.restore+.55;
  const listening=id==="whole"&&!ending;
  const highlight=time>=t.focus&&!hidden&&!naming&&!listening;
  const showFirst=time>=t.first;
  // Pair the two referents only while explaining the link. Read the joined sentence unmarked.
  const describing=time>=t.girl&&time<t.replace;
  // Don't repeat a sentence in the subtitle when it is already on the board.
  const subtitle=ending?.text??(["invite","listen","first","firstZh","second","secondZh","joined","joinedZh","main","whole"].includes(id)?"":line);
  return <>
    <div className={s.board}>
      {time<t.invite?<div className={s.cover}>
        <em lang="en">Relative clauses</em>
        <h1>{title.slice(0,2)}<span className={s.mark}>{title.slice(2)}</span></h1>
      </div>:!showFirst?<p key={id} className={s.invite}>{line}</p>:
        <div className={s.pair}>
          <motion.div className={s.row} initial={describing?false:arrive} animate={rest} lang="en">
            {checkpoint?["I","met","a","girl"].map(word=><button key={word} className={solved&&word==="girl"?s.pick+" "+c.ink:s.pick} disabled={solved}
              onClick={()=>checkpoint.choose(word)}>{word}{word==="girl"&&"."}</button>):<motion.span layout="position">I met a <span data-from="true"
              className={describing||naming?c.ink:undefined}>girl</span>{!joined&&"."}</motion.span>}
            {joined&&<motion.span layoutId="relative-tail" initial={arrive} animate={rest}
              aria-hidden={hidden} className={highlight?c.ink:undefined}>
              <span className={s.tail} data-muted={hidden}>who speaks French.</span>
            </motion.span>}
          </motion.div>
          {!compare&&time>=t.firstZh&&<p>我遇到了一个女孩。</p>}
          {!joined&&<div className={s.second}>
            {time>=t.second&&<div className={s.row} lang="en">
              <motion.span layoutId="relative-tail" initial={describing?false:arrive} animate={rest}>
                <span data-to="true" className={compare?c.ink:undefined}>
                  <span className={s.exchange}><span aria-hidden={replaced}>She</span><span aria-hidden={!replaced}>who</span></span>
                </span> speaks French{!replaced&&"."}
              </motion.span>
            </div>}
            {!compare&&time>=t.secondZh&&<p>她会说法语。</p>}
          </div>}
          {describing&&relation}
          {time>=t.joinedZh&&<p key={hidden?"short":"full"}>{hidden?"我遇到了一个女孩。":"我遇到了一个会说法语的女孩。"}</p>}
          {time>=t.rule&&!hidden&&!listening&&<strong key={ending?.frame??"rule"}>{naming?<>girl<span/>先行词</>:<>定语从句<span/>{ending?"位于句尾":"修饰前面的名词 girl"}</>}</strong>}
        </div>}
    </div>
    <div className={s.subtitle} aria-live="polite"><p key={ending?.text??id}>{solved?<ClauseSuccess/>:checkpoint?checkpoint.hint||"She 指的是谁？点一下第一句里表示这个人的名词。":subtitle}</p></div>
  </>;
}

// Hide only during uninterrupted playback. Keep the layout and keyboard order intact.

const track={seconds,file,beats,checkpoints:[{step:0,openAt:stopAt,at:stopAt,resume:t.girl,review:t.first,label:"She 指的是谁"}]};
type Props=LessonControls & {relation:ReactNode;title:string;practiceCount:number};
function FirstQuestion({relation,title,done,replay}:{relation:ReactNode;title:string;done:(time:number)=>void;replay:()=>void}){
  const [hint,tip]=useState("");
  const [solved,solve]=useState(false);
  const resume=useEffectEvent(()=>done(t.girl));
  useEffect(()=>{
    if(!solved)return;
    const delay=window.setTimeout(()=>resume(),successMs);
    return ()=>window.clearTimeout(delay);
  },[solved]);
  function choose(word:string){
    if(word==="I")return tip("I 是遇见女孩的人。再找找，被遇见的是谁？");
    if(word==="met")return tip("met 表示遇见。找一个表示人的名词。");
    if(word==="a")return tip("a 后面的词才说出了是谁。");
    solve(true);
  }
  return <>
    <Blackboard title={title} relation={relation} time={stopAt} checkpoint={{choose,hint}} solved={solved}/>
    <div className={c.controls}>
      <button className="btn btn-ghost" disabled={solved} onClick={replay}>回看讲解</button>
      <button className="btn btn-secondary" disabled={solved} onClick={()=>done(t.notice)}>看老师演示</button>
    </div>
  </>;
}

export default function ClauseOpening({title,relation,practiceCount,...controls}:Props){
  return <ClauseGuided {...controls} track={track} cover autoNext nextLabel="把从句放进句中"
    overview={`约 ${lessonMinutes} 分钟讲解 · ${interactionCount} 次互动 · ${practiceCount} 道练习`}
    board={time=><Blackboard time={time} title={title} relation={relation}/>}
    question={(_,done,replay)=><FirstQuestion title={title} relation={relation} done={done} replay={replay}/>}/>;
}
