"use client";
import { coreGloss, detailGloss } from "./TeachingGloss";
import {
  DetailFold, ExamplePlay, isPhrase, PhraseEntry, MoreGroups, RelationList, RelationRow, SenseRelations, SenseTitle, Sentence,
  ReadingInset, UsageFold, UsageToggle, type UsageGroup,
} from "./WordUsage";
import React, {useEffect, useId, useRef, useState} from "react";
import {AnimatePresence, motion, useReducedMotion} from "framer-motion";
import {Check, ChevronDown, ChevronLeft, ChevronRight, Ellipsis, Loader2, Plus, Sparkles, Trash2, X} from "lucide-react";
import {segmentSpring, VerbaSegmented} from "./ui/VerbaMotion";
import type {VocabWord, Wordbook, WordExample} from "@/lib/types";
import type {Level} from "@/lib/learning-profile";
import {orderedExamples} from "@/lib/learning-content";
import {Phonetic} from "./ui/Phonetic";
import {exampleLimit, privateSense} from "@/lib/word-examples";
import {useToast} from "./ToastProvider";
import {seedPhraseZh} from "@/lib/seed-phrases";
import {WordNote} from "./WordNote";
import {WordRecord} from "./WordManagement";
import {WordReference, useReference} from "./WordReference";
import "./word-detail.css";

const tabs = ["语境例句","拓展学习","学习记录"] as const;
type Props = {
  browse?:{ previous:boolean; next:boolean; move:(direction:-1|1)=>void };
  word:VocabWord; status:string; book:Wordbook|null; level?:Level|null;
  accent:"en-US"|"en-GB"; rate:number;
  forms?:{inflections:{label:string;form:string}[]; derivatives:{pos:string;word:string;meaningZh:string}[]};
  translations:Record<string,string>; translating:Record<string,boolean>; translate:(phrase:string)=>void;
  busy?:string; updateExample:(word:VocabWord,senseId:string,index?:number)=>Promise<void>; rating:boolean; taskRating?:boolean;
  grade:(rating:"unfamiliar"|"fuzzy"|"mastered")=>void; changed:()=>void; close:()=>void;
};

const categories = [
  {name:"动词", labels:["过去式","过去分词","三单","现在分词"]},
  {name:"名词", labels:["复数"]},
  {name:"比较", labels:["比较级","最高级"]},
];

function difference(base:string, form:string) {
  if(base===form)return form;
  let start=0, tail=0;
  const limit=Math.min(base.length,form.length);
  while(start<limit && form[start]===base[start]) start++;
  while(tail<limit-start && form.at(-1-tail)===base.at(-1-tail)) tail++;
  const end=form.length-tail;
  if(start===end)return <em>{form}</em>;
  return <>{form.slice(0,start)}<em>{form.slice(start,end)}</em>{form.slice(end)}</>;
}

function WordForms({word,items,accent,rate}:{
  word:string; items:{label:string;form:string}[]; accent:"en-US"|"en-GB";rate:number;
}) {
  const [selected,setSelected]=useState("");
  const reduced=useReducedMotion();
  const body=useRef<HTMLDivElement>(null);
  const previousHeight=useRef(0);
  function changeCategory(name:string){
    previousHeight.current=body.current?.getBoundingClientRect().height??0;
    setSelected(name);
  }
  React.useLayoutEffect(()=>{
    const el=body.current;
    if(!el||!previousHeight.current)return;
    if(reduced){previousHeight.current=0;return;}
    const animation=el.animate([{height:previousHeight.current+"px"},{height:el.offsetHeight+"px"}],
      {duration:220,easing:"cubic-bezier(.22,1,.36,1)"});
    previousHeight.current=0;
    return ()=>animation.cancel();
  },[selected,reduced]);
  const options=categories.filter(c=>items.some(f=>c.labels.includes(f.label)));
  const current=options.find(c=>c.name===selected)??options[0];
  if(!current)return null;
  const forms=current.labels.flatMap(label=>items.filter(f=>f.label===label));
  const baseLabel=current.name==="名词"?"单数":current.name==="比较"?"原级":"原形";
  function node({label,form}:typeof items[number]){
    return <div key={label+form} className="vb-form-node">
      <small>{label==="三单"?"第三人称单数":label}</small>
      <ExamplePlay text={form} accent={accent} rate={rate} label={"朗读 "+form}/>
      <strong lang="en" data-lookup-whole={!form.includes(" ")?true:undefined} data-word-lookup="true">{difference(word,form)}</strong>
    </div>;
  }
  return <section className="vb-forms">
    <div className="vb-extra-heading"><h3>词形变化</h3>
      {options.length>1 && <VerbaSegmented label="词形类别" value={current.name}
        options={options.map(({name})=>({value:name,label:name}))} onChange={changeCategory}/>}
    </div>
    <div ref={body} className="vb-form-body" data-count={forms.length}>
      {node({label:baseLabel,form:word})}
      <div className="vb-form-grid" key={current.name}>{forms.map(node)}</div>
    </div>
  </section>;
}

