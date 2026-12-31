"use client";

import LessonCover from "./LessonCover";
import {motion} from "framer-motion";
import type {Scene} from "@/lib/grammar/relative";
import recordings from "@/lib/grammar/tense-guided.json";
import o from "./ClauseOpening.module.css";
import s from "./TenseBoard.module.css";

const team="I’ve been on the team for two years.";
const books="I’ve read two books since I joined.";
const music="I loved the music.";
export const tenseChecks:Record<number,Scene>={
  1:{kind:"choice",sentence:"你两年前加入校队，现在仍是队员。",prompt:"想说自己入队到现在有两年了，选哪一句？",
    pieces:[team,"I was on the team for two years."],answer:team,hint:"你在校队的这段经历，算到今天了吗？",
    wordHints:{"I was on the team for two years.":"这听起来像在回忆过去的一段队员经历。你现在还在队里吗？"}},
  2:{kind:"choice",sentence:"半年前加入读书会，只在上个月读完了两本书。",prompt:"朋友问，从加入到现在，你一共读完了几本？哪句话把这段时间也说清楚了？",
    pieces:["I read two books last month.",books],answer:books,hint:"两句话都符合记录。朋友问的是上个月，还是从加入到今天？",
    wordHints:{"I read two books last month.":"这句话只交代了上个月的记录。朋友从哪一天开始算？"}},
  3:{kind:"choice",sentence:"你和朋友正在聊昨天一起看的电影。\nHow was the movie?",prompt:"你想说，当时你特别喜欢电影里的音乐。该怎么回答？",
    pieces:[music,"I’ve loved the music."],answer:music,hint:"你们聊的是哪一次看电影的经历？",
    wordHints:{"I’ve loved the music.":"你们在回忆昨天看的那场电影。即使回答中没再说 yesterday，时间背景仍然是昨天。"}},
};

const stops=[
  [],
  [{step:1,label:"校队经历",prompt:"team",part:1,review:"compare"}],
  [{step:2,label:"读书会的统计范围",prompt:"books",part:0,review:"wonder"},
   {step:3,label:"昨天的电影",prompt:"movie",part:0,review:"wedding"}],
];
export const tenseTracks=recordings.map((track,phase)=>{
  const time=(id:string,part=0)=>track.cues.find(c=>c.id===id&&c.part===part)!.at;
  const checkpoints=stops[phase].map(({step,label,prompt,part,review})=>{
    const answer=time(prompt+"Answer");
    return {step,label,openAt:time(prompt,part),at:answer-.86,resume:answer-.32,review:time(review)};
  });
  return {...track,beats:[0,...track.cues.map(c=>c.at)],checkpoints};
});
const length=Math.round(tenseTracks.reduce((sum,t)=>sum+t.seconds,0));
export const tenseOverview=`讲解 ${Math.floor(length/60)} 分 ${length%60} 秒 · ${stops.flat().length} 次互动`;
export const tenseReview=["en-past","forms","wedding","en-twice","since"];

