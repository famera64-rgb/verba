import {motion} from "framer-motion";
import {ExampleLine,Examples} from "./ExampleBoard";
import {Line,Part,useBoardMotion} from "./StructureBoard";
import {Lines,type TimeFrame} from "./TimeBoard";
import s from "./EventTime.module.css";

function Calendar({month,day,clock}:{month:number;day:number;clock:number}){
  return <svg className={s.calendar} viewBox="0 0 338 148" role="img"
    aria-label={clock>.5?"五月十二日十点":day>.5?"五月十二日":month>.5?"五月，还没确定哪天":"读书会日历"}>
    <g transform={"translate("+(78-65*clock)+" 3)"}>
      <rect x="1" y="4" width="175" height="134" rx="12" fill="#fff" stroke="#c5d8cd"/>
      <path d="M1 30V16Q1 4 13 4H164Q176 4 176 16V30Z" fill="#267452"/>
      <g stroke="#163f2f" strokeWidth="3" strokeLinecap="round"><path d="M29 1V11M148 1V11"/></g>
      <text fill="white" x="88" y="22" fontWeight="600" opacity={month}>May</text>
      <g opacity={month}>{Array.from({length:31},(_,i)=><text key={i} x={17+i%7*24} y={48+Math.floor(i/7)*19} fill={i===11?"#135638":"#46584e"}>{i+1}</text>)}</g>
      <path d="M126 57C116 49 101 55 101 64C101 76 126 76 126 62Q125 53 113 53"
        pathLength="1" strokeDasharray="1" strokeDashoffset={1-day} fill="none" stroke="#1c8c56" strokeLinecap="round" strokeWidth="1.8"/>
    </g>
    <g transform={"translate("+(282+13*(1-clock))+" 73)"} opacity={clock}>
      <circle r="48" fill="white" stroke="#377250" strokeWidth="2"/>
      {Array.from({length:12},(_,i)=><path key={i} transform={"rotate("+i*30+")"} d="M0 -43V-39" stroke="#4f7460" strokeWidth={i%3?1.3:2.6}/>)}
      <path d="M0 -34V0L-21 -12.1" strokeLinecap="round" stroke="#204734" strokeWidth="4" fill="none" strokeLinejoin="round"/>
      <circle r="3.4" fill="#3b9969"/>
    </g>
  </svg>;
}

export function MeetingTime({p,b}:TimeFrame){
  const {id}=p;
  const month=useBoardMotion(p,id==="month",.55,.7);
  const ring=useBoardMotion(p,id==="day",.33,1.06);
  const clock=useBoardMotion(p,id==="hour",.49,1.04);
  if(["daypick","sat","satZh"].includes(id))return <Examples p={p}/>;
  const start=id==="start";
  return <Lines>
    <Calendar month={id==="month"?month:Number(!start)}
      day={id==="day"?ring:Number(!["start","month","monthZh"].includes(id))}
      clock={id==="hour"?clock:Number(id==="hourZh"||id==="line")}/>
    {id==="line"?<Line><Part tone={!b&&"focus"}>in</Part> May　·　<Part tone={b===1&&"focus"}>on</Part> May twelfth　·　<Part tone={b===2&&"focus"}>at</Part> ten</Line>:
      <ExampleLine line={p.cues.find(c=>c.id===id)!.lines[0]}/>}
  </Lines>;
}

