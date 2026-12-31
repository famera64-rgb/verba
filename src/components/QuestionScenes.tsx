import {Examples} from "./ExampleBoard";
import {Part,Line,useBoardMotion} from "./StructureBoard";
import {Lines,type TimeFrame} from "./TimeBoard";
import {AddWord,MoveAcross,Swap} from "./WordChange";
import s from "./QuestionScenes.module.css";

// The original stays above the copy. A word moves only when it is the
// very same verb. A new auxiliary has its own entrance, never a flying -s.
function Invert({name,verb,tail,t,shown=true}:{name:string;verb:string;tail:string;t:number;shown?:boolean}){
  const incoming=t>.47;
  const current=incoming?verb[0].toUpperCase()+verb.slice(1):verb;
  return <Lines>
    <Line>{name} {verb} {tail}.</Line>
    <div className={s.copy} data-hold={!shown} aria-hidden={!shown}>
      <MoveAcross word={current} group={name} right={" "+tail+(incoming?"?":".")} focus={t>0} progress={1-t}/>
    </div>
  </Lines>;
}

export function Confirmation({p}:TimeFrame){
  const {id}=p;
  const t=useBoardMotion(p,id==="turn",2.42,1.66);
  if(!["mia","miaZh","turn","ask","confirm"].includes(id))return <Examples p={p}/>;
  const done=id==="ask"||id==="confirm";
  return <Invert name="Mia" verb="is" tail="ready" t={done?1:t} shown={id==="turn"||done}/>;
}

export function HelpingVerb({p}:TimeFrame){
  const {id}=p;
  const turn=useBoardMotion(p,id==="waiting",.06,1.38);
  const able=useBoardMotion(p,id==="driveZh",3.44,1.46);
  const future=useBoardMotion(p,id==="still",.08,1.28);
  if(id==="wait"||id==="waiting"||id==="waitZh")
    return <Invert name="Mia" verb="is" tail="waiting" t={id==="waitZh"?1:turn} shown={id!=="wait"}/>;
  if(["drive","driveZh","can","keep"].includes(id))
    return <Invert name="Ben" verb="can" tail="drive" t={id==="can"||id==="keep"?1:able} shown={id!=="drive"}/>;
  if(id==="still"||id==="stillZh")
    return <Invert name="Mia" verb="will" tail="be waiting here" t={id==="stillZh"?1:future}/>;
  return <Examples p={p}/>;
}

export function AskAboutTravel({p,b}:TimeFrame){
  const {id}=p;
  const add=useBoardMotion(p,id==="does",3.26,1.12);
  // Did carries the past tense until took replaces take, in one motion.
  const past=useBoardMotion(p,id==="busZh",4.47,1.38);
  if(["habit","habitZh","does","check"].includes(id)){
    const t=id==="check"?1:add;
    return <Lines>
      <Line>Ben <Part tone={id==="habitZh"&&"focus"}>drive<span data-emphasis={id==="does"&&b===1}>s</span></Part> to work.</Line>
      <Line hidden={id!=="check"&&id!=="does"}>
        <AddWord word="Does" t={t}/>Ben <Part tone={id==="does"&&b===1&&"focus"}>drive<Swap from="s" to="" t={t} mark={false}/></Part> to work{t>.45?"?":"."}
      </Line>
    </Lines>;
  }
  if(id==="pair"||id==="they"||id==="time"||id==="past"||id==="pastZh"){
    const today=id==="pair"||id==="they";
    const later=id==="time"||id==="pair"?b>0:true;
    return <Lines>
      {today?<Line><Part tone={id==="pair"&&!b&&"focus"}>Does</Part> Ben drive to work?</Line>:<Line>Do they drive to work?</Line>}
      <Line hidden={!later}>{today?<><Part tone="focus">Do</Part> they drive to work?</>:<><Part tone="focus">Did</Part> they drive to work yesterday?</>}</Line>
    </Lines>;
  }
  if(["bus","busZh","back","backZh"].includes(id)){
    const still=id==="bus"||id==="busZh";
    return <Lines>
      <Line>Did Ben take the bus yesterday?</Line>
      <Line hidden={id==="bus"}>
        <span className={s.exit}><AddWord word="Did" t={still?1-past:0}/></span>Ben{" "}
        <Swap from="take" to="took" t={still?past:1} mark={!still||past>.46}/> the bus yesterday{still&&past<.5?"?":"."}
      </Line>
    </Lines>;
  }
  return <Examples p={p}/>;
}

export function Restore({p,b}:TimeFrame){
  if(p.id!=="sum")return <Examples p={p}/>;
  return <Lines compact>
    <Line>Can Ben drive?</Line>
    <Line>Ben <Part tone={!b&&"focus"}>can</Part> drive.</Line>
    <Line>Does Ben drive to work?</Line>
    <Line hidden={!b}>Ben <Part tone={!!b&&"focus"}>drives</Part> to work.</Line>
  </Lines>;
}

