"use client";

import {motion} from "framer-motion";
import type {Scene} from "@/lib/grammar/relative";
import recordings from "@/lib/grammar/tense-guided.json";
import o from "./ClauseOpening.module.css";
import s from "./TenseBoard.module.css";

const team="I’ve been on the team for two years.";
const books="I’ve read three books since I joined.";
export const tenseChecks:Record<number,Scene>={
  1:{kind:"choice",sentence:"你两年前加入校队，现在还在队里。",prompt:"想说自己入队到现在有两年了，选哪一句？",
    pieces:[team,"I was on the team for two years."],answer:team,hint:"你想说的是一直到今天的这两年，还是过去的一段经历？",
    wordHints:{"I was on the team for two years.":"这听起来像在回忆以前的一段经历。你现在还在队里吗？"}},
  2:{kind:"choice",sentence:"你半年前加入读书会，已经读完三本书。",prompt:"朋友问从加入到现在一共读了几本。选一句，回给他吧。",
    pieces:["I read three books last month.",books],answer:books,hint:"先想想，朋友想从哪一天开始算？",
    wordHints:{"I read three books last month.":"这句只数了上个月。朋友想知道的是整个半年。"}},
};

export const tenseTracks=recordings.map((track,step)=>{
  const question=step===1?"team":"books";
  const time=(id:string,part=0)=>track.cues.find(c=>c.id===id&&c.part===part)!.at;
  const resume=step?time(question+"Answer"):0;
  return {...track,beats:[0,...track.cues.map(c=>c.at)],checkpoints:step?[{
    step,label:step===1?"校队经历":"读书会",openAt:time(question,1),at:resume-.86,resume:resume-.32,review:time(question)
  }]:[]};
});
const length=Math.round(tenseTracks.reduce((sum,t)=>sum+t.seconds,0));
export const tenseOverview=`讲解 ${Math.floor(length/60)} 分 ${length%60} 秒 · 2 次互动`;

// Only the reference point moves. The duration of the stay never stretches into the next year.
function Timeline({moved=false,travel=false,draw=true,focus=false,first=false,count=false,practice=""}:{
  moved?:boolean;travel?:boolean;draw?:boolean;focus?:boolean;first?:boolean;count?:boolean;practice?:string;
}){
  const points=travel||practice==="books";
  const start=practice==="team"?"加入校队":practice==="books"?"加入读书会":travel?"搬走":"搬来成都";
  return <div className={s.timeline} data-end={moved||points||!!practice} data-focus={focus}>
    <div className={s.axis}>
      <span className={s.start}>{start}</span>
      {points?<div className={s.events} data-first={first}>
        <div className={s.bracket} data-show={count}><span>{travel?"截至今天 · 两次":"半年里 · 三本"}</span></div>
        {(travel?["第一趟","第二趟"]:["第一本","第二本","第三本"]).map((name,i)=>
          <span key={name} className={s.dot} style={{left:(travel?[23,61]:[21,46,78])[i]+"%"}}>
            {first&&i===0?"去年五月":name}
          </span>)}
      </div>:<>
        <div className={s.duration} data-show={draw} data-full={!!practice}><span>{practice?"两年":"三年"}</span></div>
        {moved&&<span className={s.depart}>搬离</span>}
      </>}
      <span className={s.today}>今天</span>
    </div>
  </div>;
}

