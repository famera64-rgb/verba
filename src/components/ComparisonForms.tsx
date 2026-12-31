import {Examples,ExampleLine} from "./ExampleBoard";
import {SeatCount} from "./ComparisonScenes";
import {Line,Part,useBoardMotion} from "./StructureBoard";
import {Ending,AddWord,PlaceWord,type PlaceProps} from "./WordChange";
import {Lines,type TimeFrame} from "./TimeBoard";
import s from "./ComparisonForms.module.css";

export function ShortWords({p,b}:TimeFrame){
  switch(p.id){
    case "start": return <Ending p={p} stem="long" endings={["er","est"]} start={2.78}/>;
    case "long":case "zh": return <Lines>
      <Line>This rope is <Part tone={p.id==="zh"&&!b&&"focus"}>longer</Part> than mine.</Line>
      <Line hidden={p.id==="long"}>long<Part tone={b===1&&"focus"} note="比较级">er</Part>　·　long<Part tone={b===2&&"focus"} note="最高级">est</Part></Line>
    </Lines>;
    case "e":return <Ending p={p} stem="nice" endings={["r","st"]} start={2.62}/>;
    case "g":return <Ending p={p} stem="big" add="g" endings={["er","est"]} start={5.03}/>;
    case "contrast":return <Lines><Line>lo<Part tone={!b&&"focus"}>ng</Part>　→　longer</Line>
      <Line>big　→　big<Part tone={!b&&"reference"}>g</Part>er</Line>
      <span data-hold={!b} className={s.note}>w、x、y 结尾通常不双写</span></Lines>;
    case "hotZh": return <Lines><Line>It’s ho<Part tone="focus">tt</Part>er today than it was yesterday.</Line></Lines>;
    default:return <Examples p={p}/>;
  }
}

export function FinalY({p}:TimeFrame){
  if(p.id==="start")return <Lines><Line>hea<Part tone="reference">v</Part><Part tone="focus" note="词尾">y</Part></Line></Lines>;
  if(p.id==="change")return <Ending p={p} stem="heav" remove="y" add="i" endings={["er","est"]} start={2.68}/>;
  if(p.id==="easyZh")return <Ending p={p} stem="eas" remove="y" add="i" endings={["er","est"]} start={1.78}/>;
  return <Examples p={p}/>;
}

export function LongerWords({p,b}:TimeFrame){
  const {id}=p;
  const more=useBoardMotion(p,id==="more",.46,.78);
  const most=useBoardMotion(p,id==="most",.38,.74);
  if(["more","most","moreZh","mostZh"].includes(id)){
    const second=id==="most"||id==="mostZh";
    return <Lines>
      <Line>This bag is {id==="more"?<AddWord word="more" t={more}/>:<><Part tone={!second&&"focus"}>more</Part>{" "}</>}comfortable than mine.</Line>
      <Line hidden={!second}>This is the {id==="most"?<AddWord word="most" t={most}/>:<><Part tone={second&&"focus"}>most</Part>{" "}</>}comfortable bag.</Line>
    </Lines>;
  }
  if(id==="odd"||id==="bestZh")return <Lines label="原形　·　比较级　·　最高级">
    <div className={s.table} lang="en">
      {["good","better","best","bad","worse","worst"].map((x,i)=><span key={x}
        data-emphasis={id==="odd"?b>0&&Math.floor(i/3)===b-1:b===0?i===1||i===2:i>=3}>{x}</span>)}
    </div>
  </Lines>;
  return <Examples p={p}/>;
}

