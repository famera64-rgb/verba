"use client";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { speakEnglish } from "@/lib/speech";
import { type PublicExample, orderedExamples } from "@/lib/learning-content";
import type { VocabWord } from "@/lib/types";

type Content = {definition?:string; synonyms:string[]; antonyms:string[]; phrases:string[]};

type Reference = {key:string; content:Content|null; examples:PublicExample[]; failed?:boolean};
export function useReference(word?:string) {
  const key=word?.trim().toLowerCase();
  const [attempt,retry]=useState(0);
  const [current,setCurrent]=useState<Reference>();

  useEffect(()=>{
    if(!key)return;
    const controller=new AbortController();
    apiFetch("/api/vocab/reference?word="+encodeURIComponent(key), {signal:controller.signal})
      .then(async res=>{
        if(!res.ok)throw Error();
        const data=await res.json();
        if(!controller.signal.aborted)setCurrent({...data,key});
      })
      .catch(()=>{
        if(!controller.signal.aborted)setCurrent({key,content:null,examples:[],failed:true});
      });
    return ()=>controller.abort();
  },[key,attempt]);
  return current?.key===key && current ? {...current,retry:()=>{
    setCurrent(undefined);
    retry(n=>n+1);
  }} : undefined;
}

export function LookupExample({word,accent}:{word:string;accent:"en-US"|"en-GB"}){
  const reference=useReference(word);
  const example=orderedExamples(reference?.examples ?? [])[0];
  if(!example)return null;
  return <div style={{padding:"10px 14px",lineHeight:1.55}}>
    <small style={{color:"var(--ink-muted)"}}>{example.pos}. {example.gloss}</small><br/>\n    <button type="button" title="朗读例句" style={{textAlign:"left",fontFamily:"var(--font-reading)"}} onClick={()=>speakEnglish(example.en,{accent})}>{example.en}</button>
    <div style={{fontSize:13,color:"var(--ink-secondary)"}}>{example.zh}</div>
  </div>;
}

export function WordReference({word,accent,content}:{word:VocabWord;accent:"en-US"|"en-GB";content?:Content|null}) {
  if(!content)return null;
  const known=new Set([...word.synonyms,...word.collocations].map(v=>v.split("（")[0].trim().toLowerCase()));
  const groups = [
    {label:"近义词",words:content.synonyms},
    {label:"反义词",words:content.antonyms},
    {label:"常用搭配",words:content.phrases},
  ].map(g=>({...g,words:g.words.filter(w=>!known.has(w.toLowerCase()))})).filter(g=>g.words.length);
  const showDefinition=content.definition && !word.meaningEn.includes(content.definition);
  if(!showDefinition&&!groups.length)return null;
  return <section style={{display:"grid",gap:10}}>
    {showDefinition && <p style={{lineHeight:1.6}}>{content.definition}</p>}
    {groups.map(g=><div key={g.label} style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>
      <small>{g.label}</small>
      {g.words.map(w=><button key={w} type="button" className="btn btn-secondary btn-sm" onClick={()=>speakEnglish(w,{accent})}>{w}</button>)}
    </div>)}
  </section>;
}
