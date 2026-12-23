"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { LayoutGroup, MotionConfig, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Lightbulb, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import { phases, scenes, writerExamples, type Interaction, type Scene } from "@/lib/grammar/relative";
import type { LessonView } from "@/lib/grammar/engine";
import ClauseOpening from "./ClauseOpening";
import { blankAnswer,nextOpen,respond,type Answer } from "@/lib/grammar/practice";
import { exerciseNotes } from "@/lib/grammar/explanations";
import { ExplanationAudio,ReadExample, type Accent } from "./ClauseAudio";
import { useGrammarFeedback, type GrammarCue } from "./useGrammarFeedback";
import s from "./ClauseClass.module.css";

type Props={accent:Accent;lesson:LessonView;busy:boolean;send:(op:string,choice?:number)=>Promise<LessonView|undefined>;exit:()=>void;retry:ReactNode};
type Sound={play:(cue:GrammarCue)=>void;stop:()=>void};
const glide={duration:.36,ease:[.2,.75,.2,1] as const};
const intro=scenes.length;
const nextIcon=<ArrowRight size={16}/>;
const resetIcon=<RotateCcw size={15}/>;

// Measure the actual wrapped text so the actions move with the explanation.
function Reveal({children}:{children:ReactNode}){
  const inner=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    const content=inner.current!;
    const resize=()=>{content.parentElement!.style.height=content.offsetHeight+"px";};
    resize();
    const observer=new ResizeObserver(resize);
    observer.observe(content);
    return ()=>observer.disconnect();
  },[]);
  return <div className={s.reveal}><div className={s.measure} ref={inner}>{children}</div></div>;
}

function Feedback({title,children,tone="note",split=false}:{title:string;children:ReactNode;tone?:"right"|"hint"|"note";split?:boolean}){
  return <div key={title} className={s.feedback} data-tone={tone} data-split={split} role="status">
    <strong>{tone==="right"?<svg className={s.tick} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="11"/><path pathLength="1" d="M6.8 12.4l3.45 3.5 7.1-7.6"/>
    </svg>:tone==="hint"?<Lightbulb size={16}/>:null}{title}</strong>
    <p>{children}</p>
  </div>;
}

// Measure resting positions, ignoring Motion's temporary layout transforms.
function Relation({noun}:{noun?:string}){
  const ref=useRef<SVGSVGElement>(null);
  const [line,setLine]=useState<string|null>("");
  useLayoutEffect(()=>{
    const board=ref.current!.parentElement!;
    const from=board.querySelector<HTMLElement>("[data-from=true]");
    const to=board.querySelector<HTMLElement>("[data-to=true]");
    if(!from||!to)return;
    const measure=()=>{
      const x=from.offsetLeft+from.offsetWidth/2, y=from.offsetTop+from.offsetHeight-3;
      const u=to.offsetLeft+to.offsetWidth/2, v=to.offsetTop+3;
      const last=from.parentElement?.lastElementChild as HTMLElement|null;
      if(noun&&last&&last.offsetTop>from.offsetTop){
        setLine(null);
        return;
      }
      const middle=(y+v)/2;
      setLine(`M ${x} ${y} C ${x} ${middle+8} ${u} ${middle-8} ${u} ${v}`);
    };
    measure();
    const observer=new ResizeObserver(measure);
    [board,from,to].forEach(el=>observer.observe(el));
    return ()=>observer.disconnect();
  },[noun]);
  return <>
    <svg ref={ref} className={s.relation} aria-hidden="true">
      {line&&<path key={line} d={line} pathLength="1"/>}
    </svg>
    {line===null&&<span className={s.relationLabel}>修饰 {noun}</span>}
  </>;
}

