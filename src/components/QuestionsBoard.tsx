"use client";

import {useEffect,useState} from "react";
import {motion,useReducedMotion} from "framer-motion";
import {Pause,Volume2} from "lucide-react";
import type {Scene} from "@/lib/grammar/relative";
import recordings from "@/lib/grammar/questions-guided.json";
import {questionsPhases} from "@/lib/grammar/questions";
import {useRecording} from "./ClauseAudio";
import o from "./ClauseOpening.module.css";
import s from "./ClauseClass.module.css";
import q from "./QuestionsBoard.module.css";

const stops=[
  null,
  ["pickBe","moved","subject","移动单词"],
  ["pickReply","reply","likeYou","阅读爱好"],
  ["pickVerb","made","guess","分步提问"],
  ["pickType","is","tired","利奥累了吗"]
];
export const questionTracks=recordings.map((track,phase)=>{
  const time=(id:string)=>track.cues.find(c=>c.id===id)!.at;
  const stop=stops[phase];
  return {...track,beats:[0,...track.cues.map(c=>c.at)],checkpoints:stop?[{
    step:phase,label:stop[3],openAt:time(stop[0]),at:time(stop[1])-.9,resume:time(stop[1]),review:time(stop[2])
  }]:[]};
});
const length=Math.round(questionTracks.reduce((sum,t)=>sum+t.seconds,0));
export const questionsOverview=`讲解 ${Math.floor(length/60)} 分 ${length%60} 秒 · 4 次互动 · 5 道练习`;
export const questionChecks:Record<number,Scene>={
  1:{kind:"word",sentence:"They are friends.",prompt:"想问他们是朋友吗？点一下要移到句首的词。",answer:"are",
    hint:"在原句里找一找 am、is、are 中的一个。",wordHints:{
      They:"They 告诉我们说的是谁。哪个词和刚才的 is 起着相同的作用？",
      friends:"friends 是朋友的意思。找找和 is 同一类的词。"}},
  2:{kind:"choice",sentence:"米娅和利奥都喜欢阅读。\nDo they like reading?",prompt:"选一句符合实际情况的简短回答。",
    pieces:["Yes, they are.","Yes, they do.","No, they don’t."],answer:"Yes, they do.",
    hint:"先根据实际情况决定用 Yes 还是 No，再看问句开头的词。",wordHints:{
      "Yes, they are.":"他们确实喜欢。朋友用 are 还是 do 来问的？",
      "No, they don’t.":"这句语法没问题。不过他们都喜欢阅读，该肯定还是否定？"}},
  3:{kind:"choice",sentence:"Leo plays football.\n___ Leo ___ football?",pieces:["Do","Does","Is"],
    prompt:"利奥平时踢足球。先选问句开头的词。",answer:"Does",hint:"Leo 可以用哪个代词来代替？",wordHints:{
      Do:"Leo 可以换成 he。和 he 搭配的是 do 还是 does？",
      Is:"原句有 plays，没有 is。向朋友打听米娅喜不喜欢音乐时，句首用了哪个词？"}},
  4:{kind:"choice",sentence:"Leo is tired.",prompt:"利奥累了吗？选一句正确的问法。",
    pieces:["Does Leo tired?","Is Leo tired?","Does Leo is tired?"],answer:"Is Leo tired?",
    hint:"先找找原句里有没有 am、is、are。",wordHints:{
      "Does Leo tired?":"tired 是累的意思。原句里的 is 应该放在哪里？",
      "Does Leo is tired?":"找到了 is，还需要再请 does 来帮忙吗？"}}
};
export const verbCheck:Scene={kind:"choice",sentence:"Leo plays football.\nDoes Leo ___ football?",
  prompt:"句首选对了，再选后面的动词形式。",pieces:["play","plays"],answer:"play",
  hint:"已经用 does 提问了，后面的实义动词用什么形式？"};

function Line({text}:{text:string}){
  return <p lang={/[\u4e00-\u9fff]/.test(text)?"zh":"en"}>{text.split("*").map((word,i)=>i%2?<b key={i}>{word}</b>:word)}</p>;
}

