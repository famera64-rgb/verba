import {Armchair,Box,Lightbulb,Music2,UserRound} from "lucide-react";
import {Examples,ExampleLine} from "./ExampleBoard";
import {Bottle,StillLife,Tumbler} from "./NounScenes";
import {Line,Part,useBoardMotion} from "./StructureBoard";
import {SentenceCore} from "./SentenceCore";
import {Lines,type TimeFrame} from "./TimeBoard";
import {Ending,Swap} from "./WordChange";
import s from "./Agreement.module.css";

export function Ready({p,b}:TimeFrame){
  const {id}=p;
  if(id==="key")return <Lines compact>
    <Line>I　·　am</Line>
    <Line>You, we, they　·　<Part tone={b===0&&"focus"}>are</Part></Line>
    <Line>He, she, it　·　<Part tone={b===1&&"focus"}>is</Part></Line>
  </Lines>;
  if(!["i","own","team","plural","she","person"].includes(id))return <Examples p={p}/>;
  const count=id==="i"||id==="own"?1:id==="team"||id==="plural"?2:3;
  return <Lines compact>
    {["I","We","She"].map((n,i)=><Line key={n} hidden={i>=count}>
      {n} <Part tone={id===["own","plural","person"][i]&&"focus"}>{["am","are","is"][i]}</Part> ready.
    </Line>)}
  </Lines>;
}

export function Cables({p}:TimeFrame){
  const {id}=p;
  const number=useBoardMotion(p,id==="double",1.14,1.46);
  const form=useBoardMotion(p,id==="double",4.6,1.55);
  const link=useBoardMotion(p,id==="pair",2.98,1.36);
  if(id==="start"||id==="front")return <Examples p={p}/>;
  if(id==="change"||id==="why")return <Lines>
    <SentenceCore head="cables" first="in the box" verb="are" tail=" missing." focus={id==="why"?"pair":"none"}/>
  </Lines>;
  const added=id==="double"?number:Number(id==="boxes"||id==="pair2");
  const verb=id==="double"?form:added;
  return <Lines>
    <div className={s.boxes} role="img" aria-label={added<.5?"一个箱子":"两个箱子"}>
      <Box strokeWidth={1.35} style={{transform:"translateX("+(26*(1-added))+"px)"}}/>
      <Box strokeWidth={1.35} style={{transform:"translateY("+(-12*(1-added))+"px)",opacity:added}}/>
    </div>
    <SentenceCore head={added<.5?"box":"boxes"} first="of cables" verb={verb<.5?"is":"are"} tail=" missing."
      focus={id==="one"?"head":id==="pair"||id==="pair2"?"pair":"none"} draw={id==="pair"?link:1}
      showHead={<>box<Swap from="" to="es" t={added} mark={id==="double"&&added>0&&form===0}/></>}
      showVerb={<Swap from="is" to="are" t={verb} mark={id==="double"&&form>0}/>}/>
  </Lines>;
}

// First vary the object alone. When the actor changes, take the old
// verb off the board before the new subject arrives.
function LightCheck({p,b}:TimeFrame){
  const {id}=p;
  const fewer=useBoardMotion(p,id==="tryZh",1.85,1.32);
  const erase=useBoardMotion(p,id==="duty",.26,.64);
  const daily=useBoardMotion(p,id==="duty",.74,1.05);
  const room=useBoardMotion(p,id==="duty",1.16,1.04);
  const pair=useBoardMotion(p,id==="duty",1.56,1.42);
  const link=useBoardMotion(p,id==="resultZh",4.14,1.01);
  const one=id==="try"?0:id==="tryZh"?fewer:1;
  const solved=id==="result"||id==="resultZh";
  const two=solved?1:pair;
  return <Lines compact>
    <div className={s.inspection} role="img" aria-label={(two<.5?"米娅":"两位同学")+"检查"+(one<.5?"三盏灯":"一盏灯")}>
      <div>
        <UserRound strokeWidth={1.6} style={{transform:"translateX("+16*(1-two)+"px)"}}/>
        <UserRound strokeWidth={1.6} style={{opacity:two,transform:"translateY("+(-9*(1-two))+"px)"}}/>
      </div>
      <div className={s.bulbs}>
        {[0,1,2].map(i=><Lightbulb key={i} strokeWidth={1.5} style={{opacity:i===1?1:1-one}}/>)}
      </div>
    </div>
    {solved?<SentenceCore head="students" determiner="Two" verb="check" tail=" one light every day."
      focus={!b?"none":b===1?"subject":b<4?"pair":"verb"} draw={link}/>:<Line>
      <Part tone={id==="singleZh"&&b===2&&"focus"}>
        <Swap from="Mia" to="Two students" t={pair} space={room} mark={false}/>
      </Part>{" "}
      {id==="duty"?<span className={s.blank} style={{borderBottomColor:"rgb(112 122 116 / "+erase+")"}}>
        <span aria-hidden={erase>.5} style={{opacity:1-erase}}>checks</span>
      </span>:<Part tone={id==="singleZh"&&b===3&&"focus"}>checks</Part>}{" "}
      <Swap from="the lights" to="one light" t={one} mark={id==="tryZh"&&one>0}/>
      <Swap from="." to=" every day." t={daily} mark={false}/>
    </Line>}
  </Lines>;
}

