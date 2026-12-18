import {isDottedHeadword} from "@/lib/word-match";
import { randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { noteLemma } from "./ecdict";

export function noteKey(input:unknown) {
  if(typeof input!=="string")return "";
  const word=input.trim().replaceAll("’","'").toLowerCase().replace(/\s+/g," ");
  return word.length<=120 && (isDottedHeadword(word)||/^[a-z]+(?:[' -][a-z]+)*$/.test(word)) ? word : "";
}
export function validNote(body:unknown,quote:unknown) {
  return typeof body==="string" && body.length<=2000 && typeof quote==="string" &&
    quote.length<=500 && !body.includes("\0") && !quote.includes("\0");
}
export function resolveNote(db:DatabaseSync,input:unknown){
  const key=noteKey(input);
  if(!key)return "";
  // Existing notes keep their identity across dictionary updates.
  if(db.prepare("SELECT 1 FROM word_notes WHERE word=?").get(key))return key;
  return noteKey(noteLemma(key)) || key;
}
export function readNote(db:DatabaseSync,word:string) {
  return db.prepare("SELECT word,body,quote,revision FROM word_notes WHERE word=?").get(word) ??
    {word,body:"",quote:"",revision:""};
}
export function writeNote(db:DatabaseSync,word:string,body:string,quote:string,revision:string) {
  const next=randomUUID();
  const result=revision ? db.prepare("UPDATE word_notes SET body=?,quote=?,revision=?,updated_at=CURRENT_TIMESTAMP WHERE word=? AND revision=?")
    .run(body,quote,next,word,revision) :
    db.prepare("INSERT OR IGNORE INTO word_notes VALUES(?,?,?,?,CURRENT_TIMESTAMP)").run(word,body,quote,next);
  return result.changes===1;
}
export function restoreNotes(db:DatabaseSync,rows:unknown) {
  if(!Array.isArray(rows))throw Error("Invalid notes");
  // Invalidate stale editors, including notes absent from the replacement backup.
  db.exec("UPDATE word_notes SET body='',quote='',revision=hex(randomblob(16)),updated_at=CURRENT_TIMESTAMP");
  const seen=new Set<string>();
  const insert=db.prepare("INSERT OR REPLACE INTO word_notes VALUES(?,?,?,?,?)");
  for(const row of rows) {
    const word=noteKey(row?.word);
    if(!word||word!==row.word||seen.has(word)||!validNote(row.body,row.quote)||
      typeof row.updated_at!=="string"||!/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(row.updated_at))
      throw Error("Invalid note");
    seen.add(word);
    insert.run(word,row.body,row.quote,randomUUID(),row.updated_at);
  }
}