export function EnoughSide({p,b}:TimeFrame){
  const {id}=p;
  const chairs=useBoardMotion(p,id==="start",.63,1.54);
  if(id==="start"||id==="seats"||id==="n")return <Lines>
    <SeatCount seats={id==="start"?20+2*chairs:22} guests={22}/>
    <Line hidden={id==="start"}>We have <Part tone={id==="n"&&"focus"} note="在名词前">enough</Part> seats.</Line>
  </Lines>;
  if(id==="side")return <Lines>
    <Line>big <Part tone={!b&&"focus"} note="在形容词后">enough</Part></Line>
    <Line><Part tone={b>0&&"focus"} note="在名词前">enough</Part> seats</Line>
  </Lines>;
  if(id==="window"||id==="where")return <Lines>
    <Line>The room is <Part tone="reference" note="暖和">warm</Part>.</Line>
  </Lines>;
  return <Lines>
    <Line>The room is warm <Part tone={id==="warmZh"&&"focus"} note="在形容词后">enough</Part>.</Line>
    <Line hidden={id!=="compare"}>We have <Part tone={id==="compare"&&"focus"} note="在名词前">enough</Part> seats.</Line>
  </Lines>;
}

export function EnoughSlot(props:PlaceProps){
  return <PlaceWord {...props} chunks={["The room is","warm"]} word="enough" gloss="够" slots={[
    {after:1,value:"前面",description:"把 enough 放在 warm 前面"},
    {after:2,value:"后面",description:"把 enough 放在 warm 后面"}
  ]}/>;
}

export function EnoughEnd({p,b}:TimeFrame){
  if(p.id!=="sum")return <Examples p={p}/>;
  return <Examples p={p} rows={b<2?["The tea is so hot!",b?"The tea is *too hot* to drink.":"The tea is too hot to drink."]:
    ["*so* hot　·　*such* a hot day","cool enough　·　enough time"]}/>;
}

export function FrequencyEnd({p,b}:TimeFrame){
  const t=useBoardMotion(p,p.id==="sum",.22,1.08);
  if(p.id!=="sum"&&p.id!=="never")return <Examples p={p}/>;
  return <Lines><Line>I<span className={s.expand} style={{gridTemplateColumns:(.00001+.99999*t)+"fr"}}>
    <span aria-hidden={t>=.5} style={{opacity:Math.max(0,1-2*t)}}>’m</span>
    <span aria-hidden={t<.5} style={{opacity:Math.min(1,2*t)}}> <Part tone={b===1&&"reference"}>am</Part></span>
  </span>{" "}<Part tone={b>0&&"focus"} note={b>1?"本身已有否定意义":undefined}>never</Part> late.</Line></Lines>;
}

export function EqualityEnd({p,b}:TimeFrame){
  if(p.id==="bike"||p.id==="bikeZh")return <Lines>
    <Line>My bike is as fast as <Part tone={b===1&&"focus"}>your bike</Part>.</Line>
    <Line hidden={b<2}>My bike is as fast as <Part tone={b===2&&"focus"}>yours</Part>.</Line>
  </Lines>;
  if(p.id!=="sum")return <Examples p={p}/>;
  return <Lines>
    <Line><Part tone={b===1&&"reference"}>This ribbon</Part> is as <Part tone={b===2&&"focus"}>long</Part> as <Part tone={b===1&&"reference"}>that one</Part>.</Line>
    <span data-hold={b<3} className={s.note}>这里没有 not，两条丝带一样长。</span>
  </Lines>;
}

export function TwoViews({p,b}:TimeFrame){
  const {id,phase}=p;
  if(!phase&&["turn","one","oneZh","explain"].includes(id)){
    const next=id!=="turn";
    return <Lines>
      <Line>This hike was more tiring than <Part tone={!next&&"reference"}>the last one</Part>.</Line>
      <Line hidden={!next}>This hike was more <Part tone={id==="oneZh"&&"focus"}>tiring</Part> than <Part tone={id==="explain"&&"focus"} note="另一个评价">difficult</Part>.</Line>
    </Lines>;
  }
  if(phase===1&&["hold","sum"].includes(id))return <Lines>
    <ExampleLine line="The trip was more relaxing than the last one."/>
    <Line>The trip was more <Part tone={id==="sum"&&b===1&&"focus"}>relaxing</Part> than <Part tone={id==="sum"&&b!==1&&"focus"} note={b===2?"同一件事的另一面":undefined}>exciting</Part>.</Line>
  </Lines>;
  return <Examples p={p}/>;
}
