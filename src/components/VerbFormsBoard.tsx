"use client";

import {useLayoutEffect,useRef,useState} from "react";
import {BookOpen,CalendarDays,Camera,ChevronDown,Images,Volume2} from "lucide-react";
import VerbSpelling from "./VerbSpelling";
import {useRecording} from "./ClauseAudio";
import {useReducedMotion} from "framer-motion";
import s from "./VerbFormsBoard.module.css";
import course from "./ClauseClass.module.css";

const heads=["原形","第三人称单数","过去式","过去分词","-ing 形式"];
const forms=[
  ["take","takes","took","taken","taking"],
  ["play","plays","played","played","playing"]
];
const entries=["take","third","past","participle","ing"];
type Selection={value:string;locked:boolean;choose:(v:string)=>void;options:string[]};
type Cue={id:string;lines:string[];at:number};
type Props={cues:Cue[];id:string;elapsed:number;playing?:boolean;pause?:()=>void;selection?:Selection};

// Each pair is a single comparison. Isolate the other evidence until it is spoken.
const focus:Record<string,string[]>={
  family:["takes","took"],third:["takes"],past:["took"],participle:["taken"],ing:["taking"],
  match:["takes"],verify:["takes"],again:["takes"],link:["plays"],return:["plays"],listen:["plays"],
  pastClue:["played"],pastCell:["played"],helper:["have"],together:["have played"],chunk:["have played"],
  partCell:["have played"],finishPair:["have finished"],finished:["have finished"],finishCheck:["finished"]
};
const cells:Record<string,string[]>={
  take:["take:0"],third:["take:1"],past:["take:2"],participle:["take:3"],ing:["take:4"],
  match:["take:1"],across:["take:0"],answer:["take:0"],link:["play:1"],play:["play:0"],
  compare:["take:2","take:3"],twins:["play:2","play:3"],pastCell:["play:2"],partCell:["play:3"]
};
const travel:Record<string,number>={third:1,past:1,participle:5.1,ing:4.5,match:2,link:.65,pastCell:.55,partCell:2.4};

function Line({line,mark,soft,label}:{line:string;mark?:string;soft:boolean;label?:string}){
  const start=mark?line.indexOf(mark):-1;
  return <p lang="en" className={s.sentence} data-soft={soft}>
    {start<0||!mark?line:<>{line.slice(0,start)}<span data-source className={s.focus}>{mark}</span>{line.slice(start+mark.length)}</>}
    {label&&<small lang="zh">{label}</small>}
  </p>;
}

export default function VerbFormsBoard(props:Props){
  const reduced=useReducedMotion();
  const {cues,id,elapsed}=props;
  const playing=!!props.playing&&!reduced;
  if(["build","study"].includes(cues[0].id))return <VerbSpelling {...props}/>;
  if(cues[0].id==="group")return <ReadyBoard id={id} lines={cues.find(c=>c.id===id)!.lines} elapsed={elapsed} playing={playing} pause={props.pause}/>;
  if(cues[0].id==="camera")return <PhotoBoard {...props} playing={playing}/>;
  return <LookupBoard {...props}/>;
}