export function Working({p,b}:TimeFrame){
  const {id}=p;
  const t=useBoardMotion(p,id==="lights",.22,1.35);
  if(["try","tryZh","single","singleZh","duty","result","resultZh"].includes(id))return <LightCheck p={p} b={b}/>;
  if(id==="spell")return <Ending p={p} stem="tr" remove="y" add="i" endings={["es"]} start={4.02}/>;
  if(id==="watch")return <Lines>
    <Line>check　→　check<Part tone={!b&&"focus"}>s</Part></Line>
    <Line hidden={!b}>watch　→　watch<Part tone={b===1&&"focus"}>es</Part></Line>
  </Lines>;
  if(!["light","lightZh","lights","cross"].includes(id))return <Examples p={p}/>;
  const show=id==="lights"||id==="cross";
  const extra=id==="lights"?t:Number(show);
  const name=id==="cross"&&b===1,verb=id==="cross"&&b===2;
  return <Lines compact>
    <div className={s.bulbs} role="img" aria-label={extra>.5?"三盏灯都能用":"一盏灯能用"}>
      {[0,1,2].map(i=><Lightbulb key={i} size={33} strokeWidth={1.5} style={{opacity:i===1?1:extra}}/>)}
    </div>
    <Line>The light work<Part tone={(id==="lightZh"||verb)&&"focus"}>s</Part>.</Line>
    <Line hidden={!show}>The light<Part tone={name&&"focus"}>s</Part> <Part tone={verb&&"focus"}>work</Part>.</Line>
  </Lines>;
}

export function PastPair({p,b}:TimeFrame){
  if(p.id==="be")return <Lines>
    <Line>The light <Part tone={b!==1&&"focus"}>was</Part> on.</Line>
    <Line>The lights <Part tone={b>=1&&"focus"}>were</Part> on.</Line>
  </Lines>;
  return <Examples p={p}/>;
}

export function WorkEnd({p,b}:TimeFrame){
  if(p.id!=="sum")return <Examples p={p}/>;
  return <Lines><SentenceCore head="lights" first="above the stage" verb="work" tail=" well."
    focus={!b?"none":b===1?"head":"pair"}/></Lines>;
}

export function Half({p,b}:TimeFrame){
  const {id}=p;
  const water=useBoardMotion(p,id==="water",.28,1.38);
  const taken=useBoardMotion(p,id==="bottles",.42,1.48);
  if(id==="compare")return <Lines>
    <Line>Half of the <Part tone={b===1&&"focus"}>water is</Part> gone.</Line>
    <Line>Half of the <Part tone={b===2&&"focus"}>bottles are</Part> gone.</Line>
  </Lines>;
  if(id==="bottles"||id==="bottlesZh")return <Examples p={p}>
    <StillLife label="四瓶中取走两瓶">
      {[-84,-28,28,84].map(x=>{
        const t=x<0?0:id==="bottles"?taken:1;
        return <g key={x} opacity={1-.84*t} transform={"translate("+x+" "+(-6*t)+")"}><Bottle/></g>;
      })}
    </StillLife>
  </Examples>;
  if(["start","water","waterZh","mass"].includes(id))return <Examples p={p}>
    <StillLife label={id==="start"?"一杯水":"一杯水用去一半"}>
      <Tumbler fill={id==="start"?1:id==="water"?1-.5*water:.5}/>
      {id!=="start"&&<path d="M-23 -51H23" stroke="#447f77" strokeDasharray="3 3"/>}
    </StillLife>
  </Examples>;
  return <Examples p={p}/>;
}