// Only the reference point moves. The duration of the stay never stretches into the next year.
function Timeline({moved=false,travel=false,draw=true,focus=false,first=false,count=false,practice=""}:{
  moved?:boolean;travel?:boolean;draw?:boolean;focus?:boolean;first?:boolean;count?:boolean;practice?:string;
}){
  const lastMonth=practice==="lastMonth";
  const points=travel||practice==="books"||lastMonth;
  const start=practice==="team"?"加入校队":practice==="books"||lastMonth?"加入读书会":travel?"搬走":"搬来成都";
  return <div className={s.timeline} data-end={moved||points||!!practice} data-focus={focus}>
    <div className={s.axis}>
      <span className={s.start}>{start}</span>
      {points?<div className={s.events} data-first={first} data-books={!travel}>
        {count&&<div className={s.bracket} data-month={lastMonth}><span>{travel?"截至今天 · 两次":lastMonth?"只看上个月":"截至今天 · 两本"}</span></div>}
        {!travel&&<span style={{left:"73%"}}>上个月</span>}
        {(travel?["第一趟","第二趟"]:["",""]).map((name,i)=>
          <span key={i} className={s.dot} style={{left:(travel?[23,61]:[69,77])[i]+"%"}}>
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

export function ReadingTimeline(){
  return <Timeline practice="books"/>;
}

function Stay({phase,id,part}:{phase:number;id:string;part:number}){
  const later=phase===1;
  const moved=later&&(id!=="leave"||part>0);
  const comparing=id==="compare"||id==="rule"||id==="contrast";
  const duration=id==="rule"||id==="compare"&&part===0;
  const showPast=later&&id!=="leave";
  const perfect=phase===0&&!["invite","en-home","home","living"].includes(id);
  const expand=["en-expand","live","form","en-lived"].includes(id);
  const combine=id==="form"||id==="en-lived";
  return <>
    <div className={s.lines}>
      {id==="invite"?<p key={part} className={s.lead}>{part===0?"小林发来一条语音":"这三年，算到哪一天？"}</p>:
      <motion.div layout="position" transition={{duration:.68,ease:[.22,.72,.2,1]}} className={s.example} data-muted={showPast&&!comparing}>
        <div lang="en"><b data-lit={id==="expand"||id==="en-expand"||comparing&&!duration}>{expand?"I ":"I’ve"}</b>{expand&&<b data-lit={id==="en-expand"||combine}>have</b>} <b data-lit={id==="live"||combine||comparing&&!duration}>lived</b> in Chengdu <b data-lit={duration}>for three years</b>.</div>
        {id!=="en-home"&&<small>{perfect?<>{id!=="perfect"&&<i lang="en">I’ve = I have　</i>}现在完成时</>:later?id==="contrast"?"搬走前 · have + 过去分词":"搬走前 · 我在成都已经住了三年了。":"我在成都已经住了三年了。"}</small>}
      </motion.div>}
      {expand&&<div className={s.structure}>
        {combine&&<span>have<small>助动词</small></span>}
        {(combine||id==="live")&&<span>lived<small>过去分词</small></span>}
        {combine&&<strong>have / has + 过去分词</strong>}
      </div>}
      {showPast&&<div className={s.example+" "+s.follow}>
        <div lang="en"><b data-lit={comparing&&!duration}>I lived</b> in Chengdu <b data-lit={duration}>for three years</b>.</div>
        {id!=="en-past"&&<small>{id==="contrast"||id==="rule"||id==="compare"&&part===2?"一年后 · 一般过去时":"一年后 · 我以前在成都住过三年。"}</small>}
      </div>}
    </div>
    {!expand&&<Timeline moved={moved} draw={id!=="invite"} focus={id==="living"||id==="rule"||id==="leave"||duration}/>}
  </>;
}

function Visits({id,part}:{id:string;part:number}){
  const first=["when","en-may","may","one","switch"].includes(id);
  const far=id==="en-far"||id==="far";
  const count=id==="count"||id==="since"||far;
  return <>
    <div className={s.lines}>
      {id==="visits"?<p key={part} className={s.lead}>{part===0?"搬走以后，她又回去了两次。":"两趟旅行，都已经结束了。"}</p>:
      <motion.div layout="position" transition={{duration:.68,ease:[.22,.72,.2,1]}} className={s.example} data-muted={first&&id!=="switch"}>
        <div lang="en"><b data-lit={id==="wonder"}>I’ve been back</b> twice <b data-lit={count||id==="switch"}>{far?"so far":"since then"}</b>.</div>
        {id!=="en-twice"&&<small>{far?"so far · 到目前为止，我已经回去过两次了。":id==="since"?"since then · 从那时起":"从那以后，我又回去过两次。"}</small>}
      </motion.div>}
      {first&&id!=="when"&&<div className={s.example+" "+s.follow}>
        <div lang="en">I <b data-lit={id==="one"||id==="switch"}>went back last May</b> for a wedding.</div>
        {id!=="en-may"&&<small>{id==="one"&&part===1?"具体一次 · 一般过去时":"去年五月，我回去参加了一场婚礼。"}</small>}
      </div>}
    </div>
    <Timeline travel first={first} count={count||id==="switch"} focus={count||first}/>
  </>;
}

function Forms({id}:{id:string}){
  const be=["be","en-be","beForm"].includes(id);
  return <div className={s.scene}>
    <div className={o.context}>过去式与过去分词</div>
    <table className={s.forms}>
      <thead><tr><th>原形</th><th>过去式</th><th>过去分词</th></tr></thead>
      <tbody lang="en">
        <tr><td>live</td><td>lived</td><td>lived</td></tr>
        {id!=="forms"&&<tr><td>know</td><td>knew</td><td>known</td></tr>}
        {be&&<tr><td>be</td><td>was / were</td><td>been</td></tr>}
      </tbody>
    </table>
    {id==="pair"&&<div className={s.example} lang="en">knew　·　have known</div>}
    {id==="beForm"&&<p>be 的过去分词是 <strong lang="en">been</strong></p>}
  </div>;
}

function Wedding({id}:{id:string}){
  const answer=id!=="wedding"&&id!=="en-wedding";
  return <div className={s.scene}>
    <div className={o.context}>去年五月的婚礼</div>
    <div className={s.dialogue} data-isolate={id==="notice"}>
      <p>I went back <b data-lit={id==="context"||id==="clue"}>last May</b> for a wedding.</p>
      {id!=="wedding"&&<p>How was <b data-lit={id==="context"||id==="clue"}>the wedding</b>?<small>那场婚礼怎么样？</small></p>}
      {answer&&<p>I really <b data-lit={id==="notice"||id==="context"||id==="clue"}>enjoyed</b> it.<small>我当时玩得很开心。</small></p>}
    </div>
    {id==="clue"&&<p>回答里没写时间，也要看前面在聊什么。</p>}
  </div>;
}

const recapGroups=[
  {ask:"recapNow",question:"说这句话时，她还住在成都吗？",examples:[
    {cue:"recapStay",line:<>I<b>’ve lived</b> in Chengdu for three years.</>},
  ]},
  {ask:"recapPast",question:"是在累计次数，还是回忆某一次？",examples:[
    {cue:"recapCount",line:<>I<b>’ve been</b> back twice so far.</>},
    {cue:"recapTrip",line:<>I <b>went</b> back last May.</>},
  ]},
  {ask:"recapContext",question:"回答里没说时间，线索在哪儿？",examples:[
    {cue:"recapWedding",line:<>— How <b>was</b> the wedding?</>},
    {cue:"recapWedding",line:<>— I really <b>enjoyed</b> it.</>},
  ]},
];
const recapOrder=recordings[2].cues.map(c=>c.id);

function Recap({id}:{id:string}){
  // Derive every reveal from the playhead, including backward seeks and text mode.
  const reached=(cue:string)=>recapOrder.indexOf(cue)<=recapOrder.indexOf(id);
  const current=reached("recapMethod")?-1:recapGroups.findLastIndex(g=>reached(g.ask));
  return <div className={s.scene}>
    <div className={o.context}>选时态前，先问自己</div>
    <div className={s.recap} data-complete={current===-1}>
      {recapGroups.map(({ask,question,examples},i)=>
        <section key={ask} aria-hidden={!reached(ask)} data-lit={current===i}>
          <strong>{question}</strong>
          {examples.map(({cue,line},j)=>
            <p key={j} lang="en" aria-hidden={!reached(cue)}>{line}</p>)}
        </section>)}
    </div>
  </div>;
}

function Board({phase,id,part}:{phase:number;id:string;part:number}){
  if(["forms","know","en-know","pair","be","en-be","beForm"].includes(id))return <Forms id={id}/>;
  if(["wedding","en-wedding","en-enjoy","notice","context","clue"].includes(id))return <Wedding id={id}/>;
  if(id.startsWith("recap")||id==="practice")return <Recap id={id}/>;
  if(["booksIntro","months","books"].includes(id))return <div className={s.scene}>
    <div className={o.context}>读书会 · 加入以来的全部记录</div>
    {id==="booksIntro"?<p className={s.lead}>半年前加入读书会</p>:<ReadingTimeline/>}
  </div>;
  if(id==="team"||id==="movieIntro"||id==="en-movie"||id==="movie"){
    const movie=id!=="team";
    return <div className={s.question}>
      <span className={o.context}>{movie?"昨天的电影":"校队里的两年"}</span>
      <p>{movie?"你和朋友正在聊昨天一起看的电影。":tenseChecks[1].sentence}</p>
      {movie&&id!=="movieIntro"&&<p lang="en">How was the movie?</p>}
    </div>;
  }
  if(id==="movieAnswer"||id==="en-music")return <div className={s.example}>
    <div lang="en">How was the movie?</div><div lang="en">I <b data-lit>loved</b> the music.</div>
    <small>我当时特别喜欢电影里的音乐。</small>
  </div>;
  const school=["teamAnswer","been","en-been"].includes(id);
  const lastMonth=id==="booksAnswer";
  const reading=["en-books","booksAnswer","sinceJoin","total"].includes(id);
  if(school||reading){
    const expand=id==="been"||id==="en-been";
    return <div className={s.scene}>
      <div className={s.lines}><div className={s.example}>
        <div lang="en">{expand?<><b data-lit>I have been</b> on the team for two years.</>:school?team:lastMonth?<>I read two books <b data-lit>last month</b>.</>:<>I’ve read two books <b data-lit={id==="sinceJoin"}>since I joined</b>.</>}</div>
        <small>{expand?"I’ve been = I have been　·　be 的过去分词是 been":school?"我加入校队已经两年了。":lastMonth?"上个月我读完了两本书。":"从加入读书会到现在，我已经读完了两本书。"}</small>
      </div></div>
      <Timeline practice={school?"team":lastMonth?"lastMonth":"books"} count focus/>
    </div>;
  }
  return <div className={s.scene}>
    <div className={o.context}>{phase===0?"搬家前一天":phase===1?(id==="leave"&&!part?"搬家那天":"一年后"):"再回成都"}</div>
    {phase===2?<Visits id={id||"visits"} part={part}/>:<Stay phase={phase} id={id||"leave"} part={part}/>}
  </div>;
}

export default function TenseBoard({phase,time}:{phase:number;time:number}){
  const cue=tenseTracks[phase].cues.findLast(c=>c.at<=time+.01);
  const {id="",part=0,text=""}=cue??{};
  const subtitle=id.startsWith("en-")||["home","past","twice","may"].includes(id)?"":text;
  return <>
    <div className={o.board}>
      {!cue&&phase===0?<LessonCover text={["Present perfect & past simple","住了三年，","现在还住那儿吗？"]}/>:<Board phase={phase} id={id} part={part}/>}
    </div>
    <div className={o.subtitle}><p className={s.caption} key={cue?.at}>{subtitle}</p></div>
  </>;
}