// Keep the two instructions unmarked until the learner has made a decision.
// The last hour of the shift uses the same time scale for both readings.
function DutyTime({p,b}:TimeFrame){
  const sent=p.id==="sent";
  const mark=useBoardMotion(p,sent,2.24,.45);
  const stay=useBoardMotion(p,!sent,.45,1.44);
  const gap=useBoardMotion(p,!sent,2.6,1.04);
  const label=sent?(b?"17:30 发出名单，早于 18:00 的截止时间":"发出名单的截止时间是 18:00"):
    b?"17:30 离开，离 18:00 还有半小时":"要求一直留到 18:00";
  return <svg className={s.axis} viewBox="0 0 388 105" role="img" aria-label={label}>
    <path d="M42 60H344" stroke="currentColor" strokeOpacity=".22" strokeWidth="2"/>
    <path d="M344 28V72" stroke="currentColor" strokeWidth="2"/>
    <text x="344" y="20">{sent?"截止":"值班结束"}</text>
    {["17:00","17:30","18:00"].map((t,i)=><g key={t} transform={"translate("+(42+151*i)+" 60)"}>
      <circle r={i===2?5:3} fill="currentColor"/><text y="29">{t}</text>
    </g>)}
    {sent?<g opacity={mark}>
      <circle cx="193" cy="60" r={mark*10} fill="currentColor"/>
      <path d="M188 60l4 4 6-8" stroke="white" fill="none" strokeWidth="2"/>
      <text x="193" y="37">已发出</text>
    </g>:<>
      <rect x="42" y="54" rx="5" width={302*stay-151*gap} height="12" fill="currentColor" opacity=".26"/>
      <g opacity={gap} className={s.shortfall}>
        <path d={`M193 60h${151*gap}`} stroke="currentColor" strokeDasharray="5 4" strokeWidth="3"/>
        <circle cx="193" cy="60" r="6" fill="currentColor"/>
        <text x="177" y="39">离开</text>
        <text x="269" y="39" opacity={b===2?1:0}>差半小时</text>
      </g>
    </>}
  </svg>;
}

function DutyMessage({p,b}:TimeFrame){
  const {id}=p;
  const answered=id==="sent"||id==="done";
  const lines=p.cues.find(c=>c.id===(answered?id:"stay"))!.lines;
  return <Lines compact>
    {answered?<DutyTime p={p} b={b}/>:<span className={s.notice}>报名处　·　值班留言</span>}
    {lines.map((line,i)=>{
      const text=line.replaceAll("*","");
      return <motion.div key={text} layout="position" layoutId={"passage-"+i+"-"+text}>
        <ExampleLine line={line} hidden={id==="shift"||id==="send"&&i===1}/>
      </motion.div>;
    })}
  </Lines>;
}

export function Registration({p,b}:TimeFrame){
  const {id}=p;
  const span=useBoardMotion(p,id==="for",.5,1.22);
  const stop=useBoardMotion(p,id==="until",.62,1);
  const dot=useBoardMotion(p,id==="byZh",3.62,1.54);
  const fill=id==="for"?span:Number(["forZh","until","untilZh"].includes(id));
  const end=id==="until"?stop:Number(["untilZh","by","byZh"].includes(id));
  if(["shift","send","stay","deadline","sent","done"].includes(id))return <DutyMessage p={p} b={b}/>;
  return <Lines>
    <svg className={s.axis} viewBox="0 0 388 107" role="img" aria-label="报名处下午四点开放，六点关闭">
      <path d="M32 60H358" stroke="currentColor" strokeOpacity=".24" strokeWidth="2"/>
      <rect x="42" y="54" width={302*fill} height="12" rx="5" fill="currentColor" opacity=".36"/>
      {["16:00","17:00","18:00"].map((t,i)=><g key={i} transform={"translate("+(42+151*i)+" 60)"}>
        <circle r={i===2&&end?5:3.4} fill="currentColor"/><text y="28">{t}</text>
      </g>)}
      <path d="M344 25V74" stroke="currentColor" strokeWidth="2" opacity={end}/>
      <text x="344" y="17" opacity={end}>{id.startsWith("until")?"结束":"截止"}</text>
      <g opacity={id==="for"||id==="forZh"?fill:0}>
        <path d="M42 43V36H344V43" fill="none" stroke="currentColor" strokeWidth="1.5"/><text x="193" y="26">2 小时</text>
      </g>
      {dot>0&&<g transform={"translate("+(344-128*dot)+" 60)"} opacity={dot}>
        <circle r="11" fill="currentColor"/><path d="M-5 0l4 4 7-8" stroke="white" fill="none" strokeWidth="2"/>
        <text y="-24">提前办完</text>
      </g>}
    </svg>
    <ExampleLine line={p.cues.find(c=>c.id===id)!.lines[0]}/>
  </Lines>;
}

export function DeadlineEnd({p,b}:TimeFrame){
  if(p.id!=="sum")return <Examples p={p}/>;
  return <Lines>
    <Line>The library is open <Part tone={b===0&&"focus"} note="持续到">until</Part> eight.</Line>
    <Line>Please return the book <Part tone={b===1&&"focus"} note="最迟">by</Part> eight.</Line>
  </Lines>;
}
