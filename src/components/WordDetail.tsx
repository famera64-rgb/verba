"use client";
import { narrationVoice } from "@/lib/speaking-presets";
import { TeachingGloss, coreGloss } from "./TeachingGloss";
import React, {useEffect, useId, useRef, useState} from "react";
import {AnimatePresence, motion, useReducedMotion} from "framer-motion";
import {ChevronDown, Ellipsis, Loader2, Sparkles, Square, Trash2, Volume2, X} from "lucide-react";
import {speakEnglish, stopSpeaking} from "@/lib/speech";
import type {VocabWord, Wordbook, WordExample} from "@/lib/types";
import type {Level} from "@/lib/learning-profile";
import {orderedExamples, type PublicExample} from "@/lib/learning-content";
import {Phonetic} from "./ui/Phonetic";
import {exampleLimit, privateSense} from "@/lib/word-examples";
import {useToast} from "./ToastProvider";
import {exampleTarget} from "@/lib/word-match";
import {seedPhraseZh} from "@/lib/seed-phrases";
import {WordNote} from "./WordNote";
import {WordRecord} from "./WordManagement";
import {WordReference, useReference, type Relation} from "./WordReference";
import "./word-detail.css";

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

const tabs = ["语境例句","拓展学习","学习记录"] as const;
type Props = {
  word:VocabWord; status:string; book:Wordbook|null; level?:Level|null;
  accent:"en-US"|"en-GB"; rate:number;
  forms?:{inflections:{label:string;form:string}[]; derivatives:{pos:string;word:string;meaningZh:string}[]};
  translations:Record<string,string>; translating:Record<string,boolean>; translate:(phrase:string)=>void;
  busy?:string; updateExample:(word:VocabWord,senseId:string,index?:number)=>Promise<void>; rating:boolean;
  grade:(rating:"unfamiliar"|"fuzzy"|"mastered")=>void; changed:()=>void; close:()=>void;
};

function Sentence({example,word,accent,rate,children}:{example:WordExample|PublicExample;children?:React.ReactNode} & Pick<Props,"word"|"accent"|"rate">){
  return <article className="vb-sentence" data-word-lookup="true">
    <div className="vb-sentence-line">
      <p>{highlightWordInSentence(example.en,exampleTarget(word.word,example.senseId))}</p>
      <ExamplePlay sentence text={example.en} accent={accent} rate={rate}/>
      {children}
    </div>
    <p>{example.zh}</p>
  </article>;
}

const categories = [
  {name:"动词", labels:["过去式","过去分词","三单","现在分词"]},
  {name:"名词", labels:["复数"]},
  {name:"比较", labels:["比较级","最高级"]},
];

function difference(base:string, form:string) {
  let start=0, tail=0;
  const limit=Math.min(base.length,form.length);
  while(start<limit && form[start]===base[start]) start++;
  while(tail<limit-start && form.at(-1-tail)===base.at(-1-tail)) tail++;
  const end=form.length-tail;
  return <>{form.slice(0,start)}<em>{form.slice(start,end)}</em>{form.slice(end)}</>;
}

function WordForms({word,items,accent,rate}:{
  word:string; items:{label:string;form:string}[]; accent:"en-US"|"en-GB";rate:number;
}) {
  const [selected,setSelected]=useState("");
  const options=categories.filter(c=>items.some(f=>c.labels.includes(f.label)));
  const current=options.find(c=>c.name===selected)??options[0];
  if(!current)return null;
  const forms=current.labels.flatMap(label=>items.filter(f=>f.label===label));
  const secondary=({label}:{label:string})=>label==="三单"||label==="现在分词";
  const main=[{label:current.name==="名词"?"单数":"原形",form:word},...forms.filter(f=>!secondary(f))];
  const extra=forms.filter(secondary);
  function node({label,form}:typeof items[number]){
    return <div key={label+form} className="vb-form-node">
      <ExamplePlay text={form} accent={accent} rate={rate} label={"朗读 "+form}>
        <small>{label==="三单"?"第三人称单数":label}</small>
        <strong lang="en">{difference(word,form)}</strong>
      </ExamplePlay>
    </div>;
  }
  return <section className="vb-forms">
    <div className="vb-extra-heading"><h3>词形变化</h3>
      {options.length>1 && <div className="vb-form-switch">
        {options.map(c=><button type="button" key={c.name} aria-pressed={current===c}
          onClick={()=>setSelected(c.name)}>{c.name}</button>)}
      </div>}
    </div>
    <div key={current.name} className="vb-form-body">
      <div className="vb-form-chain" data-long={main.some(f=>f.form.length>10)}>{main.map(node)}</div>
      {!!extra.length && <div className="vb-form-extra">{extra.map(node)}</div>}
    </div>
  </section>;
}

