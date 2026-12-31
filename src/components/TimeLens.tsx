import {useId} from "react";
import {useBoardMotion,type StructureProps} from "./StructureBoard";
import s from "./TimeLesson.module.css";

type Mode="point"|"motion"|"during"|"reading"|"days"|"habit"|"zoom"|"trip"|"repeat"|"week";
const labels:Record<Mode,string>={
  point:"中间是接电话的时刻",motion:"电话接通时，车正在开过来",during:"现在处在动作进行中",
  reading:"昨天与今天各读了一段，中间可以停下来",days:"最近在读书，聊天这一刻可以没有读",
  habit:"不同日子重复的乘车经历",zoom:"从平常的几次乘车聚焦到今天这一趟",trip:"说话时这趟车还在路上",
  repeat:"每天都坐公交车",week:"每天都坐公交车，七次乘车都在这一周里"
};
const rides=[38,91,144,197,250,303];
const daysOfWeek=[80,110,140,170,200,230,260];
// Seconds within the spoken cue, measured on the assembled track.
const motion:Partial<Record<Mode,[number,number]>>={
  motion:[.18,1.4],reading:[2.24,1.4],habit:[1.94,1.4],
  zoom:[5.9,1.6],repeat:[2.3,1.7],week:[5.96,1.4]
};
const clamp=(n:number)=>Math.max(0,Math.min(1,n));

// The continuous band deliberately has no hard endpoints. A habit uses
// separated marks. A temporary routine is a group of marks within a window.
export function TimeLens({clock,mode,settled=false}:{clock:Pick<StructureProps,"elapsed"|"playing">;mode:Mode;settled?:boolean}){
  const id=useId();
  const points=mode==="days"||mode==="reading";
  const zoom=mode==="zoom",repeat=mode==="repeat"||mode==="week";
  const focus=mode==="point"||mode==="motion"||mode==="during"||mode==="trip";
  const cue=motion[mode];
  const playhead=useBoardMotion(clock,!settled&&!!cue,cue?.[0]??0,cue?.[1]??1);
  const draw=settled?1:playhead;
  const near=zoom?draw:mode==="trip"?1:0;
  const now=170;
  const yesterday=useBoardMotion(clock,mode==="reading",4.02,.86);
  const today=useBoardMotion(clock,mode==="reading",5.32,.92);
  const chat=useBoardMotion(clock,mode==="days",.12,.6);
  const hasDots=zoom||mode==="habit"||repeat;
  // The comparison changes the scope, never the number of rides.
  const dots=repeat?daysOfWeek:rides;
  const windowSize=mode==="reading"?draw:1;
  const width=mode==="point"?0:mode==="motion"?draw:zoom?near:1;
  return <svg className={s.axis} viewBox="0 0 340 68" role="img" aria-label={labels[mode]}>
    <defs>
      <linearGradient id={id}>
        <stop stopColor="currentColor" stopOpacity=".02"/><stop offset=".27" stopColor="currentColor"/>
        <stop offset=".73" stopColor="currentColor"/><stop offset="1" stopColor="currentColor" stopOpacity=".02"/>
      </linearGradient>
    </defs>
    <path className={s.track} d="M12 29h316m-5-3 5 3-5 3"/>
    {hasDots&&dots.map((x,i)=>{
      const k=mode==="habit"||mode==="repeat"?clamp((dots.length-1)*.73*draw+draw-.73*i):1;
      // Follow just one ride. Collapsing all the dots into the same point
      // would suggest that the habit itself changed into a single action.
      const anchor=dots[3];
      const cx=zoom?anchor+(now-anchor)*near+(x-anchor)*(1+1.8*near):x;
      const fade=zoom?1-clamp(near*(i===3?1:2)):1;
      return <circle key={x} cx={cx} cy="29" r={4.7*k} fill="currentColor" opacity={fade}/>;
    })}
    {mode==="week"&&<g opacity={draw}>
      <rect x={170-105*draw} y="17" width={210*draw} height="24" rx="9" fill="currentColor" opacity=".09"/>
      <path d={"M"+(170-106*draw)+" 20v-7h"+212*draw+"v7"} stroke="currentColor" fill="none" strokeWidth="1.7"/>
    </g>}
    {points&&<g>
      <rect x="47" y="18" width={242*windowSize} height="22" rx="8" fill="currentColor" opacity=".09"/>
      {([["昨天",69,51,yesterday],["今天",162,40,today]] as const).map(([label,x,len,fraction])=>{
        const shown=mode==="days"?1:fraction;
        return <g key={label} opacity={clamp(shown*3)}>
          <path d={"M"+x+" 29h"+len*shown} strokeLinecap="round" stroke="currentColor" strokeWidth="5"/>
          <text x={x+len/2} y="56">{label}</text>
        </g>;
      })}
      <g opacity={chat}>
        <path d="M254 16v26" stroke="currentColor" strokeWidth="2"/>
        <text x="254" y="56" className={s.label}>聊天时</text>
      </g>
    </g>}
    {(focus||zoom)&&<g opacity={zoom?clamp((near-.45)/.55):1}>
      <rect x={now-92*width} width={184*width} height="6" y="26" rx="3" fill={"url(#"+id+")"}/>
      <path d={"M"+now+" 13v30"} stroke="currentColor" strokeWidth="1.6"/>
      <circle cx={now} cy="29" r="6" fill="currentColor" stroke="var(--bg,#f4f6f6)" strokeWidth="2"/>
      <text x={now} className={s.label} y="59">{zoom||mode==="trip"?"今天这一趟":"现在"}</text>
      {mode!=="trip"&&!zoom&&<text x="43" y="59">刚才</text>}
    </g>}
    {hasDots&&<text className={s.label} x="170" y="59" opacity={zoom?1-clamp(near*2):mode==="week"?1-clamp(draw*2):1}>
      {repeat?"反复发生":"平常"}</text>}
    {mode==="week"&&<text className={s.label} x="170" y="59" opacity={clamp((draw-.5)*2)}>只看这一周</text>}
  </svg>;
}