function LookupBoard({cues,id,elapsed,playing=false,selection}:Props){
  const root=useRef<HTMLDivElement>(null);
  const reduced=useReducedMotion();
  const position=cues.findIndex(c=>c.id===id);
  const reached=(key:string)=>cues.some((c,i)=>c.id===key&&i<=position);
  const cue=cues[position];
  const assembling=cues[0].id==="welcome",comparing=cues[0].id==="compare";
  const rows=assembling||(!comparing&&!reached("turn"))?1:2;
  const showTable=assembling?reached("base"):comparing?!reached("challenge"):true;
  const pair=id==="compare"||id==="twins";
  const final=id==="wrap";
  const isFind=id==="find"&&selection;
  const targets=cells[id]??[];
  const delay=travel[id];
  const next=cues[position+1];
  const localTime=next?(next.at-cue.at):0;
  // Keep the sentence on the board. Move only a copy, measured in local coordinates.
  // Starting a new cue (or seeking away) cancels the whole handoff.
  const timed=playing&&!reduced;
  const waitingForWord=timed&&delay!==undefined&&elapsed<delay;
  const animate=timed&&delay!==undefined&&elapsed>=delay&&elapsed<delay+1.05;
  const options=["alone","enough","context","finish","finishZh","which","finishPair","finished","finishCheck"].includes(id);
  useLayoutEffect(()=>{
    const board=root.current;
    if(!board||!animate)return;
    const source=board.querySelector<HTMLElement>("[data-source]");
    const target=board.querySelector<HTMLElement>("[data-target=true] span");
    const copy=board.querySelector<HTMLElement>("[data-copy]");
    if(!source||!target||!copy)return;
    // A marked phrase can include the helper. Start from the verb itself.
    const range=document.createRange();
    const node=source.firstChild;
    const offset=source.textContent?.lastIndexOf(target.textContent??"")??-1;
    if(node&&offset>=0){
      range.setStart(node,offset);
      range.setEnd(node,offset+(target.textContent?.length??0));
    }
    const a=offset>=0&&node?range.getBoundingClientRect():source.getBoundingClientRect();
    const b=target.getBoundingClientRect(),r=board.getBoundingClientRect();
    const x=a.left+a.width/2-r.left,y=a.top+a.height/2-r.top;
    const tx=b.left+b.width/2-r.left,ty=b.top+b.height/2-r.top;
    const move=(x:number,y:number,scale:number)=>`translate(${x}px,${y}px) translate(-50%,-50%) scale(${scale})`;
    const timing={duration:790,easing:"cubic-bezier(.3,0,.18,1)"};
    const flight=copy.animate([{transform:move(x,y,1.23),opacity:0},
      {transform:move(x,y+7,1.22),opacity:1,offset:.16},
      {transform:move(tx,ty,1),opacity:1,offset:.88},{transform:move(tx,ty,1),opacity:0}],timing);
    const landing=target.animate([{opacity:assembling?0:.42},{opacity:assembling?0:.42,offset:.75},{opacity:1}],{...timing,fill:"backwards"});
    const cancel=()=>{flight.cancel();landing.cancel();};
    window.addEventListener("resize",cancel);
    return ()=>{cancel();window.removeEventListener("resize",cancel);};
  },[id,animate,assembling]);

  const mark=final?["played","have played"]:id==="participle"&&timed&&elapsed<4.9?["has taken"]:focus[id];
  const waiting=timed&&localTime>0&&((id==="helper"&&elapsed<localTime-2.2)||(id==="family"&&elapsed<1.35));
  const lines=pair?["过去式和过去分词"]:cue.lines;
  const highlightEnding=id==="ing"&&(!timed||elapsed>=3.2);
  return <div className={s.root} ref={root}>
    <div className={s.lines}>
      {lines.map((line,i)=>{
        const soft=(id==="third"&&i===1)||(id==="past"&&i===0)||(comparing&&lines.length===2&&i===0&&!final);
        const highlight=waiting||soft?undefined:mark?.[mark.length===2?i:0];
        const label=final?["过去式","过去分词"][i]:id==="finishCheck"?"过去分词":undefined;
        return /[一-龥]/.test(line)?<p key={line} lang="zh">{line}</p>:
          <Line key={line} line={line} soft={soft} mark={highlightEnding?"ing":highlight} label={label}/>;
      })}
    </div>
    {showTable&&<table className={s.forms} aria-label="动词形式对照表">
      <thead><tr>{heads.map((head,i)=><th key={head} scope="col">
        {(!assembling||reached(i===0?"base":entries[i]))&&head}
      </th>)}</tr></thead>
      <tbody>{forms.slice(0,rows).map(row=><tr key={row[0]}>
        {row.map((word,i)=>{
          const key=row[0]+":"+i;
          const active=!waitingForWord&&targets.includes(key);
          const visible=!assembling||(reached(entries[i])&&!(waitingForWord&&targets.includes(key)));
          const selected=isFind&&selection.value===key;
          const sweep=(id==="across"||id==="play")&&active;
          return <td key={key} data-target={active} data-sweep={sweep}>
            {isFind?<button aria-label={word+"，"+heads[i]} aria-pressed={!!selected}
              data-state={selected?(selection.locked?"correct":"retry"):undefined}
              disabled={selection.locked} onClick={()=>selection.choose(key)}>{word}</button>:
              visible&&<span lang="en">{word}</span>}
          </td>;
        })}
      </tr>)}</tbody>
    </table>}
    {options&&<div className={[course.bank,s.options].filter(Boolean).join(" ")} data-mistake={!!selection?.value&&!selection.locked} data-correct={selection?.locked}>
      {selection&&selection.options.map(option=><button key={option} disabled={selection.locked} aria-pressed={option===selection.value}
        onClick={()=>selection.choose(option)}>{option}</button>)}
    </div>}
    {animate&&<span aria-hidden="true" data-copy className={s.copy}>{forms[rows-1][Number(targets[0].split(":")[1])]}</span>}
  </div>;
}

const beGroups=[["be"],["am","is","are"],["was","were"],["been"],["being"]];
const beHeads=["原形","现在时","过去式","过去分词","-ing 形式"];

function HearForm({word}:{word:string}){
  const clip=useRecording("/grammar/second/A06/form-"+word+".mp3");
  return <button type="button" className={s.hear} data-active={clip.active}
    aria-label={(clip.status==="error"?"重试朗读 ":clip.active?"暂停朗读 ":"朗读 ")+word}
    onClick={()=>clip.active?clip.pause():clip.play(0)}>
    <audio preload="none" {...clip.events}/>{word}{clip.status==="error"&&<small>重试</small>}
  </button>;
}

