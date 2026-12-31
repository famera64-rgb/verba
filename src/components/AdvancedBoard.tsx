import {Fragment,type ComponentType,type CSSProperties} from "react";
import {motion,useReducedMotion} from "framer-motion";
import type {AdvancedName} from "@/lib/grammar/advanced-index";
import {passageLayouts,unmarkedLine as bare,type PassageLayout,type ExpressionArt,type Illustrations,type Sketch,type TimeSketch} from "@/lib/grammar/lesson-illustrations";
import type {Scene} from "@/lib/grammar/relative";
import quiz from "./ClauseClass.module.css";
import type {PracticeGuide} from "@/lib/grammar/lesson-guide";
import {exampleClass,type LessonLayout} from "./ExampleBoard";
import {useBoardMotion,useBoardTime,type StructureProps} from "./StructureBoard";
import type {TimeFrame} from "./TimeBoard";
import s from "./AdvancedBoard.module.css";

const percent=(v:number)=>v+"%";
// Paused stepping lands exactly on a cue. A still frame there must be
// readable. Pausing partway through a move should keep its actual position.
function useDiagramProgress(p:StructureProps,start:number,duration:number,active=true){
  const progress=useBoardMotion(p,active,start,duration);
  return active&&isCueStill(p)?1:progress;
}

function Axis({art,p}:{art:TimeSketch;p:StructureProps}){
  const progress=useDiagramProgress(p,.44,1.06);
  const now=art.now;
  return <div className={s.axis} role="img"
    aria-label={[art.label,...art.events.map(e=>(e.future?"预计":"")+e.label)].join(" · ")}>
    <div className={s.rail}/>
    {now!==undefined&&now!==art.anchor&&<span className={s.today}
      style={{left:percent(now)}}>现在</span>}
    <span className={s.pin} style={{left:percent(art.anchor)}}>{art.label}</span>
    {art.events.map(({start,end,label,soft,future},i)=>{
      const point=start===end;
      const overlaps=art.events.slice(0,i).some(e=>Math.abs((e.start+e.end-start-end)/2)<24);
      const strength=Math.max(0,Math.min(1,(progress-.23*i)*(i?1.4:1)));
      return <Fragment key={label}>
        <span className={s.event} data-point={point} data-soft={!!soft}
          data-estimate={!!future} style={{left:percent(start),width:point?undefined:percent(end-start),
            opacity:.08+.92*strength,transform:point?"translateX(-50%)":"scaleX("+strength+")",
            transformOrigin:art.anchor>=end?"right":"left"}}/>
        <span className={s.eventName} data-second={overlaps} data-soft={!!soft}
          style={{left:percent((start+end)/2),opacity:Math.min(1,strength*1.4)}}>{label}</span>
      </Fragment>;
    })}
  </div>;
}

// Keep the two grammatical units intact. Only the reading order and punctuation
// change. Separate lanes ensure the two clauses never pass through each other.
function Reorder({items,p,embedded=false}:{items:string[];p:StructureProps;embedded?:boolean}){
  const [satellite,main,position]=items;
  const shift=embedded||position==="last";
  const start=embedded?Number(items[3]??1.38):.38;
  // Hold the original punctuation until the clauses have separated, then let
  // the two phrases cross on different baselines before they settle in place.
  const t=useDiagramProgress(p,start,1.72,shift);
  const lift=Math.min(1,t*4,(1-t)*4);
  const run=Math.min(1,Math.max(0,(t-.17)/.66));
  const upper=(word:string)=>word[0].toUpperCase()+word.slice(1);
  const lanes=<div className={s.reorder} lang="en">
    {embedded?<span aria-hidden="true">{main} {satellite}</span>:<>
      <span aria-hidden="true">{upper(satellite)}, {main}.</span>
      <span aria-hidden="true">{upper(main)} {satellite}.</span>
    </>}
    {[t<.5,t>=.5].map(dep=>{
      const left=100*(dep?run:1-run);
      const word=dep?satellite:main;
      const start=dep?t<.5:t>=.5;
      const mark=embedded?"":start?(dep?",":""):".";
      return <span key={dep?"dependent":"main"} data-front={dep}
        style={{left:percent(left),transform:"translate("+percent(-left)+", "+((dep?-1:1)*lift*1.16)+"em)"}}>
        {start&&!embedded?upper(word):word}<span style={{opacity:1-lift}}>{mark}</span>
      </span>;
    })}
  </div>;
  return embedded?<div lang="en" className={s.embedded}>{position} {lanes}</div>:lanes;
}

