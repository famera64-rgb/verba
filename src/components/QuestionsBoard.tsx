"use client";

import {useEffect} from "react";
import {motion} from "framer-motion";
import {Focus,Line as Example,formTiming} from "./FormBoard";
import {Pause,Volume2} from "lucide-react";
import type {Scene} from "@/lib/grammar/relative";
import recordings from "@/lib/grammar/questions-guided.json";
import {questionsPhases} from "@/lib/grammar/questions";
import {useRecording} from "./ClauseAudio";
import o from "./ClauseOpening.module.css";
import s from "./ClauseClass.module.css";
import q from "./QuestionsBoard.module.css";

const stops=[
  [],
  [[1,"pickBe","subject","移动单词"],[2,"you","ready","问你，答我"]],
  [[3,"helper","like","选问句开头"],[4,"pickReply","likeYou","阅读爱好"]],
  [[5,"guess","person","选动词形式"],[6,"pickVerb","third","分步提问"]],
  [[7,"pickType","tired","利奥累了吗"]]
] as const;
const timing=formTiming({
  "0:notice":[3.5],"0:term":[5.1,6.4],
  "1:move":[.6],"1:moved":[.5],"1:moveYou":[1.4],"1:not":[2.1],
  "2:contrastVerbs":[3.1],"2:meaning":[6.5],"2:likeNo":[2.6],
  "3:does":[4.2],"3:why":[1.8,3.15],"3:both":[2.3],"3:doesnt":[2.1],"3:made":[1.5],
  "4:is":[.7],"4:contrast":[2.4,4.5,6.8],"4:verifyBe":[2],
  "4:verifyDoes":[3.5],"4:method":[4.1],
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
  3:{kind:"choice",sentence:"They like music.\n___ they like music?",prompt:"这次来提问。选一个词，放在句首。",
    pieces:["Are","Does","Do"],answer:"Do",hint:"先找原句的动词，再看主语是谁。",wordHints:{
      Are:"原句已经有 like。想一想，说他们不喜欢时用的是什么帮手？",
      Does:"找对了动词类型。主语是 they，该请哪一个帮手？"}},
  4:{kind:"choice",sentence:"米娅和利奥都喜欢阅读。\nDo they like reading?",prompt:"选一句符合实际情况的简短回答。",
    pieces:["Yes, they are.","Yes, they do.","No, they don’t."],answer:"Yes, they do.",
    hint:"先根据实际情况决定用 Yes 还是 No，再看问句开头的词。",wordHints:{
      "Yes, they are.":"他们确实喜欢。朋友用 are 还是 do 来问的？",
      "No, they don’t.":"这句语法没问题。不过他们都喜欢阅读，该肯定还是否定？"}},
  5:{kind:"choice",sentence:"Mia likes music.\nDoes Mia ___ music?",pieces:["likes","like"],
    prompt:"句首已经有了帮手，后面的动词该选哪一个？",answer:"like",
    hint:"想想上节课的否定句。前面已经有了 does，后面的动词还要加 s 吗？"},
  6:{kind:"choice",sentence:"Leo plays football.\n___ Leo ___ football?",pieces:["Do","Does","Is"],
    followUp:{kind:"choice",sentence:"Leo plays football.\nDoes Leo ___ football?",
      prompt:"句首选对了，再选后面的动词形式。",pieces:["play","plays"],answer:"play",
      hint:"已经用 does 提问了，后面的实义动词用什么形式？"},
    prompt:"利奥平时踢足球。先选问句开头的词。",answer:"Does",hint:"Leo 可以用哪个代词来代替？",wordHints:{
      Do:"Leo 可以换成 he。和 he 搭配的是 do 还是 does？",
      Is:"原句有 plays，没有 is。向朋友打听米娅喜不喜欢音乐时，句首用了哪个词？"}},
  7:{kind:"choice",sentence:"Leo is tired.",prompt:"利奥累了吗？选一句正确的问法。",
    pieces:["Does Leo tired?","Is Leo tired?","Does Leo is tired?"],answer:"Is Leo tired?",
    hint:"先找找原句里有没有 am、is、are。",wordHints:{
      "Does Leo tired?":"tired 是累的意思。原句里的 is 应该放在哪里？",
      "Does Leo is tired?":"找到了 is，还需要再请 does 来帮忙吗？"}}
};

function Line({text,hidden=false,active=true}:{text:string;hidden?:boolean;active?:boolean}){
  if(/[\u4e00-\u9fff]/.test(text))return <p lang="zh">{text}</p>;
  return <Example hidden={hidden}>{text.split("*").map((word,i)=>i%2?<Focus key={i} on={active}>{word}</Focus>:word)}</Example>;
}

// Reordering follows the audio clock even after a seek or a manual step.
function Inversion({lines,beat}:{lines:string[];beat:number}){
  const words=lines[beat?1:0].split(" ");
  return <>
    <Line text={lines[0]} active={!beat}/>
    <motion.p lang="en" className={q.move} aria-hidden={!beat}>
      {words.map(word=><motion.span layout="position" key={word.toLowerCase().replace(/[.?*]/g,"")}
        transition={{duration:.68,ease:[.2,.75,.2,1]}}>
        {word.startsWith("*")?<b>{word.replaceAll("*","")}</b>:word}
      </motion.span>)}
    </motion.p>
  </>;
}

function Opening({id,beat}:{id:string;beat:number}){
  const negative=!["meet","tea","instead"].includes(id);
  const ask=id==="askTea"||id==="notice";
  if(id==="term")return <>
    <Example><Focus on={beat===1}>Is</Focus> Mia a student?</Example>
    <Example><Focus on={beat===2}>Does</Focus> Mia like tea?</Example>
  </>;
  if(id==="identity"||id==="askMia")return <>
    <Example>Mia is a student.</Example>
    <Example hidden={id==="identity"}><Focus on={id==="askMia"}>Is</Focus> Mia a student?</Example>
  </>;
  return <>
    <Example>Mia likes tea.</Example>
    <Example hidden={!negative}>Mia <Focus on={id==="notice"&&!beat}>does</Focus> not like tea.</Example>
    <Example hidden={!ask}><Focus on={id==="notice"&&!!beat}>Does</Focus> Mia like tea?</Example>
  </>;
}

function RestoreVerb({id,beat,reference}:{id:string;beat:number;reference:string}){
  const mia=["does","guess","why","answer"].includes(id);
  const name=mia?"Mia":"Leo",base=mia?"like":"play",object=mia?"music":"football";
  const prompt=id==="does"||id==="guess";
  const contrast=id==="contrast";
  const show=contrast?beat>=2:id!=="does"||beat>0;
  const filled=!prompt&&(!contrast||beat>=3);
  const ending=id==="why"?beat>=1:id==="made"?beat>0:contrast&&beat===3;
  const helper=show&&!ending&&id!=="answer"&&id!=="footballAsk";
  return <>
    <Example>{name} <Focus on={!show&&(!contrast||beat===1)}>{base}<span className={q.ending} data-cross={ending}>s</span></Focus> {object}.</Example>
    <Example hidden={!show}>
      <span className={q.helper} data-visible={show}><Focus on={helper}>Does</Focus></span> {name}{" "}
      {filled?<Focus on={ending}>{base}</Focus>:<span className={q.blank}>…</span>} {object}?
    </Example>
    {mia&&<Example hidden={id!=="why"||beat<2} note="回看上节课的否定句 · does not + 动词原形">{id==="why"?reference:""}</Example>}
  </>;
}

const headings:Record<string,string>={
  person:"直接问米娅",direct:"你在和谁说话？",about:"你在和谁说话？",aboutMia:"你在和谁说话？",people:"问的是谁？说的是谁？",
  recallBe:"回想一下",verifyBe:"先找动词",recallDo:"回想一下",verifyDo:"再看主语",verifyDoes:"再看主语",
  recallShort:"简短回答",verifyShort:"简短回答",recallNot:"简短回答",verifyNot:"否定简答",
  method:"先问，再答",practice:"先问，再答"
};
const slots:Record<string,number>={
  subject:2,find:2,yes:2,negative:2,friends:2,predict:2,ready:2,askYou:3,
  likeYou:3,fullYes:3,shorter:3,like:2,look:2,recallBe:2,recallShort:2,recallNot:2
};
function Summary({lines,answering}:{lines:string[];answering:boolean}){
  return <div className={q.summary}>{lines.map((line,i)=>{
    const [source,target]=line.split(" → ");
    return <div key={source} data-later={i>=3&&!answering} aria-hidden={i>=3&&!answering}>
      <Line text={source} active={false}/><span aria-hidden="true">→</span>
      <Line text={target} active={answering?i>=3:i<3}/>
    </div>;
  })}</div>;
}
const translations:Record<string,string>={
  tea:"米娅喜欢茶。",noTea:"米娅不喜欢茶。",askTea:"米娅喜欢茶吗？",askMia:"米娅是学生吗？",
  direct:"你喜欢音乐吗？",aboutMia:"米娅喜欢音乐吗？",answer:"米娅喜欢音乐吗？",
  fullYes:"是的，我喜欢音乐。",likeYes:"是的，我喜欢。",hear:"米娅是学生吗？",
  friends:"他们是朋友。",friendsAsk:"他们是朋友吗？",askReady:"你准备好了吗？",
  doThey:"他们喜欢音乐吗？",two:"米娅和利奥喜欢音乐吗？",askYou:"你喜欢音乐吗？",
  reading:"他们喜欢阅读吗？",footballAsk:"利奥平时踢足球吗？",tennisAsk:"利奥喜欢网球吗？",askTired:"利奥累了吗？",
  iam:"是的，我准备好了。",notReady:"不，我还没准备好。",friendsYes:"是的，他们是朋友。",dont:"不，我不喜欢。",
  she:"是的，她是。",isnt:"不，她不是。",reply:"是的，他们喜欢。",doesYes:"是的，她喜欢。",doesNo:"不，她不喜欢。",heNo:"不，他不喜欢。"
};

function Demonstration({phase,id,lines,beat}:{phase:number;id:string;lines:string[];beat:number}){
  if(!phase)return <Opening id={id} beat={beat}/>;
  if(id==="method"||id==="practice")return <Summary lines={lines} answering={id==="practice"||beat>0}/>;
  if(["move","moved","moveYou","is","verifyBe"].includes(id))return <Inversion key={id} lines={lines} beat={beat}/>;
  if(["does","guess","why","answer","made","footballAsk","contrast"].includes(id))return <RestoreVerb id={id} beat={beat} reference={lines[0]}/>;
  if(["not","likeNo","doesnt"].includes(id)){
    const question=id==="not"?"Is Mia a student?":id==="likeNo"?"Do you like music?":"Does Mia like music?";
    return <>
      <Line text={question}/>
      <Line text={lines[0]} active={!beat}/>
      <Line text={lines[1]} hidden={!beat}/>
    </>;
  }
  if(["meaning","contrastVerbs","both"].includes(id))return <>
    <Line text={lines[0]} active={!beat}/>
    <Line text={lines[1]} hidden={id==="meaning"&&!beat} active={!!beat}/>
  </>;
  if(["direct","about","aboutMia","people"].includes(id))return <>
    <Example note="当面问米娅">Do <Focus on={id==="people"}>you</Focus> like music?</Example>
    <Example note="向朋友打听米娅" hidden={!lines[1]}>Does <Focus on={id==="people"}>Mia</Focus> like music?</Example>
  </>;
  if(["recallDo","verifyDo","verifyDoes"].includes(id))return <>
    <Line text={lines[0]}/>
    <Line text={lines[2]??"Do they like music?"} hidden={!lines[2]} active={id==="verifyDo"}/>
    <Line text={lines[1]}/>
    <Example hidden={!lines[3]}><Focus on={!beat}>Does</Focus> Mia <Focus on={!!beat}>like</Focus> music?</Example>
  </>;
  if(id==="doThey"||id==="do")return <>
    <Example>They like music.</Example>
    <Example><Focus on>Do</Focus> they like music?</Example>
  </>;
  const rows=Array.from({length:slots[id]??lines.length},(_,i)=>lines[i]);
  return rows.map((text,i)=>text?<Line key={i+text.replaceAll("*","")} text={text}/>:<Example hidden key={i}>Aa</Example>);
}

export function QuestionsBoard({phase,time}:{phase:number;time:number}){
  const track=questionTracks[phase];
  const cue=track.cues.findLast(c=>c.at<=time+.01);
  if(!phase&&!cue)return <>
    <div className={o.board}><div className={o.cover}>
      <em>第一章 · 一般现在时的提问与简答</em>
      <h1>想问一句“她喜欢茶吗？”<br/><span className={o.mark}>英语怎么说？</span></h1>
    </div></div><div className={o.subtitle}/>
  </>;
  const {id,at,lines,caption}=cue??track.cues[0];
  const beat=timing.beat(phase,id,time-at);
  return <>
    <div className={o.board}>
      <div className={q.board} data-final={id==="method"||id==="practice"}>
        <div className={q.tag}>{headings[id]??questionsPhases[phase]}</div>
        <Demonstration phase={phase} id={id} lines={lines} beat={beat}/>
      </div>
    </div>
    <div className={o.subtitle}><p key={id}>{caption||translations[id]}</p></div>
  </>;
}
export function QuestionAudio({index,muted,unit="questions"}:{index:number;muted:boolean;unit?:"questions"|"subject"|`first/${import("@/lib/grammar/first").FirstUnit}`|`second/${import("@/lib/grammar/second-tasks").SecondUnit}`}){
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
