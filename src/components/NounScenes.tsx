import type {ReactNode} from "react";
import s from "./FifthBoard.module.css";

// All counters share a tabletop. Coordinates are in the drawing's viewBox,
// with the base of each object at y = 0. No labels that give the answer away.
export function StillLife({children,label,width=260}:{children:ReactNode;label:string;width?:number}){
  return <svg role="img" aria-label={label} className={s.picture} viewBox={`0 0 ${width} 105`} fill="none">
    <path d={`M${width*.09} 87H${width*.91}`} stroke="var(--rule)" strokeLinecap="round"/>
    <g transform={`translate(${width/2} 86)`} strokeLinecap="round" strokeLinejoin="round">{children}</g>
  </svg>;
}
function Shade({r=23}:{r?:number}){
  return <ellipse cy="1" rx={r} ry="2.8" fill="#174836" opacity=".12"/>;
}
export function Bag({tone="sage"}:{tone?:"sage"|"sand"|"pine"}){
  const [front,side]=tone==="sage"?["#98d8b0","#519b7d"]:tone==="sand"?["#f4cf88","#c08b4e"]:["#4ba882","#176548"];
  return <g><Shade r={29}/>
    <path d="M-13-43V-58C-13-75 10-75 10-58V-43" stroke={side} strokeWidth="3"/>
    <path d="M-25-49L-16-54H26L23-48Z" fill={side}/>
    <path d="M-25-49H16L20-2H-29Z" fill={front}/>
    <path d="M16-49L26-54L30-8L20-2Z" fill={side}/>
    <path d="M-16-44V-56C-16-72 7-72 7-56V-44" stroke={side} strokeWidth="2.7"/>
    <path d="M-12-30Q-4-30-3-20Q-10-21-12-30ZM-3-20Q-2-30 6-32Q5-22-3-20Z" fill="#f4f8e6"/>
  </g>;
}
export function Apple({pear=false}:{pear?:boolean}){
  return <g><Shade r={19}/>
    <path d="M0-44q1-11-6-17" stroke="#815635" strokeWidth="3.3"/>
    <path d="M0-53q5-13 20-11-5 13-20 11" fill="#247353"/>
    {pear?<><path d="M-10-45C-6-58 7-58 11-45S31-22 19-7C12 3-13 3-20-9S-16-29-10-45" fill="#c8d865"/>
      <path d="M-20-10Q1-4 13-40C33-11 18 1 0 0Q-16 0-20-10" fill="#aaba4b"/></>:
    <><path d="M0-46C-18-56-32-40-24-18Q-16 4-4-1Q0-3 5-1Q18 4 25-23C30-43 16-54 0-46" fill="#ef845d"/>
      <path d="M-19-9Q8-8 19-46C34-36 21 7 5-1Q0-3-4-1Q-13 2-19-9" fill="#da6345"/></>}
    <path d={pear?"M-9-31l-5 10":"M-17-29q0-8 5-10"} stroke="#fff2ca" opacity=".77" strokeWidth="3.4"/>
  </g>;
}
export function Tumbler({fill=0,stream=0}:{fill?:number;stream?:number}){
  const y=-5-fill*46;
  const radius=16+fill*4;
  return <g><Shade/>
    <path d="M-23-62Q0-68 23-62L17-4Q0 2-17-4Z" fill="#ddf0e9" stroke="#73ac99" strokeWidth="1.6"/>
    <path d={`M${-radius} ${y}Q0 ${y+5} ${radius} ${y}L15.5-6Q0-2-15.5-6Z`} opacity={Math.min(1,fill*10)} fill="#72c4bc"/>
    <ellipse cy={y} rx={radius} ry="2.55" fill="#8bdbd2" opacity={Math.min(1,fill*10)}/>
    <path d="M-23-62Q0-55 23-62" stroke="#77ac9d" strokeWidth="1.5"/>
    <path d="M-16-53L-13-21" stroke="#fff" strokeWidth="3" opacity=".9"/>
    <path d={`M10 -82 Q0 -80 0 -70V${y}`} stroke="#71c7bc" strokeWidth="4" opacity={stream}/>
  </g>;
}
export function Bottle(){
  return <g><Shade r={18}/>
    <path d="M-8-69V-57Q-8-54-13-51T-17-41V-7Q-17 0-10 0H10Q17 0 17-7V-41Q17-49 13-51T8-57V-69Z" fill="#d2eee7" stroke="#6ca896" strokeWidth="1.7"/>
    <path d="M-15-43H15V-6Q15-2 10-2H-10Q-15-2-15-6Z" fill="#88cfc3"/>
    <path d="M-10-46V-10" stroke="#fff" strokeWidth="3" opacity=".7"/>
    <rect x="-17" y="-36" width="34" height="22" rx="2" fill="#fcf7df"/>
    <path d="M0-17Q-9-17 0-32Q9-17 0-17Z" fill="#2a8868"/>
    <rect x="-10" y="-75" width="20" height="9" rx="2" fill="#15624b"/>
  </g>;
}
export function Served({count,children,spread=58}:{count:number;children:ReactNode;spread?:number}){
  return <>{Array.from({length:Math.ceil(count)},(_,i)=>{
    const t=Math.min(1,count-i);
    return <g key={i} transform={`translate(${(i-(count-1)/2)*spread} ${-10*(1-t)})`} opacity={t}>{children}</g>;
  })}</>;
}

export function Bread({cut=0}:{cut?:number}){
  const edge="M-25-35C-39-49-17-64 3-59C24-58 38-46 25-35V-6Q25 0 18 0H-18Q-25 0-25-6Z";
  return <g>
    <g transform={`translate(${-28-cut*12} -1)`}>
      <Shade r={53}/>
      <path d="M-34-34Q-48-58-14-61L19-62L44-53L42-1H-26Q-34-1-34-8Z" fill="#ce853f"/>
      <path d="M-34-34l38 1M-25-53q13-4 16 8M-8-55q13-4 16 8" stroke="#f9c379" strokeWidth="4"/>
      <path d={edge} transform="translate(20 0)" fill="#ffe4ac" stroke="#d68843" strokeWidth="4"/>
    </g>
    <g transform={`translate(${2+cut*56} ${-1-9*Math.sin(Math.PI*cut)}) rotate(${cut*7})`}>
      <path d={edge} fill="#fff0c9" stroke="#dd994e" strokeWidth="4"/>
      <g fill="#eec487"><circle cx="6" cy="-39" r="3"/><circle cx="-14" cy="-19" r="2.5"/><circle cx="12" cy="-12" r="2"/></g>
    </g>
  </g>;
}