function Correspondence({items,p}:{items:string[];p:StructureProps}){
  const t=useDiagramProgress(p,.32,1.58);
  return <div className={s.trends}>
    {[0,2].map((i,j)=>{
      const up=items[i+1]==="up";
      const a=Math.min(1,Math.max(0,(t-j*.39)/.61));
      return <div key={i}>
        <svg width="124" height="49" viewBox="0 0 124 49" aria-hidden="true">
          <path d="M 5 42 H119" stroke="var(--rule)"/>
          <g transform={up?"":"translate(0 49) scale(1 -1)"} stroke="currentColor" fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path pathLength="1" d="M 8 40 L 114 8" strokeDasharray="1" strokeDashoffset={1-a}/>
            <path d="M 104 5 L 114 8 L 108 17" opacity={Math.max(0,(a-.8)*5)}/>
          </g>
        </svg>
        <span style={{opacity:.14+.86*a}}>{items[i]}</span>
      </div>;
    })}
  </div>;
}

// A subject, object or complement can be a whole clause. Keep the surrounding
// frame legible while the inserted phrase settles, with its role just beneath.
function Slot({items,style}:{items:string[];style:CSSProperties}){
  const [before,inside,after,label]=items;
  return <div lang="en" className={s.slot} style={style}>
    {before!=="_"&&before+" "}<span>{inside}</span>
    {after!=="_"&&(/^[,.?!]/.test(after)?after:" "+after)}
    <small lang="zh">{label}</small>
  </div>;
}

function Compare({items}:{items:string[]}){
  const [start,first,second,end,mark]=items;
  return <div className={s.mirror} lang="en">{[first,second].map((middle,i)=>
    <Fragment key={middle}>
      <span>{start}</span><span data-main={mark===String(i+1)}>{middle}</span><span>{end}</span>
    </Fragment>)}
  </div>;
}

// The left spelling remains available, even after navigation by cue.
function Inflection({parts,style}:{parts:string[];style:CSSProperties}){
  const [stem,oldEnding,newEnding,label]=parts;
  return <div className={s.inflection} style={style} lang="en">
    <span>{stem}{oldEnding!=="_"&&<span>{oldEnding}</span>}</span>
    <i aria-hidden="true"/>
    <span>{stem}{newEnding!=="_"&&<b>{newEnding}</b>}</span>
    <small lang="zh">{label}</small>
  </div>;
}

// Show just the evidence available to the observer, without filling the
// rest of a journey or song on an incomplete observation.
function Viewport({parts,p}:{parts:string[];p:StructureProps}){
  const [scene,scope,label]=parts;
  const central=scope==="part";
  const width=central?144:400;
  const x0=central?168:40;
  const street=scene==="street";
  const t=useDiagramProgress(p,.52,central?1.65:2.52);
  const head=x0+width*t;
  return <div className={s.route} role="img" aria-label={label}>
    <svg width="480" height="88" viewBox="0 0 480 88" aria-hidden="true">
      <path d="M40 10V78 M440 10V78" stroke="var(--muted)" strokeWidth="1.4" opacity=".5"/>
      <g fill="var(--rule)">
        {street?Array.from({length:13},(_,i)=><rect key={i} x={62+i*28} y="18" width="19" height="52" rx="3"/>):
        Array.from({length:61},(_,i)=>{
          const a=6+Math.abs(Math.sin(i*.71)*Math.cos(i*.27))*25;
          return <rect key={i} x={58+i*6} y={44-a} width="3" height={a*2} rx="1.5"/>;
        })}
      </g>
      <rect x={x0} y="9" width={width} height="70" fill="var(--green)" opacity=".07" rx="6"/>
      {central&&<path d="M168 10V78 M312 10V78" stroke="currentColor" strokeDasharray="4 4" opacity=".65"/>}
      <line x1={x0} y1="44" x2={head} y2="44" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
      <circle cx={head} cy="44" r="6.5" fill="currentColor" stroke="var(--bg)" strokeWidth="2"/>
    </svg>
    <div><span>{street?"这头":"开头"}</span><b>{label}</b><span>{street?"对面":"结尾"}</span></div>
  </div>;
}

