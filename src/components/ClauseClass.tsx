"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { LayoutGroup, MotionConfig, motion } from "framer-motion";
import { ArrowRight, Check, Lightbulb, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import {isReadingStep} from "@/lib/grammar/reading-workshop";
import { interactions, policy, policyParts, ticketSentence, type Interaction, type Scene } from "@/lib/grammar/relative";
import { validateClassroom, type Classroom, type Card } from "./grammarClassrooms";
import {tenseChecks,ReadingTimeline} from "./TenseBoard";
import {questionGloss,questionErrors} from "@/lib/grammar/questions";
import {QuestionAudio} from "./QuestionsBoard";
import {subjectGloss,subjectHint,boysSubject,rangeHint} from "@/lib/grammar/subject";
import type { LessonView } from "@/lib/grammar/engine";
import { chapters,resumeAt } from "@/lib/grammar/relative-guided";
import ClauseGuided from "./ClauseGuided";
import ClauseSuccess,{successMs} from "./ClauseSuccess";
import ClauseBoard from "./ClauseBoard";
import TicketBoard from "./TicketBoard";
import {PolicySentence} from "./PolicyBoard";
import type {CheckpointId} from "@/lib/grammar/relative";
import g from "./ClauseGuided.module.css";
import opening from "./ClauseOpening.module.css";
import ClauseOpening from "./ClauseOpening";
import { blankAnswer,nextOpen,rangeCorrection,respond,type Answer } from "@/lib/grammar/practice";
import { exerciseNotes } from "@/lib/grammar/explanations";
import { ExplanationAudio,ReadExample, type Accent } from "./ClauseAudio";
import { useGrammarFeedback, type GrammarCue } from "./useGrammarFeedback";
import Relation from "./GrammarRelation";
import {Speaker} from "./LessonBoard";
import {wordTask,type WordTask} from "@/lib/grammar/selection";
import s from "./ClauseClass.module.css";

type Props={course:Classroom;accent:Accent;lesson:LessonView;busy:boolean;send:(op:string,choice?:number)=>Promise<LessonView|undefined>;exit:()=>void;retry:ReactNode;
  chapterReview?:{title:string;open:()=>void};initialQuestion?:number;nextCourse?:{title:string;resume:boolean;open:()=>void}};
type Sound={play:(cue:GrammarCue)=>void;stop:()=>void};
const glide={duration:.36,ease:[.2,.75,.2,1] as const};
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

type InputProps={
  neutralOrder?:boolean;
  speakers?:string[];
  keepLines?:boolean;
  aside?:string;
  selection?:WordTask;
  basicRange?:boolean;embedded?:boolean;
  stationary?:boolean;scope?:string;guided?:boolean;remove?:boolean;gloss?:string;
  kind:Interaction;sentence:string;pieces:string[];locked:boolean;value:string;
  onPick:(v:string)=>void;mistake?:boolean;correct?:boolean;
};

// One stroke per visual line, even when the sentence wraps or fonts load late.
function SelectionInk({start,end}:{start:number;end:number}){
  const ref=useRef<SVGSVGElement>(null);
  const [lines,draw]=useState<{x:number;y:number;width:number;height:number}[]>([]);
  useLayoutEffect(()=>{
    const board=ref.current!.parentElement!;
    const selected=Array.from(board.querySelectorAll<HTMLButtonElement>("button[data-ink=true]"));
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

const policyGroups=policyParts.map((part,i)=>({
  part,offset:policyParts.slice(0,i).reduce((n,p)=>n+p.split(" ").length,0)
}));

function Aside({children}:{children:ReactNode}){
  return <span role="group" aria-label="已标出的从句" className={s.aside}>{children}</span>;
}

export function WordSelection({selection,embedded,stationary,scope,guided,remove,gloss,aside,kind,sentence,locked,value,onPick,mistake,correct,basicRange}:InputProps){
  const [anchor,begin]=useState<number|null>(null);
  const [hover,preview]=useState<number|null>(null);
  const drag=useRef<number|null>(null);
  const dragged=useRef(false);
  const {words,ordinals,key,locate,inside,retained}=wordTask(sentence,selection,scope);
  // An annotation is context, never a restriction on which words the student may select.
  const marked=aside&&wordTask(sentence).locate(aside);
  const range=kind==="span";
  const bounds=locate(value);
  const first=anchor??bounds?.[0]??-1;
  const last=anchor!==null?(hover!==null&&key(anchor,hover)?hover:anchor):bounds?.[1]??-1;
  const start=Math.min(first,last),end=Math.max(first,last);
  const keep=selection?.extend;
  const join=keep&&correct&&(first===keep[0]-1||first===keep[1]+1);
  const inkStart=keep?(join?Math.min(first,keep[0]):keep[0]):start;
  const inkEnd=keep?(join?Math.max(first,keep[1]):keep[1]):end;
  const link=correct&&selection?.linkFrom!==undefined&&first>=0&&first!==selection.linkFrom;
  const marking=basicRange&&range&&anchor!==null;
  const select=(a:number,b:number)=>{
    const value=key(a,b);
    if(!value&&selection?.retain){begin(b);preview(null);return;}
    onPick(value);
    begin(null);preview(null);
  };
  function pick(i:number){
    if(!range)onPick(key(i));
    else if(anchor!==null)select(anchor,i);
    else{begin(i);preview(null);onPick("");}
  }
  function token(word:string,i:number){
    if(!ordinals[i])return <span key={i} className={s.punctuation}>{word}</span>;
    const on=i>=start&&i<=end;
    const deleting=remove&&locked&&on;
    const inScope=selection?.scope||scope?inside(i):undefined;
    const disabled=locked||inScope===false||retained(i);
    return <motion.button key={i} layout={stationary?false:"position"} layoutId={stationary?undefined:"w"+i} className={deleting?g.deleting:undefined} aria-hidden={deleting}
      disabled={disabled} data-scope={inScope} aria-pressed={on||retained(i)}
      aria-label={selection?word+"（第 "+ordinals[i]+" 个词）":undefined}
      data-from={link&&i===selection?.linkFrom} data-to={link&&i===first}
      data-ink={i>=inkStart&&i<=inkEnd} data-kept={retained(i)} data-anchor={marking&&i===anchor}
      onPointerDown={e=>{
        dragged.current=false;
        if(disabled||!range||e.pointerType!=="mouse"||e.button!==0)return;
        drag.current=i;
      }}
      onPointerEnter={e=>{
        if(disabled||!range||e.pointerType!=="mouse")return;
        if(e.buttons===1&&drag.current!==null&&i!==drag.current){
          if(!dragged.current){begin(drag.current);onPick("");}
          dragged.current=true;
        }
        preview(i);
      }}
      onPointerUp={()=>{
        if(!disabled&&drag.current!==null&&dragged.current)select(drag.current,i);
        drag.current=null;
      }}
      onPointerCancel={()=>{drag.current=null;preview(null);}}
      onClick={e=>{if(!disabled&&(!dragged.current||e.detail===0))pick(i);}}
    >{word}{i===words.length-1?sentence.match(/[.?!]$/)?.[0]:""}</motion.button>;
  }
  const wrap=selection?.wrapBefore;
  const group=(from:number,to=words.length)=><span className={s.wordGroup}>
    {words.slice(from,to).map((word,i)=>token(word,i+from))}
  </span>;
  return <div className={embedded?s.embedded:guided?g.pick:s.board} data-correct={correct} data-mistake={mistake}>
    {remove&&!locked&&<small>待修改</small>}
    <div className={s.diagram} data-mistake={mistake} data-extending={!!keep} onPointerLeave={()=>{drag.current=null;preview(null);}}>
      <div className={s.words} lang="en" data-positioned={!!selection} data-separate={selection?.retain?true:undefined}>
        {inkStart>=0&&!(remove&&locked)&&!(marking&&start===end)&&<SelectionInk key={!keep&&correct?"answer":"selection"} start={inkStart} end={inkEnd}/>}
        {link&&<Relation key={sentence+":"+selection.linkFrom+":"+first} wrapped/>}
        {marked?<>{words.slice(0,marked[0]).map(token)}
          <Aside>{words.slice(marked[0],marked[1]+1).map((word,i)=>token(word,i+marked[0]))}</Aside>
          {marked[1]+1<words.length&&group(marked[1]+1)}</>:
        wrap!==undefined?<>{group(0,wrap)}{group(wrap)}</>:
        guided&&sentence===policy?policyGroups.map(({part,offset})=>
          <span key={part} className={g.chunk}>{part.split(" ").map((_,j)=>token(words[offset+j],offset+j))}</span>
        ):words.map((word,i)=>selection?.breakBefore===i?
          [<span key="break" aria-hidden="true" className={s.sentenceBreak}/>,token(word,i)]:token(word,i))}
      </div>
    </div>
    <div className={guided?g.aids:undefined}>
    {(!guided||range)&&<Reveal>{(!locked||correct===undefined)&&<div className={s.instruction}>
        {marking?<span role="status">从 {words[anchor]} 开始。点末词，或再点 {words[anchor]} 只选它</span>:
          range?(anchor!==null?"再点末词，单词成段就再点一次原词":value?"已选中一段":"点选首尾两个词，或按住鼠标划选"):"点选一个单词"}
        {(anchor!==null||value)&&<button disabled={locked} onClick={()=>{begin(null);preview(null);onPick("");}}>清除选择</button>}
      </div>}</Reveal>}
    {gloss&&<details className={s.gloss}><summary>查看词义</summary>{gloss}</details>}
    </div>
  </div>;
}

function SentenceInput(props:InputProps){
  const {kind,sentence,pieces,locked,value,onPick,mistake}=props;
  const [order,sort]=useState<string[]>(()=>value?pieces.filter(p=>value.includes(p)).sort((a,b)=>value.indexOf(a)-value.indexOf(b)):[]);
  // Hide sentence-start clues only for familiar openers. Names, dates and
  // acronyms retain their spelling. The stored answer uses the original pieces.
  const pieceLabel=(part:string)=>props.neutralOrder?part.replace(/[.?!]$/,"")
    .replace(/^(Although|An?|Could|Do|Have|He|If|It|Only|She|So|The|They|To|Two|We|What)\b/,word=>word.toLowerCase()):part;
  if(kind==="order")return <>
    <p className={s.small}>{sentence}</p>
    <div className={s.builder} data-correct={props.correct} data-mistake={mistake}>{order.map((part,i)=><motion.button key={part} layoutId={part} disabled={locked}
      onClick={()=>{sort(order.filter((_,j)=>j!==i));onPick("");}}>{pieceLabel(part)}</motion.button>)}
      {!order.length&&<span>按顺序点选下方词组</span>}</div>
    <div className={s.bank}>{pieces.map(part=>order.includes(part)?null:<motion.button key={part} layoutId={part} disabled={locked}
      onClick={()=>{const next=[...order,part];sort(next);onPick(next.length===pieces.length?next.join(" "):"");}}>{pieceLabel(part)}</motion.button>)}</div>
  </>;
  if(kind==="choice"){
    const lines=sentence.split("\n");
    // When every sentence is already an option, make the original lines the buttons.
    // Keep the prompt for dialogue, marked clauses, blanks and labels such as “第二句”.
    const wholeLines=!props.speakers&&!props.aside&&!sentence.includes("___")&&lines.length>1&&
      lines.length===pieces.length&&lines.every((line,i)=>line===pieces[i]);
    const choices=<div className={s.bank} data-lines={wholeLines||undefined} data-correct={props.correct} data-mistake={mistake}>
      {pieces.map(item=><button key={item} lang={wholeLines?"en":undefined} disabled={locked}
        aria-pressed={value===item} onClick={()=>onPick(item)}>{item}</button>)}
    </div>;
    const glossary=props.gloss&&<details className={s.gloss}><summary>查看词义</summary>{props.gloss}</details>;
    if(wholeLines)return props.guided?<div className={g.pick}>{choices}<div className={g.aids}>{glossary}</div></div>:<>{choices}{glossary}</>;
    const passage=props.guided&&!props.speakers&&lines.length>1;
    const keep=passage&&props.keepLines;
    const promptLines=lines.map((line,i)=>{
      const slot=line.indexOf("___");
      const fill=props.guided&&locked&&slot>=0;
      const mark=props.aside?line.indexOf(props.aside):-1;
      if(props.speakers?.[i])return <div key={i} className={s.message}><Speaker label={props.speakers[i]}/><p lang="en">{line}</p></div>;
      if(keep&&slot<0&&mark<0&&/[a-z]{3}/i.test(line))return <motion.p key={line} lang="en"
        layout="position" layoutId={"passage-"+i+"-"+line} className={s.line}>{line}</motion.p>;
      return <p key={line} className={/[a-z]{3}/i.test(line)||slot>=0?s.line:s.small}>
        {fill?<span>{line.slice(0,slot)}<span className={s.ink}>{value}</span>{line.slice(slot+3)}</span>:
          props.aside&&mark>=0?<span>{line.slice(0,mark)}<Aside>{props.aside}</Aside>{line.slice(mark+props.aside.length)}</span>:line}
      </p>;
    });
    return <>{passage?<div className={s.passage} data-keep-lines={keep}>{promptLines}</div>:promptLines}{choices}{glossary}</>;
  }
  return <WordSelection {...props}/>;
}

function correction(scene:Scene,picked:string){
  if(scene.wordHints&&Object.hasOwn(scene.wordHints,picked))return scene.wordHints[picked];
  if(scene.kind!=="span")return scene.hint;
  const {answer,sentence}=scene;
  if(scene.selection){
    const {locate}=wordTask(sentence,scene.selection);
    const actual=locate(picked),expected=locate(answer);
    if(!actual||!expected)return scene.hint;
    // Compare word positions, even when different spans have identical text.
    const positions=([a,b]:readonly [number,number])=>Array.from({length:b-a+1},(_,i)=>a+i).join(" ");
    return rangeCorrection({...scene,answer:positions(expected)},positions(actual));
  }
  if(scene.rangeFeedback==="bounds")return rangeCorrection(scene,picked);
  const selected=sentence.indexOf(picked),start=sentence.indexOf(answer);
  if(selected===start){
    if(picked.length<answer.length)return scene.shortHint??"开头找对了。描述还没结束，试着再往后读一点。";
    return scene.longHint??"开头找对了。把主句的动作留在外面，再收短一点。";
  }
  if(picked.endsWith(answer))return "结尾找对了。被描述的名词要留在主句里，试着把开头往后移。";
  return scene.hint;
}

function Insertion({value,locked,pick}:{value:string;locked:boolean;pick:(v:string)=>void}){
  const phrase=<span className={s.ink}>that I bought</span>;
  function slot(id:string,word:string){
    return <button aria-label={"放在 "+word+" 后面"} aria-pressed={value===id}
      disabled={locked} onClick={()=>pick(id)}>＋</button>;
  }
  return <div className={g.insert} lang="en">
    {!locked&&<div>{phrase}</div>}
    <div>The book {locked?phrase:slot("book","book")} is interesting{!locked&&slot("end","interesting")}.</div>
  </div>;
}

export function GuidedQuestion({scene:initialScene,accent,done,replay,finishPrompt,continues,frame,renderInput,muted=false}:{
  muted?:boolean;
  renderInput?:(value:string,choose:(v:string)=>void,locked:boolean)=>ReactNode;
  frame?:(input:ReactNode)=>ReactNode;scene:Scene & {scope?:string;followUp?:Scene};accent?:Accent;done:()=>void;replay:()=>void;finishPrompt:()=>void;continues?:boolean}){
  const [second,setSecond]=useState(false);
  const scene=second&&initialScene.followUp?initialScene.followUp:initialScene;
  const [picked,pick]=useState("");
  const [help,helped]=useState(false);
  const [demo,show]=useState(false);
  const correct=picked===scene.answer;
  const locked=correct||demo;
  const wrong=!!picked&&!locked;
  const resume=useEffectEvent(done);
  const showRelation=scene.selection?.linkFrom!==undefined||!!scene.selection?.extend;
  const hold=demo?1650:showRelation?Math.max(1150,successMs):continues?480:successMs;
  useEffect(()=>{
    if(!locked)return;
    const timer=window.setTimeout(()=>resume(),hold);
    return ()=>window.clearTimeout(timer);
  },[locked,hold]);
  const value=demo?scene.answer:picked;
  const remove=!!scene.remove;
  const choose=(v:string)=>{
    if(v)finishPrompt();
    if(!second&&initialScene.followUp&&v===scene.answer){setSecond(true);pick("");helped(false);return;}
    pick(v);helped(false);
  };
  const prompt=wrong?correction(scene,picked):help?scene.hint:scene.prompt;
  const listening=scene.listening;
  const sentence=listening?.word&&locked?"___ "+listening.word:scene.sentence;
  const input=renderInput?.(value,choose,locked)??(scene.kind==="insert"?null:<SentenceInput key={demo?"demo":second?"verb":"student"} guided selection={scene.selection} basicRange={scene.rangeFeedback==="bounds"} scope={initialScene.scope} gloss={scene.gloss} remove={remove} kind={scene.kind} sentence={sentence}
    aside={scene.aside} speakers={scene.speakers} keepLines={scene.keepLines} pieces={scene.pieces??[]} value={value} onPick={choose} locked={locked} correct={locked} mistake={wrong}/>);
  return <>
    <div className={opening.board}>
      <div className={scene.gloss?g.longTask:undefined}>
        {scene===interactions.measures?<PolicySentence frame="objectGap" selection={{value,choose,locked}}/>:
          scene.sentence===ticketSentence?<TicketBoard frame="question" selection={{value,choose,locked}}/>:
          scene.kind==="insert"?<Insertion value={value} pick={choose} locked={locked}/>:
          <>{scene===tenseChecks[2]&&<ReadingTimeline/>}
          {frame?frame(input):input}
          {listening&&!locked&&<details className={s.gloss} open={muted}>
            <summary>读音提示</summary>{listening.cue}
          </details>}</>}
      </div>
    </div>
    <div className={opening.subtitle+" "+g.prompt} aria-live="polite">
      {locked?<p className={g.result}>{demo?"示范":continues?"第一步选对了":<ClauseSuccess/>}</p>:
        <p key={prompt} data-hint={wrong||help}>{prompt}</p>}
    </div>
    <div className={g.tools} data-locked={locked}>
      {accent&&!locked&&!remove&&!listening&&<ReadExample sentence={scene.sentence} accent={accent}/>}
      <button disabled={locked} onClick={replay}><RotateCcw size={14}/>{listening&&!muted?"重听单词":"回看讲解"}</button>
      {wrong||help?<button disabled={locked} onClick={()=>{finishPrompt();show(true);}}>看示范</button>:
        <button disabled={locked} onClick={()=>{finishPrompt();helped(true);}}><Lightbulb size={14}/>给我提示</button>}
    </div>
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

const tenseCorrections=[
  "你去年就离开了那家店。for five years 只告诉我们工作了多久，再想想那段工作什么时候结束。",
  "你们现在仍然是朋友。认识他的这段时间从过去一直延续到了今天。",
  "朋友问你们上周那次旅行住在哪里。回答里虽然没写 last week，住宿的时间仍然是那次旅行期间。",
  "现在完成时也可以统计已经完成的经历。这里的 three times 说的是截至现在的次数。",

];

function tenseCorrection(index:number,chosen:string){
  if(index!==4)return tenseCorrections[index];
  return chosen==="ran / won"
    ?"第二空 won 选对了。第一句的 so far this year 统计到现在，哪种形式更适合表达累计次数？"
    :"第一空 have run 选对了。第二句的 last Saturday 指向已经过去的那一天，该用哪种形式？";
}

function CompletedSentence({sentence,answer}:{sentence:string;answer:string}){
  const [before,after]=sentence.split("___");
  return <p className={s.line} lang="en">{before}<span className={s.ink}>{answer}</span>{after}</p>;
}

function PairSentence({line,first,second}:{line:string;first?:string;second?:string}){
  const [before,middle,after]=line.split("___");
  return <p className={s.line} lang="en" aria-live="polite"><span style={{whiteSpace:"pre-line"}}>
    {before}{first?<span className={s.ink} data-prior={!!second}>{first}</span>:"___"}
    {middle}{second?<span className={s.ink}>{second}</span>:"___"}{after}
  </span></p>;
}

function Practice({course,lesson,busy,send,sound,muted,firstDone,rememberFirst}:Props & {
  sound:Sound;muted:boolean;firstDone:boolean;rememberFirst:()=>void;
}){
  const q=lesson.question!;
  const [value,pick]=useState(q.selected!==null?q.options[q.selected]:q.first!==null?q.options[q.first]:"");
  const result=q.feedback;
  const [openedWithResult]=useState(!!result);
  const intro=lesson.total-lesson.practiceCount;
  const idx=lesson.step-intro;
  const unit=course.basic;
  const pair=course.practice?.pairs?.[idx];
  const [attempt,setAttempt]=useState("");
  const passed=firstDone||q.first!==null;
  const ready=pair&&passed;
  const part=ready?pair.correct:attempt;
  // An assisted question stays assisted for scoring. Each blank still gets
  // its own chance before showing a hint, without requesting another write.
  const [secondHint,showSecondHint]=useState(false);
  const showHelp=!!q.hint&&(!ready||q.first!==null||secondHint);
  function requestHint(){
    if(ready)showSecondHint(true);
    if(!q.hint)void send("hint");
  }
  const style=course.practice?.style;
  const special=course.practice?.special?.[idx];
  const relative=style==="relative",questions=style==="questions",subject=style==="subject",tense=style==="tense";
  const transform=special==="transform",paired=special==="rangeHead";
  const selecting=paired&&!passed;
  const rangeError=selecting&&attempt&&q.hint;
  const subjectHelp=!subject?null:rangeError?rangeHint(attempt,"哪些词说明是门边的那些男孩？","like music 已经开始说他们喜欢什么了。"):
    q.first===null?q.hint:subjectHint(idx,q.options[q.first],q.hint??"");
  const verb=transform&&passed;
  const auxiliary=verb?"Does":attempt;
  const wrongAux=transform&&!!attempt&&!verb;
  async function checkFirst(choice:string,expected:string){
    if(choice===expected){
      pick("");
      rememberFirst();
    }else if(q.hint||(await send("hint"))?.question?.hint)setAttempt(choice);
  }
  const help=wrongAux?(auxiliary==="Is"?"原句用 walks 表示步行。里面有可以直接移到句首的 be 动词吗？":"Emma 可以换成 she。和 she 搭配的是 do 还是 does？"):
    q.first!==null?questionErrors[idx]?.[q.first]:transform&&verb?"句首已经有 Does，后面的动词用什么形式？":q.hint;
  const aid=course.practice?.aids?.[idx];
  const firstChoice=q.first===null?"":q.options[q.first];
  const customHint=pair&&!ready?pair.hint:aid?.wordHints?.[firstChoice]??course.practice?.hint?.(idx,firstChoice,q.hint);
  const explanation=relative?exerciseNotes[idx+1]:undefined;
  const chosen=q.options.indexOf(value);
  const selection=course.practice?.selection?.[idx];
  const label=selection?wordTask(q.sentence,selection).label:(v:string)=>v;
  const answerKey=result?q.options[result.answer]:"";
  const correctAnswer=label(answerKey);
  const missed=!!result&&q.selected!==result.answer;
  const submitted=missed?label(q.options[q.selected!]):"";
  const submit=async()=>{
    const confirmed=await send("answer",chosen);
    const ack=confirmed?.question;
    if(!ack||confirmed.step!==lesson.step)return;
    if(ack.feedback&&ack.selected===ack.feedback.answer)sound.play(q.first!==null?"corrected":"right");
    else if(!ack.feedback&&ack.first!==null)sound.play("again");
  };
  return <>
    <h1>{q.prompt}</h1>
    {idx===0&&!result&&<p className={s.prompt}>共 {lesson.practiceCount} 题，可跳过再回来。需要时可以看提示。</p>}
    {aid?.aside&&!result&&<p className={s.prompt}>上方有灰线的部分是从句。</p>}
    {aid?.gloss&&!result&&<details className={s.gloss}><summary>查看词义</summary>{aid.gloss}</details>}
    {subject&&!result&&<details className={s.gloss}><summary>查看词义</summary>{subjectGloss[idx]}</details>}
    {paired&&!result&&<p className={s.small}>{selecting?"第一步 · 圈出完整主语":"第二步 · 点击圈内的中心词"}</p>}
    {questions&&!result&&<details className={s.gloss}><summary>查看词义</summary>{questionGloss[idx]}</details>}
    {special==="remove"&&<p className={s.prompt}>{result?"我们听过的那首歌很好听。":"待修改 · 想表达“我们听过的那首歌很好听”。"}</p>}
    {special==="gloss"&&<details className={s.gloss}><summary>查看词义</summary>findings 研究结果 · presented 展示 · clinical practice 临床实践</details>}
    {special==="double"&&!result&&<details className={s.gloss}>
      <summary>查看词义与动词形式</summary>
      <p>按原形、过去式、过去分词排列</p>
      <p>跑步参赛　run / ran / run</p><p>赢得比赛　win / won / won</p>
    </details>}
    {tense&&special==="dialogue"&&result&&<p className={s.line} lang="en">{q.sentence.split("\n")[0]}</p>}
    {pair?<div className={s.duo}>
      <PairSentence line={q.sentence} first={result?correctAnswer.split(" / ")[0]:ready?part:undefined}
        second={result?correctAnswer.split(" / ")[1]:undefined}/>
      {!result&&<>
        <p className={s.small}>{ready?"第二步 · "+pair.nextLabel:"第一步 · "+pair.label}</p>
        <div className={s.bank} data-mistake={ready?chosen===q.first:!!part}>
          {ready?q.options.filter(v=>v.startsWith(part+" / ")).map(v=>
            <button key={v} disabled={busy} aria-pressed={value===v} onClick={()=>pick(v)}>{v.split(" / ")[1]}</button>):
            pair.choices.map(v=><button key={v} disabled={busy} aria-pressed={part===v}
              onClick={()=>checkFirst(v,pair.correct)}>{v}</button>)}
        </div>
      </>}
    </div>:selecting?<SentenceInput stationary key="range" kind="span" sentence={q.sentence} pieces={[]} locked={busy} value={value} onPick={pick}
      mistake={!!rangeError&&value===attempt}/>:questions&&result?<div className={s.duo} lang="en">
      {special==="dialogue"?q.sentence.split("\n").slice(1).map((line,i)=>{
        const [before,after]=line.split("___");
        return <p key={line} className={s.line}><span>{before}<span className={s.ink}>{correctAnswer.split(" / ")[i]}</span>{after}</span></p>;
      }):
        <><p className={s.line}>{q.sentence}</p>
          <p className={s.line}>{transform?<span><span className={s.ink}>Does</span> Emma <span className={s.ink}>walk</span> to school every day?</span>:<span className={s.ink}>{correctAnswer}</span>}</p></>}
    </div>:transform?<div className={s.duo}>
      <p className={s.line}>{q.sentence}</p>
      <p className={s.line} aria-live="polite">{verb?"Does":"___"} Emma ___ to school every day?</p>
      <p className={s.small}>{verb?"第二步 · 选后面的动词形式":"第一步 · 选问句开头的词"}</p>
      <div className={s.bank} data-mistake={wrongAux||chosen===q.first}>
        {verb?q.options.map(item=><button key={item} disabled={busy} aria-pressed={value===item}
          onClick={()=>pick(item)}>{item.split(" / ")[1]}</button>):
          ["Do","Does","Is"].map(item=><button key={item} disabled={busy} aria-pressed={auxiliary===item}
            onClick={()=>checkFirst(item,"Does")}>{item}</button>)}
      </div>
    </div>:result&&special==="double"?q.sentence.split("\n").map((line,i)=>
      <CompletedSentence key={line} sentence={line} answer={correctAnswer.split(" / ")[i]}/>):
    result&&q.sentence.includes("___")?<CompletedSentence sentence={tense?q.sentence.split("\n").at(-1)!:q.sentence} answer={correctAnswer}/>:
    result&&q.kind==="order"?<p className={s.line} lang="en">{correctAnswer}</p>:
    special==="remove"&&result&&openedWithResult?<p className={s.line} lang="en">{q.sentence.replace(" "+correctAnswer+" "," ")}</p>:
    <SentenceInput selection={selection} stationary={subject} basicRange={course.practice?.markRange} scope={paired?boysSubject:undefined} kind={q.kind} sentence={q.sentence} pieces={q.kind==="choice"?q.options:q.pieces} remove={special==="remove"&&!!result}
      aside={aid?.aside} neutralOrder={special==="neutralOrder"} locked={busy||!!result} correct={result?true:undefined}
      mistake={!result&&chosen===q.first} value={result?answerKey:value}
      onPick={next=>{if(chosen===q.first)sound.stop();pick(next);}}/>}
    <Reveal>
      {result?<Feedback tone={missed?"hint":"right"} split={missed}
        title={result.independent?"回答正确":missed?(special==="remove"?"重复的宾语是 ":"正确答案是 ")+correctAnswer:"在提示下答对了"}>
        {missed&&<span className={s.previous}>你的答案 · {submitted}</span>}
        {result.explanation}</Feedback>:(showHelp||wrongAux)&&<Feedback tone="hint" title={q.first!==null||wrongAux||rangeError||(pair&&part&&!ready)?"再试一次":"给你一个线索"}>{customHint??(subject?subjectHelp:questions?help:relative?practiceHint(idx,q.first===null?"":q.options[q.first],q.hint??""):tense&&q.first!==null?tenseCorrection(idx,q.options[q.first]):q.hint)}</Feedback>}
      {result&&unit&&<QuestionAudio index={idx} muted={muted} unit={`first/${unit}`}/>}
      {result&&course.practice?.recording&&<QuestionAudio index={idx} muted={muted} unit={course.practice.recording}/>}
      {result&&(questions||subject)&&<QuestionAudio index={idx} muted={muted} unit={subject?"subject":"questions"}/>}
      {result&&explanation&&<ExplanationAudio name={explanation} muted={muted}/>}
    </Reveal>
    <div className={s.controls} key={result?"done":"answer"} data-result={result?"done":undefined}>
      {result?<button className="btn btn-accent" disabled={busy} onClick={()=>send("next")}>
        {lesson.complete?"课堂回顾":"下一题"}{nextIcon}</button>:<>
        {!showHelp&&<button className="btn btn-ghost" disabled={busy} onClick={requestHint}><Lightbulb size={16}/>给我提示</button>}
        {selecting?<button className="btn btn-accent" disabled={busy||!value||attempt===value}
          onClick={()=>checkFirst(value,boysSubject)}>确认范围 <Check size={16}/></button>:(!pair||ready)&&(!transform||verb)&&<button className="btn btn-accent" disabled={busy||chosen<0||chosen===q.first} onClick={submit}>提交答案 <Check size={16}/></button>}</>}
    </div>
    {course.practice?.Reference&&<course.practice.Reference/>}
    {!result&&lesson.items.filter(a=>!a.done).length>1&&<button className={s.back} disabled={busy} onClick={()=>send("next")}>跳过这题 {nextIcon}</button>}
  </>;
}

type Rehearsal={cursor:number;answers:Answer[]};

export function rehearsalView(saved:LessonView,run:Rehearsal):LessonView{
  const intro=saved.total-saved.practiceCount;
  const items=run.answers.map((a,i)=>({done:a.selected!==null,visited:a.first!==null||a.hint,helped:a.hint,
    wrong:a.selected!==null&&a.first!==saved.review[i].feedback!.answer}));
  const complete=items.every(a=>a.done);
  // A preview starts with a blank answer key. A private retry starts with a
  // completed lesson. Both summaries must show the choices from this pass.
  function questionAt(i:number){
    const q=saved.review[i],a=run.answers[i];
    return {...q,first:a.first,selected:a.selected,
      feedback:a.selected===null?null:{...q.feedback!,independent:!a.hint}};
  }
  const current=saved.review[run.cursor];
  const question=current?{...questionAt(run.cursor),hint:run.answers[run.cursor].hint?current.hint:null}:null;
  const review=complete&&run.cursor===saved.practiceCount?items.map((_,i)=>questionAt(i)):[];
  return {...saved,items,question,review,step:intro+run.cursor,complete,
    helpedSteps:items.flatMap((a,i)=>a.done&&a.helped?[i]:[])};
}

function PracticeNav({lesson,busy,jump}:{lesson:LessonView;busy:boolean;jump:(i:number)=>void}){
  const intro=lesson.total-lesson.practiceCount;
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

function CardBoard({card,accent,next,label}:{card:Card;accent:Accent;next:()=>void;label:string}){
  const [mode,setMode]=useState<"read"|"try"|"done">("read");
  if(mode==="try"&&card.check)return <GuidedQuestion scene={card.check} accent={accent}
    replay={()=>setMode("read")} finishPrompt={()=>{}} done={()=>setMode("done")}/>;
  return <>
    <h1>{card.title}</h1>
    {card.examples.map(([en,zh])=><div key={en}>
      <p className={s.line} lang="en">{en}</p><p className={s.small}>{zh}</p>
    </div>)}
    <div className={s.summary}><p>{card.note}</p>
      {mode==="done"&&<p role="status">{card.after}</p>}
    </div>
    <div className={s.controls}>
      {card.check&&mode==="read"?<button className="btn btn-accent" onClick={()=>setMode("try")}>试一试 {nextIcon}</button>:
        <button className="btn btn-accent" onClick={next}>{label} {nextIcon}</button>}
    </div>
  </>;
}

function SkillReview({skills,lesson,jump,replay}:{
  skills:Classroom["skills"];lesson:LessonView;jump:(i:number)=>void;replay:(step:number,index:number)=>void;
}){
  return <div className={s.skills}>{skills.map(({title,topics})=>{
    const needs=topics.filter(([i])=>lesson.items[i].helped);
    return <section key={title}>
      <div className={s.skillTitle}>{title}{!needs.length&&<small>本次独立答对</small>}</div>
      {needs.map(([i,topic,step])=>{
        const saved=lesson.review[i];
        const missed=saved.selected!==saved.feedback!.answer;
        return <div className={s.focusRow} key={i}>
          <div><small data-review={missed}>{missed?"两次未答对":"提示后答对"}</small>{topic}</div>
          <div>
            <button onClick={()=>replay(step,i)} aria-label={`回看第 ${i+1} 题的讲解`}>回看讲解</button>
            <button onClick={()=>jump(i)}>第 {i+1} 题 <ArrowRight size={13}/></button>
          </div>
        </div>;
      })}
    </section>;
  })}</div>;
}

export default function ClauseClass(props:Props){
  const {course,lesson}=props;
  if(course.id!==lesson.id)throw Error("课堂与教材不匹配");
  validateClassroom(course,lesson.practiceCount,lesson.total-lesson.practiceCount);
  return <ClassroomPlayer key={course.id} {...props}/>;
}

function ClassroomPlayer(props:Props){
  const {lesson:saved,busy,send,exit,retry,nextCourse}=props;
  const {course}=props;
  const {phases,starts:phaseStarts,title,presentation,skills}=course;
  const subject=course.practice?.style==="subject",tense=course.practice?.style==="tense";
  const guided=presentation.kind!=="relative";
  const intro=saved.total-saved.practiceCount;
  const practice=phases.length-2,summaryPhase=practice+1;
  const [replay,setReplay]=useState<number|null>(null);
  const [reviewAt,setReviewAt]=useState(0);
  function seek(step:number|null,initial=0){
    setReviewAt(initial);
    setReplay(step);
  }
  const [browse,browseAt]=useState<number|null>(props.initialQuestion??null);
  const [run,setRun]=useState<Rehearsal|null>(null);
  // Unsubmitted first steps belong to this pass only. No score or progress write.
  const [firstSteps,setFirstSteps]=useState<number[]>([]);
  const [muted,mute]=useState(false);
  const [recap,readRecap]=useState(false);
  const archived=saved.review.length>0;
  const l=run?rehearsalView(saved,run):archived&&browse!==null?
    {...saved,question:saved.review[browse],step:intro+browse}:saved;
  const index=replay??l.step;
  const sound=useGrammarFeedback(muted,index);
  const inLesson=index<intro;
  const phase=inLesson?phaseStarts.findLastIndex(start=>start<=index):l.question?practice:summaryPhase;
  const chapter=chapters[phase-1];
  const surface=inLesson?"lesson-"+phase:index;
  const [answered,setAnswered]=useState<CheckpointId[]>(()=>guided||saved.step>=intro?[]:
    chapters.flatMap(t=>t.checkpoints).filter(c=>typeof c.step==="number"&&c.step<saved.step).map(c=>c.step));
  // Start a fresh guided pass without touching saved practice answers.
  const fromStart=()=>{if(guided)setAnswered([]);seek(0);};
  const controls={muted,mute,busy,answered,remember:(step:CheckpointId)=>{
    setAnswered(old=>old.includes(step)?old:[...old,step]);
    // Persist only normal forward checkpoints. Revisiting another point must not overwrite a later position.
    if(!guided&&typeof step==="number"&&replay===null&&step>0&&step+1<phaseStarts[phase+1]&&step>=saved.step&&!busy)void send("jump",step+1);
  }};
  const heading=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    const body=heading.current;
    body?.focus({preventScroll:true});
    // The directory scrolls the document. Reset that offset before showing a
    // new screen, but keep the reader's position during feedback and playback.
    const viewport=body?.closest(".main-viewport");
    if(viewport){
      viewport.scrollTo({top:0,behavior:"instant"});
      viewport.ownerDocument.scrollingElement?.scrollTo({top:0,behavior:"instant"});
    }
  },[course.id,surface]);
  const next=()=>navigate(phase+1);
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
    if(i===summaryPhase){void summary();return;}
    if(i===practice){
      seek(null);
      if(!l.question)jump(Math.max(0,l.items.findIndex(a=>!a.done)));
      return;
    }
    const target=phaseStarts[i];
    if(guided&&target===0){fromStart();return;}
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
    setFirstSteps([]);
    readRecap(false);
    browseAt(null);
    setRun({cursor:0,answers:Array.from({length:l.practiceCount},blankAnswer)});
  };
  const completed=l.practiceCount-l.helpedSteps.length;
  function reviewExample(step:number,i:number){
    readRecap(false);
    const cue=presentation.kind==="guided"?presentation.tracks[step].cues.find(c=>c.id===presentation.review[i]):undefined;
    seek(step,cue?.at??0);
  }
  function replayLesson(){
    const i=index-intro;
    const topic=phase===practice&&presentation.kind==="guided"?
      skills.flatMap(group=>group.topics).find(([q])=>q===i):undefined;
    if(topic)reviewExample(topic[2],i);
    else navigate(0);
  }
  return <MotionConfig reducedMotion="user" transition={glide}>
    <section className={s.page} aria-busy={busy}>
      <header className={s.bar}>
        <div className={s.headerStart}>
          <button disabled={busy} onClick={exit}><X size={17}/>{props.initialQuestion!==undefined?"返回本章成果":
            phase===summaryPhase&&(nextCourse||props.chapterReview)?"返回目录":"退出课堂"}</button>
          {index>0&&!inLesson&&<button aria-label={muted?"开启课堂提示音":"关闭课堂提示音"} title={muted?"开启课堂提示音":"关闭课堂提示音"}
            onClick={()=>mute(!muted)}>{muted?<VolumeX size={17}/>:<Volume2 size={17}/>}</button>}
        </div>
        <strong>{title}</strong>
        {replay!==null?<button disabled={busy} onClick={()=>seek(null)}>返回进度</button>:inLesson?
          <div className={s.links}>{index>0&&<button disabled={busy} onClick={fromStart}>从头回看</button>}<button disabled={busy} onClick={()=>navigate(practice)}>直接练习</button></div>:
          <button disabled={busy} onClick={replayLesson}>{phase===summaryPhase?"从头回看":"回看讲解"}</button>}
      </header>
      <nav className={s.track} aria-label="课堂阶段">{phases.map((p,i)=>{
        const locked=i===summaryPhase&&!l.complete;
        return <button key={p} aria-label={p} aria-current={i===phase?"step":undefined} aria-disabled={locked||busy}
          onClick={()=>{if(!locked)navigate(i);}}>
          <i data-filled={i===phase||i<phase&&i<practice||i===practice&&l.complete} data-current={i===phase}/>
          <span>{locked?"完成全部练习后回顾":p}</span>
        </button>;
      })}</nav>
      {retry}
      {course.editionNote&&l.updatedEdition&&<p className={s.disclaimer}>{course.editionNote}</p>}
      {l.updatedEdition&&phase===practice&&(l.replacedQuestion||course.changed)&&<p className={s.disclaimer}>第 {l.replacedQuestion??course.changed} 题已更新，其他题的作答已保留。</p>}
      {busy&&<span className={s.saving} role="status">正在同步…</span>}
      <div className={s.main} data-practice={phase===practice}>
      <div className={s.body} tabIndex={-1} ref={heading}>
        {index>0&&!inLesson&&<div className={s.kicker}>0{phase+1} <span/> {phase===practice&&run?"自主重练":phases[phase]}
          {phase===practice&&" · "+(index-intro+1)+" / "+l.practiceCount}</div>}
        <LayoutGroup id={"lesson-"+surface}>
          <div className={s.stage} key={surface} data-stationary={subject&&phase===practice} data-tense-question={tense&&phase===practice?index-intro+1:undefined}>
            {presentation.kind==="cards"&&inLesson?<CardBoard card={presentation.cards[phase]} accent={props.accent}
              next={next} label={phase===practice-1?"开始练习":phases[phase+1]}/>:
            presentation.kind==="guided"&&inLesson?<ClauseGuided {...controls} section={{index:phase,title:phases[phase]}} track={presentation.tracks[phase]} initial={reviewAt} cover={phase===0&&reviewAt===0} next={next}
              goal={presentation.goal} overview={presentation.overview}
              autoNext={phase<practice-1} nextLabel={phase===practice-1?"开始练习":phases[phase+1]}
              board={(time,playing,pause)=><presentation.Board phase={phase} time={time} playing={playing} pause={pause}/>}
              question={(step,done,replay,finishPrompt)=>{
                const scene=presentation.checks[Number(step)];
                const track=presentation.tracks[phase];
                if(isReadingStep(scene)){
                  const Reading=presentation.Reading;
                  if(!Reading)throw Error("缺少阅读互动");
                  const clip=scene.listen?track.file.replace(/[^/]+$/,"listen-"+step+".mp3"):undefined;
                  return <Reading scene={scene} clip={clip} muted={muted} done={done}
                    replay={()=>replay()} finishPrompt={finishPrompt}/>;
                }
                // Muted learners can revisit the explanation instead of replaying an inaudible word.
                const reviewCue=muted&&scene.listening?.mutedReview;
                return <GuidedQuestion muted={muted} scene={scene}
                  frame={presentation.questionFrame?.bind(null,phase)}
                  renderInput={presentation.questionInput?.bind(null,phase,Number(step))}
                  continues={track.checkpoints.find(c=>c.step===step)?.continues}
                  accent={props.accent} done={done} finishPrompt={finishPrompt}
                  replay={()=>replay(reviewCue?track.cues.find(c=>c.id===reviewCue)?.at:undefined)}/>;
              }}/>:
            index===0?<ClauseOpening {...controls} next={next} title={phases[0]} relation={<Relation/>} practiceCount={l.practiceCount}/>:
            inLesson?<ClauseGuided {...controls} section={{index:phase,title:phases[phase]}} track={chapter} initial={resumeAt[index]}
              next={next} autoNext={phase<4} nextLabel={phase===4?"开始练习":phases[phase+1]}
              board={time=><ClauseBoard phase={phase} {...(chapter.cues.findLast(c=>c.at<=time+.01)??chapter.cues[0])}/>}
              question={(step,done,replay,finishPrompt)=><GuidedQuestion scene={interactions[step]} accent={props.accent} done={done} replay={()=>replay()} finishPrompt={finishPrompt}/>}/>:
            l.question?<Practice sound={sound} muted={muted} {...props} lesson={l} send={act}
              firstDone={firstSteps.includes(l.step)} rememberFirst={()=>setFirstSteps(done=>[...done,l.step])}/>:<>
              <h1>{run?"重练完成":title+" · 课堂回顾"}</h1>
              <p className={s.prompt}>共 {l.practiceCount} 题，独立答对 {completed} 题{completed<l.practiceCount?`，还需巩固 ${l.helpedSteps.length} 题`:""}。</p>
              <div className={s.summary}>
                {course.summary.map(line=>typeof line==="string"?<p key={line}>{line}</p>:
                  <section className={s.lessonNote} key={line.heading}>
                    <h2>{line.heading}{line.term&&<span lang="en">{line.term}</span>}</h2>
                    <p>{line.rule}</p>
                    {line.examples?.map(([example,meaning])=><div key={example}>
                      <span lang="en">{example.split("*").map((part,i)=>i%2?<strong key={i}>{part}</strong>:part)}</span>
                      <span>{meaning}</span>
                    </div>)}
                  </section>)}
                {presentation.kind==="relative"&&<ExplanationAudio name="recap" auto={recap&&!run} muted={muted}/>}
                <SkillReview skills={skills} lesson={l} jump={jump} replay={reviewExample}/>
              </div>
              <div className={s.controls}>
                <button className="btn btn-ghost" disabled={busy} onClick={()=>jump(0)}>查看答案</button>
                <button className="btn btn-secondary" disabled={busy} onClick={restart}>{resetIcon}重新练习</button>
                {props.chapterReview&&!run?<button className="btn btn-accent" disabled={busy} onClick={props.chapterReview.open}>{props.chapterReview.title} {nextIcon}</button>:
                  nextCourse?<button className="btn btn-accent" disabled={busy} onClick={nextCourse.open} title={nextCourse.title}>
                  {nextCourse.resume?"继续下一课":"学习下一课"} {nextIcon}</button>:
                  <button className="btn btn-accent" disabled={busy} onClick={exit}>返回目录 {nextIcon}</button>}
              </div>
              <p className={s.disclaimer}>重新练习仅在本次课堂内有效，保留首次作答记录。</p>
            </>}
          </div>
        </LayoutGroup>
        {run&&phase!==summaryPhase&&<button className={s.back} onClick={()=>{setRun(null);seek(null);}}>结束重练，返回首次回顾</button>}
      </div>
      {phase===practice&&<PracticeNav lesson={l} busy={busy} jump={jump}/>}
      </div>
    </section>
  </MotionConfig>;
}
