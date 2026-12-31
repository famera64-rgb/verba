import {useState,type ReactNode} from "react";
import {Check,Map as MapIcon} from "lucide-react";
import {Scene} from "./PronounScenes";
import s from "./PronounRange.module.css";

export type Scope="maps"|"both"|"either"|"neither"|"rest";
export type PickProps={value:string;choose:(v:string)=>void;locked:boolean};

// In the lesson the track owns the picture. At a checkpoint only the student's
// explicit submission is graded. No partial choice goes into a study record.
const names=["Mia","Ben","Leo"];
const pens=["蓝笔","橙笔"];
const stickers=["第一枚","第二枚","第三枚","第四枚"];
const prompts={
  maps:{outcomes:["","选了一位","选了两位","三位都选"],example:[0,1,2]},
  both:{outcomes:["一支也不拿","一支","两支"],example:[0,1]},
  either:{outcomes:["一支也不拿","一支","两支"],example:[0]},
  neither:{outcomes:["都不能用","一支","两支"],example:[]},
  rest:{outcomes:["","只选一枚","其余两枚"],example:[1,3]}
} satisfies Record<Scope,{outcomes:string[];example:number[]}>;

function Card({map}:{map:boolean}){
  return <span className={s.card} aria-hidden>{map?<MapIcon size={32} strokeWidth={1.45}/>:<svg viewBox="0 0 56 40">
    <rect x="3" y="4" width="50" height="32" rx="5" stroke="currentColor" strokeWidth="1.5" fill="none"/>
    <circle cx="16" cy="17" r="4.4" fill="currentColor" fillOpacity=".8"/>
    <path d="M9 28c0-8 14-8 14 0m4-11h19v-1H27Zm0 6h13v-1H27Z" fill="currentColor"/>
  </svg>}</span>;
}

function Pen({index}:{index:number}){
  return <svg className={s.pen} viewBox="0 0 30 98" aria-hidden data-ink={index} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
    <rect x="10" y="5" width="11" height="75" rx="4" fill="currentColor" fillOpacity=".15"/>
    <path d="M10 76h11l-5.5 16Z"/><path d="M10 22h11v6H10zm0 41h11v4H10z" fill="currentColor"/>
    <path d="M6 32V10a5 5 0 0 1 5-5M15.5 92v2" strokeLinecap="round"/>
  </svg>;
}

function Sticker(){
  return <svg className={s.sticker} viewBox="0 0 68 68" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
    <path d="M61 43A28.8 28.8 0 1 0 43 61Z" fill="currentColor" fillOpacity=".06"/>
    <path d="M61 43Q40 38 43 61Z" fill="currentColor" fillOpacity=".22"/>
    <path d="M31 14q2 16 16 17-14 2-16 17-2-15-16-17 14-1 16-17Z" fill="currentColor" opacity=".85"/>
  </svg>;
}

function slot(item:string,index:number,node:ReactNode,press?:(n:number)=>void,chosen=false,disabled=false,miss=false){
  return press?<button key={item} type="button" aria-label={item} aria-pressed={chosen} disabled={disabled}
    className={s.cell} data-miss={miss&&chosen} onClick={()=>press(index)}>{node}<Check className={s.tick} size={15}/></button>:
    <div key={item} className={s.cell}>{node}</div>;
}

type Row={press?:(n:number)=>void;active?:number[];locked?:boolean;miss?:boolean};
export function Students({progress=[0,0,0],group=false,focus=-1,map=false,leaving=0,active=[],press,locked,miss}:Row&{
  progress?:number[];group?:boolean;focus?:number;map?:boolean;leaving?:number;
}){
  return <div className={s.row} data-group={group} data-task={!!press}>
    {names.map((name,i)=>{
      const t=press?Number(active.includes(i)):progress[i];
      return <div key={name} className={s.holder} style={i===2?{opacity:1-leaving,width:"calc(var(--cell) * "+(1-leaving)+")"}:undefined} aria-hidden={i===2&&leaving===1}>
        {slot(name,i,<span className={s.student} data-focus={focus===i}>
          <span lang="en">{name}</span>
          <span style={{opacity:t,transform:"translateY("+(-12*(1-t))+"px)"}}><Card map={map}/></span>
        </span>,press,active.includes(i),locked,miss)}
      </div>;
    })}
  </div>;
}

