"use client";

import LessonCover from "./LessonCover";
import {useEffect} from "react";
import {motion,useReducedMotion} from "framer-motion";
import {Focus,Line as Example,formTiming} from "./FormBoard";
import {Pause,Volume2} from "lucide-react";
import type {Scene} from "@/lib/grammar/relative";
import recordings from "@/lib/grammar/questions-guided.json";
import {useRecording} from "./ClauseAudio";
import o from "./ClauseOpening.module.css";
import s from "./ClauseClass.module.css";
import q from "./QuestionsBoard.module.css";

const stops=[
  [],
  [[1,"pickBe","subject","移动单词"],[2,"you","ready","问你，答我"]],
  [[3,"helper","contrastVerbs","选问句开头"],[4,"pickReply","likeYou","阅读爱好"]],
  [[5,"guess","person","选动词形式"],[6,"pickVerb","third","分步提问"]],
  [[7,"pickType","invite","莉莉放学后有空吗"]]
] as const;
const timing=formTiming({
  "0:wonder":[2.3,3.6],"0:term":[2.4,3.95],
  "1:move":[.6],"1:moved":[.5],"1:moveYou":[1.4],"1:not":[2.1],"1:switch":[3.4],"1:am":[.8,2],
  "2:contrastVerbs":[2.8],"2:meaning":[4.4],"2:shorter":[2.5],"2:echo":[3.35],"2:likeNo":[2.6],
  "3:does":[1.8],"3:why":[4.9],"3:both":[2.3],"3:doesnt":[2.1],"3:made":[1.5],"3:whyNo":[2.8],
  "4:is":[.7],"4:verifyDo":[5.5,7.1],"4:match":[1.6,5.5],
});
export const questionTracks=recordings.map((track,phase)=>{
  const checkpoints=stops[phase].map(([step,id,review,label])=>{
    const index=track.cues.findIndex(c=>c.id===id);
    const resume=track.cues[index+1].at;
    return {step,label,openAt:track.cues[index].at,at:resume-.9,resume,review:track.cues.find(c=>c.id===review)!.at};
  });
  const beats=[0,...track.cues.map(c=>c.at),...timing.beats(phase,track.cues)].sort((a,b)=>a-b);
  return {...track,beats,checkpoints};
});
const length=Math.round(questionTracks.reduce((sum,t)=>sum+t.seconds,0));
export const questionsOverview=`讲解 ${Math.floor(length/60)} 分 ${length%60} 秒 · ${stops.flat().length} 次互动 · 5 道练习`;
export const questionChecks:Record<number,Scene & {followUp?:Scene}>={
  1:{kind:"word",sentence:"They are friends.",prompt:"想问他们是朋友吗？点一下要移到句首的词。",answer:"are",
    hint:"在原句里找一找 am、is、are 中的一个。",wordHints:{
      They:"They 告诉我们说的是谁。哪个词和刚才的 is 起着相同的作用？",
      friends:"friends 是朋友的意思。找找和 is 同一类的词。"}},
  2:{kind:"choice",sentence:"Are you ready?",prompt:"老师问的是你。假如你准备好了，选一句简短的回答。",
    pieces:["Yes, you are.","Yes, I am.","Yes, I do."],answer:"Yes, I am.",
    hint:"换成自己回答时，你会用什么词说自己？",wordHints:{
      "Yes, you are.":"老师说的 you 指你自己。换你回答，要把 you 换成什么？",
      "Yes, I do.":"用 I 说自己是对的。老师是用 be 动词还是 do 来问的？"}},
  3:{kind:"choice",sentence:"They like music.\n___ they like music?",prompt:"上节课，说他们不喜欢，用的是哪个帮手？试着把它放到句首。",
    pieces:["Are","Does","Do"],answer:"Do",hint:"先找原句的动词，再看主语是谁。",wordHints:{
      Are:"原句用 like 表示喜欢，没有 are 可以前移。给 they 提问用 do 还是 does？",
      Does:"找对了动词类型。主语是 they，该请哪一个帮手？"}},
  4:{kind:"choice",sentence:"米娅和利奥都喜欢阅读。\nDo they like reading?",prompt:"选一句符合实际情况的简短回答。",
    pieces:["Yes, they are.","Yes, they do.","No, they don’t."],answer:"Yes, they do.",
    hint:"先根据实际情况决定用 Yes 还是 No，再看问句开头的词。",wordHints:{
      "Yes, they are.":"他们确实喜欢。朋友用 are 还是 do 来问的？",
      "No, they don’t.":"这句语法没问题。不过他们都喜欢阅读，该肯定还是否定？"}},
  5:{kind:"choice",sentence:"Mia likes music.\nDoes Mia ___ music?",pieces:["likes","like"],
    prompt:"句首已经有了帮手，后面的动词该选哪一个？",answer:"like",
    hint:"句首的 Does 已经表示第三人称单数了。后面的动词还要加 s 吗？"},
  6:{kind:"choice",sentence:"Leo plays football.\n___ Leo ___ football?",pieces:["Do","Does","Is"],
    followUp:{kind:"choice",sentence:"Leo plays football.\nDoes Leo ___ football?",
      prompt:"句首选对了，再选后面的动词形式。",pieces:["play","plays"],answer:"play",
      hint:"已经用 does 提问了，后面的实义动词用什么形式？"},
    prompt:"利奥平时踢足球。先选问句开头的词。",answer:"Does",hint:"Leo 可以用哪个代词来代替？",wordHints:{
      Do:"Leo 可以换成 he。和 he 搭配的是 do 还是 does？",
      Is:"这里的动词是 plays，没有 is 可以前移。再看看 Leo 对应的是 do 还是 does。"}},
  7:{kind:"choice",sentence:"Lily is free after school.",prompt:"你想确认一下，她放学后有空吗？选一句合适的问法。",
    pieces:["Does Lily free after school?","Is Lily free after school?","Does Lily is free after school?"],answer:"Is Lily free after school?",
    hint:"这里的 free 表示有空。先看看它前面有什么动词。",wordHints:{
      "Does Lily free after school?":"free 在这里是形容词，表示有空。原句里的 is 应该放在哪儿？",
      "Does Lily is free after school?":"找到了 is，还需要再请 does 来帮忙吗？"}}
};

