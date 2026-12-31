import {Part,useBoardMotion} from "./StructureBoard";
import {Lines,TextLine,timeBoard,type TimeFrame} from "./TimeBoard";
import {People,Replace,Scene,type Side} from "./PronounScenes";
import s from "./SixthBoard.module.css";

type Pick={value:string;choose:(answer:string)=>void;locked:boolean};
function Parcel(){
  return <svg viewBox="0 0 60 53" aria-hidden fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.65">
    <path d="m4 11 26-8 26 8v32l-26 7-26-7Z" fill="currentColor" fillOpacity=".06"/>
    <path d="m4 11 26 7 26-7M30 18v32" />
    <path d="m13 8 26 7v11l7-2V13L20 6" fill="currentColor" fillOpacity=".38" stroke="none"/>
    <path d="m10 34 9 2.4m-9 2 5 1.4" strokeLinecap="round"/>
  </svg>;
}

function Shelf({left=0,right=0,speaker,focus,pick,confirmed=false}:{
  left?:number;right?:number;speaker?:Side;focus?:Side;pick?:Pick;confirmed?:boolean
}){
  const option=(side:Side,amount:number)=>amount===1?(side==="left"?"远处的两个":"近处的两个"):(side==="left"?"左边":"右边");
  // Keep the speaker visible, but don't connect a speaker to a candidate
  // until it has been confirmed. Both ends sit on the same two column centres.
  const target=pick?(pick.locked?(pick.value===option("left",left)?"left":"right"):undefined):focus;
  const group=(side:Side,amount:number)=>{
    const word=option(side,amount);
    const selected=pick?.value===word;
    const items=<>
      <span style={{transform:"translateX("+(-amount*53)+"%)"}}><Parcel/></span>
      <span style={{opacity:amount,transform:"translate("+((1-amount)*32+53)+"%,"+(-32*(1-amount))+"%)"}}><Parcel/></span>
    </>;
    const label=(side==="left"?"左边":"右边")+(amount===1?"的两个盒子":"的盒子");
    return pick?<button type="button" className={s.parcels} data-chosen={selected?(pick.locked?"correct":"miss"):undefined}
      onClick={()=>pick.choose(word)} disabled={pick.locked} aria-label={label} aria-pressed={selected}>{items}</button>:
      <div className={s.parcels} data-lit={!!focus&&side===focus} role="img" aria-label={label}>{items}</div>;
  };
  return <div className={s.shelf}>
    <People speaker={speaker}/>
    <div className={s.pointing} data-confirmed={confirmed}>
      {speaker&&target&&<BoxPointer key={speaker+target} speaker={speaker} target={target}/>}
    </div>
    <div className={s.rail}>{group("left",left)}{group("right",right)}</div>
  </div>;
}

function BoxPointer({speaker,target}:{speaker:Side;target:Side}){
  const near=speaker===target;
  const end=near?50:250;
  // Keep the dash, line and tip in the same SVG coordinates as the shelf scales.
  return <svg viewBox="0 0 300 22" role="img"
    aria-label={(speaker==="left"?"Mia":"Ben")+" 指向"+(target==="left"?"左边":"右边")}
    fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
    <g transform={speaker==="left"?undefined:"translate(300 0) scale(-1 1)"}>
      <path pathLength="1" d={near?"M50 2V20":"M50 2 Q50 11 60 11 H240 Q250 11 250 20"}/>
      <path d={`M${end-3.5} 16.5 l3.5 3.5 3.5-3.5`}/>
    </g>
  </svg>;
}

export function PointAtBox({plural,sentence,gloss,...pick}:Pick&{plural:boolean;sentence:string;gloss:string}){
  return <Scene>
    <Shelf speaker="right" left={+plural} right={+plural} pick={pick}/>
    <div lang="en">{sentence}</div>
    <span className={s.note}>{plural?"点一组盒子":"点一个盒子"} · {gloss}</span>
  </Scene>;
}

function Place({p:{id},b}:TimeFrame){
  const compare=id==="stable";
  const example=id==="near"||id==="close";
  const far=id==="far"||id==="point";
  const turn=id==="ben"||id==="find"||id==="betterZh";
  const speaker=(id==="setup"||id==="shift")&&b===0?undefined:
    turn||id==="shift"||compare&&b!==1?"right":"left";
  const focus=id==="close"&&b>0?"left":
    (id==="point"&&b>0||id==="betterZh"||compare)?"right":undefined;
  return <Scene>
    <Shelf speaker={speaker} focus={focus} confirmed={id==="betterZh"||compare&&b===0}/>
    <div lang="en" data-show={example||far||turn||compare} data-light={far||compare&&b===1}>
      {turn||compare?<><Part tone={compare&&b===2&&"focus"}>This</Part> one is better.</>:
        <><Part tone={id==="close"&&b>0&&"focus"}>This</Part> box is heavy.</>}
    </div>
    <div lang="en" data-show={far||compare&&b>0} data-light={compare&&b!==1}>
      <Part tone={(id==="point"&&b>0||compare&&b===1)&&"focus"}>That</Part> box is light.
    </div>
  </Scene>;
}