function Omit({done,accent}:{accent:Accent;done:()=>void}){
  const [removed,set]=useState([false,false]);
  const [tried,remember]=useState([false,false]);
  return <div className={s.duo}>{["called me","I called"].map((tail,i)=>
    <div key={tail}>
      <div className={s.line} lang="en"><motion.span layout="position">The writer</motion.span>
        {!removed[i]?<motion.span layout="position" className={s.ink}>who</motion.span>:i===0?<span className={s.gap}>___</span>:null}
        <motion.span layout="position">{tail} lives nearby.</motion.span>
        {!removed[i]&&<ReadExample sentence={writerExamples[i]} accent={accent}/>}</div>
      <div className={s.caption}><span aria-live="polite">{removed[i]?i===0?"缺少主语。是谁打给我的？这里不能直接删掉 who。":"句子完整。I 是主语，who 是 called 的宾语。":i===0?"给我打电话的作家住在附近。":"我给那位作家打过电话，那位作家住在附近。"}</span>
        <button onClick={()=>{
          set(removed.map((v,j)=>j===i?!v:v));
          remember(tried.map((v,j)=>j===i||v));
          if(tried[1-i])done();
        }}>{removed[i]?"恢复":"拿掉"} who</button></div>
    </div>)}</div>;
}

type InputProps={
  kind:Interaction;sentence:string;pieces:string[];locked:boolean;value:string;
  onPick:(v:string)=>void;split?:boolean|null;mistake?:boolean;correct?:boolean;onToggle?:()=>void;
};

// One stroke per visual line, even when the sentence wraps or fonts load late.
function SelectionInk({start,end}:{start:number;end:number}){
  const ref=useRef<SVGSVGElement>(null);
  const [lines,draw]=useState<{x:number;y:number;width:number;height:number}[]>([]);
  useLayoutEffect(()=>{
    const board=ref.current!.parentElement!;
    const selected=Array.from(board.querySelectorAll<HTMLButtonElement>("button[aria-pressed=true]"));
    const measure=()=>{
      const rows=new Map<number,{left:number;right:number;height:number}>();
      for(const word of selected){
        const {offsetTop:y,offsetLeft:x,offsetWidth:w,offsetHeight:h}=word;
        const row=rows.get(y);
        if(row)row.right=x+w;
        else rows.set(y,{left:x,right:x+w,height:h});
      }
      draw(Array.from(rows,([y,{left,right,height}])=>({
        x:left-3,y:y+height*.1,width:right-left+6,height:height*.85
      })));
    };
    measure();
    const observer=new ResizeObserver(measure);
    observer.observe(board);
    selected.forEach(word=>observer.observe(word));
    return ()=>observer.disconnect();
  },[start,end]);
  return <svg className={s.strokes} aria-hidden="true" ref={ref}>
    {lines.map((bounds,i)=><image key={i} {...bounds} href="/brand/word-brush.svg" preserveAspectRatio="none"/>)}
  </svg>;
}

