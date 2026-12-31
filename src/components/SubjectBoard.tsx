"use client";

import LessonCover from "./LessonCover";
import recordings from "@/lib/grammar/subject-guided.json";
import o from "./ClauseOpening.module.css";
import s from "./SubjectBoard.module.css";

const stops=[
  {step:1,pick:"pickDog",review:"model",label:"圈出主语"},
  {step:2,pick:"pickHead",review:"catHead",label:"点出中心词"},
  {step:3,pick:"pickBag",review:"blue",label:"判断位置"},
  {step:4,pick:"pickWalls",review:"key",label:"先圈主语"},
  {step:5,pick:"pickColor",review:"keyHead",label:"再找中心词"}
];
// While the teacher poses the question, keep the original sentence readable.
// The mark arrives with its explanation. Stepping through the audio visits it too.
const revealAt:Record<string,number>={
  subject:2.3,whole:1.6,headName:2.5,both:3.1,
  catWho:1.9,catWhich:1.2,operate:2.6,endpoint:.8,catHead:1.8,
  keyCheck:1.1,nearest:4.3,summaryKey:3.1,last:3.6
};
export const subjectTracks=recordings.map(track=>({
  ...track,beats:[0,...track.cues.flatMap(c=>revealAt[c.id]?[c.at,c.at+revealAt[c.id]]:[c.at])],
  checkpoints:stops.flatMap(({step,pick,review,label})=>{
    const i=track.cues.findIndex(c=>c.id===pick);
    if(i<0)return [];
    const resume=track.cues[i+1].at;
    const continues=stops.some(s=>s.pick===track.cues[i+1].id);
    return [{step,label,openAt:track.cues[i].at,at:resume-.9,resume,continues,review:track.cues.find(c=>c.id===review)!.at}];
  })
}));
const duration=Math.round(subjectTracks.reduce((n,t)=>n+t.seconds,0));
export const subjectOverview="讲解 "+Math.floor(duration/60)+" 分 "+duration%60+" 秒 · "+stops.length+" 次互动 · 5 道练习";

function emphasis(text:string){
  return text.split(/(\*[^*]+\*|~[^~]+~|\{[^}]+\})/).map((part,i)=>
    part.startsWith("*")||part.startsWith("~")?<span key={i} className={s.focus}>{part.slice(1,-1)}</span>:
    part.startsWith("{")?<span key={i} className={s.detail}>{part.slice(1,-1)}</span>:part);
}
function Sentence({line,quiet}:{line:string;quiet:boolean}){
  const [start,rest]=line.split("]");
  if(rest!==undefined)return <p lang="en"><span className={s.structure} data-quiet={quiet}>{emphasis(start.slice(1))}</span>{emphasis(rest)}</p>;
  return <p lang={/[\u4e00-\u9fff]/.test(line)?"zh":"en"}>{emphasis(line)}</p>;
}
const clean=(line:string)=>line.replace(/[\[\]*~{}]/g,"");
export function SubjectBoard({phase,time}:{phase:number;time:number}){
  const track=subjectTracks[phase];
  const current=track.cues.findLast(c=>c.at<=time+.01);
  if(!phase&&!current)return <><div className={o.board}><LessonCover text={["The subject and its head noun","句子变长了，","怎么找到主语？"]}/></div><div className={o.subtitle}/></>;
  const {lines,id,at}=current??track.cues[0];
  const early=!!revealAt[id]&&time+.01<at+revealAt[id];
  const compare=lines.length===2&&!/[一-龥]/.test(lines[1]);
  const sentences=lines.slice(0,compare?2:1);
  const notes=lines.slice(sentences.length);
  if(id==="both")notes.splice(early?1:0,1);
  else if(early&&id!=="keyCheck"){
    sentences[0]=id==="endpoint"?sentences[0].replace("~chair~","chair"):
      ["subject","whole","catWho","catWhich","operate"].includes(id)?clean(sentences[0]):sentences[0].replace(/[*~]/g,"");
    notes.length=0;
  }
  if(id==="both"&&early)sentences[0]=sentences[0].replaceAll("*","");
  const focused=sentences.some(line=>/[*~]/.test(line));
  return <>
    <div className={o.board}><div className={s.sheet+" "+s.subject} data-cue={id} data-dim={id==="keyCheck"&&!early}>
      {sentences.map((line,i)=><Sentence key={i+clean(line)} line={line} quiet={focused||(id==="difference"&&i===0)}/>)}
      {!compare&&<div className={s.legend}>{notes.map(note=><span key={note}>{note}</span>)}</div>}
    </div></div>
    <div className={o.subtitle}><p key={id}>{current?.caption}</p></div>
  </>;
}