function Stay({phase,id,part}:{phase:number;id:string;part:number}){
  const later=phase===1;
  const moved=later&&(id!=="leave"||part>0);
  const comparing=id==="compare"||id==="rule";
  const duration=id==="compare"&&part===0;
  const showPast=later&&id!=="leave";
  const perfect=id==="perfect";
  return <>
    <div className={s.lines}>
      {id==="invite"?<p key={part} className={s.lead}>{part===0?"小林发来一条语音":"这三年，算到哪一天？"}</p>:
      <motion.div layout="position" transition={{duration:.68,ease:[.22,.72,.2,1]}} className={s.example} data-muted={showPast&&!comparing}>
        <div lang="en"><b data-lit={perfect||comparing&&!duration}>I’ve lived</b> in Chengdu <b data-lit={duration}>for three years</b>.</div>
        {id!=="en-home"&&<small>{perfect?<><i lang="en">I’ve = I have</i>{part===1&&"　现在完成时"}</>:later?"搬走前 · 我在成都已经住了三年了。":"我在成都已经住了三年了。"}</small>}
      </motion.div>}
      {showPast&&<div className={s.example+" "+s.follow}>
        <div lang="en"><b data-lit={comparing&&!duration}>I lived</b> in Chengdu <b data-lit={duration}>for three years</b>.</div>
        {id!=="en-past"&&<small>{id==="rule"||id==="compare"&&part===2?"一年后 · 一般过去时":"一年后 · 我以前在成都住过三年。"}</small>}
      </div>}
    </div>
    <Timeline moved={moved} draw={id!=="invite"} focus={id==="living"||id==="rule"||id==="leave"||duration}/>
  </>;
}

function Visits({id,part}:{id:string;part:number}){
  const first=["when","en-may","may","one"].includes(id);
  return <>
    <div className={s.lines}>
      {id==="visits"?<p key={part} className={s.lead}>{part===0?"搬走以后，她又回去了两次。":"两趟旅行，都已经结束了。"}</p>:
      <motion.div layout="position" transition={{duration:.68,ease:[.22,.72,.2,1]}} className={s.example} data-muted={first}>
        <div lang="en"><b data-lit={id==="wonder"}>I’ve been back</b> <b data-lit={id==="count"}>twice since then</b>.</div>
        {id!=="en-twice"&&<small>从那以后，我又回去过两次。</small>}
      </motion.div>}
      {first&&id!=="when"&&<div className={s.example+" "+s.follow}>
        <div lang="en">I <b data-lit={id==="one"}>went back last May</b> for a wedding.</div>
        {id!=="en-may"&&<small>{id==="one"&&part===1?"具体一次 · 一般过去时":"去年五月，我回去参加了一场婚礼。"}</small>}
      </div>}
    </div>
    <Timeline travel first={first} count={id==="count"} focus={id==="count"||first}/>
  </>;
}

export default function TenseBoard({phase,time}:{phase:number;time:number}){
  const track=tenseTracks[phase];
  const cue=track.cues.findLast(c=>c.at<=time+.01);
  const {id="",part=0,text=""}=cue??{};
  const task=id==="books"||id==="team";
  const answer=id==="booksAnswer"||id==="teamAnswer";
  const check=tenseChecks[phase];
  const english=id.startsWith("en-");
  const translation=["home","past","twice","may"].includes(id);
  const cover=!cue&&phase===0;
  const subtitle=english||translation||task&&part===0?"":text;
  return <>
    <div className={o.board}>
      {cover?<div className={o.cover+" "+s.title}>
        <em lang="en">Present perfect &amp; past simple</em>
        <h1>住了三年，<span className={o.mark}>现在还住那儿吗？</span></h1>
      </div>:task?<div className={s.question}>
        <span>{phase===1?"校队里的两年":"读书会的半年"}</span><p>{part===0?text:check.sentence}</p>
      </div>:answer?<div key={id} className={s.scene}>
        <div className={s.lines}><div className={s.example}><div lang="en">{check.answer}</div>
          <small>{phase===1?"我加入校队已经两年了。":"从加入到现在，我读了三本书。"}</small></div></div>
        <Timeline practice={phase===1?"team":"books"} count focus/>
      </div>:id==="wrap"?<div className={s.question}>
        <span>读懂时间</span><p>过去的某一段，还是<span className={o.mark}>一直算到现在</span>？</p>
      </div>:<div className={s.scene}>
        <div className={s.eyebrow}>{phase===0?"搬家前一天":phase===1?(!cue||id==="leave"&&!part?"搬家那天":"一年后"):"再回成都"}</div>
        {phase===2?<Visits id={id||"visits"} part={part}/>:<Stay phase={phase} id={id||"leave"} part={part}/>}
      </div>}
    </div>
    <div className={o.subtitle}><p className={s.caption} key={cue?.at}>{subtitle}</p></div>
  </>;
}
