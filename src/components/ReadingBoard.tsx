import {useReducedMotion} from "framer-motion";
import type {ExpressionArt,PassageLayout} from "@/lib/grammar/lesson-illustrations";
import {useBoardTime,type StructureProps} from "./StructureBoard";
import s from "./ReadingBoard.module.css";

type ReadingFrame={p:StructureProps;art:ExpressionArt;passage?:PassageLayout;row?:number};
function Passage({p,art,passage,row}:ReadingFrame){
  const lines=p.cues.find(c=>c.id===p.id)!.lines;
  const [count,at="0",depths]=art.items;
  const {notes,previous,depth}=passage??{};
  const active=p.elapsed>=Number(at)||(!p.playing&&p.elapsed<=.01);
  const levels=!active&&previous?previous:depths?.split(",").map(Number);
  return <div className={s.text} data-short={lines.length===1} lang="en"
    style={depth?{paddingInlineEnd:depth*1.65+"em"}:undefined}>
    {lines.map((line,i)=>{
      const [source,note]=line.split("::");
      const primary=row===undefined||row===i;
      const hidden=i>=Number(count);
      const level=levels?.[i]??0;
      return <div key={source.replace(/[*~]/g,"")+i} className={s.line} aria-hidden={hidden}
        data-nested={level>0} style={levels?{transform:"translateX("+(level*1.65)+"em)"}:undefined}>
        {source.split(/(\*[^*]+\*|~[^~]+~)/g).map((part,j)=>j%2===0?part:
          <span key={j} data-mark={!active?"off":!primary?"plain":part.startsWith("*")?"focus":"reference"}>{part.slice(1,-1)}</span>)}
        {(notes?.[i]||note)&&<small lang="zh">{note}</small>}
      </div>;
    })}
  </div>;
}

// Give the displaced phrase its own line before closing the gap. The two copies
// of the same spacing grid align glyphs even while a web font is loading.
function Lift({p,items}:{p:StructureProps;items:string[]}){
  const [step,offset,left,insert,right,verb]=items;
  const back=step==="back";
  const moving=step==="lift"||back;
  const start=Number(offset);
  const reduced=useReducedMotion();
  const t=useBoardTime(p,moving&&!reduced,start,2.1);
  function curve(delay:number,span:number){
    if(!p.playing&&t<=.01)return 1;
    if(reduced)return Number(t>=start);
    const a=Math.min(1,Math.max(0,(t-start-delay)/span));
    return a*a*(3-2*a);
  }
  const above=Number(step==="apart"||step==="verb");
  const rise=moving?back?1-curve(1.01,.77):curve(0,.77):above;
  const close=moving?back?1-curve(0,1.04):curve(.73,1.04):above;
  const active=t>=start||(!p.playing&&t<=.01);
  const mark=(key:string)=>step===key&&active?"focus":"off";
  const subject=step==="subject";
  const spacer=(v:string)=><span className={s.spacer} style={{gridTemplateColumns:(1-close)+"fr"}}>
    <span>{v}</span>
  </span>;
  const full=left+insert+" "+right;
  const spoken=rise>.5?left+" "+right+" ("+insert.replace(/^[, —]+|[, —]+$/g,"")+")":full;
  return <div className={s.stage}>
    <div role="img" aria-label={spoken} data-step={step} className={s.lift}
      style={{fontSize:"min(var(--size),"+Math.min(5.1,176/full.length)+"cqi)"}}>
      <div aria-hidden className={s.base}>
        <span data-mark={mark(subject?"subject":"left")}>{left}</span>
        {spacer(insert)}
        <span>{" "}{verb&&step==="verb"?<><span data-mark={mark("verb")}>{verb}</span>{right.slice(verb.length)}</>:right}</span>
      </div>
      <div aria-hidden className={s.raised} style={{transform:"translateY("+(-2.42*rise)+"em)"}}>
        {spacer(left)}
        <span className={s.piece} data-mark={mark(subject?"subject":"mark")}>
          {insert}<i style={{opacity:rise}}>暂时移开</i>
        </span>
        {spacer(" "+right)}
      </div>
    </div>
  </div>;
}

export function ReadingBoard({p,art,passage,row}:ReadingFrame){
  if(art.kind==="lift")return <Lift p={p} items={art.items}/>;
  return <Passage p={p} art={art} passage={passage} row={row}/>;
}
