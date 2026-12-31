import {Part} from "./StructureBoard";
import {timeBoard,Lines,ScriptLines,TextLine,type TimeFrame} from "./TimeBoard";
import {Served,StillLife,Tumbler} from "./NounScenes";
import s from "./FifthBoard.module.css";

function Cups(){
  return <StillLife label="还剩三个杯子"><Served count={3} spread={61}><Tumbler/></Served></StillLife>;
}

function FiveMinutes(){
  return <svg className={s.picture} viewBox="0 0 260 105" role="img" aria-label="离出发还有五分钟">
    <g transform="translate(76 51)">
      <circle r="36" fill="none" stroke="var(--rule)" strokeWidth="3"/>
      {Array.from({length:12},(_,i)=><path key={i} d="M0-30v4" stroke="var(--muted)" strokeWidth="1.4" transform={"rotate("+i*30+")"}/>)}
      <path d="M0 0V-36A36 36 0 0 1 18-31.18Z" fill="#9bdfb4"/>
      <path d="M0-35V0L17.5-30.31" stroke="var(--green)" strokeLinecap="round" strokeWidth="2.4" fill="none"/>
      <circle r="3" fill="var(--green)"/>
    </g>
    <text x="132" y="61" fontSize="32" fill="var(--green)" fontFamily="var(--font-reading)">5 min</text>
  </svg>;
}

function AmountLine({amount,noun,positive,mark,hidden=false}:{
  amount:string;noun:string;positive:boolean;mark?:string|false;hidden?:boolean;
}){
  return <div className={s.sentence} data-hold={hidden} lang="en">We have{" "}
    <Part tone={mark==="amount"&&"focus"}>
      {positive&&<><span data-emphasis={mark==="a"}>a</span>{" "}</>}
      <span data-emphasis={mark==="word"}>{amount}</span>
    </Part>{" "}<span data-emphasis={mark==="noun"}>{noun}</span> left.</div>;
}

// No objects appear or disappear when the speaker changes their mind.
function Contrast({p,b}:TimeFrame){
  const {id}=p;
  if(id==="pencils"||id==="water")return <ScriptLines p={p}/>;
  if(id==="answer"||id==="comfort")return <Lines>
    <TextLine text="We have a few pencils left." focus={id==="comfort"&&"a few"} note="还有几支"/>
  </Lines>;
  if(["waterLine","care","casual","same"].includes(id))return <Lines label={id==="same"?"两句都在提醒大家，水不多了":"　"}>
    <TextLine text="We have little water left." focus={id==="care"&&"little"}/>
    <TextLine text="We don’t have much water." hidden={id==="waterLine"||id==="care"} focus={id==="same"&&"don’t have much"}/>
  </Lines>;
  const count=p.phase===0;
  const before=id==="last"||id==="clock";
  const both=["few","notice","point","rush","late"].includes(id);
  const positive=id==="yes"||id==="point"&&b===0;
  const negative=id==="notice"&&b===0||id==="point"&&b===1;
  const less=id==="late",photo=id==="photo";
  const unit={amount:count?"few":"little",noun:count?"cups":"time"};
  const note=id==="crowd"?"来的人多了":id==="hurry"?"行李还没收好":id==="point"?(b===0?"还有几个":b===1?"所剩无几":"同样三个杯子，期待不同"):
    id==="notice"&&b===2?"数量变了吗？":photo&&b?"还有一点时间":less?(b===2?"时间按不可数来用":"时间紧了"):"　";
  return <div className={s.figure}>
    {count?<Cups/>:<FiveMinutes/>}
    <div className={s.gloss}>{note}</div>
    <AmountLine {...unit} positive hidden={before} mark={positive?"amount":id==="notice"&&b===1?"a":photo?(b?"a":"word"):less&&b===2&&"noun"}/>
    <AmountLine {...unit} positive={false} hidden={!both} mark={negative?"amount":less&&(b===0?"amount":b===1?"word":"noun")}/>
  </div>;
}

function Enough({p,b}:TimeFrame){
  const {id}=p;
  if(["prompt","enough"].includes(id))return <ScriptLines p={p}/>;
  if(["warn","hope","sum"].includes(id)){
    const sum=id==="sum";
    return <div className={s.figure}>
      <AmountLine amount="few" noun="cups" positive={false} mark={sum&&(b===1?"noun":b===3?"amount":false)}/>
      <AmountLine amount="little" noun="time" hidden={id==="warn"} positive mark={sum&&(b===1?"noun":b===2?"a":false)}/>
      <div className={s.gloss}>{sum&&b===2?"还有一点":sum&&b===3?"所剩无几":"　"}</div>
    </div>;
  }
  const bound=id==="bound";
  return <div className={s.figure}><Cups/>
    <TextLine text="We have a few cups left." hidden={id==="look"} focus={bound&&b===0&&"a few"}/>
    {bound&&b>=2?<TextLine text="We have few cups left." focus="few"/>:
      <TextLine text="We need ten." hidden={id==="look"||id==="pair"} focus={bound&&b===1&&"ten"}/>}
    <div className={s.gloss}>{bound?(b===0?"还有几个":b===1?"还不够十个":"很少，也可能还有"):"　"}</div>
  </div>;
}

export const smallAmountBoard=timeBoard({
  "0:notice":[4.18,6.59],"0:point":[2.72,5.84],
  "1:photo":[5.26],"1:late":[1.81,4.84],
  "2:bound":[3.06,6.16],"2:sum":[3.24,7.03,10.32]
},[Contrast,Contrast,Enough],{
  "0:notice":[[1,2]],"0:point":[[2,2]],"1:photo":[[1,2]],"1:late":[[2,2]],
  "2:bound":[[2,3]],"2:sum":[[1,2],[2,3],[3,4]]
});