function BeTable(){
  return <div className={s.beTable}>
    <div className={s.legend}><Volume2 size={14}/> 点词听读音</div>
    <table className={s.forms} aria-label="be 的形式">
      <thead><tr>{beHeads.map(item=><th key={item} scope="col">{item}</th>)}</tr></thead>
      <tbody><tr>{beGroups.map(group=><td key={group[0]}><div className={s.group}>
        {group.map(word=><HearForm key={word} word={word}/>)}
      </div></td>)}</tr></tbody>
    </table>
  </div>;
}

function Reference({onlyBe=false,onOpen}:{onlyBe?:boolean;onOpen?:()=>void}){
  const [open,setOpen]=useState(false);
  return <div className={s.reference}>
    <button type="button" className={s.trigger} aria-expanded={open} onClick={()=>{if(!open)onOpen?.();setOpen(!open);}}>
      <BookOpen size={15}/>{open?"收起":onlyBe?"查看 be 的其他形式":"查动词形式表"}<ChevronDown size={15}/>
    </button>
    <div className={s.drawer} data-open={open} inert={!open}><div>
      {!onlyBe&&<table className={s.forms} aria-label="动词形式对照表">
        <thead><tr>{heads.map(item=><th scope="col" key={item}>{item}</th>)}</tr></thead>
        <tbody>{[...forms,["write","writes","wrote","written","writing"],["clean","cleans","cleaned","cleaned","cleaning"],
          ["work","works","worked","worked","working"]].map(row=>
          <tr key={row[0]}>{row.map((word,i)=><td lang="en" key={i}>{word}</td>)}</tr>)}</tbody>
      </table>}
      {open&&<BeTable/>}
    </div></div>
  </div>;
}

export function VerbReference(){return <Reference/>;}

function ReadyBoard({id,lines,elapsed,playing,pause}:{id:string;lines:string[];elapsed:number;playing:boolean;pause?:()=>void}){
  const shared=["be","present","extra"].includes(id);
  const showForms=id==="extra"||(id==="present"&&(!playing||elapsed>2.5));
  const compare=shared||id==="one"||(id==="them"&&(!playing||elapsed>3.5));
  if(id==="group")return <p lang="zh">{lines[0]}</p>;
  return <div className={s.root}>
    <div className={s.ready}>
      {lines.map((line,i)=><Line key={line} line={line} soft={!compare&&i<lines.length-1}
        mark={compare&&!shared?beGroups[1][i]:undefined}/>)}
    </div>
    <div className={s.common}>
      {shared&&<><div><small>原形</small><span lang="en">be</span></div>
        {showForms&&<><span className={s.join}/><div><small>现在时</small><span lang="en">am · is · are</span></div></>}</>}
    </div>
    {id==="extra"&&<Reference onlyBe onOpen={pause}/>}
  </div>;
}

function PhotoBoard({id,cues,elapsed,playing}:Props){
  const position=cues.findIndex(c=>c.id===id);
  const scenes=[
    {start:"recallPast",sentence:"pastPhoto",why:"whyPast",mark:"took",cell:2,icon:CalendarDays},
    {start:"recallCount",sentence:"ten",why:"whyCount",mark:"has taken",cell:3,icon:Images},
    {start:"recallNow",sentence:"now",why:"whyNow",mark:"is taking",cell:4,icon:Camera}
  ];
  const cue=cues[position];
  if(id==="camera")return <p lang="zh">{cue.lines[0]}</p>;
  if(id==="close"){
    const focus=elapsed<5.25?0:elapsed<7.6?1:2;
    return <div className={s.lines} data-recap={focus}>
      <Line line={cue.lines[2]} mark={elapsed<3.4?"is taking":"taking"} soft={focus!==0} label="选形式，看词尾"/>
      <Line line="take → took / taken" soft={focus!==1} label="不规则变化，查表核对"/>
      <Line line="We played… / We have played…" mark="have played" soft={false} label="同形时，回到句子判断"/>
    </div>;
  }
  const scene=scenes.find(item=>[item.start,item.sentence,item.why].includes(id))!;
  const Icon=scene.icon;
  const recall=id===scene.start,explain=id===scene.why;
  const locate=explain&&(!playing||elapsed>1.7);
  return <div className={s.root}>
    <div className={s.photo} key={scene.start}><Icon size={19} strokeWidth={1.7}/>{cues.find(c=>c.id===scene.start)!.lines[0]}</div>
    <div className={s.photoLine} aria-live="off">
      {recall?<p lang="en" className={s.lead}>Mia …</p>:
        <Line line={cue.lines[0]} soft={false} mark={explain?scene.mark:undefined}/>}
    </div>
    <table className={s.forms} aria-label="take 的五种形式">
      <thead><tr>{heads.map(head=><th scope="col" key={head}>{head}</th>)}</tr></thead>
      <tbody><tr>{forms[0].map((word,i)=><td lang="en" key={word} data-target={locate&&scene.cell===i}>{word}</td>)}</tr></tbody>
    </table>
  </div>;
}