function Line({text,hidden=false,active=true}:{text:string;hidden?:boolean;active?:boolean}){
  if(/[\u4e00-\u9fff]/.test(text))return <p lang="zh">{text}</p>;
  return <Example hidden={hidden}>{text.split("*").map((word,i)=>i%2?<Focus key={i} on={active}>{word}</Focus>:word)}</Example>;
}

// Reordering follows the audio clock even after a seek or a manual step.
function Inversion({lines,beat}:{lines:string[];beat:number}){
  const reduced=useReducedMotion();
  const words=lines[beat?1:0].split(" ");
  return <>
    <Line text={lines[0]} active={!beat}/>
    <motion.p lang="en" className={q.move} aria-hidden={!beat}>
      {words.map(word=><motion.span layout={reduced?false:"position"} key={word.toLowerCase().replace(/[.?*]/g,"")}
        transition={{duration:.68,ease:[.2,.75,.2,1]}}>
        {word.startsWith("*")?<b>{word.replaceAll("*","")}</b>:word}
      </motion.span>)}
    </motion.p>
  </>;
}

type Frame={id:string;beat:number};

function Opening({id,beat}:Frame){
  if(id==="meet"||id==="wonder"&&!beat)return <Example>Mia</Example>;
  const first=id!=="wonder";
  const second=first&&id!=="askMia";
  return <>
    <Example>Mia is a student.</Example>
    <Example hidden={!first}><Focus on={id==="askMia"||id==="term"&&beat===1}>Is</Focus> Mia a student?</Example>
    <Example hidden={!first&&beat<2}>Mia likes tea.</Example>
    <Example hidden={!second}><Focus on={id==="askTea"||id==="term"&&beat===2}>Does</Focus> Mia like tea?</Example>
  </>;
}

function Reply({id,beat}:Frame){
  const person=id==="switch",verb=id==="am";
  return <>
    <Example><Focus on={verb&&!beat}>Are</Focus> <Focus on={person&&!beat}>you</Focus> ready?</Example>
    <Example>Yes, <Focus on={person&&!!beat}>I</Focus> <Focus on={verb&&beat===1}>am</Focus>.</Example>
    <Example hidden={id!=="notReady"}>No, I’m not.</Example>
  </>;
}

function Compare({id,beat}:Frame){
  const start=id==="contrastVerbs",meaning=id==="meaning";
  const showDo=id==="doThey"||id==="do";
  return <>
    <Example>They <Focus on={start&&!beat}>are</Focus> friends.</Example>
    <Example hidden={start&&!beat}><Focus on={start&&!!beat}>Are</Focus> they friends?</Example>
    <Example hidden={start}>They <Focus on={meaning&&!beat}>like</Focus> music.</Example>
    <Example hidden={!showDo&&!(meaning&&beat)}>
      {showDo?<Focus on>Do</Focus>:<span className={q.blank}>___</span>} they like music?
    </Example>
  </>;
}

function ShortAnswer({id,beat}:Frame){
  const echo=id==="echo",short=id==="likeYes"||echo&&beat>0;
  const repeated=id==="shorter"&&beat>0;
  return <>
    <Example><Focus on={echo&&!beat}>Do</Focus> you like music?</Example>
    <Example hidden={id==="askYou"||id==="likeYou"}>Yes, I <span className={q.repeat} data-muted={echo||short}><Focus on={repeated}>like music</Focus>.</span></Example>
    <Example hidden={!short}>Yes, I <Focus on={short}>do</Focus>.</Example>
  </>;
}

