import type {ComponentType,ReactNode} from "react";
import type {StructureProps} from "./StructureBoard";
import type {Classroom} from "./grammarClassrooms";
import o from "./ClauseOpening.module.css";
import s from "./SubjectBoard.module.css";
import LessonCover,{type CoverText} from "./LessonCover";

export function Speaker({label}:{label:string}){
  const [from,to]=label.split(" → ");
  return <span className={s.speaker} aria-label={from+" 对 "+to+" 说"}>
    <strong>{from}</strong><span aria-hidden="true">→</span>{to}
  </span>;
}

type Cue={id:string;at:number;caption:string;lines:string[]};
export type BoardScript={
  frame:(phase:number,id:string,elapsed:number)=>ReactNode;
  beats?:(phase:number,cues:Cue[])=>number[];
  caption?:(phase:number,id:string,elapsed:number,source:string)=>string;
};
type RecordedTrack={cues:Cue[];checkpoints:Guided["tracks"][number]["checkpoints"]};
type Guided=Extract<Classroom["presentation"],{kind:"guided"}>;

// Keep the frame after an interaction in sync with the pause, the seek bar and manual stepping.
export function boardTrack<T extends RecordedTrack>(track:T,phase:number,board?:Pick<BoardScript,"beats">){
  const cues=track.cues.map((cue,i)=>{
    const stop=track.checkpoints.find(c=>c.openAt===track.cues[i-1]?.at);
    return stop?{...cue,at:stop.resume}:cue;
  });
  const beats=[0,...cues.map(c=>c.at),...(board?.beats?.(phase,cues)??[])].sort((a,b)=>a-b);
  // A later question may replay the first line after an earlier stop.
  // Follow the same visual lead-in as manual stepping, keeping the source audio intact.
  const checkpoints=track.checkpoints.map(stop=>{
    const index=track.cues.findIndex(cue=>cue.at===stop.review);
    return index>=0&&cues[index].at!==stop.review?{...stop,review:cues[index].at}:stop;
  });
  return {...track,cues,beats,checkpoints};
}

// Each recording supplies its own sections and stops. What happens on the board stays lesson-specific.
export function guidedSections(
  lesson:{goal:string;topics:readonly (readonly [string,number,string])[]},
  recording:{phases:string[];tracks:(Omit<Guided["tracks"][number],"cues">&{cues:Cue[]})[];checks:object},
  timing?:Pick<BoardScript,"beats"|"caption">
){
  const {goal,topics}=lesson;
  const {phases,tracks,checks}=recording;
  const duration=Math.round(tracks.reduce((total,t)=>total+t.seconds,0));
  const skills=phases.flatMap((name,step)=>{
    const matches=topics.flatMap(([label,stage],i)=>stage===step?[[i,label,step] as const]:[]);
    return matches.length?[{title:name,topics:matches}]:[];
  });
  const presentation={
    kind:"guided" as const,goal,checks:checks as Guided["checks"],
    tracks:tracks.map((track,i)=>boardTrack(track,i,timing)),
    overview:`讲解 ${Math.floor(duration/60)} 分 ${duration%60} 秒 · ${Object.keys(checks).length} 次互动 · ${topics.length} 道练习`,
    review:topics.map(([,,cue])=>cue)
  };
  return {skills,presentation,phases:[...phases,"课后练习","课堂回顾"],starts:Array.from({length:tracks.length+1},(_,i)=>i)};
}

// A recorded board can opt into input for just one stop, leaving the player
// in charge of the timeline, standard interactions and keyboard controls.
export function narratedBoard(
  lesson:Parameters<typeof guidedSections>[0]&{title:string;cover:CoverText;summary:readonly Classroom["summary"][number][]},
  recording:Parameters<typeof guidedSections>[1],
  timing:Parameters<typeof guidedSections>[2],
  Board:ComponentType<StructureProps>,
  questionInput?:Guided["questionInput"]
){
  const {presentation,...sections}=guidedSections(lesson,recording,timing);
  const frame:Guided["Board"]=({phase,time,playing=false})=>{
    const cues=presentation.tracks[phase].cues;
    return <LessonBoard phase={phase} time={time} cues={cues} cover={phase===0?lesson.cover:undefined}
      board={{caption:timing?.caption,frame:(_,id,elapsed)=><Board phase={phase} id={id} elapsed={elapsed} playing={playing} cues={cues}/>}}/>;
  };
  return {...sections,title:lesson.title,summary:[...lesson.summary],presentation:{...presentation,Board:frame,questionInput}};
}

// A custom frame can replace just one cue. Other cues use the annotated text.
export function LessonBoard({phase,time,cues,board,cover,final=false,reserveLines=final}:{
  phase:number;time:number;cues:Cue[];board?:BoardScript;
  cover?:CoverText;final?:boolean;reserveLines?:boolean;
}){
  const cue=cues.findLast(c=>c.at<=time+.01);
  if(cover&&!cue)return <>
    <div className={o.board}><LessonCover text={cover}/></div><div className={o.subtitle}/>
  </>;
  const {lines,caption,id,at}=cue??cues[0];
  const frame=board?.frame(phase,id,time-at);
  const subtitle=board?.caption?.(phase,id,time-at,caption)??caption;
  const slots=reserveLines?Math.max(...cues.map(c=>c.lines.length)):lines.length;
  return <>
    <div className={o.board} data-review={final}><div className={s.sheet} data-final={final}>
      {frame??lines.map((row,i)=>{
        const [line,note]=row.split("::");
        return <p key={i+line.replace(/[*~]/g,"")} lang={/[一-龥]/.test(line)?"zh":"en"}>
          {line.split(/([*~][^*~]+[*~])/).map((part,j)=>part.startsWith("~")?<span key={j} className={s.range}>{part.slice(1,-1)}</span>:part.startsWith("*")?<b key={j}>{part.slice(1,-1)}</b>:part)}
          {note&&<small className={s.reviewNote} lang="zh">{note}</small>}
        </p>;
      })}
      {!frame&&Array.from({length:slots-lines.length},(_,i)=><p key={i} aria-hidden="true" style={{visibility:"hidden"}}>Aa</p>)}
    </div></div>
    <div className={o.subtitle}><p key={id+subtitle}>{subtitle}</p></div>
  </>;
}
