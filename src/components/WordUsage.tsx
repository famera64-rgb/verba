"use client";

import React, {useEffect, useId, useState} from "react";
import {AnimatePresence, motion, useReducedMotion} from "framer-motion";
import {ArrowRightLeft, ChevronDown, EyeOff, Loader2, RotateCcw, Square, Volume2} from "lucide-react";
import {narrationVoice} from "@/lib/speaking-presets";
import {speakEnglish, stopSpeaking} from "@/lib/speech";
import {reviewedRelation,reviewedSenseGloss} from "@/lib/relation-display";
import {exampleTarget} from "@/lib/word-match";
import type {VocabWord, WordExample, WordSense} from "@/lib/types";
import type {PublicExample} from "@/lib/learning-content";
import type {Relation} from "./WordReference";

type Voice = { word: VocabWord; accent: "en-US" | "en-GB"; rate: number };
export type UsageGroup = WordSense & {
  published: PublicExample[];
  mine: WordExample[];
  items: Relation[];
  number: number;
};

export function ExamplePlay({ text, accent, rate, children, label, sentence }: { sentence?:boolean; children?:React.ReactNode; label?:string; text: string; accent: "en-GB" | "en-US"; rate: number }) {
  const [state, setState] = useState<"idle" | "loading" | "playing">("idle");
  const active = React.useRef(false);
  useEffect(() => () => {
    if (active.current) stopSpeaking();
  }, [text, accent]);
  function reset() {
    active.current = false;
    setState("idle");
  }
  return (
    <button type="button" className={children ? "btn btn-ghost btn-sm vb-detail-voice" : "btn btn-ghost btn-icon vb-example-voice"}
      aria-label={state === "idle" ? (label ?? (children ? (accent==="en-US"?"播放美音":"播放英音") : "朗读例句")) : state === "loading" ? "取消加载" : "停止朗读"}
      onClick={event => {
        event.stopPropagation();
        if (active.current) { stopSpeaking(); return; }
        active.current = true;
        setState("loading");
        speakEnglish(text, { accent, voice: sentence ? narrationVoice(accent) : undefined, rate, onStart: () => setState("playing"), onInterrupted: reset, onEnd: reset });
      }}>
      {state === "loading" ? <Loader2 size={14} className="spin" /> :
        state === "playing" ? <Square size={12} fill="currentColor" /> : <Volume2 size={15} />}
      {children}
    </button>
  );
}

export function highlightWordInSentence(sentence: string, targetWord: string, plain = false): React.ReactNode {
  const clean = targetWord.trim();
  if (clean.length < 2 && !/^[ai]$/i.test(clean)) return sentence;
  const escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const stem =
    clean.length >= 4 && clean.endsWith("e")
      ? clean.slice(0, -1).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      : clean.length >= 4 && clean.endsWith("y")
        ? clean.slice(0, -1).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "i"
        : escaped;
  const regex = clean.endsWith(".") || clean.length===1
    ? new RegExp(`\\b${escaped}(?!\\w)`, "gi")
    : new RegExp(
    `\\b(${escaped}(?:s|es|ed|d|ing|er|est|ly)?|${stem}(?:ed|ing|es|er|est))\\b`,
    "gi",
  );
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(sentence)) !== null) {
    if (match.index > lastIndex) {
      parts.push(sentence.slice(lastIndex, match.index));
    }
    parts.push(
      <mark
        key={`${match.index}-${match[0]}`}
        style={plain ? undefined : {
          background: "var(--accent-soft)",
          color: "var(--accent-text)",
          fontWeight: 750,
          padding: "0 4px",
          borderRadius: 5,
        }}
      >
        {match[0]}
      </mark>,
    );
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < sentence.length) {
    parts.push(sentence.slice(lastIndex));
  }
  return parts.length > 0 ? parts : sentence;
}

