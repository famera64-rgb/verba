import {BusFront,CalendarDays,Check,Ticket,UsersRound} from "lucide-react";
import {Examples} from "./ExampleBoard";
import {Part,Line,useBoardMotion} from "./StructureBoard";
import {Lines,type TimeFrame} from "./TimeBoard";
import s from "./Conversation.module.css";

export function Tickets({p}:TimeFrame){
  const {id}=p;
  const select=useBoardMotion(p,id==="late",.4,1.03);
  if(id==="start")return <Examples p={p}><Ticket size={34} strokeWidth={1.45} className={s.icon}/></Examples>;
  if(!["bus","busZh","or","late","lateZh"].includes(id))return <Examples p={p}/>;
  const said=id==="late"||id==="lateZh";
  const t=id==="lateZh"?1:select;
  return <Lines>
    <div className={s.route} data-hold={id==="bus"}>
      <span style={{opacity:1-.55*t}}>早班</span>
      <div>
        <BusFront size={28} strokeWidth={1.55} style={{transform:"translateX("+(41*t)+"px)"}}/>
        <i style={{transform:"scaleX("+t+")"}}/>
      </div>
      <span data-emphasis={said}>晚班</span>
    </div>
    <Line>Do you want <Part tone={id==="or"&&"reference"}>the early bus</Part>{" "}
      <Part tone={id==="busZh"&&"focus"}>or</Part>{" "}
      <Part tone={id==="or"&&"reference"}>the late bus</Part>?</Line>
    <Line hidden={!said}>The <Part tone={id==="lateZh"&&"focus"}>late bus</Part>, please.</Line>
  </Lines>;
}

export function AtWeekend({p,b}:TimeFrame){
  const {id}=p;
  if(["clarify","nine","nineZh"].includes(id)){
    const chosen=id!=="clarify";
    return <Lines>
      <div className={s.desk}><CalendarDays size={20} strokeWidth={1.6}/>接人时间
        <span data-filled={chosen}>{chosen?<><Check size={15}/>9:00</>:"待确认"}</span>
      </div>
      <Line>Should I pick you up at <Part tone={!chosen&&b>0&&"focus"}>eight or nine</Part>?</Line>
      <Line><span data-light={chosen}>Yes, please.</span>{" "}
        <span data-hold={!chosen} aria-hidden={!chosen}>At <Part tone={id==="nineZh"&&"focus"}>nine</Part>, please.</span>
      </Line>
    </Lines>;
  }
  const second=["shift","again","either","yes","yesZh"].includes(id);
  if(!second&&!["start","free","freeZh","sat","satZh"].includes(id))return <Examples p={p}/>;
  const ask=id==="start"||id==="shift";
  const answer=id==="sat"||id==="satZh"||id==="yes"||id==="yesZh";
  const Icon=second?UsersRound:CalendarDays;
  return <Lines>
    <div className={s.desk} key={String(second)}>
      <Icon size={20} strokeWidth={1.6}/>{second?"统计人数":"安排值班"}
      <span data-filled={answer}>{answer?<><Check size={15}/>{second?"人数加一":"周六"}</>:second?"有空吗":"哪一天"}</span>
    </div>
    <Line hidden={ask}>Are you free on <Part tone={id==="freeZh"&&"focus"}>Saturday or Sunday</Part>?</Line>
    <Line hidden={!answer}><Part tone={answer&&"focus"}>{second?"Yes":"Saturday"}</Part>{second?", I am.":" works for me."}</Line>
  </Lines>;
}