function WordSelection({kind,sentence,locked,value,onPick,split,mistake,correct,onToggle}:InputProps){
  const [anchor,begin]=useState<number|null>(null);
  const [hover,preview]=useState<number|null>(null);
  const drag=useRef<number|null>(null);
  const dragged=useRef(false);
  const words=sentence.replace(/[.?!]$/,"").split(" ");
  const range=kind==="span";
  const first=anchor??(value?words.indexOf(value.split(" ")[0]):-1);
  const last=anchor!==null?(hover??anchor):first+value.split(" ").length-1;
  const start=Math.min(first,last),end=Math.max(first,last);
  const select=(a:number,b:number)=>{
    onPick(words.slice(Math.min(a,b),Math.max(a,b)+1).join(" "));
    begin(null);preview(null);
  };
  function pick(i:number){
    if(!range)onPick(words[i]);
    else if(anchor!==null)select(anchor,i);
    else{begin(i);preview(null);onPick("");}
  }
  function token(word:string,i:number){
    const on=i>=start&&i<=end;
    const noun=!!onToggle&&i===start-1;
    return <motion.button key={i} layout="position" layoutId={"w"+i}
      data-from={split&&noun}
      data-noun={noun}
      disabled={locked} aria-pressed={on}
      onPointerDown={e=>{
        dragged.current=false;
        if(!range||e.pointerType!=="mouse"||e.button!==0)return;
        drag.current=i;
      }}
      onPointerEnter={e=>{
        if(locked||!range||e.pointerType!=="mouse")return;
        if(e.buttons===1&&drag.current!==null&&i!==drag.current){
          if(!dragged.current){begin(drag.current);onPick("");}
          dragged.current=true;
        }
        preview(i);
      }}
      onPointerUp={()=>{
        if(!locked&&drag.current!==null&&dragged.current)select(drag.current,i);
        drag.current=null;
      }}
      onClick={e=>{if(!dragged.current||e.detail===0)pick(i);}}
    >{word}{i===words.length-1?sentence.slice(-1):""}</motion.button>;
  }
  return <div className={s.board} data-correct={correct} data-mistake={mistake}>
    <div className={s.diagram} data-mistake={mistake} onPointerLeave={()=>{drag.current=null;preview(null);}}>
      <div className={s.words} lang="en">
        {!split&&start>=0&&<SelectionInk start={start} end={end}/>}
        {words.map((w,i)=>split&&i>=start&&i<=end?null:token(w,i))}
      </div>
      {split&&<>
        <div className={s.branch} data-to="true" lang="en"><SelectionInk start={start} end={end}/>{words.map((w,i)=>i>=start&&i<=end?token(w,i):null)}</div>
        <Relation noun={words[start-1]}/>
      </>}
    </div>
    <Reveal>{onToggle?<button className={s.toggle} aria-expanded={!!split} disabled={split===null} onClick={onToggle}>
      {resetIcon}{split?"还原句子":"再拆一次"}</button>:
      (!locked||correct===undefined)&&<div className={s.instruction}>
        {range?(anchor!==null?"再点另一个端点，选中整段":value?"已选中一段":"点选首尾两个词，或按住鼠标划选"):"点选一个单词"}
        {(anchor!==null||value)&&<button disabled={locked} onClick={()=>{begin(null);preview(null);onPick("");}}>清除选择</button>}
      </div>}</Reveal>
  </div>;
}

function SentenceInput(props:InputProps){
  const {kind,sentence,pieces,locked,value,onPick,mistake}=props;
  const [order,sort]=useState<string[]>(()=>value?pieces.filter(p=>value.includes(p)).sort((a,b)=>value.indexOf(a)-value.indexOf(b)):[]);
  if(kind==="order")return <>
    <p className={s.small}>{sentence}</p>
    <div className={s.builder} data-correct={props.correct} data-mistake={mistake}>{order.map((part,i)=><motion.button key={part} layoutId={part} disabled={locked}
      onClick={()=>{sort(order.filter((_,j)=>j!==i));onPick("");}}>{part}</motion.button>)}
      {!order.length&&<span>按顺序点选下方词组</span>}</div>
    <div className={s.bank}>{pieces.map(part=>order.includes(part)?null:<motion.button key={part} layoutId={part} disabled={locked}
      onClick={()=>{const next=[...order,part];sort(next);onPick(next.length===pieces.length?next.join(" "):"");}}>{part}</motion.button>)}</div>
  </>;
  if(kind==="choice")return <>
    {sentence.split("\n").map(line=><p key={line} className={/[a-z]{3}/i.test(line)?s.line:s.small}>{line}</p>)}
    <div className={s.bank} data-correct={props.correct} data-mistake={mistake}>{pieces.map(item=><button key={item} disabled={locked} aria-pressed={value===item} onClick={()=>onPick(item)}>{item}</button>)}</div>
  </>;
  return <WordSelection {...props}/>;
}

function correction(scene:Scene,picked:string){
  if(scene.wordHints?.[picked])return scene.wordHints[picked];
  if(scene.kind==="order"&&!picked.includes("I thanked this morning"))return "说明道谢的时间，把 this morning 紧接在 thanked 后面。";
  if(scene.kind!=="span")return scene.hint;
  const {answer,sentence}=scene;
  const selected=sentence.indexOf(picked),start=sentence.indexOf(answer);
  if(selected===start){
    if(picked.length<answer.length)return scene.shortHint??"开头找对了。描述还没结束，试着再往后读一点。";
    return scene.longHint??"开头找对了。把主句的动作留在外面，再收短一点。";
  }
  if(picked.endsWith(answer))return "结尾找对了。被描述的名词要留在主句里，试着把开头往后移。";
  return scene.hint;
}

