import {useId} from "react";
import s from "./LessonDoor.module.css";

type Props={kind:"lift"|"room";open:number;wide?:number};
const clamp=(value:number)=>Math.max(0,Math.min(1,value));

function Lift({open}:{open:number}){
  const id=useId();
  return <>
    <defs><clipPath id={id}><path d="M94 33H186V146H94Z"/></clipPath></defs>
    <rect x="84" y="9" width="112" height="138" rx="5" fill="#b4cdc2"/>
    <rect x="85" y="10" width="109" height="137" rx="4" fill="#d9e6df"/>
    <rect x="120" y="14" width="40" height="11" rx="4" fill="#214d41"/>
    <path d="M127 22L131 17 135 22Z" fill="#a5efae"/>
    <path d="M145 17L149 22 153 17Z" fill="#75988b"/>
    <path d="M90 29H190V147H90Z" fill="#688d7f"/>
    <g clipPath={`url(#${id})`}>
      <path d="M94 33H186V146H94Z" fill="#acc1b7"/>
      <path d="M106 42H174V135H106Z" fill="#fff3d1"/>
      <path d="M94 33H186L174 42H106Z" fill="#88a69c"/>
      <path d="M106 135H174L186 146H94Z" fill="#d5e2d4"/>
      <path d="M108 45H172L108 110Z" fill="#fff9ea"/>
      <path d="M128 37H152" stroke="#fff8da" strokeWidth="3" strokeLinecap="round"/>
      <path d="M95 106L106 102H174L185 106" stroke="#668e7d" strokeWidth="3" fill="none"/>
      <path d="M95 33H185V146H95Z" fill="none" stroke="#4d7567" strokeWidth="2"/>
      {[-1,1].map(sign=><g key={sign} transform={`translate(${140+sign*open*44} 33) scale(${sign} 1)`}>
        <path d="M0 0H46V113H0Z" fill="#73ac96"/>
        <path d="M3 0H46V113H3Z" fill="#91c2ab"/>
        <path d="M3 51L46 8V38L3 81ZM3 87L46 44V50L3 93Z" fill="#add2bd"/>
        <path d="M1 0V113" stroke="#426f60" strokeWidth="2"/>
      </g>)}
    </g>
    <rect x="90" y="145" width="100" height="3" rx="1.5" fill="#638376"/>
    <rect x="202" y="74" width="11" height="22" rx="3" fill="#6b9183"/>
    <circle cx="207.5" cy="80" r="2.7" fill="#d0ffa1"/>
    <circle cx="207.5" cy="89" r="2.7" fill="#d7e7df"/>
  </>;
}

// The wrist follows the knob. Solve the elbow from fixed arm lengths so the
// contact survives scrubbing, even when the camera and the door move together.
export function Mia({hand,open,wristY=82}:{hand:number;open:number;wristY?:number}){
  const lean=10*open;
  const shoulder=99+lean;
  const reach=hand-5-shoulder;
  const rise=wristY-70;
  const distance=Math.hypot(reach,rise);
  const bend=Math.sqrt(26**2-(distance/2)**2)/distance;
  const elbowX=shoulder+reach/2-rise*bend;
  const elbowY=70+rise/2+reach*bend;
  return <>
    <path d="M94 99L100 121 109 141M92 99L85 121 73 141" stroke="#244b42" strokeWidth="12" strokeLinejoin="round" strokeLinecap="round" fill="none"/>
    <path d="M68 138L77 140Q80 144 86 144L87 148H66ZM104 139H114Q117 143 123 144L124 148H104Z" fill="#fefdf3" stroke="#77958b" strokeWidth="1"/>
    <path d="M67 147H87M104 147H124" stroke="#376b5a" strokeWidth="2" strokeLinecap="round"/>
    <g transform={`rotate(${open*15} 93 101)`}>
      <path d="M94 56L91 67 102 68 103 54Z" fill="#e69d69"/>
      <path d="M93 63Q80 69 78 100Q89 106 106 102L109 77Q109 67 101 64Q97 69 93 63Z" fill="#358862"/>
      <path d="M93 62Q99 66 103 61L104 65Q99 70 91 66Z" fill="#dcead5"/>
      <path d="M87 49Q86 33 102 34Q114 34 114 46L117 50 114 51Q114 62 104 60L94 56Z" fill="#ffc58e"/>
      <path d="M90 40Q83 30 76 38C69 44 77 54 64 62Q85 66 83 46Q83 42 90 44Z" fill="#25473e"/>
      <path d="M84 40L87 44" stroke="#e5b05c" strokeWidth="4" strokeLinecap="round"/>
      <path d="M115 42Q111 30 99 31C83 31 80 53 92 58L97 59 99 48Q107 46 108 40Z" fill="#173b34"/>
      <circle cx="98" cy="50" r="3.5" fill="#ffc58e"/>
      <ellipse cx="111" cy="47" rx="1.25" ry="1.65" fill="#183d36"/>
      <path d="M113 55Q111 56 109 54" stroke="#a75742" strokeWidth="1.2" strokeLinecap="round" fill="none"/>
    </g>
    <path d={`M${shoulder} 70L${elbowX} ${elbowY} ${hand-6} ${wristY}`} fill="none"
      stroke="#4aa776" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round"/>
    <path d={`M${hand-9} ${wristY}h10`} stroke="#ffc58e" strokeWidth="8" strokeLinecap="round"/>
    <circle cx={hand} cy={wristY-1} r="5" fill="#ffc58e"/>
  </>;
}

