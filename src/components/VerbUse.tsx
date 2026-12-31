import {AudioLines,Eye,Heart,Lightbulb,Mic} from "lucide-react";
import {Examples} from "./ExampleBoard";
import {Part,Line,useBoardMotion} from "./StructureBoard";
import {Lines,type TimeFrame} from "./TimeBoard";
import {Ending,MoveAcross,PlaceWord,Swap,type PlaceProps} from "./WordChange";
import s from "./VerbUse.module.css";

export function Stopped({p}:TimeFrame){
  const {id}=p;
  if(!["auto","self","alone","more","ben","what","direct"].includes(id))return <Examples p={p}/>;
  const show=["ben","what","direct"].includes(id);
  return <Lines>
    <div className={s.verbGrid} lang="en">
      <div><span><Part tone={id==="self"&&"focus"} note="主语">The music</Part></span>
        <span><Part tone={id==="alone"&&"focus"} note="不及物用法">stopped</Part>.</span></div>
      <div data-hold={!show} aria-hidden={!show}><span>Ben</span>
        <span><Part tone={id==="direct"&&"focus"} note="及物用法">stopped</Part></span>
        <span><Part tone={id==="what"&&"focus"} note="宾语">the music</Part>.</span>
      </div>
    </div>
  </Lines>;
}

export function Reached({p,b}:TimeFrame){
  if(["station","explain","arrival","pair"].includes(p.id)){
    const add=p.id==="explain"&&b===2||p.id==="arrival"||p.id==="pair";
    return <Lines>
      <Line>We <Part tone={(p.id==="explain"&&b===1||p.id==="pair")&&"focus"}>reached</Part> the station.</Line>
      <Line hidden={!add}>We <Part tone={add&&"focus"}>arrived at</Part> the station.</Line>
    </Lines>;
  }
  if(p.id!=="dict")return <Examples p={p}/>;
  return <Lines>
    <div className={s.entry}>
      <b>reach</b><em>vt.</em><small>及物</small><span data-emphasis={!!b}>reach the theater</span>
      <b>arrive</b><em>vi.</em><small>不及物</small><span data-emphasis={!!b}>arrive at the theater</span>
    </div>
  </Lines>;
}

export function Bell({p,b}:TimeFrame){
  if(p.id!=="sum")return <Examples p={p}/>;
  return <Lines>
    <Line>The bell <Part tone={b===0&&"focus"}>rang</Part>.</Line>
    <Line>The teacher <Part tone={b===2&&"focus"}>rang</Part> <Part tone={b===1&&"focus"}>the bell</Part>.</Line>
  </Lines>;
}

export function MicSwitch({p}:TimeFrame){
  const {id}=p;
  const move=useBoardMotion(p,id==="middle",.05,1.35);
  if(id==="start")return <Examples p={p}><Mic size={39} strokeWidth={1.4}/></Examples>;
  const before=["after","afterZh"].includes(id);
  return <Lines>
    <Line hidden={before}>Turn on the microphone.</Line>
    <MoveAcross left="Turn" word="on" group="the microphone" right="."
      progress={before?0:id==="middle"?move:1} focus={!before&&id!=="define"}/>
    <span data-hold={id!=="afterZh"&&id!=="define"} className={s.detail}>{id==="define"?"可分的短语动词":"turn on　·　打开"}</span>
  </Lines>;
}

export function MicPronoun({p}:TimeFrame){
  const {id}=p;
  const t=useBoardMotion(p,id==="shrink",.62,1.36);
  if(!["repeat","shrink","short","rule"].includes(id))return <Examples p={p}/>;
  return <Lines>
    <Line>Turn <Swap from="the microphone" to="it" t={id==="shrink"?t:Number(id!=="repeat")} mark={id!=="repeat"}/> on.</Line>
    <span className={s.detail} data-hold={id!=="rule"}>可分组合　·　普通人称代词放中间</span>
  </Lines>;
}

export function ThemSlot(props:PlaceProps){
  return <PlaceWord {...props} chunks={["Turn","off"]} word="them" gloss="它们" slots={[
    {after:1,value:"中间",description:"把 them 放在 Turn 和 off 之间"},
    {after:2,value:"末尾",description:"把 them 放在 off 后面"}
  ]}/>;
}

export function FindCable({p,b}:TimeFrame){
  const {id}=p;
  const t=useBoardMotion(p,id==="find",.24,1.02);
  if(id==="cats"||id==="catsZh")return <Lines>
    <Line>Please look <Part tone={b>0&&"focus"} note="介词">after</Part> the cats.</Line>
  </Lines>;
  if(id==="keep"||id==="keepZh"||id==="contrast"){
    const compare=id==="contrast";
    return <Lines>
      <Line>Please <Part tone={!compare&&b>0&&"focus"}>look after</Part>{" "}
        <Part tone={compare&&b===2&&"focus"} note="跟在介词后">them</Part>.</Line>
      <Line hidden={!compare}>Turn <Part tone={compare&&b===1&&"focus"} note="放在中间">them</Part> off.</Line>
    </Lines>;
  }
  if(!["cable","cableZh","find","findZh"].includes(id))return <Examples p={p}/>;
  return <Lines><Line>Look <Part tone={id==="cableZh"&&"focus"} note="介词">for</Part>{" "}
    <Swap from="the cable" to="it" t={id==="find"?t:Number(id==="findZh")} mark={id==="find"||id==="findZh"}/>.</Line>
  </Lines>;
}
export function Keys({p,b}:TimeFrame){
  if(p.id!=="sum")return <Examples p={p}/>;
  return <Lines>
    <Line>Pick <Part tone={b===1&&"focus"}>them</Part> up.</Line>
    <Line hidden={b!==2}>Look for <Part tone={b===2&&"focus"}>them</Part>.</Line>
  </Lines>;
}

