import {useBoardMotion} from "./StructureBoard";
import {ExampleLine,Examples} from "./ExampleBoard";
import {Lines,type TimeFrame} from "./TimeBoard";
import s from "./ComparisonScenes.module.css";

const bags=["蓝包","绿包","橙包"];
export function Bag({color=0}:{color?:number}){
  return <svg aria-hidden viewBox="0 0 48 54" className={s.bag} data-ink={color} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
    <path d="M18 10V7C18 1 30 1 30 7V10M10 21C3 18 2 42 9 44M38 21C45 18 46 42 39 44"/>
    <path d="M8 43V23A16 15 0 0 1 40 23V43Q40 50 34 50H14Q8 50 8 43Z" fill="currentColor" fillOpacity=".13"/>
    <path d="M14 44V34Q14 29 19 29H29Q34 29 34 34V44ZM14 35H34M29 36V39M20 18H28" fill="currentColor" fillOpacity=".19"/>
  </svg>;
}

// A third item can join without rescaling the two existing bars. When the
// teacher changes *what* is measured, keep the objects and their order fixed.
type MeterProps={
  amounts:number[];unit:"kg"|"km"|"¥";reveal?:number;focus?:number;limit:number;
  pick?:{value:string;choose:(v:string)=>void;locked:boolean};
};
export function Meter({amounts,unit,reveal=1,focus=-1,limit,pick}:MeterProps){
  return <div className={s.meter} role={pick?"group":"img"} data-pick={!!pick}
    aria-label={pick?"按重量选择背包":amounts.map((n,i)=>i===2&&reveal===0?"":(unit==="km"?["蓝线","绿线","橙线"][i]:bags[i])+n+(unit==="¥"?"元":unit)).filter(Boolean).join("，")}>
    {amounts.map((amount,i)=>{
      const progress=i===2?reveal:1;
      const line=<>{unit==="km"?<span className={s.route}>{["蓝线","绿线","橙线"][i]}</span>:<span className={s.pack}><Bag color={i}/>{bags[i]}</span>}
        <span className={s.rail}><span data-ink={i} style={{width:(amount/limit*100)+"%",transform:"scaleX("+progress+")"}}/></span>
        <span className={s.amount}>{unit==="¥"?"¥"+amount:amount+" "+unit}</span></>;
      return pick?<button type="button" className={s.row} key={i} aria-label={bags[i]+" "+amount+" 公斤"} disabled={pick.locked}
        data-emphasis={pick.locked&&pick.value===bags[i]} aria-pressed={pick.value===bags[i]} onClick={()=>pick.choose(bags[i])}>{line}</button>:
        <div className={s.row} key={i} style={{opacity:Math.min(1,progress*3)}} data-emphasis={focus===i}>{line}</div>;
    })}
  </div>;
}
export function WeightLesson({p,b}:TimeFrame){
  const {id}=p;
  const third=useBoardMotion(p,id==="third",.94,1.5);
  const reveal=id==="third"?third:Number(["keep","high","highZh","the"].includes(id));
  if(id==="choose")return <Examples p={p}/>;
  const next=id==="high"||id==="highZh"||id==="the";
  const focus=id==="zh"?1:id==="than"?0:next?2:-1;
  return <Lines>
    <Meter unit="kg" amounts={[2,4,5]} limit={5} reveal={reveal} focus={focus}/>
    <ExampleLine hidden={id==="start"} line={id==="zh"?"The green bag is *heavier* than the blue one.":
      id==="than"?"The green bag is heavier *than* the blue one.":"The green bag is heavier than the blue one."}/>
    <div className={s.after} data-hold={!next} aria-hidden={!next}>
      <ExampleLine line={id==="highZh"?"The orange bag is the *heaviest* of the three.":
        id==="the"&&b>0?"The orange bag is *the heaviest* of the three.":"The orange bag is the heaviest of the three."}/>
    </div>
  </Lines>;
}
export function Routes({p,b}:TimeFrame){
  const {id}=p;
  return <Lines>
    <Meter unit="km" amounts={[2,4,5]} limit={5} focus={id==="one"?1:id==="two"?2:-1}/>
    <ExampleLine line={id==="hold"?"The green route is ___ than the blue one.":id==="sum"&&!b?"The green route is *longer* than the blue one.":"The green route is longer than the blue one."}/>
    <ExampleLine line={id==="hold"||id==="one"?"The orange route is the ___.":id==="sum"&&b?"The orange route is the *longest*.":"The orange route is the longest."}/>
  </Lines>;
}

