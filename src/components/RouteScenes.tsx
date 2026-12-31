import {ExampleLine,Examples} from "./ExampleBoard";
import {Line,Part,useBoardMotion} from "./StructureBoard";
import {Lines,type TimeFrame} from "./TimeBoard";
import s from "./RouteScenes.module.css";

// The gap in the outline is the doorway. In "at" the whole site is the
// reference, so the board deliberately doesn't place a person at either side.
function Library({inside,walk,book,entrance=false}:{
  inside:number;walk:number;book:number;entrance?:boolean
}){
  const x=38+walk*108+inside*70;
  return <svg role="img" className={s.map} viewBox="0 0 342 146"
    aria-label={book?"书在桌面上":inside===1?"人在图书馆里面":entrance?"路线通向图书馆门口":"图书馆一带，不能确定内外"}>
    <rect x="104" y="3" width="224" height="139" rx="23" fill="#e3ede7"/>
    <path d="M146 64V20H311V125H146V90" fill="#fffefa" className={s.wall}/>
    <path d="M146 90H172M146 64Q172 65 172 90" fill="none" stroke="#7fa695" strokeWidth="1.4"/>
    <text x="227" y="2" className={s.caption} dominantBaseline="hanging">图书馆</text>
    <g transform="translate(271 35)">
      <rect width="26" height="74" fill="#e8d1a7" rx="4" stroke="#c2a277"/>
      <g transform={"translate(5 "+(22-8*(1-book))+")"} opacity={book}>
        <rect width="17" height="24" rx="2" fill="#326da4"/><path d="M4 1V23M7 6H14" stroke="#e6f3fa"/>
      </g>
    </g>
    <g fill="#accbbb">
      {[17,33,49,65].map(k=><rect key={k} x={155+k} y="32" width="12" height="6" rx="1.5"/>)}
      <circle cx="69" cy="112" r="11"/><circle cx="54" cy="101" r="9"/>
    </g>
    <g opacity={book?1-.69*book:entrance?1:inside}>
      {entrance&&<path d={"M38 77H"+x} stroke="currentColor" strokeWidth="2.7" strokeDasharray="4 5" strokeLinecap="round"/>}
      <circle cx={x} cy="77" r="15" fill="currentColor" opacity=".13"/>
      <circle cx={x} cy="77" r="8.5" fill="currentColor" stroke="white" strokeWidth="2.4"/>
    </g>
  </svg>;
}

export function LibraryPlace({p}:TimeFrame){
  const {id,phase}=p;
  const move=useBoardMotion(p,id==="to"||id==="into",.21,1.34);
  const spot=useBoardMotion(p,id==="in"||id==="on",.62,.87);
  const book=id==="on"?spot:Number(id==="onZh");
  const way=id==="to"?move:1;
  const initial=phase===0;
  const inside=initial?id==="in"?spot:Number(id==="inZh"||id==="on"||id==="onZh"):
    id==="into"?move:Number(id!=="to"&&id!=="toZh");
  if(["find","correct","room","roomEn","roomZh"].includes(id))return <Examples p={p}/>;
  return <Lines>
    <Library walk={way} inside={inside} book={book} entrance={!initial}/>
    {id==="insideZh"?<Line>walk <Part tone="reference">into</Part>　·　be <Part tone="focus">in</Part></Line>:
      <ExampleLine line={p.cues.find(c=>c.id===id)!.lines[0]}/>}
  </Lines>;
}

const trails=[
  {name:"甲",path:"M9 49H47",label:"走到门前"},
  {name:"乙",path:"M9 49H155",label:"从左侧的门进，从右侧的门出"},
  {name:"丙",path:"M9 49H29Q33 49 33 45V12H146V49H155",label:"绕着外墙走到另一侧"}
];

function PathMap({index,t=1}:{index:number;t?:number}){
  return <svg className={s.mini} viewBox="0 0 166 95" aria-hidden>
    <path d="M47 39V25H131V39M47 58V73H131V58" fill="#e4efe7" className={s.wall}/>
    <path d="M47 39V58H131V39Z" fill="#e4efe7"/>
    <rect x="57" y="29" width="63" height="4" rx="2" fill="#b4cdbc"/>
    <circle cx="9" cy="49" r="4" fill="currentColor"/>
    <path d={trails[index].path} className={s.path} pathLength="1" strokeDasharray="1" strokeDashoffset={1-t}/>
    <path d={"M"+(index===0?39:147)+" 43l8 6-8 6"} opacity={t>=.94?1:0} className={s.path}/>
  </svg>;
}

export function ChooseRoute({value,choose,locked}:{value:string;choose:(v:string)=>void;locked:boolean}){
  return <div className={s.choose}>
    <p lang="en">Walk through the building.</p>
    <div className={s.trails} role="group" aria-label="选一条路线">
      {trails.map(({name,label},i)=><button type="button" key={name} onClick={()=>choose(name)}
        aria-label={name+"，"+label} aria-pressed={value===name} disabled={locked}>
        <PathMap index={i}/><span>{name}</span>
      </button>)}
    </div>
    <small>building　建筑物</small>
  </div>;
}

export function Paths({p,b}:TimeFrame){
  const {id}=p;
  const travel=useBoardMotion(p,id==="across"||id==="through"||id==="trace",.24,id==="trace"?2.56:1.37);
  if(id==="trace")return <Lines><div className={s.trace}><PathMap index={1} t={travel}/></div>
    <ExampleLine line="Walk *through* the building."/></Lines>;
  if(id==="edge")return <Lines>
    <Line><Part tone={b===1&&"focus"}>across</Part> the park</Line>
    <Line><Part tone={b===2&&"focus"}>through</Part> the park</Line>
  </Lines>;
  if(id==="route")return <Examples p={p}/>;
  const first=id==="start"?0:id==="across"?travel:1;
  const second=id==="through"?travel:Number(id==="throughZh");
  const x=15+first*132+second*182;
  return <Lines>
    <svg className={s.map} viewBox="0 0 342 132" role="img" aria-label="先横过马路，再从隧道里穿过">
      <rect x="47" y="5" width="63" height="120" rx="3" fill="#d0d9d7"/>
      <path d="M78.5 8V124" stroke="white" strokeDasharray="7 7" strokeWidth="2.6"/>
      <path d="M52 66H105" stroke="#fff" strokeWidth="28" strokeDasharray="4 6"/>
      <text className={s.caption} x="78" y="21">马路</text>
      <text className={s.caption} x="233" y="21">隧道</text>
      <path d="M165 44H299V87H165Z" fill="#c6dad1"/>
      <path d="M165 44H299M165 87H299" stroke="#74998b" strokeWidth="5"/>
      <path d={"M15 66H"+x} className={s.path}/>
      <circle cx={x} cy="66" r="7" stroke="white" strokeWidth="2" fill="currentColor"/>
    </svg>
    <ExampleLine line={p.cues.find(c=>c.id===id)!.lines[0]}/>
  </Lines>;
}

export function PathEnd({p,b}:TimeFrame){
  if(p.id!=="sum")return <Examples p={p}/>;
  return <Lines>
    <Line>Walk <Part tone={b===0&&"focus"}>across</Part> the square.</Line>
    <Line>Then go <Part tone={b===1&&"focus"}>into</Part> the hall.</Line>
  </Lines>;
}
