"use client";

import {Fragment,useState} from "react";
import {ArrowRight,Check,Lightbulb,Pause,RotateCcw,Volume2} from "lucide-react";
import type {Comparison,Dissection,Part} from "@/lib/grammar/reading-workshop";
import type {ReadingProps} from "./grammarClassrooms";
import {WordSelection} from "./ClauseClass";
import {useRecording} from "./ClauseAudio";
import guided from "./ClauseGuided.module.css";
import s from "./ReadingWorkshop.module.css";

export {ReadingBoard} from "./ReadingBoard";

function ReadOriginal({file,finishPrompt}:{file:string;finishPrompt:()=>void}){
  const voice=useRecording(file);
  return <>
    <audio {...voice.events} preload="none"/>
    <button onClick={()=>{
      if(voice.active){voice.pause();return;}
      finishPrompt();
      voice.play(voice.events.ref.current?.ended?0:undefined);
    }}>
      {voice.active?<Pause size={15}/>:<Volume2 size={16}/>}
      {voice.status==="error"?"重试朗读":voice.status==="loading"?"加载中…":voice.active?"暂停原文":"听原文"}
    </button>
  </>;
}

function MatchedText({text,ink}:{text:string;ink?:string}){
  const pos=ink?text.indexOf(ink):-1;
  if(pos<0||!ink)return <>{text}</>;
  return <>{text.slice(0,pos)}<mark key={pos+ink}>{ink}</mark>{text.slice(pos+ink.length)}</>;
}

function DividedText({scene,ink,version}:{scene:Comparison;ink?:string;version?:number}){
  const {sentence:text,divisions}=scene;
  if(!divisions)return <MatchedText text={text} ink={ink}/>;
  // Reserve the same space for either cut, including before reveal. The
  // evidence can cross a break, so intersect it with each piece in place.
  const start=ink?text.indexOf(ink):-1;
  const cuts=divisions.map(({after},i)=>({end:text.indexOf(after+" ")+after.length,i}));
  cuts.sort((a,b)=>a.end-b.end);
  return <>{[...cuts,{end:text.length,i:-1}].map(({end,i},index)=>{
    const from=cuts[index-1]?.end??0;
    const match=ink&&end>start&&from<start+ink.length?text.slice(Math.max(from,start),Math.min(end,start+ink.length)):undefined;
    return <Fragment key={end}>
      <MatchedText text={text.slice(from,end)} ink={match}/>
      {i>=0&&<i className={s.breakPoint} data-stop={i===version} aria-hidden={i!==version}
        aria-label={i===version?"可在这里分句":undefined}/>}
    </Fragment>;
  })}</>;
}

// Expression is private. Only the student's decision to resume is remembered.
// The same correspondence works for a translation, a headline or a paraphrase.
function Compare({scene,clip,muted,replay,done,finishPrompt}:ReadingProps&{scene:Comparison}){
  const [open,setOpen]=useState(false);
  const [help,setHelp]=useState(false);
  const [selected,select]=useState<number|null>(null);
  const [version,change]=useState<0|1>(0);
  const point=open&&selected!==null?scene.points[selected]:undefined;
  const other=version===1?scene.divisions?.[1]:undefined;
  return <div className={s.work} data-mode="retell">
    <p className={s.prompt}>{scene.prompt}</p>
    <div className={s.paper}>
      <div lang="en" className={s.source}><DividedText scene={scene} ink={point?.source} version={open?version:undefined}/></div>
      {!open&&scene.gloss&&<details className={s.gloss}><summary>词语提示</summary>{scene.gloss}</details>}
      {open&&<div className={s.compare}>
        {scene.divisions?<div role="group" className={s.divisions} aria-label="两种分句方法">
          {scene.divisions.map(({label},i)=><button key={label} aria-pressed={version===i}
            onClick={()=>change(i===1?1:0)}>{label}</button>)}
        </div>:<div className={s.caption}>一种说法</div>}
        <p className={s.translation} key={version} aria-live="polite">
          <MatchedText text={other?.translation??scene.translation} ink={selected!==null&&other?other.targets[selected]:point?.target}/>
        </p>
        <div className={s.points} role="group" aria-label="对照原文">
          {scene.points.map(({label},i)=><button key={label} aria-pressed={i===selected}
            onClick={()=>select(selected===i?null:i)}>{label}</button>)}
        </div>
        <p className={s.note} role="status">
          {point?.why??scene.alternative??"中文说法可以不同。点上面的要点，看看原文和译文怎么对应。"}
        </p>
      </div>}
    </div>
    {!open&&<p role="status" className={s.note}>{help?scene.hint:"可以默想，也可以说出来。这里不录音，不计分。"}</p>}
    <div className={s.actions}>
      {clip&&!muted&&<ReadOriginal file={clip} finishPrompt={finishPrompt}/>}
      <button onClick={()=>replay()}><RotateCcw size={14}/>回看讲解</button>
      {!open&&!help&&<button onClick={()=>{finishPrompt();setHelp(true)}}><Lightbulb size={15}/>给我提示</button>}
      <button className={open?undefined:s.primary} aria-expanded={open}
        onClick={()=>{finishPrompt();setOpen(!open);select(null);change(0)}}>
        {open?"收起对照":scene.action??"对照译法"}
      </button>
      {open&&<button className={s.primary} onClick={()=>done()}>继续讲解<ArrowRight size={15}/></button>}
    </div>
  </div>;
}