function RelationRow({text,translation,note,word,accent,rate}:{
  text:string; translation?:string|null; note?:string|null;
} & Pick<Props,"word"|"accent"|"rate">){
  return <div className="vb-relation">
    <div>
      <strong data-word-lookup="true" lang="en">{highlightWordInSentence(text,word.word,true)}</strong>
      {translation && <span>{translation}</span>}
      {note && <small>{note}</small>}
    </div>
    <ExamplePlay text={text} accent={accent} rate={rate} label={"朗读 "+text}/>
  </div>;
}

const relationLabels={collocation:"常用搭配",synonym:"近义词",antonym:"反义词"} as const;

function ExtraStudy({word,forms,translations,translating,translate,accent,rate,reference}:Props & {reference:ReturnType<typeof useReference>}){
  const formsRef=useRef<HTMLDivElement>(null);
  const voice={word,accent,rate};
  const [expanded,setExpanded]=useState(false);
  const reduced=useReducedMotion();
  const groups=reference?.senses.map(sense=>({...sense,items:reference.relations.filter(r=>r.senseId===sense.senseId)}))
    .filter(group=>group.items.length)??[];
  const known=new Set(reference?.relations.map(r=>(r.phrase??r.target??"").toLowerCase()));
  const distinct=(text:string)=>!known.has(text.split("（")[0].trim().toLowerCase());
  const collocations=word.collocations.filter(distinct);
  const synonyms=word.synonyms.filter(distinct);
  const translation=(phrase:string)=>translations[phrase]||seedPhraseZh(phrase);
  const missing=collocations.filter(c=>!/[\u4e00-\u9fa5]/.test(c)&&!translation(c));
  const approved=reference?.content;
  const otherPhrases=approved?.phrases.filter(p=>distinct(p) &&
    !word.collocations.some(c=>c.split("（")[0].trim().toLowerCase()===p.toLowerCase()))??[];
  const content=approved && {...approved,synonyms:approved.synonyms.filter(distinct),
    antonyms:approved.antonyms.filter(distinct),phrases:[]};
  const prior=reference?.prior!==word.meaningZh && reference?.prior!==word.originalMeaningZh ? reference?.prior : undefined;
  const hasExtras=reference?.relations.length || prior || word.synonyms.length || word.collocations.length || forms?.derivatives.length ||
    forms?.inflections.length || word.meaningEn || word.dictionaryEn || word.originalMeaningZh || content?.definition ||
    content?.synonyms.length || content?.antonyms.length || otherPhrases.length;
  return <div className="vb-word-extras">
    {!!groups.length&&<div>
      <div className="vb-extra-heading">
        <h3>{groups.every(g=>g.items.every(i=>i.kind==="collocation"))?"常用搭配":"搭配与辨析"}</h3>
        {!!forms?.inflections.length && <button type="button" className="btn btn-ghost btn-sm" onClick={()=>{
          formsRef.current?.focus({preventScroll:true});
          formsRef.current?.scrollIntoView({block:"start",behavior:reduced?"auto":"smooth"});
        }}>看词形 <ChevronDown size={14}/></button>}
      </div>
      <AnimatePresence initial={false}>
        {groups.slice(0,expanded?undefined:3).map((sense,index)=><motion.section key={sense.senseId}
          initial={{height:0,opacity:0}} animate={{height:"auto",opacity:1}} exit={{height:0,opacity:0}}
          transition={{duration:reduced?0:0.2}} style={{overflow:"hidden"}}>
          <div className="vb-relation-group">
            <h4><span>{String(index+1).padStart(2,"0")}</span> {sense.pos}. {sense.gloss}</h4>
            {(Object.keys(relationLabels) as Relation["kind"][]).map(kind=>{
              const items=sense.items.filter(item=>item.kind===kind);
              if(!items.length)return null;
              return <React.Fragment key={kind}>
                {(kind!=="collocation"||items.length!==sense.items.length)&&<h5>{relationLabels[kind]}</h5>}
                {items.map(item=><RelationRow key={(item.target??item.phrase)+item.targetGloss}
                  {...voice} text={item.target??item.phrase} translation={item.phraseZh??item.targetGloss} note={item.note}/>)}
              </React.Fragment>;
            })}
          </div>
        </motion.section>)}
      </AnimatePresence>
      {groups.length>3&&<button type="button" className="btn btn-ghost btn-sm" aria-expanded={expanded}
        onClick={()=>setExpanded(!expanded)}>{expanded?"收起其他词义":"查看其他词义（"+(groups.length-3)+"）"}<ChevronDown size={14}/></button>}
    </div>}
    {!!forms?.inflections.length && <div ref={formsRef} tabIndex={-1} className="vb-form-anchor">
      <WordForms word={word.word} items={forms.inflections} accent={accent} rate={rate}/>
    </div>}
    {!!(collocations.length || otherPhrases.length) && <section>
      <h4>{groups.length?"其他搭配":"常用搭配"}</h4>
      {collocations.map(c=><RelationRow key={c} {...voice} text={c.replace(/（.*）/,"")}
        translation={translating[c]?"查义中…":translation(c)||c.match(/（(.*)）/)?.[1]}/> )}
      {otherPhrases.map(c=><RelationRow key={"ref-"+c} {...voice} text={c} translation={translation(c)}/>)}
      {!!missing.length && <button type="button" className="btn btn-ghost btn-sm"
        disabled={missing.some(c=>translating[c])} onClick={()=>missing.forEach(translate)}>AI 补全搭配释义 · 消耗额度</button>}
    </section>}
    {!!synonyms.length && <section><h4>近义词</h4>
      <div className="vb-detail-chips">{synonyms.map(s=><button className="btn btn-secondary btn-sm"
        type="button" key={s} onClick={()=>speakEnglish(s,{accent})}>{s}</button>)}</div>
    </section>}
    <WordReference word={word} content={content} accent={accent}/>
    {!!forms?.derivatives.length && <details open>
      <summary>派生词</summary>
      {forms.derivatives.map(f=><RelationRow key={f.pos+f.word} {...voice} text={f.word} translation={f.pos+" "+f.meaningZh}/>)}
    </details>}
    {word.dictionaryEn && <details><summary>词典原文（可能是其他词义）</summary><p data-word-lookup="true">{word.dictionaryEn}</p></details>}
    {word.meaningEn && <details><summary>英文释义</summary><p data-word-lookup="true">{word.meaningEn}</p></details>}
    {prior && <details><summary>词典参考释义</summary><p>{prior}</p></details>}
    {word.originalMeaningZh && <details><summary>原有释义</summary><p>{word.originalMeaningZh}</p></details>}
    {!hasExtras && reference && !reference.failed && <p className="vb-detail-empty">暂无拓展内容</p>}
  </div>;
}