export function Room({open,wide}:{open:number;wide:number}){
  // The right jamb stays fixed. Moving the far edge into the room foreshortens
  // each panel by the same amount without resizing the wall or the person.
  const angle=open*Math.PI/3;
  const x=(u:number)=>190-u*Math.cos(angle);
  const y=(u:number,v:number)=>82+(v-82)*(1-.19*Math.sin(angle)*u/64);
  const panel=(left:number,right:number,top:number,bottom:number)=>
    `M${x(left)} ${y(left,top)}L${x(right)} ${y(right,top)}V${y(right,bottom)}L${x(left)} ${y(left,bottom)}Z`;
  const hand=x(54);
  return <g transform={`translate(${140+18*wide} 146) scale(${1.07-.07*wide}) translate(-158 -146)`}>
    <path d="M118 147V17Q118 13 122 13H194Q198 13 198 17V147Z" fill="#a3c4b5"/>
    <path d="M120 147V15H196V147H190V21H126V147Z" fill="#d3e5db"/>
    <path d="M126 21H190V147H126Z" fill="#fbefd4"/>
    <path d="M126 21H190L126 92Z" fill="#fff9eb"/>
    <path d="M126 134H190V147H126Z" fill="#e2d3b5"/>
    <path d="M143 115Q129 111 131 96Q145 101 143 115M143 113Q139 94 151 90Q155 104 143 113M142 118Q145 106 157 107Q155 119 142 118" fill="#90b69b"/>
    <path d="M134 116H152L149 134H137Z" fill="#d89767"/>
    <path d={panel(64,0,21,146)} fill="#579d7f"/>
    <path d={panel(57,7,29,69)+" "+panel(57,7,95,138)} fill="#74b392" stroke="#3f8469" strokeWidth="1.5" strokeLinejoin="round"/>
    <path d={`M${x(64)} ${y(64,21)}V${y(64,146)}`} stroke="#326f58" strokeWidth={1+open*3}/>
    <circle cx={hand} cy="82" r="6.5" fill="#5e6e46"/>
    <circle cx={hand} cy="81" r="5.5" fill="#ffcd71"/>
    <circle cx={hand-1.2} cy="79.8" r="2" fill="#ffe5a5"/>
    <g opacity={clamp((wide-.12)/.76)}><Mia open={open} hand={hand}/></g>
  </g>;
}

export default function LessonDoor({kind,open,wide=0}:Props){
  return <svg viewBox="0 0 280 164" className={s.scene} aria-hidden="true" focusable="false">
    <path d="M30 146H250" stroke="#9eb8aa" strokeWidth="1.3" strokeLinecap="round"/>
    <ellipse cx="140" cy="148" rx="94" ry="4" fill="#284537" opacity=".09"/>
    {kind==="lift"?<Lift open={clamp(open)}/>:<Room open={clamp(open)} wide={clamp(wide)}/>}
  </svg>;
}