function ExtraStudy({word,forms,translations,translating,translate,accent,rate,reference,groups}:Props & {
  reference:ReturnType<typeof useReference>; groups:UsageGroup[];
}){
  const voice={word,accent,rate};
  const hasRelations=groups.some(group=>group.items.length);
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
  const hasExtras=groups.some(g=>isPhrase(g)&&g.published.length) || hasRelations || synonyms.length || collocations.length || forms?.derivatives.length ||
    forms?.inflections.length || (content?.definition && !word.meaningEn.includes(content.definition)) ||
    content?.synonyms.length || content?.antonyms.length || otherPhrases.length;
  return <div className="vb-word-extras">
    {!!forms?.inflections.length && <WordForms word={word.word} items={forms.inflections} accent={accent} rate={rate}/>}
    <SenseRelations groups={groups} voice={voice}/>
    {!!(collocations.length || otherPhrases.length) && <section>
      <h4>{hasRelations?"其他搭配":"常用搭配"}</h4>
      <RelationList>{collocations.map(c=><RelationRow key={c} {...voice} text={c.replace(/（.*）/,"")}
        translation={translating[c]?"查义中…":translation(c)||c.match(/（(.*)）/)?.[1]}/> )}
      {otherPhrases.map(c=><RelationRow key={"ref-"+c} {...voice} text={c} translation={translation(c)}/>)}</RelationList>
      {!!missing.length && <button type="button" className="btn btn-ghost btn-sm"
        disabled={missing.some(c=>translating[c])} onClick={()=>missing.forEach(translate)}>AI 补全搭配释义 · 消耗额度</button>}
    </section>}
    {!!synonyms.length && <section><h4>近义词</h4>
      {synonyms.map(s=><RelationRow key={s} {...voice} text={s}/>)}
    </section>}
    <WordReference word={word} content={content} accent={accent} rate={rate}/>
    {!!forms?.derivatives.length && <DetailFold label="派生词" initialOpen>
      <RelationList>{forms.derivatives.map(f=><RelationRow key={f.pos+f.word} {...voice} text={f.word} derivative translation={f.pos+" "+f.meaningZh}/>)}</RelationList>
    </DetailFold>}
    {!hasExtras && reference && !reference.failed && <p className="vb-detail-empty">暂无拓展内容</p>}
  </div>;
}

type Voice = Pick<Props,"word"|"accent"|"rate">;

