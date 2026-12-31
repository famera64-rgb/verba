import {formTiming} from "./FormBoard";
import {Line,Part,type StructureProps} from "./StructureBoard";
import {BusStop} from "./TimeScenes";
import {TimeLens} from "./TimeLens";
import common from "./PredicateBoard.module.css";
import s from "./TimeLesson.module.css";

export const timing=formTiming({
  "0:dots":[3.4],"0:simple":[.92,3.76],"0:zoom":[3.17,7.54],"0:detail":[3.32],"0:compare":[1.77,3.54],
  "0:walkZh":[1.02],"1:usual":[1.26],"1:limit":[2.96,5.96,7.42],"1:temporary":[2.82],
  "1:scope":[1.8],"2:owns":[1.54],"2:state":[1.48],"2:eating":[1.83,4.31],
  "2:action":[1.18],"2:now":[1.18,3.47],"2:dogZh":[.93],"3:firstZh":[.75],
  "3:secondZh":[1.04],"3:method":[2.5,5.25,10.2]
});
type Frame={p:StructureProps;b:number};

function BusRide({p,b}:Frame){
  const {id}=p;
  if(id==="walk"||id==="walkLine"||id==="walkZh")return <Line>Sam <Part tone={id==="walkZh"&&b>0&&"focus"} note="习惯">walks</Part> to school.</Line>;
  const question=id==="question",zoom=id==="zoom",detail=id==="detail",both=id==="compare";
  const showTrip=id==="trip"||detail||both;
  const usual=(id==="simple"||both)&&b===1;
  const current=detail&&b>0||both&&b===2;
  return <div className={s.ride}>
    <BusStop clock={p} mode="road"/>
    <div className={s.pair}>
      {question?<span className={s.ask}>米娅平常怎么上学？</span>:
        <Line>Mia <Part tone={usual?"focus":current&&"reference"} note="习惯">take<span data-current={id==="simple"&&b===2}>s</span></Part> the bus to school.</Line>}
      {zoom?<span className={s.ask} aria-hidden={!b}>米娅这会儿在干什么？</span>:
        <Line hidden={!showTrip}>Mia <Part tone={current?"focus":both&&b===1&&"reference"} note="这一次">is taking</Part> the bus to school.</Line>}
    </div>
    <div className={s.trackSlot} aria-hidden={both&&b>0} data-single={!showTrip&&!(zoom&&b)}>
      {!question&&id!=="habit"&&<TimeLens clock={p} mode={zoom?"zoom":showTrip?"trip":"habit"} settled={id==="simple"}/>}
    </div>
  </div>;
}

function Temporary({p,b}:Frame){
  const {id}=p;
  if(["home","stay","scope"].includes(id))return <Line><Part tone={id==="scope"&&!!b&&"focus"} note="临时">I’m studying</Part> at home.</Line>;
  const limit=id==="limit",temporary=id==="temporary",show=limit||temporary||id==="week";
  return <div className={s.stack}>
    <div className={s.context} lang="zh">平常骑车上学 <span>·</span> 这周自行车送修</div>
    <Line hidden={id==="change"}>I <Part tone={id==="usual"&&!!b&&"focus"} note="平常">ride</Part> my bike to school.</Line>
    <Line hidden={!show}><Part tone={temporary&&!!b&&"focus"} note="暂时">I’m taking</Part> the bus{" "}
      <Part tone={limit&&b===1?"focus":limit&&b>=2&&"reference"} note="每天">every day</Part>{" "}
      <Part tone={limit&&b>=2?"focus":temporary&&"reference"} note="这周">this week</Part>.</Line>
    <div className={s.trackSlot}>{(limit||temporary)&&<TimeLens clock={p} mode={limit&&b<2?"repeat":"week"} settled={temporary}/>}</div>
  </div>;
}

function Meanings({p:{id},b}:Frame){
  if(id==="back")return <span className={s.ask}>同一个动词，两种意思</span>;
  if(["meaning","dog","dogZh"].includes(id))return <Line>He <Part tone={id==="dogZh"&&b>0&&"focus"} note="拥有">{id==="meaning"?"___":"has"}</Part> a dog.</Line>;
  if(id==="knowing")return <span className={s.ask}>我现在明白了。</span>;
  if(id==="get"||id==="now")return <Line>I <Part tone={b===1?"focus":b===2&&"reference"} note="状态">understand</Part>{" "}
    <Part tone={b===2&&"focus"} note="现在">now</Part>.</Line>;
  const lower=["lunch","eating","action"].includes(id);
  const owns=id==="owns"&&!!b||id==="state";
  const meal=id==="eating"&&b===2||id==="action";
  return <div className={s.stack}>
    <div className={s.lemma} lang="en" aria-hidden={!owns&&!lower}>have <span lang="zh">原形</span></div>
    <Line>Mia <Part tone={owns?"focus":lower&&"reference"} note={id==="state"&&b?"状态":"拥有"}>has</Part> a bike.</Line>
    <Line hidden={!lower}>Mia <Part tone={meal?"focus":false} note={id==="action"&&b?"正在做的动作":"吃午饭"}>
      <span data-current={id==="eating"&&b===1}>is having</span> lunch</Part>.</Line>
  </div>;
}

function Call({p:{id},b}:Frame){
  const list=id==="method";
  const two=id==="two"||id==="second"||id==="secondZh";
  const prompt=id==="phone"||id==="one"||id==="two";
  if(list)return <div className={s.stack}>
    <Line>I <Part tone={b===1?"focus":b>1&&"reference"} note="习惯">walk</Part> to school.</Line>
    <Line><Part tone={b===2?"focus":b===3&&"reference"} note="正在做">I’m walking</Part> to school.</Line>
    <Line hidden={b<3}>I <Part tone={b===3&&"focus"} note="状态">understand</Part> now.</Line>
  </div>;
  return <div className={s.stack}>
    <div className={s.ask}>{id==="phone"?"两通电话":two?"你现在在做什么？":"你平常怎么上学？"}</div>
    {prompt?<span className={s.word} lang="en">walk to school</span>:two?
      <Line><Part tone={!!b&&"focus"} note="这一次">I’m walking</Part> to school.</Line>:
      <Line>I <Part tone={!!b&&"focus"} note="习惯">walk</Part> to school.</Line>}
  </div>;
}

export default function ViewpointBoard(p:StructureProps){
  const Stage=[BusRide,Temporary,Meanings,Call][p.phase];
  return <div className={common.board+" "+s.lesson} data-playing={p.playing}><Stage p={p} b={timing.beat(p.phase,p.id,p.elapsed)}/></div>;
}