// Use the same DOM words before and after inversion, including capitalization changes.
function Inversion({lines}:{lines:string[]}){
  const reduced=useReducedMotion();
  const [moved,setMoved]=useState(false);
  useEffect(()=>{
    const timer=setTimeout(()=>setMoved(true),250);
    return ()=>clearTimeout(timer);
  },[]);
  const words=(moved||reduced?lines[1]:lines[0]).split(" ");
  return <p lang="en" className={q.move}>{words.map(word=>
    <motion.span layout="position" key={word.toLowerCase().replace(/[.?]/g,"")}
      transition={{duration:.65,ease:[.2,.75,.2,1]}}>{word.startsWith("*")?<b>{word.replaceAll("*","")}</b>:word}</motion.span>
  )}</p>;
}
const headings:Record<string,string>={
  person:"直接问米娅",direct:"你在和谁说话？",about:"你在和谁说话？",aboutMia:"你在和谁说话？",people:"问的是谁？说的是谁？",
  recallBe:"回想一下",verifyBe:"先找动词",recallDo:"回想一下",verifyDo:"再看主语",verifyDoes:"再看主语",
  recallShort:"简短回答",verifyShort:"简短回答",recallNot:"简短回答",verifyNot:"否定简答",
  method:"先看动词，再看主语",practice:"先看动词，再看主语"
};
// Keep the original example in place as the next line appears.
const slots:Record<string,number>={
  likeYou:3,fullYes:3,shorter:3,does:3,forms:3,playsBase:3,recallBe:2,recallShort:2,recallNot:2
};
function Summary({lines}:{lines:string[]}){
  return <div className={q.summary}>{lines.map(line=>{
    const [source,target]=line.split(" → ");
    return <div key={source}><Line text={source}/><span aria-hidden="true">→</span><Line text={target}/></div>;
  })}</div>;
}
const translations:Record<string,string>={
  direct:"你喜欢音乐吗？",aboutMia:"米娅喜欢音乐吗？",answer:"米娅喜欢音乐吗？",
  fullYes:"是的，我喜欢音乐。",likeYes:"是的，我喜欢。",
  student:"米娅是一名学生。",music:"米娅喜欢音乐。",askMia:"米娅是学生吗？",askMusic:"米娅喜欢音乐吗？",
  friends:"他们是朋友。",friendsAsk:"他们是朋友吗？",askReady:"你准备好了吗？",studentAsk:"你是学生吗？",
  askLate:"我迟到了吗？",doThey:"他们喜欢音乐吗？",two:"米娅和利奥喜欢音乐吗？",askYou:"你喜欢音乐吗？",
  reading:"他们喜欢阅读吗？",footballAsk:"利奥平时踢足球吗？",tennisAsk:"利奥喜欢网球吗？",askTired:"利奥累了吗？"
};
export function QuestionsBoard({phase,time}:{phase:number;time:number}){
  const cue=questionTracks[phase].cues.findLast(c=>c.at<=time+.01);
  const {id="",lines=[],caption=""}=cue??{};
  const inverse=["move","moved","moveYou","late","is"].includes(id);
  const final=id==="method"||id==="practice";
  const rows=["recallDo","verifyDo","verifyDoes"].includes(id)?[lines[0],lines[2],lines[1],lines[3]]:
    ["direct","about","aboutMia","people"].includes(id)?["直接问米娅",lines[0],id==="direct"?"":"向朋友打听米娅",lines[1]]:
    Array.from({length:slots[id]??lines.length},(_,i)=>lines[i]);
  return <>
    <div className={o.board}>
      {!phase&&!cue?<div className={o.cover}>
        <em lang="en">Present simple · Questions and short answers</em>
        <h1>想问一句“她喜欢音乐吗？”<br/><span className={o.mark}>英语怎么说？</span></h1>
      </div>:<div className={q.board} data-final={final}>
        <div className={q.tag}>{headings[id]??questionsPhases[phase]}</div>
        {final?<Summary lines={lines}/>:inverse?<><Line text={lines[0]}/><Inversion key={id} lines={lines}/></>:
          rows.map((text,i)=>text?<Line key={i+text.replaceAll("*","")} text={text}/>:<p key={i} aria-hidden="true">&nbsp;</p>)}

      </div>}
    </div>
    <div className={o.subtitle}><p key={id}>{caption||translations[id]}</p></div>
  </>;
}
export function QuestionAudio({index,muted,unit="questions"}:{index:number;muted:boolean;unit?:"questions"|"subject"|`first/${import("@/lib/grammar/first").FirstUnit}`}){
  const player=useRecording("/grammar/"+unit+"/explain-"+(index+1)+".mp3");
  useEffect(()=>{if(muted)player.events.ref.current?.pause();},[muted,player.events.ref]);
  return <div className={s.explain}>
    <audio preload="none" {...player.events}/>
    <button onClick={()=>player.active?player.pause():player.play()}>
      {player.active?<Pause size={15}/>:<Volume2 size={15}/>}
      {player.active?"暂停讲解":player.status==="error"?"播放失败，重试":"听讲解和例句"}
    </button>
  </div>;
}