// Keep the unheard word's exact position visible, then ask about it.
// The gap is purely demonstrative. Only the later question accepts input.
function Covered({name,t}:{name:string;t:number}){
  return <span className={s.cover}>
    <span aria-hidden={t>.5} style={{opacity:1-t}}>{name}</span>
    <i style={{transform:"scaleX("+t+")"}}/>
    {t>.5&&<span className={s.blank}>___</span>}
  </span>;
}
export function AskSubject({p}:TimeFrame){
  const {id}=p;
  const cover=useBoardMotion(p,id==="callZh",3.48,1.13);
  const change=useBoardMotion(p,id==="gap",3.6,1.32);
  if(!["call","callZh","gap","who","whoZh","meaning"].includes(id))return <Examples p={p}/>;
  const t=id==="gap"?change:Number(!["call","callZh"].includes(id));
  return <Lines>
    <Line>
      <span className={s.overlay}>
        <span style={{opacity:1-t}} aria-hidden={t>=.5}><Covered name="Mia" t={id==="gap"?1:cover}/></span>
        <span style={{opacity:t,transform:"translateY("+(.75*(1-t))+"em)"}} aria-hidden={t<.5}>
          <Part tone={t>0&&id!=="meaning"&&"focus"} note="主语">Who</Part>
        </span>
      </span> called Ben{t>.45?"?":"."}
    </Line>
    <Line hidden={id!=="meaning"}><Part tone={id==="meaning"&&"focus"}>Mia</Part>.</Line>
  </Lines>;
}

export function AskObject({p,b}:TimeFrame){
  const {id}=p;
  const cover=useBoardMotion(p,id==="hide",.18,1.1);
  const lead=useBoardMotion(p,id==="lead",.92,1.54);
  const helper=useBoardMotion(p,id==="did",3.1,1.23);
  if(id==="contrast")return <CallPair b={b}/>;
  if(!["call","hide","lead","did","other","otherZh"].includes(id))return <Examples p={p}/>;
  const t=id==="lead"?lead:Number(id!=="call"&&id!=="hide");
  const rest=id==="did"||id==="other"||id==="otherZh";
  const doTime=id==="did"?helper:Number(rest);
  return <Lines>
    <Line>Mia call<span data-emphasis={id==="did"&&!b}>ed</span> <Covered name="Ben" t={id==="call"||id==="hide"?cover:1}/>.</Line>
    <Line hidden={!t}>
      <span className={s.run}>
        <span className={s.arrival} style={{opacity:Math.min(1,3*t),transform:"translate("+(100*(1-t))+"%,"+(-1.04*(1-t))+"em)"}}>
          <span><Part tone={id==="lead"&&"focus"}>Who</Part></span>
        </span>
        <span aria-hidden className={s.spacer}>Who </span>
        <span className={s.overlay}>
          <span aria-hidden={doTime>.5} style={{opacity:t*(1-doTime)}}>…</span>
          <span aria-hidden={doTime<.5} style={{opacity:doTime,transform:"translateY("+(-.76*(1-doTime))+"em)"}}>
            <Part tone={id==="did"&&!b&&"focus"}>did</Part>
          </span>
        </span>
        <span data-hold={t<.92} aria-hidden={t<.92}> Mia <Part tone={id==="did"&&!!b&&"focus"}>call</Part>?</span>
      </span>
    </Line>
    <div data-hold={id!=="otherZh"} aria-hidden={id!=="otherZh"} className={s.reply}>Ben.</div>
  </Lines>;
}

function CallPair({b}:{b:number}){
  return <Lines>
    <Line><Part tone={b===1&&"focus"} note="主语">Who</Part> called Ben?</Line>
    <Line><Part tone={b===2&&"focus"} note="宾语">Who</Part> did Mia call?</Line>
  </Lines>;
}
export function CallsEnd({p,b}:TimeFrame){
  return p.id==="sum"?<CallPair b={b+1}/>:<Examples p={p}/>;
}

export function WhereAndWhen({p}:TimeFrame){
  if(["place","placeZh","where","whereZh"].includes(p.id)){
    const ask=p.id==="where"||p.id==="whereZh";
    return <Lines>
      <Line>They are <Part tone={p.id==="placeZh"&&"focus"}>at the gate</Part>.</Line>
      <Line hidden={!ask}><Part tone={p.id==="where"&&"focus"}>Where</Part> <Part tone={p.id==="whereZh"&&"focus"}>are they</Part>?</Line>
    </Lines>;
  }
  if(["leave","leaveZh","when","whenZh"].includes(p.id)){
    const ask=p.id==="when"||p.id==="whenZh";
    return <Lines>
      <Line>The bus leaves <Part tone={p.id==="leaveZh"&&"focus"}>at eight</Part>.</Line>
      <Line hidden={!ask}>When <Part tone={ask&&"focus"}>does</Part> the bus leave?</Line>
    </Lines>;
  }
  return <Examples p={p}/>;
}