function bounds(part:Part){
  return part.start===part.end?"@"+part.start:"@"+part.start+"-"+part.end;
}
function Parse({scene,replay,finishPrompt,done}:ReadingProps&{scene:Dissection}){
  const [active,choose]=useState(0);
  const [kept,keep]=useState<number|null>(null);
  const [value,pick]=useState("");
  const [helped,help]=useState(false);
  const [demonstrated,show]=useState<number|null>(null);
  const current=scene.parts[active],other=kept===null?undefined:scene.parts[kept];
  const complete=!!other&&value===bounds(current);
  const wrong=!!value&&!complete;
  function submit(v:string,showing=false){
    if(complete)return;
    finishPrompt();
    if(showing)show(active);
    help(false);
    if(v===bounds(current)&&kept===null){
      keep(active);choose(1-active);pick("");
    }else pick(v);
  }
  const feedback=complete?current.why:wrong?(current.near?.[value]??current.hint):
    helped?current.hint:other?other.why+"接着圈出「"+current.label+"」这一组。":"可以先圈任意一组。想换顺序，点上方另一项。";
  const outcome=demonstrated===active?"示范完成。":demonstrated===null?"两处都找到了。":"这一步找对了。";
  return <div className={s.work} data-mode="structure">
    <p className={s.prompt}>{scene.prompt}</p>
    <div role="group" aria-label="选择要圈的部分" className={s.parts}>
      {scene.parts.map((part,i)=>{
        const finished=complete||i===kept;
        return <button key={part.label} disabled={finished} aria-pressed={!finished&&i===active}
          onClick={()=>{if(active!==i){choose(i);pick("");help(false)}}}>
          {finished&&<Check size={15}/>}{part.label}
        </button>;
      })}
    </div>
    <div className={s.selection+" "+guided.inFlow}>
      <WordSelection key={active} stationary guided basicRange selection={{
        // Balance long lines without giving away the grammar boundary.
        wrapBefore:Math.ceil(scene.sentence.split(/\s+/).length/2),
        retain:other?[other.start,other.end]:undefined
      }}
        kind="span" pieces={[]} sentence={scene.sentence} gloss={scene.gloss}
        value={value} onPick={submit} locked={complete} correct={complete} mistake={wrong}/>
    </div>
    <p className={s.note} role="status" data-wrong={wrong} data-complete={complete}>
      {complete&&outcome}{feedback}
    </p>
    <div className={s.actions}>
      <button onClick={()=>replay()}><RotateCcw size={14}/>回看讲解</button>
      {!complete&&(wrong||helped?<button onClick={()=>submit(bounds(current),true)}>看这一步</button>:
        <button onClick={()=>{finishPrompt();help(true)}}><Lightbulb size={15}/>给我提示</button>)}
      {complete&&<button className={s.primary} onClick={()=>done()}>继续讲解<ArrowRight size={15}/></button>}
    </div>
  </div>;
}
export function ReadingWorkshop(props:ReadingProps){
  return props.scene.kind==="retell"?<Compare {...props} scene={props.scene}/>:<Parse {...props} scene={props.scene}/>;
}