// Compare two views of the same room. All cues are also available as text alternatives.
function Room({open,lit,label}:{open:boolean;lit:boolean;label:string}){
  return <span className={s.room}>
    <svg role="img" aria-label={`${label}，门${open?"开":"关"}着，灯${lit?"亮":"关"}着`} viewBox="0 0 180 94" fill="none"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 78H173M27 78V15H68V78" opacity=".72"/>
      <path d="M27 15H68V78H27Z" fill="var(--paper-tone)" stroke="none"/>
      {lit&&<path d="M111 32L81 77H161L131 32Z" fill="var(--paper-tone)" stroke="none"/>}
      <g color={lit?"var(--green)":"currentColor"}>
        <path d="M121 6V18M115 18H127L134 31H108Z" fill={lit?"var(--green)":"none"}/>
        {lit&&<path d="M121 36V41M111 36L108 40M131 36L134 40"/>}
      </g>
      <path d="M91 78V56H152V78M91 61H152M128 56V48H143V56M131 52H140" opacity=".72"/>
      <g className={s.door} data-open={open}>
        <path d="M27 15H68V78H27Z" fill="var(--bg)"/>
        <circle cx="59" cy="50" r="2.2" fill="currentColor"/>
      </g>
    </svg>
    <span aria-hidden="true">{label}</span>
  </span>;
}

function RoomChoice({scene,value,choose,locked}:{scene:Scene;value:string;choose:(v:string)=>void;locked:boolean}){
  return <div className={s.roomChoice}>
    <p lang="en">{scene.sentence}</p>
    <div className={s.compareRooms}>
      {scene.pieces?.map(label=><button type="button" key={label} onClick={()=>choose(label)}
        disabled={locked} aria-pressed={label===value} data-solved={locked}>
        <Room open={label!=="B"} lit={label==="A"} label={label}/>
      </button>)}
    </div>
    {scene.gloss&&<details className={quiz.gloss}><summary>查看词义</summary>{scene.gloss}</details>}
  </div>;
}

function ReportedSpeech({p,parts}:{p:StructureProps;parts:string[]}){
  // Offsets belong to the spoken take. Keep the original row in view while
  // the teacher changes the speaker and the addressee, one at a time.
  const first=useDiagramProgress(p,Number(parts[6]??.6),.8);
  const second=useDiagramProgress(p,Number(parts[7]??1.7),.8);
  const reveal=(progress:number)=>({opacity:progress,transform:"translateY("+((progress-1)*.28)+"em)"});
  return <div className={s.report} lang="en">
    <small lang="zh">{parts[0]}</small><span>{parts[1]}</span><span>{parts[2]}</span>
    <small lang="zh">{parts[3]}</small><span style={reveal(first)}>{parts[4]}</span>
    <span style={reveal(second)}>{parts[5]}</span>
  </div>;
}

