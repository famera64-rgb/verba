import {Bike,BusFront} from "lucide-react";
import {Bag} from "./ComparisonScenes";
import {People} from "./PronounScenes";
import {Examples,ExampleLine} from "./ExampleBoard";
import {Line,Part,useBoardMotion} from "./StructureBoard";
import {AddWord,Ending,MoveAcross} from "./WordChange";
import {Lines,type TimeFrame} from "./TimeBoard";
import s from "./DescriptionScenes.module.css";

export function Identify({p}:TimeFrame){
  if(!["start","pick","point","state","stateZh","link"].includes(p.id))return <Examples p={p}/>;
  const focus=p.id==="point"||p.id==="stateZh";
  const second=["state","stateZh","link"].includes(p.id);
  return <Lines>
    <div className={s.bags} role="img" aria-label="三个包，蓝包在中间">
      {[1,0,2].map(i=><span key={i} data-keep={i===0||!focus}><Bag color={i}/><span className={s.name}>{["蓝色","绿色","橙色"][i]}</span></span>)}
    </div>
    <ExampleLine hidden={p.id==="start"} line={p.id==="point"?"I need the *blue* bag.":"I need the blue bag."}/>
    <ExampleLine hidden={!second} line={p.id==="stateZh"?"The bag is *blue*.":p.id==="link"?"The *bag* is blue.":"The bag is blue."}/>
    {p.id==="start"&&<span className={s.hook}>哪一只包？</span>}
  </Lines>;
}

export function AdjectiveOrder({p,b}:TimeFrame){
  const {id}=p;
  const size=useBoardMotion(p,id==="size",.42,.74);
  const lovely=useBoardMotion(p,id==="nice",.4,.78);
  if(["cup","cupZh","contrast","choose"].includes(id))return <Examples p={p}/>;
  const prefix=id==="nice"?lovely:Number(["order","limit"].includes(id));
  const small=id==="size"?size:Number(id!=="start");
  const full=id==="order"||id==="limit";
  return <Lines>
    <div className={s.bags} aria-label="大蓝包和小蓝包" role="img">
      <span data-keep={!small}><Bag/></span><span className={s.small}><Bag/></span>
    </div>
    <div lang="en" className={s.order}>a {full?<Part tone={b===0&&id==="order"&&"focus"} note="评价">lovely</Part>:<AddWord word="lovely" t={prefix}/>}
      {full?" ":null}{id==="size"?<AddWord word="small" t={small}/>:small?<><Part tone={(id==="sizeZh"||id==="order"&&b===1)&&"focus"} note="大小">small</Part>{" "}</>:null}
      <Part tone={id==="order"&&b===2&&"focus"} note="颜色">blue</Part> bag</div>
    <span className={s.key} data-hold={id!=="limit"}>评价　·　大小　·　颜色</span>
  </Lines>;
}

export function DescriptionSummary({p,b}:TimeFrame){
  if(p.id!=="sum")return <Examples p={p}/>;
  return <Examples p={p} rows={b?["A small red car.","The car looks *new*."]:["A *small red* car.","The car looks new."]}/>;
}

export function Reaction({p,b}:TimeFrame){
  const {phase,id}=p;
  const travel=useBoardMotion(p,id==="start",.85,1.64);
  const first=phase===0;
  if(!(first?["start","movie","movieZh","mia","miaZh","rule"]:["start","speaker","why","switch"]).includes(id))return <Examples p={p}/>;
  const switchRole=id==="switch"&&b>0;
  const watching=first||switchRole;
  const second=["mia","miaZh","rule","switch"].includes(id);
  const source=["movieZh","why"].includes(id)||id==="rule"&&b===1;
  const hasFeeling=id==="miaZh"||id==="rule"&&b>=2||switchRole;
  return <Lines>
    <People direction={id==="start"?travel:1} caption="让人无聊" left={watching?"Movie":"Mia"} right={watching?"Mia":"Guests"} focus={source?"left":hasFeeling?"right":undefined}/>
    <Line hidden={id==="start"}>{first?"The movie":"Mia"} is bor<Part tone={source&&"focus"}>ing</Part>.</Line>
    <Line hidden={!second}>Mia is bor<Part tone={hasFeeling&&"focus"}>ed</Part>.</Line>
    {id==="start"&&<span className={s.hook}>{first?"在电影院":"米娅讲笑话"}</span>}
  </Lines>;
}
export function FeelingWords({p}:TimeFrame){
  const d=useBoardMotion(p,p.id==="e",2.7,.84);
  const omit=useBoardMotion(p,p.id==="e",6.77,.55);
  const ing=useBoardMotion(p,p.id==="e",7.38,.79);
  if(p.id==="spell")return <Ending p={p} stem="interest" endings={["ed","ing"]} start={.6}/>;
  if(p.id==="e")return <Lines>
    <Line>bor<Part tone="reference">e</Part></Line>
    <div className={s.double} lang="en">
      <span>bore<span style={{opacity:d}} data-emphasis={p.elapsed<4.1}>d</span></span>
      <span data-hold={p.elapsed<4.1}>bor<span className={s.cut} data-delete={p.elapsed>=5.55}
        style={{opacity:1-omit,maxWidth:(.52*(1-omit))+"em"}}>e</span><span className={s.ending} style={{opacity:ing,transform:"translateY("+(.7*(1-ing))+"em)"}}>ing</span></span>
    </div>
  </Lines>;
  return <Examples p={p}/>;
}
export function FeelingEnd({p,b}:TimeFrame){
  if(p.id!=="sum")return <Examples p={p}/>;
  return <Examples p={p} rows={[b===1?"The story is *interesting*.":"The story is interesting.",!b?"I’m *interested* in the story.":"I’m interested in the story."]}/>;
}

