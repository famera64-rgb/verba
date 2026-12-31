import {useId} from "react";
import {useBoardMotion,type StructureProps} from "./StructureBoard";
import s from "./TimeLesson.module.css";

type Clock=Pick<StructureProps,"elapsed"|"playing">;
const blend=(from:number,to:number,k:number)=>from+(to-from)*k;

function Wheel({x,travel}:{x:number;travel:number}){
  return <g transform={"translate("+x+" 0) rotate("+(travel*180/(7*Math.PI))+")"}>
    <circle r="7.25" fill="#28443d"/><circle r="4.2" fill="#f0eddf"/>
    <path d="M-3 0h6M0-3v6" stroke="#a0b2aa" strokeWidth="1.35"/><circle r="1.55" fill="#426c5c"/>
  </g>;
}

function Bus({x,small=false}:{x:number;small?:boolean}){
  return <g transform={"translate("+x+" 92) scale("+(small?.77:1)+")"}>
    <ellipse cx="1" cy="7.6" rx="51" ry="2.7" fill="#36584e" opacity=".12"/>
    <rect x="-34" y="-46" width="40" height="7" rx="3" fill="#8dbaac"/>
    <path d="M-54 0v-34q0-8 9-8h82q8 0 10 7l5 18V0q0 4-4 4h-98q-4 0-4-4" fill="#157351"/>
    <path d="M-54-13v-21q0-8 9-8h82q8 0 10 7l5 18v4" fill="#fff3d1"/>
    <path d="M-54-33q0-9 9-9h82q7 0 9 5h-99" fill="#2b9167"/>
    <rect x="-49" y="-34" width="59" height="17" rx="3.5" fill="#284f48"/>
    <path d="M-43-33h16l-12 15h-9v-8Zm37 0h11L-6-18h-12Z" fill="#568079"/>
    <path d="M-35-35v19m15-19v19m15-19v19" stroke="#fff3d1" strokeWidth="2.1"/>
    <rect x="14" y="-34" width="16" height="34" rx="2.8" fill="#21473c"/>
    <path d="M22-34V0M14-15h16" stroke="#68988b" strokeWidth="1.2"/>
    <path d="M34-33q0-2 2-2h7l6 20H34Z" fill="#234944"/>
    <path d="m36-33 6 0 1 5-7 8Z" fill="#58807a"/>
    <path d="M-53-9H10M34-9h17" stroke="#4aae83" strokeWidth="2"/>
    <rect x="46" y="-8" width="7" height="4.5" rx="2" fill="#ffdd87"/>
    <path d="M-54-10v5" stroke="#cd8258" strokeWidth="2.8"/>
    <Wheel x={-32} travel={x}/><Wheel x={39} travel={x}/>
  </g>;
}