export function Sentence({example,word,accent,rate,children}:{example:WordExample|PublicExample;children?:React.ReactNode} & Voice){
  return <article className="vb-sentence" data-word-lookup="true">
    <div className="vb-sentence-line">
      <p lang="en">{highlightWordInSentence(example.en,exampleTarget(word.word,example.senseId),true)}</p>
      <ExamplePlay sentence text={example.en} accent={accent} rate={rate}/>
      {children}
    </div>
    <p>{example.zh}{example.context&&<small>{example.context}</small>}</p>
  </article>;
}


export function isPhrase(sense:WordSense){
  return sense.pos.replace(/\.$/,"").toLowerCase()==="phr";
}

export function PhraseEntry({sense,voice,children,anchor,open,toggle}:{
  sense:UsageGroup;voice:Voice;children:React.ReactNode;anchor?:string;open?:boolean;toggle?:()=>void;
}){
  const [expanded,setExpanded]=useState(false);
  const id=useId();
  const visible=open??expanded;
  // Only split an explicit English prefix. Never infer a phrase from a usage example.
  const match=sense.gloss.trim().match(/^([a-zA-Z][a-zA-Z'’ .…/-]*?)\s*(?=[\p{Script=Han}（(]|$)/u);
  const phrase=match?.[1].trim();
  const meaning=sense.gloss.trim().slice(match?.[0].length??0);
  return <div className="vb-phrase-entry" id={anchor}>
    <div className="vb-phrase-head">
      <button type="button" aria-expanded={visible} aria-controls={id}
        onClick={toggle??(()=>setExpanded(v=>!v))}>
        <span>
          {phrase&&<strong lang="en">{highlightWordInSentence(phrase,voice.word.word,true)}</strong>}
          {meaning&&<span>{meaning}</span>}
        </span>
        <ChevronDown size={15} aria-hidden/>
      </button>
      {phrase&&<ExamplePlay text={phrase} accent={voice.accent} rate={voice.rate} label={"朗读 "+phrase}/>}
    </div>
    <UsageFold id={id} open={visible}>{children}</UsageFold>
  </div>;
}

export function SenseTitle({sense, numbered=true}: {sense:UsageGroup; numbered?:boolean}){
  return <div className="vb-usage-title">
    {numbered && <span>{String(sense.number).padStart(2,"0")}</span>}
    <strong>{reviewedSenseGloss(sense.senseId,sense.gloss)}</strong>
    {sense.pos && <i>{sense.pos.replace(/\.$/,"")}.</i>}
  </div>;
}

export function MoreGroups({open, toggle, count, unit}:{
  open:boolean; toggle:()=>void; count:number; unit:string;
}){
  if(count<1)return null;
  return <button type="button" className="btn btn-secondary vb-usage-more" aria-expanded={open} onClick={toggle}>
    {open?"收起更多"+unit:"查看其余 "+count+" 组"+unit}<ChevronDown size={15}/>
  </button>;
}

export function DetailFold({label,initialOpen=false,className="",children}:{
  label:string;initialOpen?:boolean;className?:string;children:React.ReactNode;
}){
  const [open,setOpen]=useState(initialOpen);
  const id=useId();
  return <section className={"vb-detail-fold "+className}>
    <button type="button" className="vb-usage-toggle" aria-expanded={open} aria-controls={id}
      onClick={()=>setOpen(v=>!v)}>{label}<ChevronDown size={14}/></button>
    <UsageFold open={open} id={id}>{children}</UsageFold>
  </section>;
}

export function ReadingInset({children,concealed=false}:{children:React.ReactNode;concealed?:boolean}){
  return <div className="vb-reading-inset" aria-hidden={concealed||undefined}>{children}</div>;
}

export function UsageFold({open,children,id}:{open:boolean;children:React.ReactNode;id:string}){
  const reduced=useReducedMotion();
  const content=React.useRef<HTMLDivElement>(null);
  function showFold(){
    const node=content.current;
    const sc=node?.closest<HTMLElement>(".vb-detail-scroll");
    if(!node||!sc||node.closest("[inert]"))return;
    const rect=node.getBoundingClientRect();
    const bounds=sc.getBoundingClientRect();
    const delta=Math.min(rect.bottom-bounds.bottom+12,rect.top-bounds.top-parseFloat(getComputedStyle(sc).scrollPaddingTop));
    if(delta>0)sc.scrollBy({top:delta,behavior:reduced?"instant":"smooth"});
  }
  return <div id={id} inert={!open} className="vb-usage-fold">
    <AnimatePresence initial={false}>
      {open&&<motion.div key="content" initial={{height:0,opacity:0,overflow:"hidden"}}
        animate={{height:"auto",opacity:1,transitionEnd:{overflow:"visible"}}}
        exit={{height:0,opacity:0,overflow:"hidden"}} onAnimationComplete={showFold}
        transition={{duration:reduced?0:0.24,ease:[0.22,1,0.36,1]}}>
        <div ref={content} className="vb-usage-inset">{children}</div>
      </motion.div>}
    </AnimatePresence>
  </div>;
}

export function UsageToggle({open,toggle,id,label}:{open:boolean;toggle:()=>void;id:string;label:string}){
  return <button type="button" className="btn btn-ghost btn-sm vb-usage-toggle" aria-expanded={open}
    aria-controls={id} onClick={toggle}>{open?"收起":"看"}{label}<ChevronDown size={14}/></button>;
}

type Side = "en"|"zh";
type Quiz = {side:Side; seen:Set<string>};
type Concealed = {side:Side; reveal:()=>void};

function derivativeText(text:string,base:string){
  const index=text.toLowerCase().indexOf(base.toLowerCase());
  if(base.length<3||index<0||text.length===base.length||text.includes(" "))return text;
  const before=text.slice(0,index), after=text.slice(index+base.length);
  return <>{before&&<em>{before}</em>}{text.slice(index,index+base.length)}{after&&<em>{after}</em>}</>;
}

// Measure each category separately. Quiz answers use visibility:hidden so
// their intrinsic width is available before and after the learner reveals them.
export function RelationList({children}:{children:React.ReactNode}){
  const ref=React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(()=>{
    const list=ref.current;
    if(!list)return;
    const english=Array.from(list.querySelectorAll<HTMLElement>(":scope > .vb-relation > strong"));
    const chinese=Array.from(list.querySelectorAll<HTMLElement>(":scope > .vb-relation > span"));
    if(!chinese.length){
      list.removeAttribute("data-inline");
      return;
    }
    const widest=(cells:HTMLElement[])=>Math.max(0,...cells.map(cell=>cell.offsetWidth));
    function layout(){
      if(!list)return;
      const style=getComputedStyle(list);
      const gap=parseFloat(style.getPropertyValue("--relation-gap"));
      const voice=parseFloat(style.getPropertyValue("--voice-size"));
      const width=widest(english)+1;
      const inline=width+widest(chinese)+2*gap+voice+1<=list.clientWidth;
      if(inline)list.style.setProperty("--english-width",width+"px");
      list.toggleAttribute("data-inline",inline);
    }
    layout();
    // Reflow after web fonts or container widths change, outside the observer's delivery cycle.
    let frame=0;
    const observer=new ResizeObserver(()=>{
      if(!frame)frame=requestAnimationFrame(()=>{frame=0;layout()});
    });
    observer.observe(list);
    for(const cell of [...english,...chinese])observer.observe(cell);
    return ()=>{observer.disconnect();cancelAnimationFrame(frame)};
  },[children]);
  return <div className="vb-relation-list" ref={ref}>{children}</div>;
}

export function RelationRow({text,translation,note,word,accent,rate,hidden,derivative,review}:Voice & {
  text:string; translation?:string|null; note?:string|null; hidden?:Concealed; derivative?:boolean; review?:ReturnType<typeof reviewedRelation>;
}){
  const [revealed,setRevealed]=useState<Side>();
  const reveal=hidden && <button type="button" className="vb-usage-answer"
    data-side={hidden.side} aria-label={hidden.side==="en"?"查看英文搭配":"查看中文释义"}
    onClick={event=>{
      // Keep keyboard focus in the drawer when the reveal button disappears.
      event.currentTarget.closest<HTMLElement>(".vb-relation")?.querySelector<HTMLButtonElement>(".vb-example-voice")?.focus({preventScroll:true});
      setRevealed(hidden.side);
      hidden.reveal();
    }}><span>点击揭晓</span></button>;
  return <div className="vb-relation" data-revealed={!hidden?revealed:undefined}>
    <strong lang="en" data-lookup-whole={derivative&&!text.includes(" ")?true:undefined} data-word-lookup={hidden?.side==="en"?undefined:"true"} aria-hidden={hidden?.side==="en"}>
      {derivative?derivativeText(text,word.word):highlightWordInSentence(text,word.word,true)}
    </strong>
    {translation&&<span aria-hidden={hidden?.side==="zh"}>{review?.gloss??translation}</span>}
    {reveal}
    <ExamplePlay text={text} accent={accent} rate={rate} label={hidden?.side==="en"?"听搭配发音":"朗读 "+text}/>
    {(review?.contrast||note)&&<ReadingInset concealed={!!hidden}>
      {review?.contrast?<div className="vb-contrast">
        {review.contrast.map(([expression,meaning])=><span key={expression}>
          <span lang="en" data-word-lookup="true">{highlightWordInSentence(expression,word.word,true)}</span>
          <span>{meaning}</span>
        </span>)}
      </div>:note}
    </ReadingInset>}
  </div>;
}

function ContextGroup({sense,voice,quiz,reveal,numbered}:{
  sense:UsageGroup;voice:Voice;quiz?:Quiz;reveal:(key:string)=>void;numbered:boolean;
}){
  const [open,setOpen]=useState(false);
  const id=useId();
  const labels={collocation:"常用搭配",synonym:"近义词",antonym:"反义词"};
  const phrase=isPhrase(sense);
  const examples=sense.published.length>0&&<ReadingInset>
    {sense.published.map(ex=><Sentence key={ex.en} example={ex} {...voice}/>)}
  </ReadingInset>;
  const content=<div className="vb-relation-group">
    {!phrase&&<div className="vb-usage-head">
      <SenseTitle sense={sense} numbered={numbered}/>
      {!quiz&&!!sense.published.length&&<UsageToggle open={open} id={id} label="例句" toggle={()=>setOpen(v=>!v)}/>}
    </div>}
    {(Object.keys(labels) as Relation["kind"][]).map(kind=>{
      const items=sense.items.filter(item=>item.kind===kind);
      if(!items.length)return null;
      return <React.Fragment key={kind}>
        {(kind!=="collocation"||items.length!==sense.items.length)&&<h5>{labels[kind]}</h5>}
        <RelationList>{items.map(item=>{
          const text=item.phrase??item.target;
          const key=JSON.stringify([sense.senseId,kind,text,item.targetGloss]);
          const test=quiz&&kind==="collocation"&&item.phraseZh?.trim()&&!quiz.seen.has(key);
          return <RelationRow key={key} {...voice} text={text}
            translation={item.phraseZh??item.targetGloss} note={item.note}
            review={item.kind==="collocation"?undefined:reviewedRelation(sense.senseId,item.target,item.targetGloss)}
            hidden={test&&quiz?{side:quiz.side,reveal:()=>reveal(key)}:undefined}/>;
        })}</RelationList>
      </React.Fragment>;
    })}
    {!quiz&&(phrase?examples:<UsageFold id={id} open={open}>{examples}</UsageFold>)}
  </div>;
  return phrase&&!quiz?<PhraseEntry sense={sense} voice={voice}>{content}</PhraseEntry>:content;
}

export function SenseRelations({groups,voice}:{groups:UsageGroup[];voice:Voice}){
  const [expanded,setExpanded]=useState(false);
  const [quiz,setQuiz]=useState<Quiz>();
  const quizButton=React.useRef<HTMLButtonElement>(null);
  const restoreFocus=React.useRef(false);
  React.useLayoutEffect(()=>{
    if(restoreFocus.current){
      quizButton.current?.focus({preventScroll:true});
      restoreFocus.current=false;
    }
  },[quiz]);
  const reduced=useReducedMotion();
  const related=groups.filter(g=>g.items.length);
  const words=related.filter(g=>!isPhrase(g));
  const phrases=groups.filter(g=>isPhrase(g)&&(g.items.length||g.published.length));
  if(!words.length&&!phrases.length)return null;
  const relations=related.flatMap(g=>g.items);
  const count=relations.filter(item=>item.kind==="collocation"&&item.phraseZh?.trim()).length;
  const checked=quiz?.seen.size??0;
  const en=quiz?.side==="en";
  const reset=(side:Side)=>setQuiz({side,seen:new Set()});
  const reveal=(key:string)=>setQuiz(prev=>prev&&{...prev,seen:new Set(prev.seen).add(key)});
  const displayedPhrases=quiz?phrases.filter(g=>g.items.length):phrases;
  const title=!words.length?"固定短语":words.every(g=>g.items.every(item=>item.kind==="collocation"))?"常用搭配":"搭配与辨析";
  return <section className="vb-relations">
    <div className="vb-extra-heading">
      <h3>{title}</h3>
      {count>0 && <div className="vb-quiz-controls">
        {quiz?<><button type="button" className="btn btn-sm btn-ghost" onClick={()=>reset(en?"zh":"en")}>
          <ArrowRightLeft size={15}/>{en?"换成看英文":"换成看中文"}</button>
          <button type="button" className="btn btn-icon btn-ghost" aria-label="重新自测" onClick={()=>reset(quiz.side)}><RotateCcw size={15}/></button>
          <button type="button" className="btn btn-sm btn-ghost" onClick={()=>{restoreFocus.current=true;setQuiz(undefined)}}>结束</button>
        </>:<button type="button" className="btn btn-sm btn-ghost" ref={quizButton} onClick={()=>reset("en")}><EyeOff size={16}/>搭配自测</button>}
      </div>}
    </div>
    <AnimatePresence initial={false}>
      {quiz&&<motion.div className="vb-quiz-status" role="status" initial={{height:0,opacity:0}}
        animate={{height:"auto",opacity:1}} exit={{height:0,opacity:0}} transition={{duration:reduced?0:.18}}>
        {checked===count?"已全部核对，可以换个方向再试":(en?"看中文想英文":"看英文想中文")+"，点击遮挡处核对"}
        <span>{checked} / {count}</span><i><b style={{transform:"scaleX("+checked/count+")"}}/></i>
      </motion.div>}
    </AnimatePresence>
    <AnimatePresence initial={false}>
      {words.slice(0,expanded?undefined:3).map(sense=><motion.div className="vb-sense-block" key={sense.senseId}
        initial={{height:0,opacity:0}} animate={{height:"auto",opacity:1}} exit={{height:0,opacity:0}}
        transition={{duration:reduced?0:0.22}} style={{overflow:"hidden"}}>
        <ContextGroup sense={sense} voice={voice} numbered={words.length>1} quiz={quiz} reveal={reveal}/>
      </motion.div>)}
    </AnimatePresence>
    <MoreGroups open={expanded} count={words.length-3} unit="搭配" toggle={()=>setExpanded(v=>!v)}/>
    {!!displayedPhrases.length&&<section className="vb-phrases">
      {!!words.length&&<h3>固定短语</h3>}
      {displayedPhrases.map(sense=><ContextGroup key={sense.senseId} sense={sense} voice={voice}
        numbered={false} quiz={quiz} reveal={reveal}/>)}
    </section>}
  </section>;
}
