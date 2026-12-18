import {auditEntry,senseDb} from "./learning-index";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { getAuthDb } from "./db";
import { wordLevels } from "./word-profile";
import { lookupEcdict } from "./ecdict";
import { learningContent } from "./learning-content";
import { invalidateGloss, lexiconRelease, standardZh } from "./standard-zh";

export type Sense = { id:string; pos:string; definition:string; synonyms:string[]; antonyms:string[] };
export type Review = { sense: string; phrases: string[]; updated: number; zh:string };
type PlannedSense = {
  review:string; publication:string; id:string; pos:string; gloss:string; priority:"main"|"candidate"|"secondary"|"pending";
  examples:{difficulty:string;en:string;zh:string}[];
};

function sensePlan(word:string):PlannedSense[] {
  const planningDb = senseDb();
  const rows = planningDb.prepare(`
    SELECT s.id,s.pos,s.gloss,s.priority,s.review,s.publication,COALESCE(e.cefr,e.difficulty) AS difficulty,e.en,e.zh
    FROM sense s LEFT JOIN example_link l ON l.sense_id=s.id
    LEFT JOIN example e ON e.id=l.example_id
    WHERE s.word=? ORDER BY s.display_order,e.difficulty DESC
  `).all(word) as (Omit<PlannedSense,"examples"> & {difficulty:string|null;en:string;zh:string})[];
  const result = new Map<string,PlannedSense>();
  for (const {id,pos,gloss,priority,review,publication,difficulty,en,zh} of rows) {
    const sense:PlannedSense = result.get(id) ?? {id,pos,gloss,priority,review,publication,examples:[]};
    if (difficulty) sense.examples.push({difficulty,en,zh});
    result.set(id,sense);
  }
  return [...result.values()];
}

export type Entry = {
  triage?:{suggestion:string;related:string|null;public_zh:string|null};
  plan:PlannedSense[];
  word:string; books:string[]; senses:Sense[]; phrases:string[]; levels:string[];
  audit:{issues?:string;specialty?:string;rawUS?:string;rawUK?:string;candidates:{slot:string;en:string;zh:string;credit:string}[]};
  zh:string; standard:string; pilot:boolean; review:Review | null;
};
export const release = lexiconRelease;
let shared: DatabaseSync | undefined;
function lexicon() {
  return shared ??= new DatabaseSync(path.join(process.cwd(), "resources", "lexicon.sqlite"), { readOnly:true });
}

export function entry(word:string):Entry | null {
  const row = lexicon().prepare("SELECT * FROM entry WHERE word=?").get(word);
  if (!row) return null;
  const state = getAuthDb().prepare("SELECT * FROM lexicon_reviews WHERE word=? AND release=? ORDER BY id DESC LIMIT 1").get(word, release);
  const zh=lookupEcdict(word,true)?.meaningZh ?? "";
  return {
    word, triage:senseDb().prepare("SELECT suggestion,related,public_zh FROM triage WHERE word=?").get(word) as Entry["triage"],
    plan:sensePlan(word), audit:auditEntry(word), books: String(row.books).split(",").filter(Boolean), levels:wordLevels(word),
    zh, standard:standardZh(getAuthDb(),word,zh), pilot:Boolean(learningContent(word)),
    senses: JSON.parse(String(row.senses)), phrases:JSON.parse(String(row.phrases)),
    review: state ? {sense:String(state.sense),zh:String(state.zh),phrases:JSON.parse(String(state.phrases)),updated:Number(state.id)} : null,
  };
}

export function publish(item:Entry, sense:string, phrases:string[], expected:number, zh:string) {
  const result = getAuthDb().prepare(`INSERT INTO lexicon_reviews(word,release,sense,phrases,zh)
    SELECT ?,?,?,?,? WHERE COALESCE((SELECT MAX(id) FROM lexicon_reviews WHERE word=? AND release=?),0)=?`)
    .run(item.word,release,sense,JSON.stringify(phrases),zh,item.word,release,expected);
  if(result.changes)invalidateGloss();
  return result.changes === 1;
}

export function approved(word:string) {
  const row = getAuthDb().prepare("SELECT sense,phrases FROM lexicon_reviews WHERE word=? AND release=? ORDER BY id DESC LIMIT 1").get(word, release);
  if (!row) return null;
  const data = lexicon().prepare("SELECT senses, phrases FROM entry WHERE word=?").get(word);
  if (!data) return null;
  const sense = (JSON.parse(String(data.senses)) as Sense[]).find(s=>s.id===row.sense);
  const phrases = (JSON.parse(String(data.phrases)) as string[]).filter(p=>JSON.parse(String(row.phrases)).includes(p));
  if (!sense && !phrases.length) return null;
  return {definition:sense?.definition, synonyms:sense?.synonyms ?? [], antonyms:sense?.antonyms ?? [], phrases};
}

export function inventory(filter:string, pilot:boolean) {
  const clauses:Record<string,string> = { missing:"has_definition=0", synonyms:"has_synonym=1",
    phrases:"has_phrase=1", gaps:"has_phrase=0", all:"1" };
  const where = pilot ? "pilot=1" : "books!=''";
  const db = lexicon();
  const stats = db.prepare(`SELECT COUNT(*) total, SUM(has_definition) definitions, SUM(has_synonym) synonyms,
    SUM(has_antonym) antonyms, SUM(has_phrase) phrases FROM entry WHERE ${where}`).get();
  const words = db.prepare(`SELECT word FROM entry WHERE ${where} AND ${Object.hasOwn(clauses,filter)?clauses[filter]:"1"} ORDER BY word LIMIT 40`).all().map(r=>r.word);
  return {stats,words};
}