// Withhold the matching property until the learner has read both labels.
export function PriceTags({show}:{show?:"price"|"weight"}){
  return <div className={s.tags} role="img" aria-label="蓝包 2 公斤，100 元。橙包 3 公斤，100 元">
    {[0,2].map(i=><div key={i} aria-hidden>
      <Bag color={i}/><span>{bags[i]}</span>
      <span data-emphasis={show==="weight"}>{i===0?2:3} kg</span>
      <span data-emphasis={show==="price"}>¥100</span>
    </div>)}
  </div>;
}
export function EqualBags({p,b}:TimeFrame){
  const {phase,id}=p;
  const price=phase===1||id==="price";
  if(["swap","check","samePrice","confirm"].includes(id)){
    const line=p.cues.find(c=>c.id===id)!.lines[0];
    return <Lines>
      <PriceTags show={id!=="confirm"?undefined:b===0?"price":b===1?"weight":undefined}/>
      {id!=="swap"&&<ExampleLine line={id==="confirm"&&b!==2?line.replaceAll("*",""):line}/>}
    </Lines>;
  }
  if(["new","roads","roadsZh"].includes(id))return <Examples p={p}/>;
  const weight=id==="start"||id==="price"||id==="return";
  return <Lines>
    <Meter unit={price?"¥":"kg"} amounts={price?[100,80]:[2,2]} limit={price?100:2.5} focus={id==="orient"?1:-1}/>
    {weight?<ExampleLine line={price?"蓝包 100 元　·　绿包 80 元":"2 kg = 2 kg"}/>:<ExampleLine line={p.cues.find(c=>c.id===id)!.lines[0]}/>}
  </Lines>;
}

export function SeatCount({seats,guests}:{seats:number;guests:number}){
  // Keep the same two rows while the last pair of chairs is brought in.
  const columns=Math.ceil(Math.max(seats,guests)/2);
  return <div className={s.room} role="img" aria-label={"报名 "+guests+" 人，现有 "+Math.round(seats)+" 个座位"}>
    <div className={s.legend}><span>报名 <b>{guests}</b> 人</span><span>座位 <b>{Math.round(seats)}</b> 个</span></div>
    <div className={s.seats} aria-hidden style={{gridTemplateColumns:"repeat("+columns+",1fr)"}}>{Array.from({length:columns*2},(_,i)=>{
      const index=Math.floor(i/2)+(i%2)*columns;
      const progress=Math.max(0,Math.min(1,seats-index));
      return <span key={i} data-new={index>=16} data-missing={progress===0}>
        <svg viewBox="0 0 28 30" fill="currentColor" style={{transform:"translateY("+(1-progress)*-8+"px)",opacity:progress}}>
          <rect x="4" y="2" width="20" height="16" rx="5" opacity=".22"/>
          <path d="M5 17q-2 0-2 3t2 3h18q2 0 2-3t-2-3Z"/>
          <path d="M6 22v5m16-5v5M4 15V7q0-4 4-4h12q4 0 4 4v8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none"/>
        </svg>
      </span>;
    })}</div>
  </div>;
}
export function EnoughRoom({p}:TimeFrame){
  const {id}=p;
  const progress=useBoardMotion(p,id==="grow",1.12,2.14);
  const seats=id==="grow"?16+4*progress:["intro","small","smallZh"].includes(id)?16:20;
  if(id==="raise")return <Examples p={p}/>;
  const line=id==="intro"||id==="grow"?"":p.cues.find(c=>c.id===id)?.lines[0];
  return <Lines>
    <SeatCount guests={id==="no"?22:20} seats={seats}/>
    <ExampleLine line={line||"The room is too small."} hidden={!line}/>
  </Lines>;
}