// Move the wheels and body from the same audio position. The bus stays short of
// the stop even on the final frame — the sentence describes an approach.
export function BusStop({clock,mode}:{clock:Clock;mode:"waiting"|"coming"|"road"|"two"}){
  const fade=useId();
  const movement=useBoardMotion(clock,mode==="coming",.42,3.32);
  const x=mode==="waiting"?-56:mode==="coming"?blend(-56,181,movement):181;
  return <svg viewBox="0 0 360 108" className={s.street} role="img"
    aria-label={mode==="two"?"两辆公交车正开过来":mode==="waiting"?"路边的公交站":"公交车还在开往车站的路上"}>
    <defs>
      <linearGradient id={fade} x1="0" x2="1" y1="0" y2="0">
        <stop stopColor="white" stopOpacity="0"/><stop offset=".13" stopColor="white"/>
        <stop offset=".9" stopColor="white"/><stop offset="1" stopColor="white" stopOpacity="0"/>
      </linearGradient>
      <mask id={fade+"-edge"}><rect width="360" height="108" fill={"url(#"+fade+")"}/></mask>
    </defs>
    <g mask={"url(#"+fade+"-edge)"}>
      <path d="M0 87V53h45V35h38v26h13V42h41V20h24v39h19V35h47v30h40V47h44v15h49v27Z" fill="#c6dbd3" opacity=".53"/>
      <circle cx="211" cy="27" r="13" fill="#f1c772" opacity=".86"/>
      <path d="M0 86Q52 57 121 74T252 71Q306 57 360 74v17H0Z" fill="#a6ccaf"/>
      <path d="M0 91h360" stroke="#8da99d" strokeWidth="3"/>
      <path d="M0 101h360" stroke="#c4d7ce" strokeWidth="1"/>
      {[70,314,31].map((v,i)=><g key={v} transform={"translate("+v+" 90) scale("+(i===1?1.03:i===2?.6:.78)+")"}>
        <path d="M-17-30C-22-41-14-73 0-73s22 34 17 45Q13-19 0-19t-17-11" fill={i===1?"#73ac8a":"#83b99c"}/>
        <path d="M0 0v-54m0 27 10-13M0-36l-8-10" stroke="#466c57" strokeWidth="2" strokeLinecap="round"/>
      </g>)}
      <g fill="#36564c"><rect x="263" y="41" width="3.5" height="51" rx="1.75"/>
        <rect x="255" y="33" width="20" height="25" rx="4"/>
        <rect x="258" y="36" width="14" height="16" rx="2" fill="#eff7e8"/>
        <path d="M260 39h10v7h-10Zm1 9h2v2h-2Zm6 0h2v2h-2Z"/>
        <path d="M278 79h25m-23 0v11m21 0V79" stroke="#5b7469" strokeWidth="2.5"/>
        <rect x="276" y="69" width="29" height="7" rx="1" fill="#cc9659"/>
      </g>
      {mode==="two"&&<Bus x={63} small/>}<Bus x={x}/>
    </g>
  </svg>;
}

// In the closed view the bookmark deliberately remains between the pages.
export function Novel({clock,mode}:{clock:Clock;mode:"open"|"closing"|"closed"}){
  const close=useBoardMotion(clock,mode==="closing",3.5,1.15);
  const angle=mode==="closing"?close:mode==="closed"?1:0;
  const spine=110-angle*25;
  // Project the page and its print together. As the page turns edge-on,
  // both collapse onto the spine, then the front cover comes into view.
  const lift=23*Math.sin(angle*Math.PI)/63;
  const skew=17/44;
  const fold="matrix("+(-Math.cos(angle*Math.PI)+skew*lift)+" "+(-lift)+" "+(-skew)+" 1 "+spine+" 69)";
  return <svg className={s.book} viewBox="0 0 220 90" role="img" aria-label={angle<.5?"摊开的小说":"合上的小说，书签还留在里面"}>
    <ellipse cx="112" cy="77" rx="85" ry="4.8" fill="#40765e" opacity=".12"/>
    <g strokeLinejoin="round">
      <path d={"M"+spine+" 70 l62-4 17-40 -63-1Z"} stroke="#205d46" strokeWidth="6" fill="#f6d892"/>
      <path d={"M"+spine+" 68l61-4v5l-61 4Z"} fill="#ffe9bd"/>
      <path d={"M"+(spine+22)+" 33h39m-42 7h39m-42 7h22"} stroke="#986f35" opacity=".44" strokeWidth="1.5" strokeLinecap="round"/>
      <path d={"M"+(spine+31)+" 50l-13 32 6-3 4 2 13-32Z"} fill="#cf8246"/>
      <g transform={fold}>
        <path d="M0 0 61-4 61-43 0-44Z" fill={angle>.5?"#317b60":"#fff2cf"} stroke="#225c49" strokeWidth="2.8"/>
        {angle<=.5?<path d="M10-36l41 1m-41 6 41 1m-41 6 41 1m-20 6h20" stroke="#af844c" opacity=".55" strokeWidth="1.5" strokeLinecap="round"/>:
          <g><path d="M11-32l34 1m-34 5 22 1" stroke="#ffe5aa" strokeWidth="2"/>
            <path d="M30-10q-5-10 7-11q3 10-7 11" fill="#97c4a1"/></g>}
      </g>
      <path d={"M"+spine+" 69l17-44"} stroke="#1c513b" strokeWidth="3"/>
    </g>
  </svg>;
}