export function Seats({p}:TimeFrame){
  const {id}=p;
  const fill=useBoardMotion(p,id==="start",1.25,2.76);
  const tip=useBoardMotion(p,id==="equal",.65,1.28);
  if(!["start","fraction","fracZh","equal","pct","percZh"].includes(id))return <Examples p={p}/>;
  const stage=id==="start"?fill:1;
  const digits=id==="pct"||id==="percZh";
  return <Lines compact>
    <div className={s.four} role="img" aria-label="四组座位，三组坐满，一组空着">
      {[0,1,2,3].map(n=><span key={n} style={{opacity:stage*3>n?1:.4}}>
        <Armchair/><Armchair/>
      </span>)}
    </div>
    <div className={s.ratio} data-hold={id==="start"}>
      <Swap from="3 / 4" to="75%" t={id==="equal"?tip:Number(digits)}/>
    </div>
    <ExampleLine line={id==="equal"?"Three quarters　=　seventy-five percent":p.cues.find(c=>c.id===id)!.lines[0]}/>
  </Lines>;
}

function People({count,mode,focus=-1}:{count:number;mode:"each"|"all"|"plain";focus?:number}){
  return <div className={s.people} data-mode={mode} role="img" aria-label={(mode==="each"?"逐个看":mode==="all"?"一起看":"")+"共"+count+"人"}>
    {Array.from({length:count},(_,i)=><UserRound key={i} strokeWidth={1.45} data-lit={i===focus}/>)}
  </div>;
}
export function Volunteers({p,b}:TimeFrame){
  const {id}=p;
  if(id==="compare")return <Lines>
    <Line><Part tone={b===0&&"focus"}>A number of</Part> volunteers are here.</Line>
    <Line><Part tone={b===1&&"focus"}>The number of</Part> volunteers is twelve.</Line>
  </Lines>;
  if(id==="some"||id==="someZh")return <Examples p={p}><People count={5} mode="plain"/></Examples>;
  if(id==="total"||id==="totalZh")return <Examples p={p}>
    <div className={s.total}><People count={12} mode="all"/><span>12</span></div>
  </Examples>;
  return <Examples p={p}/>;
}
export function NumberEnd({p,b}:TimeFrame){
  if(p.id!=="sum")return <Examples p={p}/>;
  return <Lines>
    <Line>The number of boxes <Part tone={!b&&"focus"}>is</Part> ten.</Line>
    <Line>Half of the boxes <Part tone={b===1&&"focus"}>are</Part> open.</Line>
  </Lines>;
}

export function Everyone({p}:TimeFrame){
  const {id}=p;
  const scan=useBoardMotion(p,id==="everyZh"||id==="haveZh",1.83,3.2);
  if(id==="has")return <Ending p={p} stem="ha" remove="ve" endings={["s"]} start={3.86}/>;
  if(["start","all","allZh","every","everyZh","have","haveZh","many","manyZh"].includes(id))return <Examples p={p}>
    <People count={3} mode={["every","everyZh","have","haveZh"].includes(id)?"each":"all"} focus={scan?Math.floor(scan*3):-1}/>
  </Examples>;
  return <Examples p={p}/>;
}

export function Band({p}:TimeFrame){
  const {id}=p;
  const f=useBoardMotion(p,id==="shift",.84,2.52);
  if(id==="region")return <Lines>
    <ExampleLine line="The band is …"/>
    <ExampleLine line="The band are …"/>
  </Lines>;
  if(!["start","unit","unitZh","shift","members","membersZh","say","plain","plainZh"].includes(id))return <Examples p={p}/>;
  const t=id==="shift"?f:Number(!["start","unit","unitZh"].includes(id));
  return <Examples p={p}>
    <div className={s.band} role="img" aria-label={t>.5?"乐队里的三位成员":"一支乐队"}>
      <div className={s.ring} style={{opacity:1-t}}/>
      {[-1,0,1].map((x,i)=><div key={x} style={{transform:"translateX("+(x*16*t)+"px)"}}>
        <UserRound strokeWidth={1.5} size={31}/>
        <Music2 size={17} style={{opacity:t,transform:"translateY("+Math.sin(i*3+t*6)*6+"px)"}}/>
        <span style={{opacity:t}}/>
      </div>)}
    </div>
  </Examples>;
}
export function GroupEnd({p,b}:TimeFrame){
  if(p.id!=="sum")return <Examples p={p}/>;
  return <Lines>
    <Line><Part tone={!b&&"focus"}>Everyone is</Part> here.</Line>
    <Line>The band <Part tone={b===1&&"focus"}>members are</Part> here.</Line>
  </Lines>;
}