// The base stays fixed. An unknown length has no outline to measure.
export function RopeLength({base=0,extra=0,total=false}:{base?:number;extra?:number;total?:boolean}){
  return <div className={s.ribbons} data-ropes role="img" aria-label={total?"蓝绳四米，红绳六米":extra>0?"蓝绳四米，红绳多两米":"蓝绳四米，红绳长度待求"}>
    <div className={s.tape} data-ink={0} style={{width:"66.667%"}}>4 m</div>
    <div className={s.grow} data-total={total}>
      {base>0&&<>
        <div className={s.tape} data-ink="red" style={{width:(base*2+extra)*100/3+"%",opacity:Math.min(1,base*5)}}>
          {extra>0&&<span style={{opacity:extra}}>{total?"6 m":"+ 2 m"}</span>}
        </div>
        <div className={s.origin} aria-hidden style={{width:"66.667%",opacity:base*(total?0:1)}}>4 m</div>
      </>}
      {base<1&&<span className={s.unknown} style={{opacity:1-base}}>红绳　?</span>}
    </div>
  </div>;
}

export function Lengths({p,b}:TimeFrame){
  const base=useBoardMotion(p,p.id==="solve",2.08,1.21);
  const extra=useBoardMotion(p,p.id==="solve",4.71,1.11);
  const {id,phase}=p;
  const fill=useBoardMotion(p,id==="fit",.45,2.1);
  const cover=useBoardMotion(p,id==="start"&&phase===1,1.5,1.22);
  const triple=phase===2;
  const delta=phase===1||triple&&(id==="answer"||id==="diff"||id==="sum"&&b!==1);
  const count=triple?3:2;
  const introduce=useBoardMotion(p,triple&&id==="triple",1.12,1.69);
  const progress=id==="fit"?fill:id==="triple"?introduce:id==="start"&&phase!==1?0:1;
  if(["how","longer","solve"].includes(id))return <Lines label={b===3?"4 m + 2 m = 6 m":"　"}>
    <RopeLength base={base} extra={extra} total={b===3}/>
    <ExampleLine line={b===2?"The red rope is *two meters longer* than the blue one.":"The red rope is two meters longer than the blue one."}/>
  </Lines>;
  if(id==="pick"||id==="right")return <Examples p={p}/>;
  const line=p.cues.find(c=>c.id===id)!.lines;
  return <Lines>
    <div className={s.ribbons} role="img" aria-label={triple?id==="start"?"旧桌一米，听新桌长度":"旧桌一米，新桌三段，每段一米":"蓝带三米，绿带六米"}>
      <div className={s.tape} data-ink={0} style={{width:100/count+"%"}}>{triple?"1 m":"3 m"}</div>
      <div className={s.tape} data-ink={1} data-difference={delta} data-summary={id==="sum"}>
        <span className={s.origin} style={{width:100/count+"%",opacity:delta?id==="start"?cover:1:0}}/>
        <span className={s.segments}>{Array.from({length:count},(_,i)=>
          <span key={i} style={{opacity:Math.min(1,Math.max(0,progress*count-i))}}>{triple?"1 m":"3 m"}</span>)}</span>
        {progress===0&&!delta&&(triple?"?":"6 m")}
      </div>
      <span className={s.bracket} style={{marginLeft:100/count+"%",opacity:delta&&id!=="start"?1:0}}>{triple?"+ 2 m":"+ 3 m"}</span>
    </div>
    {line.map((text,i)=><ExampleLine key={i} line={id==="sum"&&b===i+1?"*"+text+"*":text}/>)}
  </Lines>;
}