// Keep the correct statement intact. Reveal only the word being supplied in the question.
function RestoreVerb({id,beat}:Frame){
  const leo=id==="made"||id==="footballAsk",lily=id==="verifyDo"||id==="askTennis";
  const [name,base,object]=leo?["Leo","play","football"]:lily?["Lily","like","tennis"]:["Mia","like","music"];
  const show=id!=="third"&&(!["does","verifyDo"].includes(id)||beat>0);
  const explain=id==="why"||id==="made"||id==="verifyDo";
  const restored=explain&&beat>=(lily?2:1);
  // Preserve a choice just made by the student. Only Lily’s spoken prompt still needs a reveal.
  const filled=show&&id!=="guess"&&id!=="does"&&(id!=="verifyDo"||restored);
  return <>
    <Example>{name} {base}<Focus on={!show}>s</Focus> {object}.</Example>
    <Example hidden={!show}>
      <Focus on={show&&!restored&&(explain||!filled)}>Does</Focus> {name}{" "}
      <span className={q.slot}>
        <span aria-hidden={filled}>___</span>
        <span aria-hidden={!filled}><Focus on={restored}>{base}</Focus></span>
      </span> {object}?
    </Example>
  </>;
}

function TennisReply({id,beat}:Frame){
  const explain=id==="whyNo";
  return <>
    <Example>Does <Focus on={explain&&!beat}>Leo</Focus> like tennis?</Example>
    <Example hidden={id!=="heNo"&&!explain}>No, <Focus on={explain&&!beat}>he</Focus> <Focus on={explain&&!!beat}>doesn’t</Focus>.</Example>
  </>;
}

function Dialogue({id,beat}:Frame){
  const explain=id==="match";
  const first=explain&&beat===1,second=explain&&beat===2;
  return <div className={q.dialogue}>
    <Example><Focus on={first}>Is</Focus> Lily free after school?</Example>
    <Example hidden={id==="recallShort"}>Yes, she <Focus on={first}>is</Focus>.</Example>
    <Example><Focus on={second}>Does</Focus> Lily like tennis?</Example>
    <Example hidden={!explain&&id!=="verifyNot"}>No, she <Focus on={second}>doesn’t</Focus>.</Example>
  </div>;
}

const headings:Record<string,string>={
  person:"直接问米娅",direct:"你在和谁说话？",about:"你在和谁说话？",aboutMia:"你在和谁说话？",people:"问的是谁？说的是谁？",
  contrastVerbs:"同样是他们，怎么问？",like:"同样是他们，怎么问？",look:"同样是他们，怎么问？",meaning:"同样是他们，怎么问？",
  tennisAsk:"利奥不喜欢网球",yourTurn:"利奥不喜欢网球",heNo:"利奥不喜欢网球",whyNo:"利奥不喜欢网球",
  invite:"放学后",free:"第一问 · 她有空吗？",state:"第一问 · 她有空吗？",is:"第一问 · 她有空吗？",askFree:"第一问 · 她有空吗？",
  contrast:"第二问 · 她喜欢网球吗？",tennisFact:"第二问 · 她喜欢网球吗？",recallDo:"第二问 · 她喜欢网球吗？",
  verifyDo:"第二问 · 她喜欢网球吗？",askTennis:"第二问 · 她喜欢网球吗？",
  recallShort:"莉莉有空，但不喜欢网球",verifyShort:"莉莉有空，但不喜欢网球",verifyNot:"莉莉有空，但不喜欢网球",match:"莉莉有空，但不喜欢网球",
};
const slots:Record<string,number>={subject:2,find:2,yes:2,negative:2,friends:2,predict:2,ready:2};

