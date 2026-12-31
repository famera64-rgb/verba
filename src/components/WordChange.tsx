import type {ReactNode} from "react";
import {Part,useBoardMotion,type StructureProps} from "./StructureBoard";
import {Lines} from "./TimeBoard";
import s from "./WordChange.module.css";

// Keep the old spelling in view. Only the ending travels. Timing comes from
// the recording, so seeking into the middle never replays a finished change.
export function Ending({p,stem,remove="",add="",endings,prefix,start=1.05,lock=false}:{
  p:StructureProps;stem:string;remove?:string;add?:string;endings:string[];
  prefix?:ReactNode;start?:number;lock?:boolean;
}){
  const mark=useBoardMotion(p,!!remove&&!lock,start,.62);
  const letter=useBoardMotion(p,!!add&&!lock,start+(remove ? .75 : 0),.78);
  const arrival=start+(remove ? .78 : 0)+(add ? .95 : 0);
  const left=useBoardMotion(p,!lock,arrival,.94);
  const right=useBoardMotion(p,!lock,arrival+1.04,.94);
  const spelling=lock?1:letter;
  return <Lines label={prefix}>
    <div lang="en" className={s.word}>
      {stem}<span className={s.remove}>{remove}{remove&&<i style={{transform:"scaleX("+(lock?1:mark)+")"}}/>}</span>
    </div>
    <div lang="en" className={s.variants} aria-hidden={!!remove&&!lock&&!mark}
      style={remove&&!lock?{opacity:mark}:undefined}>
      {endings.map((part,i)=>{
        const t=lock?1:i?right:left;
        return <span key={part} className={s.option}>
          <span>{stem}</span>{add&&<span className={s.insert} style={{opacity:spelling,transform:"translateY("+(.84*(1-spelling))+"em)"}}>{add}</span>}
          <span className={s.suffix} style={{opacity:Math.min(1,t*1.9),transform:"translate("+(.74*(1-t))+"em,"+(-.36*(1-t))+"em)"}}>{part}</span>
        </span>;
      })}
    </div>
  </Lines>;
}

// Split around an invariant group. Both gaps own one copy's worth of space
// between them; the moving phrase crosses above the group in a separate row.
export function MoveAcross({left,word,group,right,progress,focus=true,note}:{
  left?:string;word:string;group:string;right?:string;progress:number;focus?:boolean;note?:string
}){
  // First lift, then cross, then settle. On long groups, translating both
  // axes together would sweep one word through its neighbours at either end.
  const edge=Math.min(1,progress/.29,(1-progress)/.29);
  const lift=edge*(2-edge);
  const u=Math.min(1,Math.max(0,(progress-.16)/.68));
  const across=u*u*(3-2*u);
  const label=[left,progress<.5?word:group,progress<.5?group:word].filter(Boolean).join(" ")+(right??"");
  return <div lang="en" className={s.cross} role="img" aria-label={label}>
    {left&&<span>{left} </span>}<span className={s.run} aria-hidden>
      <span className={s.space}>{word} {group}</span>
      <span className={s.distance} style={{transform:"translateX("+(100*across)+"%)"}}>
        {group}{" "}
        <span style={{transform:"translateY("+(-1.4*lift)+"em)"}} className={s.fly}>
          <Part tone={focus&&"focus"} note={note}>{word}</Part>
        </span>
      </span>
      <span style={{transform:"translateX("+(-across*100)+"%)"}} className={s.push}>
        {word}{" "}<span className={s.group}>{group}</span>
      </span>
    </span>{right}
  </div>;
}

// Swap only the word that changes. Width follows the actual font and word,
// while the rest of the sentence stays on the same baseline.
// A much longer replacement can open its space before it arrives.
export function Swap({from,to,t,mark=true,space=t}:{from:string;to:string;t:number;mark?:boolean;space?:number}){
  return <span className={s.swap} data-emphasis={mark}>
    <span className={s.add} aria-hidden={t>=.5} style={{gridTemplateColumns:1-space+"fr"}}>
      <span style={{opacity:Math.max(0,1-2.1*t),transform:"translateY("+(-1.6*t)+"em)"}}>{from}</span>
    </span>
    <span className={s.add} aria-hidden={t<.5} style={{gridTemplateColumns:space+"fr"}}>
      <span style={{opacity:Math.min(1,Math.max(0,(t-.46)*2)),transform:"translateY("+(1.6*(1-t))+"em)"}}>{to}</span>
    </span>
  </span>;
}

type Slot={after:number;value:string;description:string};
export type PlaceProps={value:string;choose:(v:string)=>void;locked:boolean};

// One decision without drag precision. "after" counts the preceding chunks.
export function PlaceWord({chunks,word,slots,value,choose,locked,gloss,end="."}:PlaceProps&{
  chunks:string[];word:string;slots:Slot[];gloss?:string;end?:string;
}){
  const slot=(i:number)=>{
    const loc=slots.find(a=>a.after===i);
    if(!loc)return null;
    const picked=loc.value===value;
    const close=locked&&!!value&&!picked;
    return <span className={s.spaceForWord} data-close={close} aria-hidden={close}
      data-between={i>0&&i<chunks.length}>
      <span>
        <button className={s.slot} type="button" disabled={locked} aria-label={loc.description}
          aria-pressed={picked} onClick={()=>choose(loc.value)}>
          <span aria-hidden={!picked}>{word}</span>
        </button>
      </span>
    </span>;
  };
  return <div className={s.task}>
    <div className={s.bank} data-inserted={!!value}><span lang="en">{word}</span>{gloss&&<small>{gloss}</small>}</div>
    <div className={s.targets} lang="en" role="group" aria-label={"选择 "+word+" 的位置"}>
      {slot(0)}{chunks.map((chunk,i)=><span key={i}>{i>0&&!slots.some(x=>x.after===i)?" ":""}{chunk}{slot(i+1)}</span>)}{end}
    </div>
  </div>;
}

// Insert one word at a time, leaving the original sentence on its baseline.
// The ghost reserves only the current fraction of the new word's width.
export function AddWord({word,t,after=false}:{word:string;t:number;after?:boolean}){
  return <span className={s.add} aria-hidden={t<=0} style={{gridTemplateColumns:Math.max(.00001,t)+"fr"}}>
    <span style={{opacity:t,transform:"translateY("+(-1.1*(1-t))+"em)"}}>{after?" "+word:word+" "}</span>
  </span>;
}

// Optional words remain legible while being discussed, then fade out
// before their space closes. Run in reverse to restore an elliptical reply.
export function Omitted({text,t}:{text:string;t:number}){
  const shrink=Math.max(0,(t-.39)/.61);
  return <span className={s.omit} aria-hidden={t>.5} style={{gridTemplateColumns:(1-shrink)+"fr"}}>
    <span style={{opacity:Math.max(0,1-t/.66)}}>{text}</span>
  </span>;
}