function Coach({scene,complete,busy,returning,accent,sound,muted,mute}:{
  scene:Scene;accent:Accent;complete:()=>void;busy:boolean;returning:boolean;
  sound:Sound;muted:boolean;mute:(value:boolean)=>void;
}){
  const [picked,pick]=useState("");
  const [solved,solve]=useState<"answer"|"demo"|null>(null);
  const [wrong,miss]=useState<string[]>([]);
  const [hint,show]=useState(false);
  const [split,separate]=useState<boolean|null>(null);
  const [turn,reset]=useState(0);
  const reduced=useReducedMotion();
  const clear=()=>{sound.stop();solve(null);pick("");reset(turn+1);miss([]);show(false);separate(null);};
  const sample=scene.kind==="omit";
  const last=scene===scenes.at(-1);
  const previous=wrong.at(-1);
  const revealed=solved&&scene.revealSpan;
  const invalid=!!picked&&previous===picked;
  const correct=solved==="answer";
  const finish=(how:"answer"|"demo")=>{
    if(solved)return;
    solve(how);
    if(how==="demo"){
      if(!sample)sound.play("demo");
    }else if(last&&!returning)sound.play("practice");
    else if(scene.explanation)sound.play("right");
    else if(previous)sound.play("corrected");
    else sound.play(scene===scenes[1]?"found":"right");
  };
  // Allow the learner to see the confirmed selection before moving the clause.
  useEffect(()=>{
    if(!solved||!scene.split)return;
    const timer=window.setTimeout(()=>separate(true),reduced?0:320);
    return ()=>window.clearTimeout(timer);
  },[scene,solved,reduced]);

  if(scene.kind==="demo")return <>
    <h1>{scene.title}</h1><p className={s.prompt}>{scene.prompt}</p>
    <div className={s.board}>
      {scene.board?.map(line=><p key={line} className={s.before} lang="en">{line}<ReadExample sentence={line} accent={accent}/></p>)}
      <p className={s.line} lang="en">{scene.sentence}<ReadExample sentence={scene.sentence} accent={accent}/></p>
    </div>
    <Feedback title="看变化">{scene.note}</Feedback>
    {scene.explanation&&<ExplanationAudio name={scene.explanation} auto muted={muted}/>}
    <div className={s.controls}><button className="btn btn-accent" disabled={busy} onClick={complete}>{scene.next??"继续"}{nextIcon}</button></div>
  </>;
  if(scene.kind==="merge")return <ClauseOpening muted={muted} mute={mute} title={scene.title} relation={<Relation/>} next={complete} busy={busy}/>;
  return <>
    <h1>{scene.title}</h1><p className={s.prompt}>{solved&&scene.corrected?"改好后的句子":scene.prompt}{!sample&&!scene.corrected&&<ReadExample sentence={scene.sentence} accent={accent}/>}</p>
    {scene.gloss&&<details className={s.gloss}><summary>查看词义</summary>{scene.gloss}</details>}
    {revealed?<WordSelection kind="span" sentence={scene.sentence} pieces={[]} locked correct
      value={revealed} split={split} onPick={()=>{}} onToggle={()=>separate(!split)}/>:
      solved&&scene.corrected?<p className={s.line} lang="en">{scene.corrected}<ReadExample sentence={scene.corrected} accent={accent}/></p>:
      scene.kind==="omit"?<Omit accent={accent} key={turn} done={()=>finish("demo")}/>:
      <SentenceInput key={turn} kind={scene.kind} sentence={scene.sentence} pieces={scene.pieces??[]} locked={!!solved}
        correct={correct} split={split} mistake={!solved&&invalid} value={picked} onPick={value=>{if(invalid)sound.stop();pick(value);}}
        onToggle={solved&&scene.split?()=>separate(!split):undefined}/>}
    <Reveal>
      {solved&&scene.board?.map(line=><p key={line} lang="en" className={s.contrast}>{line}</p>)}
      {solved?<Feedback tone={correct?"right":"note"} split={scene.split}
        title={sample?"判断的关键是，谁在打电话":solved==="demo"?"看看这一步":scene.success??"答对了"}>{scene.note}</Feedback>:
        hint?<Feedback tone="hint" title={previous?(invalid?"再试一次":"上一次的提示"):"给你一个线索"}>{previous?correction(scene,previous):scene.hint}</Feedback>:
        scene.guide&&<Feedback title="怎么读这句话">{scene.guide}</Feedback>}
      {!solved&&!picked&&!previous&&scene.introAudio&&<ExplanationAudio name={scene.introAudio} auto muted={muted}/>}
      {!solved&&scene.introAudio==="repeat"&&<p className={s.before} lang="en">I bought it.<ReadExample sentence="I bought it." accent={accent}/></p>}
      {solved&&scene.explanation&&<ExplanationAudio name={scene.explanation} auto={correct&&!sample&&!last} muted={muted} delay={scene.split?850:460}/>}
    </Reveal>
    {solved?<div key="done" className={s.controls} data-result={scene.split?"split":"done"}>
      <button disabled={busy} className="btn btn-ghost" onClick={clear}>{resetIcon}{sample?"再看一次":"重新试试"}</button>
      <button disabled={busy} className="btn btn-accent" onClick={complete}>{last?(returning?"结束回看":"进入课后练习"):scene.next??"继续"}{nextIcon}</button>
    </div>:scene.answer&&<div key="answer" className={s.controls}>
      <button className="btn btn-ghost" onClick={()=>{
        if(wrong.length>=1){reset(turn+1);pick(scene.answer);finish("demo");}
        else show(!hint);
      }}>
        <Lightbulb size={16}/>{wrong.length>=1?"看示范":hint?"收起提示":"给我提示"}</button>
      <button className="btn btn-accent" disabled={!picked||busy||invalid} onClick={()=>{
        if(picked===scene.answer)finish("answer");
        else{
          show(true);
          miss([...wrong.filter(v=>v!==picked),picked]);
          if(!previous)sound.play("again");
        }
      }}>确认选择 <Check size={16}/></button>
    </div>}
  </>;
}