function ExampleGroup({sense,voice,showTitle,numbered=false,props,personal}:{
  sense:UsageGroup; voice:Voice; showTitle:boolean; numbered?:boolean; props:Props; personal:(example:WordExample)=>React.ReactNode;
}){
  const {senseId,definition,published,mine,items}=sense;
  const [phrases,setPhrases]=useState(false);
  const [personalOpen,setPersonalOpen]=useState(false);
  const id=useId();
  const collocations=items.filter(r=>r.kind==="collocation");
  const generating=props.busy===props.word.id+":"+senseId;
  const full=mine.length>=exampleLimit;
  const actions=<div className="vb-usage-actions">
    {!!collocations.length&&<UsageToggle id={id} label="搭配" open={phrases} toggle={()=>setPhrases(v=>!v)}/>}
    <button className="btn btn-ghost btn-sm vb-usage-toggle" type="button" aria-expanded={personalOpen} aria-controls={id+"-mine"}
      onClick={()=>setPersonalOpen(v=>!v)}>
      {generating?<Loader2 className="spin" size={14}/>:!mine.length&&!personalOpen?<Plus size={14}/>:null}
      {personalOpen?"收起我的":"我的"}例句{mine.length>0&&" "+mine.length+"/"+exampleLimit}<ChevronDown size={14}/>
    </button>
  </div>;
  const english=definition || (senseId==="private" ? props.word.meaningEn : "");
  return <div className="vb-example-inner">
    {showTitle&&<div className="vb-usage-head"><SenseTitle sense={sense} numbered={numbered}/>{actions}</div>}
    {english&&<p className="vb-sense-definition" lang="en" data-word-lookup="true">{english}</p>}
    {published.map(example=><Sentence key={example.en} {...voice} example={example}/>)}
    {!showTitle&&actions}
    <UsageFold open={phrases} id={id}>
      <ReadingInset>
        <RelationList>{collocations.map(c=><RelationRow key={c.phrase} {...voice} text={c.phrase} translation={c.phraseZh}/>)}</RelationList>
      </ReadingInset>
    </UsageFold>
    <UsageFold open={personalOpen} id={id+"-mine"}>
      <div className="vb-personal-examples">
        <strong>我的例句 <small>{mine.length}/{exampleLimit}</small></strong>
        {full?<small role="status">已达上限，删除一条后可继续生成</small>:
          <button type="button" className="btn btn-ghost btn-sm" disabled={!!props.busy}
            onClick={()=>void props.updateExample(props.word,senseId)}>
            {generating?<Loader2 className="spin" size={14}/>:<Sparkles size={14}/>}
            {generating?"生成中…":"AI 生成例句"}<small>消耗个人额度</small>
          </button>}
      </div>
      {mine.map(personal)}
    </UsageFold>
  </div>;
}

function GlossLines({word,groups,jump}:{word:VocabWord;groups:UsageGroup[];jump:(group:UsageGroup)=>void}){
  return <div className="vb-detail-gloss">
    {detailGloss(word).map(({pos,meanings})=><div className="vb-gloss-line" key={pos}>
      {pos&&<i>{pos}.</i>}
      <span>{meanings.map((meaning,i)=>{
        // Never infer a link from a loose translation or a different part of speech.
        const matches=groups.filter(g=>g.pos.replace(/\.$/,"")===pos&&g.gloss===meaning&&g.published.length);
        return <React.Fragment key={meaning}>
          {i>0&&<span className="vb-gloss-separator">；</span>}
          {matches.length===1?<button type="button" title="定位对应例句" onClick={()=>jump(matches[0])}>
            {meaning}
          </button>:meaning}
        </React.Fragment>;
      })}</span>
    </div>)}
  </div>;
}

export function WordDetail(props:Props){
  const [tab,setTab]=useState(0);
  const panel=useRef<HTMLElement>(null);
  const {close}=props;
  const id=useId();
  const reduced=useReducedMotion();
  const timing={duration:reduced?0:0.18};
  useEffect(()=>{
    const previous=document.activeElement;
    return ()=>{
      // An exiting drawer can outlive the next drawer’s focus effect.
      if(previous instanceof HTMLElement && document.activeElement===document.body){
        previous.focus({preventScroll:true});
      }
    };
  },[]);
  useEffect(()=>{
    panel.current?.focus({preventScroll:true});
  },[props.word.id]);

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
        )).filter(el=>el.getClientRects().length&&!el.closest("[inert]"));
        if(e.shiftKey && (document.activeElement===buttons[0]||document.activeElement===panel.current)){
          e.preventDefault();buttons.at(-1)?.focus();
        }else if(!e.shiftKey && document.activeElement===buttons.at(-1)){
          e.preventDefault();buttons[0]?.focus();
        }
      }}>
      <DetailPanel key={props.word.id} {...props} id={id} tab={tab} setTab={setTab}/>
    </motion.aside>
  </motion.div>;
}

