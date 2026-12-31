import {DoorOpen,Footprints,UserRound} from "lucide-react";
import {Examples} from "./ExampleBoard";
import {Part,Line,useBoardMotion} from "./StructureBoard";
import {Lines,type TimeFrame} from "./TimeBoard";
import {AddWord,PlaceWord,Swap,type PlaceProps} from "./WordChange";
import s from "./InstructionsBoard.module.css";

export function Listeners({p,b}:TimeFrame){
  const {id}=p;
  const lead=useBoardMotion(p,id==="start",2.13,2.12);
  const point=useBoardMotion(p,id==="listener",1.41,1.05);
  const more=useBoardMotion(p,id==="form",3.4,1.28);
  const sign=id==="enter"||id==="sign"||id==="signZh";
  const toYou=useBoardMotion(p,id==="signZh",1.11,1.36);
  if(!sign&&!["start","wait","listener","define","form"].includes(id))return <Examples p={p}/>;
  const x=id==="start"?lead:1;
  const t=sign?toYou:id==="listener"?point:Number(id==="define"||id==="form");
  return <Lines>
    <div className={s.queue} aria-label={sign?"入口指示牌提醒你":more>.5?"工作人员对大家说":"工作人员对你说"} role="img">
      <div><DoorOpen size={29} strokeWidth={1.5}/><span>{sign?"指示牌":"工作人员"}</span></div>
      <svg viewBox="0 0 80 14" aria-hidden="true">
        <path d="M2 7h75m-7-5 7 5-7 5" pathLength="1" strokeDasharray={t+" 1"} fill="none" stroke="currentColor" strokeWidth="1.7"/>
      </svg>
      <div style={{transform:"translateX("+(33*(1-x)-12*more)+"px)"}} data-emphasis={id==="listener"||id==="signZh"&&b===1}>
        <UserRound size={30} strokeWidth={1.5}/>
        <span>{more>.5?"大家":"你"}</span>
        {[1,2].map(i=><UserRound key={i} className={s.friend} size={25} strokeWidth={1.5}
          style={{opacity:more,transform:"translateX("+(23*i*more)+"px)"}}/>)}
      </div>
    </div>
    {id==="start"||id==="enter"?<div className={s.step}><Footprints size={20} strokeWidth={1.4}/>入口</div>:
      sign?<Line><Part tone={id==="signZh"&&b===2&&"focus"}>Enter</Part> here.</Line>:
      <Line><Part tone={id==="define"&&"focus"} note="祈使句">
        <Part tone={id==="form"&&b===0&&"focus"} note="原形">Wait</Part> here
      </Part>.</Line>}
  </Lines>;
}

export function Requests({p,b}:TimeFrame){
  const {id}=p;
  const add=useBoardMotion(p,id==="quietZh",3.04,1.28);
  if(!["quiet","quietZh","please","polite"].includes(id))return <Examples p={p}/>;
  const t=id==="quiet"||id==="quietZh"?add:1;
  return <Lines>
    <Line><AddWord word="Please" t={t}/>{t>.5?"be":"Be"} quiet.</Line>
    <Line hidden={id!=="polite"||b===0}>Be quiet, <Part tone={id==="polite"&&!!b&&"focus"}>please</Part>.</Line>
  </Lines>;
}

export function Warnings({p}:TimeFrame){
  const {id}=p;
  const join=useBoardMotion(p,id==="runZh",4.78,1.21);
  const show=useBoardMotion(p,id==="paint",0,1);
  if(id==="wet")return <Lines label="别碰墙"><Line>don’t　·　touch the wall</Line></Lines>;
  if(id==="run"||id==="runZh")return <Lines>
    <Line>Don’t run.</Line>
    <Line hidden={id!=="runZh"}><Swap from="Do not" to="Don’t" t={join}/> run.</Line>
  </Lines>;
  if(id==="paint"||id==="paintZh")return <Lines>
    <Line><span style={{opacity:id==="paint" ? .4+.6*show : 1}}>
      <Part tone={id==="paintZh"&&"focus"}>Don’t</Part>
    </span> touch the wall.</Line>
  </Lines>;
  return <Examples p={p}/>;
}

export function PlaceNegative(props:PlaceProps){
  return <PlaceWord {...props} chunks={["touch","the wall"]} word={props.locked?"Don’t":"don’t"} gloss="不要" slots={[
    {after:0,value:"开头",description:"把 don’t 放在 touch 前面"},
    {after:1,value:"动词后",description:"把 don’t 放在 touch 后面"}
  ]}/>;
}
export function RequestEnd({p,b}:TimeFrame){
  if(p.id!=="sum")return <Examples p={p}/>;
  return <Lines>
    <Line><Part tone={!b&&"focus"}>Please</Part> <Part tone={b===2&&"focus"}>wait</Part> here.</Line>
    <Line><Part tone={b===1&&"focus"}>Don’t</Part> <Part tone={b===2&&"focus"}>wait</Part> here.</Line>
  </Lines>;
}