export function Frequency({p,b}:TimeFrame){
  const {id}=p;
  const progress=useBoardMotion(p,id==="start",.6,2.28);
  if(id==="brings"||id==="end")return <Lines>
    <Line>He <Part tone={b===1&&"focus"}>always</Part> bring<Part tone={b===2&&"focus"}>s</Part> lunch.</Line>
  </Lines>;
  if(id==="rate")return <Lines label="从不　→　总是">
    <div className={s.rate} lang="en">{["never","sometimes","often","usually","always"].map((word,i)=>
      <span key={word} data-emphasis={b===0?i===0||i===4:i>0&&i<4}>{word}</span>)}</div>
  </Lines>;
  if(!["start","ride","rideZh","spot"].includes(id))return <Examples p={p}/>;
  return <Lines>
    <div className={s.week} role="img" aria-label="周一、二、四、五骑车，周三坐公交">
      {["一","二","三","四","五"].map((day,i)=><div key={i}><span>周{day}</span>
        <span style={{opacity:id==="start"?Math.min(1,Math.max(0,progress*6-i)):1}}>
          {i===2?<BusFront strokeWidth={1.5}/>:<Bike strokeWidth={1.5}/>}
        </span>
      </div>)}
    </div>
    <ExampleLine hidden={id==="start"} line={id==="ride"?"Mia often rides her bike to school.":"Mia *often* rides her bike to school."}/>
  </Lines>;
}
export function MidPosition({p}:TimeFrame){
  const {id}=p;
  const t=useBoardMotion(p,id==="early"||id==="can",.43,.74);
  if(id==="early"||id==="can")return <Lines><Line>Mia {id==="early"?"is":"can"} <AddWord t={t} word="usually"/>{id==="can"?"come ":""}early.</Line></Lines>;
  return <Examples p={p}/>;
}
export function Manner({p}:TimeFrame){
  const {id}=p;
  const t=useBoardMotion(p,id==="front",.05,1.67);
  if(id==="front"||id==="unit"||id==="two")return <Lines>
    <MoveAcross left="I" word="quietly" group="closed the door" right="." progress={id==="unit"?1:id==="front"?1-t:0} focus={id!=="unit"}/>
    <ExampleLine hidden={id!=="two"} line="I closed the door quietly."/>
  </Lines>;
  return <Examples p={p}/>;
}
export function MannerForms({p}:TimeFrame){
  if(p.id==="start")return <Ending p={p} stem="quiet" endings={["ly"]} start={2.1}/>;
  if(p.id==="change")return <Ending p={p} stem="eas" remove="y" add="i" endings={["ly"]} start={3.3}/>;
  return <Examples p={p}/>;
}
export function PlaceTime({p,b}:TimeFrame){
  const t=useBoardMotion(p,p.id==="how",.72,.87);
  if(p.id==="how"||p.id==="ex")return <Lines><Line>The kids played {p.id==="how"?<AddWord word="happily" t={t}/>:<><Part tone={b===1&&"focus"} note="方式">happily</Part>{" "}</>}
    <Part tone={b===2&&"focus"} note="地点">outside</Part>{" "}<Part tone={b===3&&"focus"} note="时间">yesterday</Part>.</Line></Lines>;
  if(p.id==="where")return <Lines><Line>The kids played <Part tone={b===1&&"focus"} note="地点">outside</Part>{" "}<Part tone={b===2&&"focus"} note="时间">yesterday</Part>.</Line></Lines>;
  if(["practice","shift","y","yZh"].includes(p.id))return <Lines>
    <Line>They practiced indoors <Part tone={p.id==="shift"&&b===1&&"focus"}>yesterday</Part>.</Line>
    <Line hidden={p.id==="practice"||p.id==="shift"&&b<2}><Part tone={(p.id!=="shift"||b===2)&&"focus"}>Yesterday</Part>, they practiced indoors.</Line>
  </Lines>;
  return <Examples p={p}/>;
}
export function MannerEnd({p,b}:TimeFrame){
  if(p.id!=="sum")return <Examples p={p}/>;
  return <Lines><Line>He walked <Part tone={b===2&&"focus"}>very</Part>{" "}<Part tone={b===1&&"focus"}>slowly</Part>.</Line></Lines>;
}