function DetailPanel(props:Props & {id:string;tab:number;setTab:(tab:number)=>void}){
  const {word,accent,rate,level,close,browse,tab,setTab,id}=props;
  const reduced=useReducedMotion();
  const [compact,setCompact]=useState(false);
  const scroller=useRef<HTMLDivElement>(null);
  function switchTab(index:number){
    if (index === tab) return;
    const sc=scroller.current;
    const body=sc?.querySelector<HTMLElement>("[role=tabpanel]");
    if(sc&&body){
      const pinned=body.offsetTop-parseFloat(getComputedStyle(sc).scrollPaddingTop);
      sc.scrollTop=Math.min(sc.scrollTop,Math.max(0,pinned));
    }
    setTab(index);
  }
  const [more,setMore]=useState(false);
  const reference=useReference(word.word);
  const examples=orderedExamples(reference?.examples??[],level);
  const senses=reference?.senses.length ? reference.senses : [privateSense(word)];
  let wordNumber=0;
  const groups:UsageGroup[]=senses.map(sense=>({
    ...sense,number:isPhrase(sense)?0:++wordNumber,
    published:examples.filter(e=>e.senseId===sense.senseId),
    mine:word.examples.filter(e=>e.senseId===sense.senseId),
    items:reference?.relations.filter(item=>item.senseId===sense.senseId)??[],
  }));
  const available=groups.filter(g=>g.published.length||g.mine.length||g.senseId==="private");
  const visibleGroups=available.filter(g=>!isPhrase(g));
  const phrases=available.filter(isPhrase);
  const [openPhrases,setOpenPhrases]=useState<string[]>([]);
  const initialCount=visibleGroups.length>3?2:3;
  const [destination,setDestination]=useState<string>();
  function jump(group:UsageGroup){
    if(isPhrase(group))setOpenPhrases(ids=>ids.includes(group.senseId)?ids:[...ids,group.senseId]);
    if(visibleGroups.indexOf(group)>=initialCount)setMore(true);
    setTab(0);
    setDestination(group.senseId);
  }
  useEffect(()=>{
    if(!destination||tab!==0)return;
    const frame=requestAnimationFrame(()=>{
      const node=document.getElementById(id+"-sense-"+destination);
      const sc=scroller.current;
      if(!node||!sc)return;
      const offset=node.getBoundingClientRect().top-sc.getBoundingClientRect().top;
      sc.scrollTo({top:sc.scrollTop+offset-parseFloat(getComputedStyle(sc).scrollPaddingTop),
        behavior:reduced?"instant":"smooth"});
      if(!reduced)node.animate([{backgroundColor:"transparent"},{backgroundColor:"var(--choice-surface)",offset:.26},
        {backgroundColor:"transparent"}],{duration:1100,delay:120});
      setDestination(undefined);
    });
    return ()=>cancelAnimationFrame(frame);
  },[destination,id,tab,reduced]);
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

  return <>
      <div className="vb-detail-scroll" ref={scroller} data-compact={compact}
        onScroll={e=>setCompact(e.currentTarget.scrollTop>52)}>
          <div className="vb-detail-title">
            <h2 id={id+"-word"} title={word.word} style={{"--letters":Math.max(1,word.word.length)} as React.CSSProperties}>{word.word}</h2>
            {!compact&&!!word.cefrLevels?.length&&<span className="tag vb-level">{word.cefrLevels.join(" / ")}</span>}
            {compact && <ExamplePlay text={word.word} accent={accent} rate={rate} label={"朗读 "+word.word}>
              <Phonetic value={(accent==="en-US"?word.ipa?.us:word.ipa?.uk)||word.phonetic}/>
            </ExamplePlay>}
            <div className="vb-detail-nav">
              {browse&&<>
                <button type="button" className="btn btn-ghost btn-icon" aria-label="上一个单词" disabled={!browse.previous} onClick={()=>browse.move(-1)}><ChevronLeft size={18}/></button>
                <button type="button" className="btn btn-ghost btn-icon" aria-label="下一个单词" disabled={!browse.next} onClick={()=>browse.move(1)}><ChevronRight size={18}/></button>
                <i/>
              </>}
              <button type="button" className="btn btn-ghost btn-icon" aria-label="关闭单词详情" onClick={close}><X size={19}/></button>
            </div>
          </div>
        <header>
          <div className="vb-detail-chips vb-large-ipa">
            <ExamplePlay text={word.word} accent="en-GB" rate={rate}>英 <Phonetic value={word.ipa?.uk}/></ExamplePlay>
            <ExamplePlay text={word.word} accent="en-US" rate={rate}>美 <Phonetic value={word.ipa?.us}/></ExamplePlay>
            {!(accent==="en-US"?word.ipa?.us:word.ipa?.uk)&&<Phonetic value={word.phonetic}/>}
            <span className="vb-memory" data-state={word.status}>{props.status}</span>
          </div>
          <GlossLines word={word} groups={groups} jump={jump}/>
          <WordNote word={word.word} detail/>
        </header>
        <div className="vb-detail-tabs" role="tablist" aria-label="单词详情">
          {tabs.map((label,i)=><button key={label} id={id+i} type="button" role="tab"
            aria-controls={id+"-content"} aria-selected={tab===i} tabIndex={tab===i?0:-1}
            onClick={()=>switchTab(i)} onKeyDown={e=>{
              const next=({ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2} as Record<string,number>)[e.key];
              if(next===undefined)return;
              e.preventDefault();e.stopPropagation();switchTab(next);document.getElementById(id+next)?.focus();
            }}>
            {label}{tab===i&&<motion.span layoutId={reduced?undefined:id+"-line"} transition={segmentSpring}/>}
          </button>)}
        </div>
        <div role="tabpanel" id={id+"-content"} aria-labelledby={id+tab} tabIndex={0}>
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div key={tab} initial={destination?false:{opacity:0,y:reduced?0:4}} animate={{opacity:1,y:0}}
              exit={{opacity:0,pointerEvents:"none"}} transition={timing}>
              {tab!==2 && (!reference?<p role="status" className="vb-detail-empty">正在加载…</p>:
                reference.failed?<button className="btn btn-secondary btn-sm" onClick={reference.retry}>加载失败，点击重试</button>:null)}
              {tab===0 && <>
                {reference&&!reference.failed&&<>
                  <AnimatePresence initial={false}>
                    {visibleGroups.slice(0,more?undefined:initialCount).map(group=>
                      <motion.section key={group.senseId} id={id+"-sense-"+group.senseId} className="vb-example-group"
                        initial={destination?false:{height:0,opacity:0}}
                        animate={{height:"auto",opacity:1}} exit={{height:0,opacity:0}} transition={timing}>
                        <ExampleGroup sense={group} voice={sentence} props={props} personal={personalSentence}
                          numbered={visibleGroups.length>1} showTitle={groups.length>1 || (group.senseId!=="private" && coreGloss(word)!==group.pos+". "+group.gloss)}/>
                      </motion.section>)}
                  </AnimatePresence>
                  <MoreGroups count={visibleGroups.length-initialCount} open={more} unit="例句" toggle={()=>setMore(v=>!v)}/>
                  {!!phrases.length&&<section className="vb-phrases">
                    <h3>固定短语</h3>
                    {phrases.map(group=><PhraseEntry key={group.senseId} sense={group} voice={sentence}
                      anchor={id+"-sense-"+group.senseId} open={openPhrases.includes(group.senseId)}
                      toggle={()=>setOpenPhrases(ids=>ids.includes(group.senseId)
                        ?ids.filter(key=>key!==group.senseId):[...ids,group.senseId])}>
                      <ExampleGroup sense={group} voice={sentence} props={props} personal={personalSentence} showTitle={false}/>
                    </PhraseEntry>)}
                  </section>}
                </>}
                {!!legacy.length&&reference&&<DetailFold label={"历史例句 · "+legacy.length} className="vb-legacy-examples">
                  {legacy.map((e,i)=><div key={e.personalId??i}>
                    {e.senseLabel&&<small>{e.senseLabel}</small>}{personalSentence(e)}
                  </div>)}
                </DetailFold>}
              </>}
              {tab===1&&<ExtraStudy {...props} reference={reference} groups={groups}/>}
              {tab===2&&<>
                <WordRecord key={word.memoryRevision} word={word} current={props.book} changed={props.changed}/>
                {word.topic&&<p className="vb-detail-topic">主题 · {word.topic}</p>}
              </>}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <footer aria-busy={props.rating} onKeyDown={e=>{
        if ((e.key==="Enter" || e.code==="Space") && (e.repeat || e.nativeEvent.isComposing ||
            e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)) e.preventDefault();
      }}>
        {(["unfamiliar","fuzzy","mastered"] as const).map((grade,i)=><button key={grade} type="button"
          disabled={props.rating} className={"btn "+(i===2?"btn-accent":"btn-secondary")}
          onClick={e=>{if(e.detail<2)props.grade(grade)}}>{i===2&&<Check size={17}/>}{["不认识","模糊",props.taskRating?"已掌握":"标记已掌握"][i]}</button>)}
      </footer>
  </>;
}