function NumberChange({p,b}:TimeFrame){
  const {id}=p;
  const addRight=useBoardMotion(p,id==="stay",1.11,1.5);
  const addLeft=useBoardMotion(p,id==="other",.28,1.4);
  const change=useBoardMotion(p,id==="stay",4.58,1.28);
  if(["write","books","booksZh"].includes(id))return <Lines>
    <TextLine text={id==="write"?"___ books are new.":"These books are new."} focus={id==="booksZh"&&b>0&&"T"}/>
  </Lines>;
  const both=["those","otherZh"].includes(id);
  const far=id==="other"||both;
  const move=id==="stay"?change:1;
  return <Scene>
    <Shelf speaker="right" right={id==="stay"?addRight:1} left={both?1:addLeft}
      focus={id==="otherZh"&&b===1?"right":far?"left":"right"}/>
    <div lang="en" data-show={!far||both} data-light={far}>
      {far?<><Part tone={id==="otherZh"&&b===1&&"focus"}>These</Part> boxes are light.</>:"This box is light."}
    </div>
    <div lang="en" data-show={far?both:id!=="stay"||b>0}>
      {far?<><Part tone={id==="otherZh"&&b===2&&"focus"}>Those</Part> boxes are heavy.</>:<>
        <Part tone={id==="manyZh"&&b===1&&"focus"}><Replace from="This" to="These" at={move}/></Part>{" "}
        <Part tone={id==="manyZh"&&b===2&&"focus"}><Replace from="box" to="boxes" at={move}/></Part>{" "}
        <Part tone={id==="manyZh"&&b===3&&"focus"}><Replace from="is" to="are" at={move}/></Part> light.
      </>}
    </div>
  </Scene>;
}

function Point({p:{id},b}:TimeFrame){
  const question=id==="which";
  const help=id==="help"||id==="helpZh";
  const short=id==="short"||id==="shortZh";
  return <Scene>
    <Shelf left={1} right={1} speaker="right" focus={question?undefined:help?"left":"right"} confirmed={help}/>
    {help||question?<div lang="en">Can you carry <Part tone={id==="helpZh"&&b>0&&"focus"}>those</Part>?</div>:<>
      <div lang="en" data-show={id!=="carry"}>I can carry these <span className={s.removed} data-out={short||id==="omit"&&b>0}>boxes</span>.</div>
      <div lang="en" data-show={short}>I can carry <Part tone={id==="shortZh"&&b>0&&"focus"}>these</Part>.</div>
    </>}
  </Scene>;
}

function Pens({p:{id},b}:TimeFrame){
  if(id==="sum")return <Scene>
    <div className={s.distance}>
      <span/><span>一个</span><span>多个</span>
      <span>近处</span><span lang="en" data-lit>this</span><span lang="en">these</span>
      <span>远处</span><span lang="en">that</span><span lang="en" data-lit>those</span>
    </div>
    <div lang="en" data-show={b>0}>{b===2?"I can carry these.":"this pen · those pens"}</div>
  </Scene>;
  return <Scene>
    <span className={s.note}>近处 · 一支</span><div lang="en">{id==="prompt"?"___ pen":"this pen"}</div>
    <span className={s.note}>远处 · 几支</span><div lang="en">{id==="pens"?"those pens":"___ pens"}</div>
  </Scene>;
}

export const demonstrativeBoard=timeBoard({
  "0:setup":[4.77],"0:close":[1.57],"0:point":[1.48],"0:shift":[1.24],"0:stable":[1.9,3.49,6.7],
  "1:stay":[4.6],"1:manyZh":[3.43,4.48,5.43],"1:otherZh":[1.44,3.32],"1:booksZh":[1.12],
  "2:omit":[3.94],"2:shortZh":[2.11],"2:helpZh":[1.45],
  "3:sum":[5.76,7.95]
},[Place,NumberChange,Point,Pens],{
  "0:stable":[[1,1],[3,2]],"3:sum":[[1,1],[2,2]]
});