export function Options({p}:TimeFrame){
  const {id}=p;
  if(["offer","change","result"].includes(id))return <Lines>
    <Line>Wednesday or Thursday?</Line>
    <Line><Part tone={id==="offer"&&"focus"}>Neither.</Part>{" "}
      <Part tone={id==="result"&&"focus"}><span data-hold={id==="offer"} aria-hidden={id==="offer"}>How about Friday?</span></Part>
    </Line>
  </Lines>;
  if(!["time","neither","neitherZh","either","eitherZh"].includes(id))return <Examples p={p}/>;
  const ok=id==="either"||id==="eitherZh",answered=id!=="time";
  return <Lines label={ok?"两个时间都方便":"两个时间都赶不上"}>
    <div className={s.times} data-decision={ok?"either":answered?"neither":"open"}>
      <span>8:00</span><span>9:00</span>
    </div>
    <Line>Eight or nine?</Line>
    <Line hidden={!answered}><Part tone={answered&&"focus"}>{ok?"Either":"Neither"}</Part>
      {ok?" is fine.":". How about ten?"}</Line>
  </Lines>;
}
export function ChooseEnd({p,b}:TimeFrame){
  if(p.id==="start")return <Examples p={p}/>;
  if(p.id==="sum"&&b===2)return <Lines key="people" label="只统计人数">
    <Line>Are you free on Saturday or Sunday?</Line>
    <Line><Part tone="focus">Yes</Part>, I am.</Line>
  </Lines>;
  return <Lines key="tickets" label="订票 · 需要车次">
    <Line>Do you want the early bus or the late bus?</Line>
    <Line hidden={p.id==="ask"}>The <Part tone={b===1&&"focus"}>late bus</Part>, please.</Line>
  </Lines>;
}

// The short question is already audible in the first reading. Keep it
// visible afterwards and move attention from the polarity to the pronoun.
export function Tags({p,b}:TimeFrame){
  const {id}=p;
  if(!["near","nearZh","polarity","pronoun","far","farZh","back","sum"].includes(id))return <Examples p={p}/>;
  const negative=id==="far"||id==="farZh"||id==="back"||id==="sum";
  const verb=id==="polarity"||id==="farZh"||id==="sum"&&b===1;
  const pronoun=id==="pronoun"||id==="sum"&&b===2;
  return <Lines>
    <Line><Part tone={pronoun&&"focus"}>The station</Part>{" "}
      <Part tone={verb&&"focus"}>{negative?"isn’t":"is"}</Part>{negative?" far, ":" close, "}
      <Part tone={id==="nearZh"&&"focus"} note="附加问句">
        <Part tone={verb&&"focus"}>{negative?"is":"isn’t"}</Part>{" "}
        <Part tone={pronoun&&"focus"}>it</Part>
      </Part>?
    </Line>
    <div className={s.match} data-hold={!verb&&!pronoun} aria-hidden={!verb&&!pronoun}>
      {pronoun?<span key="noun">the station　→　it</span>:negative?<span key="yes">否定　→　肯定</span>:
        id==="polarity"&&b?<span key="short" lang="en">is + not　→　isn’t</span>:<span key="no">肯定　→　否定</span>}
    </div>
  </Lines>;
}

export function Borrow({p,b}:TimeFrame){
  const {id}=p;
  if(!["road","roadZh","rebuild","all","allZh"].includes(id))return <Examples p={p}/>;
  const change=id==="all"||id==="allZh";
  return <Lines>
    <Line>Ben <Part tone={(id==="roadZh"||id==="rebuild"&&!b)&&"focus"}>knows</Part> the way,{" "}
      <Part tone={id==="rebuild"&&b>0&&"focus"}>doesn’t he</Part>?</Line>
    {change?<Line>They know the way, <Part tone="focus">don’t they</Part>?</Line>:
      <Line hidden={id!=="rebuild"}><Part tone={id==="rebuild"&&!b&&"focus"}>Does</Part> Ben know the way?</Line>}
  </Lines>;
}

export function Negative({p,b}:TimeFrame){
  if(p.id!=="neverZh")return <Examples p={p}/>;
  return <Lines><Line>You <Part tone={!b&&"focus"} note="从不">never</Part> drive,{" "}
    <Part tone={b>0&&"focus"}>do</Part> you?</Line></Lines>;
}