export function PenCase({progress=[0,0],style="pack",active=[],press,locked,miss,focus=-1}:Row&{
  progress?:number[];style?:"pack"|"test";focus?:number;
}){
  return <div className={s.row} data-case={style} data-task={!!press}>
    {pens.map((word,i)=>{
      const travel=press?Number(active.includes(i)):progress[i];
      const packed=style==="pack";
      const result=travel===1?(packed?"已装入笔袋":"写不出字"):"";
      const writing=!packed&&!press&&travel>0&&travel<1;
      const dip=writing?Math.sin(travel*Math.PI):0;
      const transform=packed?`translateY(${travel*28}%) rotate(${(1-travel)*(i?8:-8)}deg)`:writing?
        `translate(${-8*Math.sin(2*Math.PI*travel)}px,${dip*9}%) rotate(${dip*10}deg)`:undefined;
      return slot(word,i,<span className={s.station} data-focus={focus===i}
        role={press?undefined:"img"} aria-label={press?undefined:word+result}>
        <span className={s.track} style={{transform}}>
          <Pen index={i}/></span>
        {style==="pack"?<span className={s.pocket} style={{opacity:.25+travel*.75}}/>:
          <span className={s.cross} aria-hidden data-show={!press&&travel===1}>×</span>}
        <span>{word}</span>
      </span>,press,active.includes(i),locked,miss);
    })}
  </div>;
}

export function StickerRow({count=4,taken=1,thirdTaken=0,focus=[],active=[],press,locked,miss}:Row&{
  count?:number;taken?:number;thirdTaken?:number;focus?:number[]
}){
  return <div className={s.row} data-stickers data-task={!!press}>
    {stickers.slice(0,count).map((name,i)=>{
      const lift=i===0?taken:i===2?thirdTaken:0;
      const gone=lift>0;
      return slot(name,i,<span className={s.seal} data-focus={focus.includes(i)}>
        <span style={gone?{opacity:1-lift*.7,transform:"translateY("+(-lift*15)+"%)"}:undefined}><Sticker/></span>
        <span>{gone?"已取":name}</span>
      </span>,gone?undefined:press,active.includes(i),locked,miss);
    })}
  </div>;
}

export function ScopePick({mode,sentence,value,choose,locked}:PickProps&{mode:Scope;sentence:string}){
  const {example,outcomes}=prompts[mode];
  // null means undecided. An empty array is an intentional choice, never
  // the result of simply deselecting the last pen.
  const [selected,setSelected]=useState<number[]|null>(null);
  const choosingPens=mode==="both"||mode==="either"||mode==="neither";
  const demo=locked&&(selected===null||outcomes[selected.length]!==value);
  const active=demo?example:selected??[];
  const empty=choosingPens&&(demo||selected!==null)&&!active.length;
  function edit(next:number[]|null){
    if(locked)return;
    if(value)choose("");
    setSelected(next);
  }
  function press(i:number){
    const next=active.includes(i)?active.filter(k=>k!==i):[...active,i];
    edit(next.length?next:null);
  }
  const testing=mode==="neither";
  // An incomplete group still contains valid picks. Explain the missing
  // quantity in the prompt, without marking the people already picked wrong.
  const row={press,active,locked,miss:testing&&!!value&&!locked};
  return <Scene>
    <div lang="en">{sentence}</div>
    <div role="group" aria-label={mode==="maps"?"发地图":mode==="rest"?"挑贴纸":testing?"哪些笔能用":"装笔袋"}>
      {mode==="maps"?<Students map {...row}/>:mode==="rest"?<StickerRow thirdTaken={1} {...row}/>:<PenCase {...row} style={testing?"test":"pack"}/>}
    </div>
    <div className={s.actions}>
      {choosingPens&&<button type="button" disabled={locked} aria-pressed={empty} data-empty={empty}
        data-miss={empty&&!!value&&!locked} onClick={()=>edit(empty?null:[])}>一支也不选</button>}
      <button type="button" disabled={locked||selected===null||!!value} onClick={()=>choose(outcomes[active.length])}>
        {locked&&demo&&mode==="either"?"任选一支即可":"确认选择"}
      </button>
    </div>
    <span className={s.gloss}>{mode==="maps"?"need 需要 · map 地图":mode==="rest"?"take 拿走":testing?"work 能用":"take 拿 · pen 笔"}</span>
  </Scene>;
}
