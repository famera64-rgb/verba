import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import fs from "node:fs";
import english from "./sense-english.json";
import { learningContent } from "./learning-content";

type Content = {word:string; zh:string; legacy:string; flags:string; extra:string};
type Index = {db:DatabaseSync; rows:Map<string,Content>; us:Map<string,string>; uk:Map<string,string>};
const root=globalThis as typeof globalThis & {verbaLearningIndex?:Index};

function phonetics(code:"UK"|"US") {
  const rows=new Map<string,string>();
  const file=path.join(process.cwd(),"public","licenses","ipa-"+code+"-data.txt");
  for(const line of fs.readFileSync(file,"utf8").split(/\r?\n/)){
    const [key,value]=line.split("\t");
    if(key&&value)rows.set(key,value);
  }
  return rows;
}

// Read shared, versioned assets once. No per-account copies or per-card SQL.
let sharedSenses:DatabaseSync|undefined;
export function senseDb(){
  return sharedSenses ??= new DatabaseSync(path.join(process.cwd(),"resources","senses.sqlite"),{readOnly:true});
}

let publishedWords:Set<string>|undefined;
export function hasPublicExamples(word:string){
  publishedWords ??= new Set(senseDb().prepare(`SELECT DISTINCT s.word FROM public_sense s
    JOIN example_link l ON l.sense_id=s.id JOIN example e ON e.id=l.example_id
    WHERE s.priority='main' AND e.source IN ('original-1','pilot-1','reviewed-1','additional-1')`).all().map(r=>String(r.word)));
  return publishedWords.has(word.trim().toLowerCase());
}

export function publicExamples(word:string){
  return senseDb().prepare(`SELECT s.id AS senseId, s.pos, s.gloss, e.en, e.zh,
    COALESCE(e.cefr, CASE e.difficulty WHEN 'basic' THEN '基础' WHEN 'advanced' THEN '进阶' END) AS context
    FROM public_sense s
    JOIN example_link l ON l.sense_id=s.id JOIN example e ON e.id=l.example_id
    WHERE s.word=? AND s.priority='main' AND e.source IN ('original-1','pilot-1','reviewed-1','additional-1') ORDER BY s.display_order,e.id`).all(word);
}

const definitions: Record<string, string[]> = english;
// The stable ID alone is insufficient after an editorial correction.
export function checkedEnglish(id:string,word:string,pos:string,gloss:string) {
  const checked=definitions[id];
  if(checked && checked[0]===word && checked[1]===pos && checked[2]===gloss) return checked[3];
}

export function publicSenses(word:string){
  const rows=senseDb().prepare(`SELECT id AS senseId,pos,gloss FROM public_sense
    WHERE word=? ORDER BY display_order`).all(word) as {senseId:string;pos:string;gloss:string}[];
  return rows.map(s=>({...s,definition:checkedEnglish(s.senseId,word,s.pos,s.gloss)}));
}

export function senseRelations(word:string){
  return senseDb().prepare(`SELECT r.source AS senseId,r.kind,t.word AS target,t.gloss AS targetGloss,
    r.phrase,r.phrase_zh AS phraseZh,r.note
    FROM public_sense s JOIN sense_relation r ON r.source=s.id
    LEFT JOIN public_sense t ON t.id=r.target
    WHERE s.word=? AND (r.target IS NULL OR t.id IS NOT NULL)
    ORDER BY s.display_order,CASE r.kind WHEN 'collocation' THEN 0 WHEN 'synonym' THEN 1 ELSE 2 END,r.rowid`).all(word);
}

export function learningIndex():Index {
  if(!root.verbaLearningIndex) {
    const db=new DatabaseSync(path.join(process.cwd(),"resources","learning.sqlite"),{readOnly:true});
    const rows=new Map<string,Content>();
    for(const row of db.prepare("SELECT * FROM content").all() as Content[]) rows.set(row.word,row);
    root.verbaLearningIndex={db,rows,us:phonetics("US"),uk:phonetics("UK")};
  }
  return root.verbaLearningIndex;
}

export function ipaPair(raw:string) {
  const key=raw.trim().toLowerCase();
  const sample=learningContent(key);
  if(sample)return {uk:sample.uk,us:sample.us};
  const index=learningIndex();
  const us=index.us.get(key), uk=index.uk.get(key);
  // Do not guess the intended sense of a homograph.
  const singleUS=us?.includes(", ")?undefined:us;
  const singleUK=uk?.includes(", ")?undefined:uk;
  return singleUS||singleUK ? {us:singleUS,uk:singleUK} : undefined;
}

export function auditEntry(word:string) {
  const index=learningIndex();
  const row=index.rows.get(word);
  return {issues:row?.flags, specialty:row?.extra, rawUS:index.us.get(word),rawUK:index.uk.get(word),
    candidates:index.db.prepare("SELECT slot,en,zh,credit FROM candidate WHERE word=? ORDER BY slot DESC").all(word) as {slot:string;en:string;zh:string;credit:string}[]};
}