function practiceHint(index:number,picked:string,fallback:string){
  switch(index){
    case 0:return picked==="bridge"?"桥是被设计的。谁设计了桥？":picked==="who"?"你找到了关系词，往前找它指的人。":fallback;
    case 1:return picked.includes("tastes")?"汤尝起来怎么样？把它留给主句。":picked==="Dad made"?"原句里有连接两部分的词，也要选上。":fallback;
    case 2:return picked==="who she"?"who 和 she 都指那个女孩。sits 需要几个主语？":
      picked==="she"?"想想开场。把两个句子接起来时，She 换成了什么？":picked==="不填"?"单看 sits next to me，谁坐在旁边？从句里缺了什么？":fallback;
    case 3:return picked&&!picked.includes("I met yesterday")?"昨天发生的是见面。把 yesterday 放到 met 后面。":fallback;
    case 5:return picked==="we"?"we 是听歌的人。找的是听了什么。":"保留 that，看看 heard 后哪个词也表示那首歌。";
    case 6:return picked.includes("belong")?"钥匙属于谁，是主句说的事。":fallback;
    case 8:return picked==="has"?"has 是助动词。哪个词说出了变化？":picked==="cycle"?"学生做什么和人数有什么变化是两件事。":fallback;
    case 9:return picked.includes("have")?"把 have changed 留给主句。":picked.startsWith("that")?"研究人员什么时候展示了结果？":fallback;
    default:return fallback;
  }
}