const isCueStill=(p:StructureProps)=>!p.playing&&p.elapsed<=.01;
const timed=new Set<Sketch["kind"]>(["cut","join","restore","graft","focus","form","slot","pair","link","steps","role","split"]);
function Diagram({p,art}:{p:StructureProps;art:Sketch}){
  // Sample only the first two seconds used by the short chalk marks. A negative
  // CSS delay places even the pseudo-element strokes back at the audio position.
  const reduced=useReducedMotion();
  const time=useBoardTime(p,timed.has(art.kind)&&!reduced,0,2);
  const style={"--cue-offset":-(isCueStill(p)?2:Math.min(2,time))+"s"} as CSSProperties;
  if(art.kind==="time")return <Axis art={art} p={p}/>;
  if(art.kind==="set")return <div className={s.set} aria-label={art.label}>
    {Array.from({length:art.count},(_,i)=><span key={i} data-take={art.chosen.includes(i+1)}>{i+1}</span>)}
    <small>{art.label}</small>
  </div>;
  const values=art.items;
  if(art.kind==="room")return <Room open={values[0]==="open"} lit={values[1]==="on"} label={values[2]}/>;
  if(art.kind==="cut")return <div key={p.id} className={s.omit} lang="en" style={style}>
    {values[0]} <span>{values[1]}</span>{/^[.,?!]/.test(values[2])?"":" "}{values[2]}<small lang="zh">{values[3]}</small>
  </div>;
  if(art.kind==="say")return <ReportedSpeech p={p} parts={values}/>;
  if(art.kind==="route")return <Viewport parts={values} p={p}/>;
  if(art.kind==="form")return <Inflection key={p.id} parts={values} style={style}/>;
  if(art.kind==="slot")return <Slot key={p.id} items={values} style={style}/>;
  if(art.kind==="mirror")return <Compare items={values}/>;
  if(art.kind==="join")return <div key={p.id} className={s.join} style={style}>
    {values.map((v,i)=><span key={i} lang={/[一-龥]/.test(v)?"zh":"en"}>{v}</span>)}
  </div>;
  if(art.kind==="scale")return <Correspondence items={values} p={p}/>;
  if(art.kind==="move"||art.kind==="swap")return <Reorder items={values} p={p} embedded={art.kind==="swap"}/>;
  if(art.kind==="restore")return <div className={s.restore} lang="en" style={style}>
    {values[0]} <span key={values[1]}>{values[1]}</span>{/^[.,?!]/.test(values[2])?"":" "}{values[2]}
  </div>;
  if(art.kind==="graft")return <div className={s.graft} style={style} key={p.id} lang="en">
    <span>{values[0]}<i aria-hidden="true"/></span>
    <b>{values[1]}</b> <span>{values[2]}</span>
  </div>;
  if(art.kind==="focus")return <div className={s.reference} style={style} key={p.id}>
    <span lang="en">{values[0]}</span>
    <i aria-hidden="true"/>
    <span lang="en">{values[1]}</span>
    <small>{values[2]}</small>
  </div>;
  if(art.kind==="role"&&values.length===3)return <div style={style} className={s.roles}>
    <span data-unknown={/待查|不明|未说明/.test(values[0])}>{values[0]}</span>
    <div><span>{values[1]}</span><i aria-hidden="true"/></div>
    <span>{values[2]}</span>
  </div>;
  if(art.kind==="split"||art.kind==="role")return <div style={style} className={s.scope} data-role={art.kind==="role"}>
    {values.map((text,i)=><span key={i} data-keep={!text.includes("不")&&!text.includes("没有")}>{text}</span>)}
  </div>;
  if(art.kind==="pair")return <div style={style} className={s.pairs}>
    {values.map((text,i)=>i%2===0&&<div key={i}><span>{text}</span><i/><b>{values[i+1]}</b></div>)}
  </div>;
  return <div style={style} className={s.relation} data-kind={art.kind}>
    {values.map((text,i)=><Fragment key={i}>{i>0&&<i aria-hidden="true"/>}
      <span lang={/[一-龥]/.test(text)?"zh":"en"}>{text}</span></Fragment>)}
  </div>;
}

