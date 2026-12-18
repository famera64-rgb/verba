import { isDictionaryEnglish } from "./ecdict";
import type {DatabaseSync} from "node:sqlite";
import {senseDb,learningIndex,checkedEnglish} from "./learning-index";
import corrections from "./core-zh-edits.json";
import pilot from "./pilot-zh.json";
import earlier from "./prior-standard-zh.json";

const earlierDefaults: Record<string, string[]> = earlier;

export const lexiconRelease = "oewn-2025+cue-2026.1";
export function cleanMeaning(raw:string) {
  const parts=raw.split(/[；\n]/).map(s=>s.trim()
    .replace(/^(?:vt|vi)\.\s*/,"v. ").replace(/^a\.\s*/,"adj. ")
    .replace(/,\s*/g,"，")).filter(Boolean);
  const ordinary=parts.filter(s=>!/^\[[^\]]+\]/.test(s));
  return [...new Set(ordinary.length ? ordinary : parts)].join("；");
}

// The deployment uses one application process. Share the index across route bundles.
type Published = {pos:string; english:string[]};
const root=globalThis as typeof globalThis & {verbaGloss?:{db:DatabaseSync;values:Map<string,string>;overrides:Set<string>;previous:Map<string,string>;published:Map<string,Published>}};
export function invalidateGloss(){delete root.verbaGloss}
export function standards(db:DatabaseSync){
  if(root.verbaGloss?.db===db)return root.verbaGloss.values;
  const values=new Map<string,string>(Object.entries(pilot));
  for(const [key,row] of learningIndex().rows)if(!values.has(key))values.set(key,row.zh);
  for(const row of senseDb().prepare(`
    SELECT word,public_zh FROM triage WHERE public_zh IS NOT NULL
    UNION ALL SELECT word,public_zh FROM headword WHERE public_zh IS NOT NULL
  `).all()){
    const word=String(row.word);
    if(!Object.hasOwn(pilot,word) && !Object.hasOwn(corrections,word)) values.set(word,String(row.public_zh));
  }
  // Keep the pre-catalog defaults distinguishable from user-authored definitions.
  const previous=new Map(values);
  const published=new Map<string,Published>();
  let last="",lastPos="";
  for(const row of senseDb().prepare("SELECT id,word,pos,gloss FROM public_sense ORDER BY word,display_order").all()){
    const word=String(row.word);
    const entry=published.get(word) ?? {pos:String(row.pos),english:[] as string[]};
    const checked=checkedEnglish(String(row.id),word,String(row.pos),String(row.gloss));
    if(checked) entry.english.push(row.pos+". "+checked);
    published.set(word,entry);
    const definition=String(row.pos)+". "+String(row.gloss);
    const next=lastPos===row.pos ? "、"+row.gloss : "；"+definition;
    values.set(word,last===word ? values.get(word)+next : definition);
    last=word;
    lastPos=String(row.pos);
  }
  const overrides=new Set<string>();
  for(const row of db.prepare("SELECT word,zh FROM lexicon_reviews WHERE release=? AND id IN (SELECT max(id) FROM lexicon_reviews WHERE release=? GROUP BY word)").all(lexiconRelease,lexiconRelease)){
    if(row.zh){overrides.add(String(row.word));values.set(String(row.word),String(row.zh));}
  }
  root.verbaGloss={db,values,overrides,previous,published};
  return values;
}

export function standardZh(db:DatabaseSync,word:string,raw:string,personal=false) {
  const key=word.trim().toLowerCase();
  const standard=standards(db).get(key);
  const source=learningIndex().rows.get(key);
  if(personal && source && !Object.hasOwn(pilot,key) && !Object.hasOwn(corrections,key) &&
      !root.verbaGloss?.overrides.has(key) &&
      raw && raw!==standard && raw!==root.verbaGloss?.previous.get(key) && raw!==source.legacy && raw!==source.zh && !raw.startsWith("待补充释义"))return raw;
  return standard || cleanMeaning(raw);
}

// Expose prior curated text only on demand. Personal originals remain on the account word.
export function priorMeaning(db:DatabaseSync,word:string) {
  const current=standards(db).get(word);
  const old=root.verbaGloss?.previous.get(word);
  return old && old!==current && !old.startsWith("[") ? old : undefined;
}

// Raw dictionary entries have no sense IDs. Keep those definitions separate from
// the teaching gloss, including on cards imported before sense alignment.
export function standardEntry(db:DatabaseSync, word:string, rawZh:string, rawEn="", pos="", personal=false) {
  const key=word.trim().toLowerCase();
  // A dictionary lookup saved to a book can contain an older catalog label.
  // Match the full label exactly and leave independently authored pairs intact.
  const previousDefault=personal && Object.hasOwn(earlierDefaults,key) &&
    earlierDefaults[key].includes(rawZh) && (!rawEn || isDictionaryEnglish(key,rawEn));
  const meaningZh=standardZh(db,word,rawZh,personal && !previousDefault);
  const index=root.verbaGloss!;
  const published=index.published.get(key);
  const original={meaningZh,meaningEn:rawEn,partOfSpeech:pos};
  if(!published || meaningZh!==index.values.get(key)) return original;
  const meaningEn=index.overrides.has(key) ? "" : published.english.join(" / ");
  if(personal && rawEn && rawEn!==meaningEn && !isDictionaryEnglish(key,rawEn)) return original;
  return {meaningZh,meaningEn,partOfSpeech:index.overrides.has(key) ? "" : published.pos,
    dictionaryEn:rawEn && rawEn!==meaningEn ? rawEn : undefined};
}