export function WordDetail(props:Props){
  const {word,accent,rate,level,close}=props;
  const id=useId();
  const reduced=useReducedMotion();
  const [tab,setTab]=useState(0);
  const [compact,setCompact]=useState(false);
  const scroller=useRef<HTMLDivElement>(null);
  function switchTab(index:number){
    if (index === tab) return;
    if (scroller.current) scroller.current.scrollTop=0;
    setTab(index);
  }
  const [more,setMore]=useState(false);
  const panel=useRef<HTMLElement>(null);
  const reference=useReference(word.word);
  const examples=orderedExamples(reference?.examples??[],level);
  const senses=reference?.senses.length ? reference.senses : [privateSense(word)];
  const groups=senses.map(sense=>({
    ...sense,
    published:examples.filter(e=>e.senseId===sense.senseId),
    mine:word.examples.filter(e=>e.senseId===sense.senseId),
  })).sort((a,b)=>Number(!!b.published.length)-Number(!!a.published.length));
  const legacy=reference?.failed ? word.examples : word.examples.filter(e=>!senses.some(s=>s.senseId===e.senseId));
  const {confirmAction}=useToast();
  const [menu,setMenu]=useState<number>();
  function personalSentence(example:WordExample){
    const index=word.examples.indexOf(example);
    return <Sentence key={example.personalId??index} example={example} word={word} accent={accent} rate={rate}>
      <div className="vb-example-menu" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setMenu(undefined)}}
        onKeyDown={e=>{if(e.key==="Escape"&&menu===index){e.stopPropagation();setMenu(undefined);e.currentTarget.querySelector("button")?.focus()}}}>
        <button type="button" className="btn btn-ghost btn-icon vb-example-voice" aria-label="个人例句操作"
          aria-expanded={menu===index} disabled={!!props.busy} onClick={()=>setMenu(menu===index?undefined:index)}>
          <Ellipsis size={16}/>
        </button>
        {menu===index&&<button className="btn btn-secondary btn-sm" type="button" onClick={()=>{
          setMenu(undefined);
          confirmAction({tone:"danger",title:"删除这条个人例句？",subject:example.en,
            detail:"将从你的所有词书中移除这条例句。已消耗的额度不退还，公共例句和学习记录保留。",
            action:"删除例句",run:async()=>{
              await props.updateExample(word,example.senseId??"legacy",index);
              return "个人例句已删除";
            }});
        }}><Trash2 size={14}/>删除例句</button>}
      </div>
    </Sentence>;
  }
  const timing={duration:reduced?0:0.18};
  const sentence={word,accent,rate};

  useEffect(()=>{
    const previous=document.activeElement;
    panel.current?.focus({preventScroll:true});
    return ()=>{
      // An exiting drawer can outlive the next drawer’s focus effect.
      if(previous instanceof HTMLElement && document.activeElement===document.body){
        previous.focus({preventScroll:true});
      }
    };
  },[]);

  return <motion.div className="overlay-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
    transition={timing} onClick={close}>
    <motion.aside ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={id+"-word"}
      className="drawer-panel vb-word-detail" onClick={e=>e.stopPropagation()}
      initial={{x:reduced?0:"100%"}} animate={{x:0}} exit={{x:reduced?0:"100%"}}
      transition={reduced?{duration:0}:{type:"spring",stiffness:400,damping:40}}
      onKeyDown={e=>{
        if(e.key==="Escape"){e.stopPropagation();close()}
        if(e.key!=="Tab")return;
        const buttons=Array.from(e.currentTarget.querySelectorAll<HTMLElement>(
          "button:enabled:not([tabindex='-1']),textarea:enabled,summary,[tabindex='0']"
        )).filter(el=>el.getClientRects().length);
        if(e.shiftKey && (document.activeElement===buttons[0]||document.activeElement===panel.current)){
          e.preventDefault();buttons.at(-1)?.focus();
        }else if(!e.shiftKey && document.activeElement===buttons.at(-1)){
          e.preventDefault();buttons[0]?.focus();
        }
      }}>
      <div className="vb-detail-scroll" ref={scroller} data-compact={compact}
        onScroll={e=>setCompact(e.currentTarget.scrollTop>52)}>
          <div className="vb-detail-title">
            <h2 id={id+"-word"} title={word.word} style={{"--letters":Math.max(1,word.word.length)} as React.CSSProperties}>{word.word}</h2>
            {compact && <ExamplePlay text={word.word} accent={accent} rate={rate} label={"朗读 "+word.word}>
              <Phonetic value={(accent==="en-US"?word.ipa?.us:word.ipa?.uk)||word.phonetic}/>
            </ExamplePlay>}
            <button type="button" className="btn btn-ghost btn-icon" aria-label="关闭单词详情" onClick={close}><X size={19}/></button>
          </div>
        <header>
          <div className="vb-detail-chips vb-large-ipa">
            <ExamplePlay text={word.word} accent="en-GB" rate={rate}>英 <Phonetic value={word.ipa?.uk}/></ExamplePlay>
            <ExamplePlay text={word.word} accent="en-US" rate={rate}>美 <Phonetic value={word.ipa?.us}/></ExamplePlay>
            {!(accent==="en-US"?word.ipa?.us:word.ipa?.uk)&&<Phonetic value={word.phonetic}/>}
            <div className="vb-detail-badges">
            <span className="tag">{word.cefrLevels?.join(" / ")||"未分级"}</span>
            <span className="tag tag-accent">{props.status}</span>
            </div>
          </div>
          <div className="vb-detail-gloss">
            {coreGloss(word).split(/；(?=[a-z]+\.)/i).map((line,i)=>{
              const pos=line.match(/^([a-z]+\.(?:\/[a-z]+\.)*)\s*/i);
              return <div className="vb-gloss-line" key={i}>
                {(pos||!i&&word.partOfSpeech)&&<i>{pos?.[1]??word.partOfSpeech}</i>}
                <span>{line.slice(pos?.[0].length??0)}</span>
              </div>;
            })}
            <TeachingGloss entry={word} extraOnly/>
          </div>
          <WordNote word={word.word}/>
        </header>
        <div className="vb-detail-tabs" role="tablist" aria-label="单词详情">
          {tabs.map((label,i)=><button key={label} id={id+i} type="button" role="tab"
            aria-controls={id+"-content"} aria-selected={tab===i} tabIndex={tab===i?0:-1}
            onClick={()=>switchTab(i)} onKeyDown={e=>{
              const next=({ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2} as Record<string,number>)[e.key];
              if(next===undefined)return;
              e.preventDefault();e.stopPropagation();switchTab(next);document.getElementById(id+next)?.focus();
            }}>
            {label}{tab===i&&<motion.span layoutId={id+"-line"} transition={timing}/>}
          </button>)}
        </div>
        <div role="tabpanel" id={id+"-content"} aria-labelledby={id+tab} tabIndex={0}>
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div key={tab} initial={{opacity:0,y:reduced?0:4}} animate={{opacity:1,y:0}}
              exit={{opacity:0}} transition={timing}>
              {tab!==2 && (!reference?<p role="status" className="vb-detail-empty">正在加载…</p>:
                reference.failed?<button className="btn btn-secondary btn-sm" onClick={reference.retry}>加载失败，点击重试</button>:null)}
              {tab===0 && <>
                {reference&&!reference.failed&&<>
                  {groups.map(({senseId,pos,gloss,definition,published,mine},index)=>{
                    const full=mine.length>=exampleLimit;
                    const generating=props.busy===word.id+":"+senseId;
                    const visible=index<2||more;
                    return <motion.section key={senseId} initial={false} inert={!visible}
                      className="vb-example-group" animate={{height:visible?"auto":0,opacity:visible?1:0}}
                      transition={timing} style={{overflow:visible?"visible":"hidden"}}>
                      <div className="vb-example-inner">
                        {groups.length>1&&<div className="vb-sense-label">{pos&&<small>{pos}.</small>} {gloss}{definition && <small lang="en"> · {definition}</small>}</div>}
                        {published.map(e=><div key={e.en}>
                          <div className="vb-example-context">
                            {groups.length===1&&coreGloss(word)!==pos+". "+gloss&&<strong>{pos}. {gloss}</strong>}
                            <small>{e.context}</small>
                          </div>
                          <Sentence example={e} {...sentence}/>
                        </div>)}
                        {!published.length&&!mine.length&&groups.length===1&&<p className="vb-detail-empty">暂无公共例句</p>}
                        <div className="vb-personal-examples">
                          <strong>我的例句 <small>{mine.length}/{exampleLimit}</small></strong>
                          {full?<small role="status">已达上限，删除一条后可继续生成</small>:
                            <button type="button" className="btn btn-ghost btn-sm" disabled={!!props.busy}
                              onClick={()=>void props.updateExample(word,senseId)}>
                              {generating?<Loader2 className="spin" size={14}/>:<Sparkles size={14}/>}
                              {generating?"生成中…":"AI 生成例句"}<small>消耗个人额度</small>
                            </button>}
                        </div>
                        {mine.map(personalSentence)}
                      </div>
                    </motion.section>;
                  })}
                  {groups.length>2&&<button type="button" className="btn btn-ghost btn-sm" aria-expanded={more}
                    onClick={()=>setMore(!more)}>{more?"收起其他词义":"查看其他词义（"+(groups.length-2)+"）"}<ChevronDown size={14}/></button>}
                </>}
                {!!legacy.length&&reference&&<details className="vb-legacy-examples">
                  <summary>历史例句 · {legacy.length}</summary>
                  {legacy.map((e,i)=><div key={e.personalId??i}>
                    {e.senseLabel&&<small>{e.senseLabel}</small>}{personalSentence(e)}
                  </div>)}
                </details>}
              </>}
              {tab===1&&<ExtraStudy {...props} reference={reference}/>}
              {tab===2&&<>
                <WordRecord word={word} current={props.book} changed={props.changed}/>
                {word.topic&&<p className="vb-detail-topic">主题 · {word.topic}</p>}
              </>}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <footer aria-busy={props.rating}>
        {(["unfamiliar","fuzzy","mastered"] as const).map((grade,i)=><button key={grade} type="button"
          disabled={props.rating} className={"btn "+(i===2?"btn-accent":"btn-secondary")}
          onClick={()=>props.grade(grade)}>{["不认识","模糊","标记已掌握"][i]}</button>)}
      </footer>
    </motion.aside>
  </motion.div>;
}