function Summary({lines,count}:{lines:string[];count:number}){
  return <div className={q.summary}>{lines.map((line,i)=>{
    const [topic,rule]=line.split(" → ");
    return <div key={topic} data-active={i===count-1} aria-hidden={i>=count}>
      <strong>{topic}</strong><span>{rule}</span>
    </div>;
  })}</div>;
}
const translations:Record<string,string>={
  tea:"米娅喜欢茶。",noTea:"米娅不喜欢茶。",askTea:"米娅喜欢茶吗？",askMia:"米娅是学生吗？",
  direct:"你喜欢音乐吗？",aboutMia:"米娅喜欢音乐吗？",answer:"米娅喜欢音乐吗？",
  fullYes:"是的，我喜欢音乐。",likeYes:"是的，我喜欢。",hear:"米娅是学生吗？",
  friends:"他们是朋友。",friendsAsk:"他们是朋友吗？",askReady:"你准备好了吗？",
  doThey:"他们喜欢音乐吗？",two:"米娅和利奥喜欢音乐吗？",askYou:"你喜欢音乐吗？",
  reading:"他们喜欢阅读吗？",footballAsk:"利奥平时踢足球吗？",tennisAsk:"利奥喜欢网球吗？",free:"莉莉放学后有空。",askFree:"莉莉放学后有空吗？",
  tennisFact:"莉莉喜欢网球。",askTennis:"莉莉喜欢网球吗？",verifyShort:"是的，她有空。",verifyNot:"不，她不喜欢。",
  iam:"是的，我准备好了。",notReady:"不，我还没准备好。",friendsYes:"是的，他们是朋友。",dont:"不，我不喜欢。",
  she:"是的，她是。",isnt:"不，她不是。",reply:"是的，他们喜欢。",doesYes:"是的，她喜欢。",doesNo:"不，她不喜欢。",heNo:"不，他不喜欢。"
};

function Demonstration({phase,id,lines,beat}:{phase:number;id:string;lines:string[];beat:number}){
  if(!phase)return <Opening id={id} beat={beat}/>;
  if(["move","moved","moveYou","is"].includes(id))return <Inversion key={id} lines={lines} beat={beat}/>;
  if(["iam","switch","am","notReady"].includes(id))return <Reply id={id} beat={beat}/>;
  if(["contrastVerbs","like","look","meaning","doThey","do"].includes(id))return <Compare id={id} beat={beat}/>;
  if(["askYou","likeYou","fullYes","shorter","echo","likeYes"].includes(id))return <ShortAnswer id={id} beat={beat}/>;
  if(["third","does","guess","why","answer","made","footballAsk","verifyDo","askTennis"].includes(id))return <RestoreVerb id={id} beat={beat}/>;
  if(["tennisAsk","yourTurn","heNo","whyNo"].includes(id))return <TennisReply id={id} beat={beat}/>;
  if(["recallShort","verifyShort","verifyNot","match"].includes(id))return <Dialogue id={id} beat={beat}/>;
  if(["free","state","askFree","contrast","tennisFact","recallDo"].includes(id))return <>
    <Line text={lines[0]}/><Line text={lines[1]??" "} hidden={!lines[1]}/>
  </>;
  if(["not","likeNo","doesnt"].includes(id)){
    const question=id==="not"?"Is Mia a student?":id==="likeNo"?"Do you like music?":"Does Mia like music?";
    return <>
      <Line text={question}/>
      <Line text={lines[0]} active={!beat}/>
      <Line text={lines[1]} hidden={!beat}/>
    </>;
  }
  if(id==="both")return <>
    <Line text={lines[0]} active={!beat}/>
    <Line text={lines[1]} active={!!beat}/>
  </>;
  if(["direct","about","aboutMia","people"].includes(id))return <>
    <Example note="当面问米娅">Do <Focus on={id==="people"}>you</Focus> like music?</Example>
    <Example note="向朋友打听米娅" hidden={!lines[1]}>Does <Focus on={id==="people"}>Mia</Focus> like music?</Example>
  </>;
  const rows=Array.from({length:slots[id]??lines.length},(_,i)=>lines[i]);
  return rows.map((text,i)=>text?<Line key={i+text.replaceAll("*","")} text={text}/>:<Example hidden key={i}>Aa</Example>);
}

export function QuestionsBoard({phase,time}:{phase:number;time:number}){
  const track=questionTracks[phase];
  const cue=track.cues.findLast(c=>c.at<=time+.01);
  if(!phase&&!cue)return <>
    <div className={o.board}><LessonCover text={["Yes/no questions & short answers","“她喜欢茶吗？”","英语怎么说？"]}/></div><div className={o.subtitle}/>
  </>;
  const {id,at,lines,caption}=cue??track.cues[0];
  const beat=timing.beat(phase,id,time-at);
  const summary=phase===4&&["method","ordinary","respond","practice"].includes(id);
  return <>
    <div className={o.board}>
      <div className={q.board} data-final={summary}>
        {!summary&&headings[id]&&<div className={o.context}>{headings[id]}</div>}
        {summary?<Summary lines={track.cues.at(-1)!.lines} count={lines.length}/>:<Demonstration phase={phase} id={id} lines={lines} beat={beat}/>}
      </div>
    </div>
    <div className={o.subtitle}><p key={id}>{caption||translations[id]}</p></div>
  </>;
}
export function QuestionAudio({index,muted,unit="questions"}:{index:number;muted:boolean;unit?:"questions"|"subject"|`first/${import("@/lib/grammar/first").FirstUnit}`|import("./grammarClassrooms").PracticeAudio}){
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
