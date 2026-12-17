import type {DatabaseSync} from "node:sqlite";
import {senseDb} from "./learning-index";
import {learningIndex} from "./learning-index";
import corrections from "./core-zh-edits.json";
import pilot from "./pilot-zh.json";

export const lexiconRelease = "oewn-2025+cue-2026.1";
export function cleanMeaning(raw:string) {
  const parts=raw.split(/[；\n]/).map(s=>s.trim()
    .replace(/^(?:vt|vi)\.\s*/,"v. ").replace(/^a\.\s*/,"adj. ")
    .replace(/,\s*/g,"，")).filter(Boolean);
  const ordinary=parts.filter(s=>!/^\[[^\]]+\]/.test(s));
  return [...new Set(ordinary.length ? ordinary : parts)].join("；");
}

// The deployment uses one application process. Share the index across route bundles.
const root=globalThis as typeof globalThis & {verbaGloss?:{db:DatabaseSync;values:Map<string,string>;overrides:Set<string>}};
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
  const overrides=new Set<string>();
  for(const row of db.prepare("SELECT word,zh FROM lexicon_reviews WHERE release=? AND id IN (SELECT max(id) FROM lexicon_reviews WHERE release=? GROUP BY word)").all(lexiconRelease,lexiconRelease)){
    if(row.zh){overrides.add(String(row.word));values.set(String(row.word),String(row.zh));}
  }
  root.verbaGloss={db,values,overrides};
  return values;
}

export function standardZh(db:DatabaseSync,word:string,raw:string,personal=false) {
  const key=word.trim().toLowerCase();
  const standard=standards(db).get(key);
  const source=learningIndex().rows.get(key);
  if(personal && source && !Object.hasOwn(pilot,key) && !Object.hasOwn(corrections,key) &&
      !root.verbaGloss?.overrides.has(key) &&
      raw && raw!==standard && raw!==source.legacy && raw!==source.zh && !raw.startsWith("待补充释义"))return raw;
  return standard || cleanMeaning(raw);
}
