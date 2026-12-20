import { randomBytes } from "node:crypto";
import { getAuthDb, getDb, runWithUserDbId, setActiveWordbook } from "./db";
import { catalog } from "./wordbook-catalog";
import {checkInvite,redeem,betaTransaction} from "./beta";
import { catalogWords } from "./ecdict";
import { levels } from "./learning-profile";
import { fingerprint, requireAuth } from "./session-policy";

export const enrollmentEnabled = requireAuth && process.env.VERBA_ONBOARDING === "true";
export const validHandle = (name: unknown) => typeof name === "string" && /^[a-zA-Z][a-zA-Z0-9_]{0,19}$/.test(name);
export const ticketCookie = "verba_start";
export const ticketDigest = (value: string) => fingerprint("start:"+value);
export const recoveryDigest = (value: string) => fingerprint("recover:"+value);
export const newCode = () => randomBytes(20).toString("hex").match(/.{5}/g)!.join("-");
export function accepts(req: Request) {
  return req.headers.get("X-Verba-Form") === "1" &&
    req.headers.get("content-type")?.split(";")[0] === "application/json" &&
    !["cross-site","same-site"].includes(req.headers.get("sec-fetch-site") || "");
}
export function identity(id: number) {
  const row=getAuthDb().prepare("SELECT phase,protected, recovery IS NOT NULL AS saved FROM first_use WHERE user_id=? AND ready=1").get(id);
  return row ? { phase:String(row.phase), passwordSet:!!row.protected, hasRecovery:!!row.saved } : null;
}
type Input = { name:string; level:string; goal:string; exam:string; book:string; count:number };
export function parsePlan(input: Input) {
  if (!input || !validHandle(input.name) || !Number.isInteger(input.count) || input.count<5 || input.count>30 ||
    !["daily","speak","read","work","exam","general"].includes(input.goal) ||
    !(input.level==="unsure"||levels.some(l=>l===input.level))) return null;
  const book=catalog.find(b=>b.tag===input.book);
  const exam=input.goal==="exam"?input.exam:"";
  if (!book || (input.goal==="exam"&&!["zk","gk","cet4","cet6","ky","ielts","toefl","gre"].includes(exam))) return null;
  return {name:input.name,level:input.level,goal:input.goal,exam,count:input.count,book};
}
type Plan = NonNullable<ReturnType<typeof parsePlan>>;

// Reserve a permanent id before touching a separate SQLite file. An interrupted
// setup can only resume with the same short-lived browser ticket and plan.
export async function enroll(plan:Plan, ticket:string,invite?:unknown) {
  const auth=getAuthDb(), now=Date.now(), digest=ticketDigest(ticket);
  const signature=fingerprint(JSON.stringify(plan));
  const prior=auth.prepare("SELECT * FROM first_use WHERE ticket=?").get(digest);
  if(prior && (prior.signature!==signature || Number(prior.started)<now-600000 || prior.protected))return 0;
  if(prior?.ready)return Number(prior.user_id);
  checkInvite(invite);
  if(!prior){
    auth.prepare("UPDATE first_use SET ticket=NULL WHERE ticket IS NOT NULL AND started<?").run(now-600000);
    const recent=auth.prepare("SELECT COUNT(*) AS n FROM first_use WHERE started>?").get(now-3600000);
    if(Number(recent?.n)>=30)return -1;
  }
  const {book,goal,exam,level,count,name}=plan;
  const words=catalogWords(book.tag);
  if(!words.length)throw Error("Missing dictionary");
  let id=Number(prior?.user_id);
  if(!prior){
    auth.exec("BEGIN IMMEDIATE");
    try {
      // The historical first account uses the master database. Never give it to a new visitor.
      const login="v-"+randomBytes(9).toString("hex");
      id=Number(auth.prepare(`INSERT INTO users(id,username,password_hash,display_name,role)
        SELECT MAX(1,COALESCE((SELECT seq FROM sqlite_sequence WHERE name='users'),0),COALESCE(MAX(id),0))+1,?,'!',?,'user' FROM users`).run(login,name).lastInsertRowid);
      auth.prepare("INSERT INTO first_use(user_id,ticket,signature,started) VALUES(?,?,?,?)").run(id,digest,signature,now);
      auth.exec("COMMIT");
    }catch(e){auth.exec("ROLLBACK");throw e}
  }
  runWithUserDbId(id,()=>{
    const db=getDb();
    if(db.prepare("SELECT 1 FROM settings WHERE key='initial_plan'").get())return;
    db.exec("BEGIN IMMEDIATE");
    try{
      const version=book.tag==="pilot"?"pilot-1":"source" in book?"1.2":"ecdict-tags-v1";
      const bid=Number(db.prepare("INSERT INTO wordbooks(name,description,source_type,level,is_active,catalog_tag,catalog_version) VALUES(?,?,'imported',?,0,?,?)")
        .run(book.name,book.desc,book.level,book.tag,version).lastInsertRowid);
      const insert=db.prepare(`INSERT INTO words(word,phonetic,part_of_speech,meaning_zh,meaning_en,topic,band,collocations_json,examples_json,synonyms_json,status,is_custom)
        VALUES(?,?,?,?,?,?,?,'[]','[]','[]','new',1) ON CONFLICT(word) DO NOTHING`);
      const link=db.prepare("INSERT OR IGNORE INTO wordbook_words(wordbook_id,word_id) SELECT ?,id FROM words WHERE word=?");
      for(const w of words){
        const word=w.word.toLowerCase();
        insert.run(word,w.phonetic||"",w.partOfSpeech||"",w.meaningZh||"",w.meaningEn||"",book.level,"source" in book?book.level:w.band||book.level);
        link.run(bid,word);
      }
      setActiveWordbook(bid,db);
      const learningGoal=goal!=="exam"?"日常提升":["ielts","toefl","gre"].includes(exam)?"留学备考":"国内考试";
      const settings=db.prepare("INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value");
      settings.run("initial_plan",JSON.stringify({goal,exam,book:book.tag}));
      settings.run("app_settings",JSON.stringify({dailyWordGoal:count,englishLevel:level==="unsure"?null:level,learningGoal}));
      db.exec("COMMIT");
    }catch(e){db.exec("ROLLBACK");throw e}
  });
  betaTransaction(()=>{
    if(auth.prepare("UPDATE first_use SET ready=1 WHERE user_id=? AND ready=0").run(id).changes)redeem(invite,id);
  });
  return id;
}