function Practice({lesson,busy,send,sound,muted}:Props & {sound:Sound;muted:boolean}){
  const q=lesson.question!;
  const [value,pick]=useState(q.selected!==null?q.options[q.selected]:q.first!==null?q.options[q.first]:"");
  const result=q.feedback;
  const idx=lesson.step-intro;
  const explanation=exerciseNotes[idx+1];
  const chosen=q.options.indexOf(value);
  const current=result?q.options[q.selected!]:value;
  const submit=async()=>{
    const confirmed=await send("answer",chosen);
    const ack=confirmed?.question;
    if(!ack||confirmed.step!==lesson.step)return;
    if(ack.feedback&&ack.selected===ack.feedback.answer)sound.play(q.first!==null?"corrected":"right");
    else if(!ack.feedback&&ack.first!==null)sound.play("again");
  };
  return <>
    <h1>{q.prompt}</h1>
    {idx===0&&!result&&<p className={s.prompt}>共 10 题，可跳过再回来。需要时可以看提示。</p>}
    {idx===5&&<p className={s.prompt}>{result?"我们听过的那首歌很好听。":"待修改 · 想表达“我们听过的那首歌很好听”。"}</p>}
    {idx===9&&<details className={s.gloss}><summary>查看词义</summary>findings 研究结果 · presented 展示 · clinical practice 临床实践</details>}
    {idx===5&&result?<p className={s.line} lang="en">The song that we heard was lovely.</p>:
    <SentenceInput kind={q.kind} sentence={q.sentence} pieces={q.kind==="choice"?q.options:q.pieces}
      locked={busy||!!result} correct={result?q.selected===result.answer:undefined}
      mistake={result?q.selected!==result.answer:chosen===q.first} value={current}
      onPick={next=>{if(chosen===q.first)sound.stop();pick(next);}}/>}
    <Reveal>
      {result?<Feedback tone={q.selected===result.answer?"right":"hint"}
        title={result.independent?"回答正确":q.selected===result.answer?"在提示下答对了":"正确答案是 "+q.options[result.answer]}>
        {result.explanation}</Feedback>:q.hint&&<Feedback tone="hint" title={q.first!==null?"再试一次":"给你一个线索"}>{practiceHint(idx,q.first===null?"":q.options[q.first],q.hint)}</Feedback>}
      {result&&explanation&&<ExplanationAudio name={explanation} muted={muted}/>}
    </Reveal>
    <div className={s.controls} key={result?"done":"answer"} data-result={result?"done":undefined}>
      {result?<button className="btn btn-accent" disabled={busy} onClick={()=>send("next")}>
        {lesson.complete?"课堂回顾":"下一题"}{nextIcon}</button>:<>
        {!q.hint&&<button className="btn btn-ghost" disabled={busy} onClick={()=>send("hint")}><Lightbulb size={16}/>给我提示</button>}
        <button className="btn btn-accent" disabled={busy||chosen<0||chosen===q.first} onClick={submit}>提交答案 <Check size={16}/></button></>}
    </div>
    {!result&&lesson.items.filter(a=>!a.done).length>1&&<button className={s.back} disabled={busy} onClick={()=>send("next")}>跳过这题 {nextIcon}</button>}
  </>;
}

type Rehearsal={cursor:number;answers:Answer[]};

function rehearsalView(saved:LessonView,run:Rehearsal):LessonView{
  const items=run.answers.map(a=>({done:a.selected!==null,visited:a.first!==null||a.hint,helped:a.hint,wrong:false}));
  const a=run.answers[run.cursor];
  const q=saved.review[run.cursor];
  const question=q?{...q,first:a.first,selected:a.selected,hint:a.hint?q.hint:null,
    feedback:a.selected===null?null:{...q.feedback!,independent:!a.hint}}:null;
  return {...saved,items,question,step:intro+run.cursor,complete:items.every(a=>a.done),
    helpedSteps:items.flatMap((a,i)=>a.done&&a.helped?[i]:[])};
}

function PracticeNav({lesson,busy,jump}:{lesson:LessonView;busy:boolean;jump:(i:number)=>void}){
  const count=lesson.items.filter(a=>a.done).length;
  return <aside className={s.numberPanel} aria-label="练习题号">
    <div>练习进度 <strong>{count} / {lesson.practiceCount}</strong></div>
    <div className={s.numbers}>{lesson.items.map(({done,visited,helped},i)=>{
      const current=lesson.step===intro+i;
      const label=done?helped?"已完成，需巩固":"已完成":visited?"待完成":"未作答";
      return <button key={i} aria-label={`第 ${i+1} 题，${label}`} title={label}
        aria-current={current?"step":undefined} data-done={done} data-dot={done?helped:visited&&!current}
        disabled={busy||current} onClick={()=>jump(i)}>
        {String(i+1).padStart(2,"0")}{done&&<Check size={12}/>}
      </button>;
    })}</div>
    <small>{count===lesson.practiceCount?"全部完成":"还有 "+(lesson.practiceCount-count)+" 题待完成"}</small>
  </aside>;
}