function Line({line,layout,active}:{line:string;layout:boolean;active:boolean}){
  const [source,note]=line.split("::");
  const zh=/[一-龥]/.test(source);
  const text=bare(line);
  // Stable text keys keep the unchanged part still while the teacher adds a mark.
  return <motion.div className={s.line} lang={zh?"zh":"en"} layout={layout?"position":false}
    data-long={text.length>(zh?21:41)} data-wide={text.length>(zh?28:62)}
    transition={{layout:{duration:.48,ease:[.22,.74,.22,1]}}}>
    {source.split(/(\*[^*]+\*|~[^~]+~)/g).map((part,i)=>i%2===0?part:
      <span key={i} data-mark={part.startsWith("*")?(active?"focus":"plain"):"reference"}>{part.slice(1,-1)}</span>)}
    {note&&<small lang="zh">{note}</small>}
  </motion.div>;
}

type SceneBoard=ComponentType<{art:ExpressionArt;p:StructureProps;passage?:PassageLayout;row?:number}>;
function wholeLine(art?:Illustrations[string]):art is ExpressionArt{
  return art?.kind==="fork"||art?.kind==="front"||art?.kind==="unpack"||art?.kind==="aside"||art?.kind==="text"||art?.kind==="lift";
}
export function AdvancedFrame({p,art,b=0,Scene,passage}:{p:StructureProps;art?:Illustrations[string];b?:number;Scene?:SceneBoard;passage?:PassageLayout}){
  const reduced=useReducedMotion();
  const lines=p.cues.find(c=>c.id===p.id)!.lines;
  const row=art?.kind==="follow"?art.rows[art.at?.filter(t=>t<=p.elapsed).length??b]:undefined;
  if(Scene&&passage)return <Scene p={p} passage={passage} row={row}
    art={art?.kind==="text"?art:{kind:"text",items:[String(lines.length)]}}/>;
  if(Scene&&wholeLine(art))return <Scene p={p} art={art}/>;
  const diagram=art?.kind==="follow"||wholeLine(art)?undefined:art;
  return <div className={s.frame} data-compact={lines.length>2||!!diagram}>
    {lines.map((line,i)=><Line key={bare(line)+"-"+lines.slice(0,i).filter(l=>bare(l)===bare(line)).length}
      line={line} active={row===undefined||row===i} layout={!reduced&&p.playing}/>)}
    {diagram&&<Diagram key={diagram.kind} art={diagram} p={p}/>}
  </div>;
}

type Spec=Parameters<typeof exampleClass>[3];
type Audio=Parameters<typeof exampleClass>[5]&{beats:Record<string,number[]>;captions:Record<string,number[][]>};
export function makeChapter<K extends string>(chapter:number,name:AdvancedName,lessons:Record<K,Spec>,
  practice:Record<K,PracticeGuide>,tracks:Record<K,Audio>,art:Record<K,Illustrations>,Scene?:SceneBoard,Reading?:LessonLayout["Reading"]){
  return (Object.keys(lessons) as K[]).map(id=>{
    const layouts=Reading?tracks[id].tracks.map(t=>passageLayouts(t.cues,art[id])):undefined;
    const Stage=({p,b}:TimeFrame)=><AdvancedFrame p={p} b={b} art={art[id][p.id]} Scene={Scene}
      passage={layouts?.[p.phase].get(p.id)}/>;
    return exampleClass(chapter,id,`${name}/${id}`,lessons[id],practice[id],tracks[id],
      {Reading,stages:tracks[id].tracks.map(()=>Stage),beats:tracks[id].beats,
        question:id==="H09"?(_,step,value,choose,locked)=>step===1?
          <RoomChoice scene={(tracks[id].checks as Record<number,Scene>)[step]} value={value} choose={choose} locked={locked}/>:null:undefined,
        captions:tracks[id].captions as Record<string,[number,number][]>});
  });
}