export function Senses({p}:TimeFrame){
  const {id}=p;
  const pair=useBoardMotion(p,id==="link",1.06,1.5);
  const sight=useBoardMotion(p,id==="look",.22,.94);
  const feel=useBoardMotion(p,id==="feel",.22,.94);
  if(!["voice","voiceZh","link","look","lookZh","feel","feelZh"].includes(id))return <Examples p={p}/>;
  const seen=id==="look"||id==="lookZh",felt=id==="feel"||id==="feelZh";
  const Icon=seen?Eye:felt?Heart:AudioLines;
  return <Lines>
    <div className={s.basis} key={seen?"see":felt?"feel":"hear"}>
      <Icon strokeWidth={1.45} size={32}/>{seen?"神态":felt?"自身感受":"声音"}
    </div>
    <Line>Mia <span className={s.link}>
      {id==="link"&&<span className={s.connector} style={{transform:"scaleX("+pair+")"}}/>}
      {seen||felt?<Swap from={seen?"sounds":"looks"} to={seen?"looks":"feels"} t={id==="look"?sight:id==="feel"?feel:1}
        mark={id!=="feelZh"}/>:<Part tone={id==="link"&&"focus"} note="系动词">sounds</Part>}</span>{" "}
      <Part tone={(id==="voiceZh"||id==="feelZh")&&"focus"} note={id==="voiceZh"?"紧张的":"表语"}>nervous</Part>.
    </Line>
  </Lines>;
}
export function Gaze({p,b}:TimeFrame){
  if(p.id==="how")return <Ending p={p} stem="nervous" endings={["ly"]} start={4.68}/>;
  if(p.id!=="two")return <Examples p={p}/>;
  return <Lines>
    <Line>Mia looks <Part tone={b===1&&"focus"} note="人怎么样">nervous</Part>.</Line>
    <Line>Mia looks <Part tone={b===2&&"focus"} note="怎么看">nervously</Part> at the audience.</Line>
  </Lines>;
}

const peaks=[.17,.34,.14,.25,.55,.74,.45,.39,.85,.46,.66,.4,.25,.68,.46,.87,.55,.32,.25,.56,.29,.23,.63,.37,.55,.35,.27,.43,.25,.18,.24];
function SoundLevel({change,t}:{change:boolean;t:number}){
  const x=24+110*t;
  return <div className={s.sound}>
    <svg viewBox="0 0 270 66" role="img" aria-label={change?"原来有声音，后来安静下来":"只知道当时很安静"}>
      {change?peaks.map((k,i)=>{
        const r=Math.abs(i*3.5-6),h=1+Math.min(1,Math.max(0,(x-r-21)/12))*k*24;
        return <path key={i} d={"M"+(25+i*3.5)+" "+(33-h)+"v"+2*h} stroke="currentColor" strokeWidth="2"/>;
      }):<text x="76" y="42" textAnchor="middle" fill="currentColor">?</text>}
      <path d="M136 10v46" stroke="currentColor" strokeOpacity=".46" strokeDasharray="3 4"/>
      <path d="M149 33H246" stroke="var(--green)" strokeWidth="3" strokeLinecap="round"/>
    </svg>
    <span>{change?"原来有声音":"之前未知"}</span><span>安静</span>
  </div>;
}
export function QuietRoom({p}:TimeFrame){
  const {id}=p;
  const changed=useBoardMotion(p,id==="got",.23,1.1);
  const dark=useBoardMotion(p,id==="dark",.28,1.2);
  if(id==="dark"||id==="darkZh")return <Examples p={p}><Lightbulb className={s.lamp}
    strokeWidth={1.5} style={{opacity:1-.64*(id==="dark"?dark:1)}}/></Examples>;
  if(!["was","wasZh","got","gotZh","became","becameZh"].includes(id))return <Examples p={p}/>;
  const was=id==="was"||id==="wasZh";
  return <Lines>
    <SoundLevel change={!was} t={id==="got"?changed:1}/>
    <Line>The room <Part tone={id.endsWith("Zh")&&"focus"}>{was?"was":id.startsWith("got")?"got":"became"}</Part> quiet.</Line>
  </Lines>;
}
export function OnStage({p,b}:TimeFrame){
  if(p.id!=="sum")return <Examples p={p}/>;
  return <Lines>
    <Line>Mia looked <Part tone={b%2===0&&"focus"}>confident</Part>.</Line>
    <Line>Mia sang <Part tone={b%2===1&&"focus"}>confidently</Part>.</Line>
  </Lines>;
}