export default function ClauseClass(props:Props){
  const {lesson:saved,busy,send,exit,retry}=props;
  const [replay,seek]=useState<number|null>(null);
  const [browse,browseAt]=useState<number|null>(null);
  const [run,setRun]=useState<Rehearsal|null>(null);
  const [muted,mute]=useState(false);
  const [recap,readRecap]=useState(false);
  const archived=saved.review.length>0;
  const l=run?rehearsalView(saved,run):archived&&browse!==null?
    {...saved,question:saved.review[browse],step:intro+browse}:saved;
  const index=replay??l.step;
  const sound=useGrammarFeedback(muted,index);
  const scene=scenes[index];
  const phase=scene?.phase??(l.question?5:6);
  const heading=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    heading.current?.focus({preventScroll:true});
    heading.current?.closest(".main-viewport")?.scrollTo({top:0,behavior:"instant"});
  },[index]);
  const lessonNames=["指代","从句边界","关系词","语序","省略条件","重复宾语","省略结构","句子成分","主句谓语","长句拆解"];
  const next=()=>{
    if(replay!==null)seek(index+1===intro||index+1===l.step?null:index+1);
    else void send("advance");
  };
  const jump=(i:number)=>{
    readRecap(false);
    if(run)setRun({...run,cursor:i});
    else if(archived)browseAt(i);
    else void send("jump",intro+i);
  };
  const summary=async()=>{
    if(!l.complete)return;
    seek(null);
    if(run)setRun({...run,cursor:l.practiceCount});
    else if(archived)browseAt(null);
    else{
      readRecap(true);
      await send("summary");
    }
  };
  const navigate=(i:number)=>{
    if(busy||i===phase)return;
    readRecap(false);
    if(i===6){void summary();return;}
    if(i===5){
      seek(null);
      if(!l.question)jump(Math.max(0,l.items.findIndex(a=>!a.done)));
      return;
    }
    const target=scenes.findIndex(item=>item.phase===i);
    if(l.step>=intro||target<l.step)seek(target);
    else{
      seek(null);
      if(target!==l.step)void send("jump",target);
    }
  };
  const act:Props["send"]=async(op,choice)=>{
    if(op==="next"){
      if(l.complete){await summary();return;}
      if(!run)return send("next");
      jump(nextOpen(l.items.map(a=>a.done),run.cursor));
      return;
    }
    if(!run)return send(op,choice);
    const answers=run.answers.slice();
    const {cursor}=run;
    answers[cursor]=respond(answers[cursor],op==="hint"?null:choice!,saved.review[cursor].feedback!.answer);
    const updated={cursor,answers};
    setRun(updated);
    return rehearsalView(saved,updated);
  };
  const restart=()=>{
    readRecap(false);
    browseAt(null);
    setRun({cursor:0,answers:Array.from({length:l.practiceCount},blankAnswer)});
  };
  const completed=l.practiceCount-l.helpedSteps.length;
  return <MotionConfig reducedMotion="user" transition={glide}>
    <section className={s.page} aria-busy={busy}>
      <header className={s.bar}>
        <div className={s.headerStart}>
          <button disabled={busy} onClick={exit}><X size={17}/>退出课堂</button>
          {index>0&&<button aria-label={muted?"开启课堂提示音":"关闭课堂提示音"} title={muted?"开启课堂提示音":"关闭课堂提示音"}
            onClick={()=>mute(!muted)}>{muted?<VolumeX size={17}/>:<Volume2 size={17}/>}</button>}
        </div>
        <strong>定语从句</strong>
        {replay!==null?<button disabled={busy} onClick={()=>seek(null)}>返回进度</button>:scene?
          <div className={s.links}>{index>0&&<button disabled={busy} onClick={()=>seek(0)}>从头回看</button>}<button disabled={busy} onClick={()=>navigate(5)}>直接练习</button></div>:
          <button disabled={busy} onClick={()=>navigate(0)}>回看讲解</button>}
      </header>
      <nav className={s.track} aria-label="课堂阶段">{phases.map((p,i)=>{
        const locked=i===6&&!l.complete;
        return <button key={p} aria-label={p} aria-current={i===phase?"step":undefined} aria-disabled={locked||busy}
          onClick={()=>{if(!locked)navigate(i);}}>
          <i data-filled={i===phase||i<phase&&i<5||i===5&&l.complete} data-current={i===phase}/>
          <span>{locked?"完成全部练习后回顾":p}</span>
        </button>;
      })}</nav>
      {retry}
      {l.updatedEdition&&<p className={s.disclaimer}>课程已更新，已保留可沿用的进度。第 3 题已换题，请重新作答。</p>}
      {busy&&<span className={s.saving} role="status">正在同步…</span>}
      <div className={s.main} data-practice={phase===5}>
      <div className={s.body} tabIndex={-1} ref={heading}>
        {index>0&&<div className={s.kicker}>0{phase+1} <span/> {phase===5&&run?"自主重练":phases[phase]}
          {phase===5&&" · "+(index-intro+1)+" / "+l.practiceCount}</div>}
        <LayoutGroup id={"lesson-"+index}>
          <div className={s.stage} key={index}>
            {scene?<Coach muted={muted} mute={mute} sound={sound} accent={props.accent} scene={scene} complete={next} busy={busy} returning={replay!==null}/>:
            l.question?<Practice sound={sound} muted={muted} {...props} lesson={l} send={act}/>:<>
              <h1>{run?"重练完成":"定语从句 · 课堂回顾"}</h1>
              <p className={s.prompt}>共 {l.practiceCount} 题，独立答对 {completed} 题{completed<l.practiceCount?`，还需巩固 ${l.helpedSteps.length} 题`:""}。</p>
              <div className={s.summary}>
                <p>先找被描述的名词，再把修饰它的从句单独拿出来，最后读一读剩下的主干。最后放回描述，确认说的是哪一个。</p>
                <p>只省关系词时，先还原短句。本课这类限定性从句里，作主语不能直接省，作动词宾语可以省。</p>
                <ExplanationAudio name="recap" auto={recap&&!run} muted={muted}/>
                <div className={s.skills}>
                  {["找到修饰对象","拆出从句和主干","判断关系词的用法"].map((skill,k)=>{
                    const needs=l.helpedSteps.filter(i=>[[0],[1,3,6,8,9],[2,4,5,7]][k].includes(i));
                    return <div key={skill}><span>{skill}</span><small data-review={needs.length>0}>
                      {needs.length?"再练 · "+needs.map(i=>lessonNames[i]).join("、"):"本次独立答对"}</small></div>;
                  })}
                </div>
              </div>
              <div className={s.controls}>
                <button className="btn btn-ghost" onClick={()=>jump(l.helpedSteps[0]??0)}>{l.helpedSteps.length?"查看巩固题":"查看答案"}</button>
                <button className="btn btn-secondary" onClick={restart}>{resetIcon}重新练习</button>
                <button className="btn btn-accent" onClick={exit}>返回目录 {nextIcon}</button>
              </div>
              <p className={s.disclaimer}>重新练习仅在本次课堂内有效，保留首次作答记录。</p>
            </>}
          </div>
        </LayoutGroup>
        {scene&&index>0&&<button className={s.back} disabled={busy} onClick={()=>seek(index-1)}><ArrowLeft size={15}/>上一步</button>}
        {run&&phase!==6&&<button className={s.back} onClick={()=>{setRun(null);seek(null);}}>结束重练，返回首次回顾</button>}
      </div>
      {phase===5&&<PracticeNav lesson={l} busy={busy} jump={jump}/>}
      </div>
    </section>
  </MotionConfig>;
}
