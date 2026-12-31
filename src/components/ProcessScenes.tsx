import {useId} from "react";
import {useBoardMotion,type StructureProps} from "./StructureBoard";
import {Novel} from "./TimeScenes";
import s from "./TimeBoard.module.css";

function Band({y=47,amount=1,active=true}:{y?:number;amount?:number;active?:boolean}){
  const id=useId();
  return <g opacity={active?1:.46}>
    <linearGradient id={id}>
      <stop stopColor="var(--green)" stopOpacity="0"/><stop offset=".35" stopColor="var(--green)"/>
      <stop offset=".65" stopColor="var(--green)"/><stop offset="1" stopColor="var(--green)" stopOpacity="0"/>
    </linearGradient>
    <rect x={180-127*amount} width={254*amount} y={y-3} height="6" rx="3" fill={"url(#"+id+")"}/>
  </g>;
}

function Phone({shake}:{shake:number}){
  const tilt=Math.sin(Math.PI*6*shake)*Math.sin(Math.PI*shake)*13;
  return <g transform={"rotate("+tilt+" 180 17)"}>
    <rect x="172" y="4" width="16" height="25" rx="4" stroke="#27594b" strokeWidth="2" fill="#eef6ec"/>
    <path d="M178 7h4m-4 19h4" stroke="#28624d" strokeWidth="1.5" strokeLinecap="round"/>
    <g stroke="#c18834" strokeLinecap="round" strokeWidth="1.85" fill="none" opacity={.44+Math.sin(Math.PI*shake)*.56}>
      <path d="M166 12q-3 5 0 10m28 0q3-5 0-10M162 9q-5 8 0 16m36 0q5-8 0-16"/>
    </g>
  </g>;
}

export function ReadingTime({p,now}:{p:StructureProps;now:boolean}){
  const slide=useBoardMotion(p,p.id==="shift",1.67,2.05);
  const x=p.id==="shift"?275-196*slide:now?275:79;
  return <>
    <Novel clock={p} mode="open"/>
    <svg className={s.scene} viewBox="0 0 360 58" role="img" aria-label={x<150?"昨晚八点，正在读书":"现在正在读书"}>
      <path d="M9 23h340l-6-4m6 4-6 4" fill="none" stroke="var(--rule)" strokeWidth="1.6"/>
      <g transform={"translate("+x+" 0)"}>
        <g transform="translate(-99 0) scale(.55 1)"><Band y={23}/></g>
        <path d="M0 8v24" stroke="var(--green)" strokeWidth="1.8"/>
        <circle cy="23" r="5" fill="var(--green)" stroke="#fff" strokeWidth="1.8"/>
      </g>
      <g fontSize="14" textAnchor="middle" fill="var(--muted)">
        <text y="52" x="79" fill={x<146?"var(--green)":undefined}>昨晚八点</text><text y="52" x="275" fill={x>217?"var(--green)":undefined}>现在</text>
      </g>
    </svg>
  </>;
}

// Define the time of the interruption, never the end of the action.
// A soft edge is intentional. The words give no start or end time.
export function Incident({p,light=false}:{p:StructureProps;light?:boolean}){
  const {id}=p;
  const ring=useBoardMotion(p,id==="rang",.1,1.14);
  const draw=useBoardMotion(p,id==="point",4.67,1.62);
  const bulb=useBoardMotion(p,id==="dark",.51,.58);
  const wait=useBoardMotion(p,id==="together",.06,1.24);
  const on=light?(id==="cut"?1:id==="dark"?1-bulb:0):0;
  const band=light?(["cut","dark","ask","at"].includes(id)?0:id==="together"?wait:1):
    (["sound","rang"].includes(id)?0:id==="point"?draw:1);
  const point=light?!on:id==="point"?p.elapsed>=2.22:!["sound","rang"].includes(id);
  return <svg className={s.scene} viewBox="0 0 360 85" role="img" aria-label={
    light?(on?"车站的灯亮着":band?"灯灭时，等车的动作正在进行":"车站的灯灭了"):
      band?"电话响的一刻，读书的动作正在进行":"昨晚的电话"}>
    {light?<g>
      <circle cx="180" cy="19" r="21" fill="#ffd973" opacity={on*.28}/>
      <path d="M180 0v9m-5 3h10" stroke="#3b5d54" strokeWidth="3"/>
      <path d="M168 22l7-11h10l7 11Z" fill="#356b57"/>
      <path d="M175 22a5 5 0 0 0 10 0Z" fill="#91a69c"/>
      <path d="M175 22a5 5 0 0 0 10 0Z" fill="#f9bd45" opacity={on}/>
    </g>:<Phone shake={ring}/>}
    <path d="M9 47h340l-6-4m6 4-6 4" fill="none" stroke="var(--rule)" strokeWidth="1.6"/>
    <Band amount={band}/>
    <g opacity={point?1:0}>
      <path d="M180 33v25" stroke="#925f28" strokeWidth="1.7"/>
      <circle cx="180" cy="47" r="5.5" fill="#b37b30" stroke="#fff" strokeWidth="2"/>
      <text x="180" y="76" fill="var(--muted)" textAnchor="middle" fontSize="14">{light?"灯灭":"电话响"}</text>
    </g>
  </svg>;
}

export function Overlap({p}:{p:StructureProps}){
  const {id}=p;
  const add=useBoardMotion(p,id==="wash",.13,1.28);
  const mark=useBoardMotion(p,id==="two",1.95,1.41);
  const count=id==="kitchen"?0:id==="cook"||id==="other"?1:2;
  const focus=count<2||id==="wash"?0:id==="two"?mark:1;
  return <svg className={s.scene} viewBox="0 0 360 98" role="img" aria-label={count<2?"昨晚七点的厨房":"做饭和洗碗同时进行的一段时间，起止未说明"}>
    <g opacity={count?1:0}>
      <text x="39" y="31" textAnchor="end" fontSize="14" fill="var(--muted)">做饭</text>
      <Band y={26}/>
    </g>
    <g opacity={count===2?1:0}>
      <text x="39" y="66" textAnchor="end" fontSize="14" fill="var(--muted)">洗碗</text>
      <Band y={61} amount={id==="wash"?add:1}/>
    </g>
    <g opacity={focus}>
      <rect x={180-38*focus} y="12" width={76*focus} height="63" rx="6" stroke="var(--green)" strokeOpacity=".66" fill="var(--green)" fillOpacity=".08"/>
      <text x="180" y="93" textAnchor="middle" fontSize="14" fill="var(--green)">同时进行</text>
    </g>
  </svg>;
}
