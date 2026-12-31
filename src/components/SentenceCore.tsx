import type {ReactNode} from "react";
import {ExampleLine,Examples} from "./ExampleBoard";
import {useBoardMotion} from "./StructureBoard";
import {Lines,type TimeFrame} from "./TimeBoard";
import s from "./SentenceCore.module.css";

type Focus="subject"|"head"|"middle"|"verb"|"pair"|"first"|"second"|"none";
type Props={
  head:string;verb:string;tail:string;determiner?:string;
  showHead?:ReactNode;showVerb?:ReactNode;
  first?:string;second?:string;focus?:Focus;fold?:number;draw?:number;
};

// Each endpoint owns half of its own reach. The middle segment follows the
// actual phrase width, including after a seek, a font change or a resize.
// The original phrase stays available below the line when reading the core.
export function SentenceCore({head,showHead,showVerb,first="",second="",verb,tail,focus="none",determiner="The",fold=0,draw=1}:Props){
  const link=focus==="pair";
  const mid=[first,second].filter(Boolean).join(" ");
  const text=[determiner,head,mid,verb].filter(Boolean).join(" ")+tail;
  // Move below the baseline before closing the gap. Reversing the same
  // geometry opens the gap before a long modifier rises back into its slot.
  const clear=Math.min(1,fold/.65);
  const y=2.02*clear*(2-clear);
  const gather=Math.max(0,(fold-.29)/.71);
  const space=(1-gather)*(1+gather);
  return <div lang="en" className={s.frame} data-fold={!!fold} role="img" aria-label={text}>
    <span className={s.subject} data-mark={focus==="subject"}>
      {determiner&&<span>{determiner} </span>}
      <span className={s.head} data-emphasis={link||focus==="head"}>
        {showHead??head}<span aria-hidden className={s.arcStart} style={{opacity:link?Math.min(1,draw*4):0}}/>
      </span>
      <span className={s.slot} style={{gridTemplateColumns:space+"fr"}}>
        <span className={s.guide} aria-hidden>{" "+mid}</span>
        <span className={s.cluster} style={{transform:"translateY("+y+"em)",opacity:1-.46*clear}}>{" "}
          <span data-mark={focus==="middle"||focus==="first"}>{first}</span>
          {second&&<> <span data-mark={focus==="second"}>{second}</span></>}
        </span>
        <span aria-hidden className={s.bridge} style={{transform:"scaleX("+(link?draw:0)+")",opacity:Number(link)}}/>
      </span>
    </span>{mid&&" "}
    <span className={s.verb} data-emphasis={link||focus==="verb"}>
      <span aria-hidden className={s.arcEnd} style={{opacity:link?Math.min(1,Math.max(0,(draw-.76)/.24)):0}}/>{showVerb??verb}
    </span>{tail}
  </div>;
}

const box={head:"box",first:"of maps",verb:"is",tail:" missing."};
const maps={head:"maps",first:"in the box",verb:"are",tail:" old."};
const list={head:"list",first:"of books",second:"on my desk",verb:"looks",tail:" familiar."};

export function BoxOfMaps({p}:TimeFrame){
  const {id}=p;
  const down=useBoardMotion(p,id==="inside",3.13,1.54);
  const up=useBoardMotion(p,id==="back",.36,1.76);
  const link=useBoardMotion(p,id==="pair",1.46,1.32);
  if(["start","head","bag"].includes(id))return <Examples p={p}/>;
  const fold=id==="inside"?down:id==="back"?1-up:Number(id==="short"||id==="pair");
  const focus=id==="full"?"subject":id==="inside"&&!down?"middle":id==="pair"||id==="back"?"pair":"none";
  return <Lines><SentenceCore {...box} focus={focus} fold={fold} draw={id==="pair"?link:1}/></Lines>;
}
export function MapSubject({p,b}:TimeFrame){
  const {id}=p;
  if(id==="verb")return <Examples p={p}/>;
  if(id==="door"||id==="newMaps")return <Lines>
    <SentenceCore {...maps} first="near the door" tail=" new." focus={id==="newMaps"?"none":b===0?"head":b===1?"middle":"pair"}/>
  </Lines>;
  return <Lines compact>
    <div aria-hidden={id!=="compare"} data-hold={id!=="compare"}>
      <SentenceCore {...box} focus={id==="compare"&&!b?"pair":"none"}/>
    </div>
    <SentenceCore {...maps} focus={id==="mapZh"?"head":id==="compare"&&b?"pair":"none"}/>
  </Lines>;
}
export function LongSubject({p,b}:TimeFrame){
  const {id}=p;
  const down=useBoardMotion(p,id==="read",.57,1.7);
  const link=useBoardMotion(p,id==="read",2.68,1.18);
  const up=useBoardMotion(p,id==="sZh",2.37,1.84);
  const lower=useBoardMotion(p,id==="fold",2.78,1.48);
  const join=useBoardMotion(p,id==="fold",4.35,.93);
  const restore=useBoardMotion(p,id==="laughZh",1.47,1.75);
  if(id==="action")return <Examples p={p}/>;
  if(["fold","laughShort","laughZh","laugh","full"].includes(id)){
    const amount=id==="fold"?lower:id==="laughZh"?1-restore:Number(id==="laughShort");
    const focus:Focus=id==="fold"&&b<2?b===0?"first":"second":id==="laugh"||id==="full"?"none":"pair";
    return <Lines><SentenceCore head="children" first="in the room" second="near the stairs" verb="laughed" tail="."
      fold={amount} draw={id==="fold"?join:1} focus={focus}/></Lines>;
  }
  const fold=id==="read"?down:id==="sZh"?1-up:Number(id==="s");
  return <Lines><SentenceCore {...list} fold={fold} draw={id==="read"?link:1} focus={id==="of"?"first":id==="on"?"second":
    ["read","s","sZh"].includes(id)?"pair":"none"}/></Lines>;
}
export function KeysEnd({p,b}:TimeFrame){
  const t=useBoardMotion(p,p.id==="sum",2.32,1.14);
  if(p.id==="hold")return <Lines><ExampleLine line="The keys to this room open both doors."/></Lines>;
  return <Lines><SentenceCore head="keys" first="to this room" verb="open" tail=" both doors."
    focus={b===1?"pair":b===2?"middle":"none"} draw={t}/></Lines>;
}
