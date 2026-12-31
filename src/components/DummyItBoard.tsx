import {Backpack,CloudRain,MapPin} from "lucide-react";
import {Part,useBoardMotion} from "./StructureBoard";
import {ScriptLines,timeBoard,type TimeFrame} from "./TimeBoard";
import {Scene,Replace} from "./PronounScenes";
import s from "./DummyItBoard.module.css";

function Clock({hour}:{hour:6|7}){
  return <svg viewBox="0 0 60 60" fill="none" strokeLinecap="round" stroke="currentColor"
    role="img" aria-label={hour===6?"六点":"七点"}>
    <circle cx="30" cy="30" r="26" strokeWidth="2"/>
    {Array.from({length:12},(_,n)=><path key={n} d={n%3===0?"M30 7v4":"M30 7v1.5"}
      transform={"rotate("+n*30+" 30 30)"} strokeWidth={n%3===0?1.8:1.2}/>)}
    <circle cx="30" cy="30" r="2.15" fill="currentColor"/>
    <path d="M30 14v16" strokeWidth="2.2"/>
    <path d="M30 30v13" strokeWidth="3.6" transform={hour===7?"rotate(30 30 30)":undefined}/>
  </svg>;
}

function ClockAndBag({p,b}:TimeFrame){
  const {id}=p;
  const replace=useBoardMotion(p,id==="placeZh",4.33,1.3);
  if(id==="time")return <ScriptLines p={p}/>;
  const seven=id==="seven"||id==="timeZh";
  const six=["clock","clockZh","subject"].includes(id);
  const focus=id==="subject"&&b>0;
  return <Scene>
    <div className={s.symbols}>
      {!seven&&<Backpack data-light={six} aria-label="我的包" strokeWidth={1.35}/>}
      {(six||seven)&&<Clock hour={seven?7:6}/>}
    </div>
    {!seven&&<div lang="en" data-show={id!=="bag"} data-light={six}>
      <span className={s.change} data-lit={id==="placeZh"&&b>0||id==="clockZh"&&b===2?true:undefined}>
        <Replace from="It’s" to="My bag is" at={six?1:replace}/>
      </span> at the front desk.
    </div>}
    {id==="bag"&&<span className={s.label}>我的包呢？</span>}
    <div lang="en" data-show={six||seven}>
      <Part tone={(focus||id==="clockZh"&&b===1||id==="timeZh"&&b>0)&&"focus"}
        note={focus&&b===2?"虚主语":undefined}>It</Part>’s{" "}
      <Part tone={id==="clockZh"&&b===3&&"focus"}>{seven?"seven":"six"} o’clock</Part>.
    </div>
  </Scene>;
}

function Rain({p,b}:TimeFrame){
  const {id}=p;
  const lift=useBoardMotion(p,id==="rainZh",3.12,1.55);
  const rain=id==="rain"||id==="rainZh";
  const point=id==="itWet"||id==="ref"||id==="wetAgain";
  const wet=!rain&&id!=="window";
  const remove=id==="rainZh"?lift:0;
  return <Scene>
    <div className={s.symbols}>
      <CloudRain aria-label="下雨" data-show={id!=="window"||b>0} data-light={wet} strokeWidth={1.25}/>
      <Backpack aria-label="包" aria-hidden={remove>=1} strokeWidth={1.35} data-light={!wet}
        style={{opacity:1-remove,transform:"translateY("+(-remove*26)+"%)"}}/>
    </div>
    <div lang="en" data-show={id!=="window"} data-light={wet}>
      {wet?<><Part tone={id==="wetAgain"&&b===1&&"focus"}>My bag</Part> is wet.</>:
        <><Part tone={id==="rainZh"&&b>0&&"focus"}>It</Part>’s raining.</>}
    </div>
    <div lang="en" data-show={point}><Part tone={id==="wetAgain"&&b===0&&"focus"}>It</Part>’s still wet.</div>
  </Scene>;
}

function Road({p,b}:TimeFrame){
  const {id}=p;
  const length=useBoardMotion(p,id==="route",2.35,1.97);
  const park=id==="km"||id==="park"||id==="kmZh";
  const contract=useBoardMotion(p,id==="kmZh",4.86,1.17);
  const reveal=useBoardMotion(p,id==="km",.75,1.19);
  const scale=id==="route"?length:id==="km"?reveal:1;
  const label=id!=="route"&&(id!=="km"||b>0);
  return <Scene>
    <div className={s.map} data-short={park} role="img" aria-label={park?"这里到公园":"这里到车站"}>
      <span><MapPin/>这里</span>
      <div style={{transform:"scaleX("+scale+")"}}/>
      <span data-show={label} className={s.length}>{park?"1 km":"2 km"}</span>
      <span><MapPin/>{park?"公园":"车站"}</span>
    </div>
    <div lang="en" data-show={id!=="route"&&id!=="km"}>
      {!park?<><Part tone={id==="farZh"&&b===1&&"focus"}>It</Part>’s{" "}
        <Part tone={id==="farZh"&&b===2&&"focus"}>two kilometers</Part> from here to the station.</>:
        <><span data-lit={id==="kmZh"&&b>0?true:undefined} className={s.change}>
          <Replace from="It is" to="It’s" at={contract}/>
        </span> one kilometer to the park.</>}
    </div>
  </Scene>;
}

function ItSummary({b}:TimeFrame){
  return <Scene>
    <div className={s.summary}>
      {["It’s still wet.","It’s six o’clock.","It’s raining.","It’s two kilometers to the station."].map((example,i)=>
        <div key={example} data-show={i===0||b>=2} data-lit={b===1&&i===0||b===2&&i>0?true:undefined}>
          <span>{b>0?["指包","时间","天气","距离"][i]:""}</span><span lang="en">{example}</span>
        </div>)}
    </div>
  </Scene>;
}

export const dummyItBoard=timeBoard({
  "0:placeZh":[1.55],"0:clockZh":[1.18,3.42,5.69],"0:subject":[3.17,7.85],"0:timeZh":[1.36],
  "1:window":[1.97],"1:rainZh":[1.04],"1:wetAgain":[1.36,2.57],
  "2:farZh":[2.12,5.18],"2:km":[2.39],"2:kmZh":[1.65,4.01],"3:sum":[3.22,7.11,12.64]
},[ClockAndBag,Rain,Road,ItSummary],{
  "0:clockZh":[[2,2]],"0:subject":[[1,1]],"2:farZh":[[2,2]],"2:kmZh":[[2,2]],"3:sum":[[2,2],[3,3]]
});
