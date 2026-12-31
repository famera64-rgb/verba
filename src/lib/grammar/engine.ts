import type { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";
import { nextOpen, respond } from "./practice";
import { unitId } from "./relative";
import { priorFirst } from "./first-lessons";
import { priorSecond, priorVerbForms } from "./second-lessons";
import { legacyBasics, legacyClass, legacyQuestions, legacySubject, legacyTense, priorTense, priorPractice, lessons, type Lesson } from "./content";

type Progress = {point:string; version:number; step:number; stage:number; due:number|null; revision:string; updated:number};
type Attempt = {id:string; point:string; version:number; step:number; hint:number; first_choice:number|null; final_choice:number|null; answered:number|null};
const DAY = 86_400_000;
export const practiceCount = 3;
export class Conflict extends Error {}

function grade(previous:number, helped:boolean, time:number, hasNext:boolean) {
  const stage=helped?0:Math.min(3,previous+1);
  return {stage,due:!hasNext||stage===3?null:time+(stage===2?7:1)*DAY};
}

function generation(db: DatabaseSync) {
  return String(db.prepare("SELECT value FROM settings WHERE key='study_generation'").get()?.value ?? "initial");
}
function progress(db:DatabaseSync, id:string) {
  return db.prepare("SELECT * FROM grammar_progress WHERE point=?").get(id) as Progress|undefined;
}
function attempts(db:DatabaseSync,lesson:Lesson){
  return db.prepare("SELECT * FROM grammar_attempts WHERE point=? AND version=? ORDER BY step")
    .all(lesson.id,lesson.version) as Attempt[];
}

// Project the old edition without mutating it on read. On the first accepted
// action copy compatible rows into the new edition in the same transaction.
const oldScenes=[0,1,2,8,10,17,21,24];
function carryOver(lesson:Lesson,old:Progress|undefined,rows:Attempt[]){
  if(!old||old.version!==legacyClass.version||lesson.id!==unitId)return;
  const intro=lesson.intro!;
  const items:Attempt[]=[];
  for(const a of rows){
    const i=a.step-legacyClass.intro!;
    if(a.point!==old.point||a.version!==old.version||i<0||i>=lesson.practice!||i===2)continue;
    const before=legacyClass.questions[i],after=lesson.questions[i];
    const compatible=(n:number|null)=>n===null||before[2][n]===after[2][n];
    if(before[1]!==after[1]||before[3]!==after[3]||!compatible(a.first_choice)||!compatible(a.final_choice))continue;
    items.push({...a,point:lesson.id,version:lesson.version,step:intro+i});
  }
  const last=old.step-legacyClass.intro!;
  const step=oldScenes[old.step]??(last>=0&&last<lesson.practice!?intro+last:intro+2);
  return {items,progress:{...old,point:lesson.id,version:lesson.version,step,stage:0,due:null}};
}

// Preserve old answer keys. Carry over only the exercises unchanged in each lesson.
const singleReplacements=[...priorFirst,...priorSecond,...priorPractice];
const replacementIndex=(id:string,version:number)=>singleReplacements.find(r=>r.lesson.id===id&&r.lesson.version===version)?.changed;
const oldEditions=[priorVerbForms,legacyTense,priorTense,legacySubject,...singleReplacements.map(entry=>entry.lesson)];
const previousEdition=(id:string,version?:number)=>oldEditions.find(t=>t.id===id&&t.version===version);
const archiveId=(id:string,version:number)=>id+"-v"+version;
function upgradeEdition(lesson:Lesson,old:Progress|undefined,rows:Attempt[]){
  if(!old||lesson.version===old.version||!previousEdition(lesson.id,old.version))return;
  if(lesson.id===priorVerbForms.id&&old.version===priorVerbForms.version){
    // Keep the same question number, including sparse answers. An old summary
    // points to the first new task. Existing demo scenes keep their identity.
    const intro=priorVerbForms.intro!;
    const shift=lesson.intro!-intro;
    const items=rows.filter(a=>a.point===old.point&&a.version===old.version&&
      a.step>=intro&&a.step<intro+priorVerbForms.practice!)
      .map(a=>({...a,version:lesson.version,step:a.step+shift}));
    const step=old.step===0?0:Math.min(old.step,intro+priorVerbForms.practice!)+shift;
    return {progress:{...old,version:lesson.version,step,stage:0,due:null},items};
  }
  const replaced=replacementIndex(lesson.id,old.version);
  const changed=replaced!==undefined?[replaced]:lesson.id===legacySubject.id?[4]:[2,4];
  const intro=lesson.intro??0;
  const practice=lesson.practice??practiceCount;
  const items=rows.filter(a=>a.point===old.point&&a.version===old.version&&a.step>=intro&&a.step<intro+practice&&!changed.includes(a.step-intro))
    .map(a=>({...a,version:lesson.version}));
  // Text lessons have no question picker. Reopen the missing exercise even
  // from a later question or a historical spaced review. Keep that schedule
  // on the archived edition only.
  const step=!intro||old.step>=intro+practice?intro+changed[0]:old.step;
  return {progress:{...old,version:lesson.version,step,stage:0,due:null},items};
}

export function course(db:DatabaseSync) {
  const records=db.prepare("SELECT * FROM grammar_progress ORDER BY updated DESC").all() as Progress[];
  const items=db.prepare("SELECT * FROM grammar_attempts WHERE answered IS NOT NULL").all() as Attempt[];
  return lessons.map(lesson=>{
    const {id,unit,title,goal,version,intro=0,practice=practiceCount}=lesson;
    const current=records.find(r=>r.point===id);
    const prior=current?upgradeEdition(lesson,current,items):carryOver(lesson,records.find(r=>r.point===legacyClass.id),items);
    const p=prior?.progress??current;
    const done=(prior?.items??items).filter(a=>a.point===id&&a.version===version&&a.step>=intro&&a.step<intro+practice);
    const helpedSteps=done.filter(a=>a.hint).map(a=>a.step-intro).sort((a,b)=>a-b);
    const status=!p?"未开始":p.version!==version?"课程已更新":done.length<practice?"学习中":
      helpedSteps.length?"需要巩固":"已完成";
    return {id,title,goal,unit,status,updated:p?.updated??0,completed:done.length,practice,helpedSteps};
  });
}

export function view(db: DatabaseSync, lesson:Lesson, asReview=false) {
  const {id,version,rule,examples,questions,intro=0,practice=practiceCount}=lesson;
  const current=progress(db,id);
  const previous=previousEdition(id,current?.version);
  const prior=previous
    ?upgradeEdition(lesson,current,attempts(db,previous))
    :!current&&id===unitId?carryOver(lesson,progress(db,legacyClass.id),attempts(db,legacyClass)):undefined;
  const p=prior?.progress??current;
  if(p && p.version!==version) throw new Conflict("课程已更新，请重新加载");
  // Archived spaced reviews stay in storage, outside the current practice range.
  const total=intro+practice;
  const step=p&&(p.due!==null||p.stage>0)?total:Math.min(p?.step??0,total);
  const history=new Map((prior?.items??attempts(db,lesson)).map(a=>[a.step,a]));
  const items=questions.slice(0,practice).map((q,i)=>{
    const a=history.get(intro+i);
    const done=a?.answered!=null;
    return {visited:!!a,done,helped:!!a?.hint,wrong:done&&a.first_choice!==null&&a.first_choice!==q[3]};
  });
  function questionAt(index:number){
    const q=questions[index];
    const a=history.get(intro+index);
    return {kind:q[6]??"choice",pieces:q[7]??[],prompt:q[0],sentence:q[1],options:q[2],
      hint:a?.hint?q[4]:null,first:a?.first_choice??null,selected:a?.final_choice??null,
      feedback:a?.answered!=null?{answer:q[3],explanation:q[5],independent:!a.hint&&a.first_choice===q[3]}:null};
  }
  const complete=items.every(a=>a.done);
  // The learner may have left after the last answer but before opening the summary.
  // Read this as an archived lesson without moving their saved cursor.
  const displayStep=asReview&&complete?total:step;
  const question=displayStep>=intro&&displayStep<total?questionAt(displayStep-intro):null;
  // Only expose the complete set of solutions once all answers have been graded.
  const review=complete&&displayStep===total?items.map((_,i)=>({...questionAt(i),hint:questions[i][4]})):[];
  const changed=prior&&current?replacementIndex(id,current.version):undefined;
  return {id,version,rule,examples,step:displayStep,updatedEdition:!!prior,question,practiceCount:practice,items,complete,review,
    ...(changed===undefined?{}:{replacedQuestion:changed+1}),
    helpedSteps:items.flatMap((a,i)=>a.done&&a.helped?[i]:[]),
    revision:p?.revision??"new",generation:generation(db),active:!!p,total};
}
export type LessonView=ReturnType<typeof view>;
export type CourseRow=ReturnType<typeof course>[number];

export function changeGrammar(db:DatabaseSync, lesson:Lesson, input:Record<string,unknown>, now=Date.now()) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const v=view(db,lesson);
    const {op,choice}=input;
    if(input.generation!==v.generation || input.version!==v.version || input.revision!==v.revision)
      throw new Conflict("进度已变化，已同步最新记录");
    const {id,version,step,question:q,total}=v;
    const intro=lesson.intro??0;
    if(step===total)throw new Conflict("本次练习已结束");
    let next=step;
    if(v.updatedEdition&&oldEditions.some(t=>t.id===id)){
      const old=progress(db,id)!;
      const previous=previousEdition(id,old.version)!;
      const prior=upgradeEdition(lesson,old,attempts(db,previous))!;
      db.prepare("INSERT INTO grammar_progress VALUES(?,?,?,?,?,?,?)").run(archiveId(id,old.version),old.version,old.step,old.stage,old.due,old.revision,old.updated);
      db.prepare("UPDATE grammar_attempts SET point=? WHERE point=? AND version=?").run(archiveId(id,old.version),id,old.version);
      db.prepare("UPDATE grammar_progress SET version=?,step=?,stage=?,due=? WHERE point=?")
        .run(version,step,prior.progress.stage,prior.progress.due,id);
      const insert=db.prepare("INSERT INTO grammar_attempts VALUES(?,?,?,?,?,?,?,?)");
      for(const a of prior.items)insert.run(randomUUID(),id,version,a.step,a.hint,a.first_choice,a.final_choice,a.answered);
    }else if(!progress(db,id)){
      db.prepare("INSERT INTO grammar_progress VALUES(?,?,?,0,NULL,?,?)").run(id,version,step,randomUUID(),now);
      if(v.updatedEdition){
        const prior=carryOver(lesson,progress(db,legacyClass.id),attempts(db,legacyClass))!;
        const insert=db.prepare("INSERT INTO grammar_attempts VALUES(?,?,?,?,?,?,?,?)");
        for(const a of prior.items)insert.run(randomUUID(),id,version,a.step,a.hint,a.first_choice,a.final_choice,a.answered);
      }
    }
    if(step<intro && (op==="advance"||op==="skip")){
      next=op==="skip"?intro:step+1;
    }else if(op==="jump"&&intro&&typeof choice==="number"&&Number.isInteger(choice)&&choice>=0&&choice<total){
      next=choice;
    }else if(op==="next"&&q&&(q.feedback||intro)){
      next=intro+nextOpen(v.items.map(a=>a.done),step-intro);
    }else if(op==="summary"&&v.complete){
      next=total;
    }else if(q&&!q.feedback && (op==="hint" || op==="answer")) {
      if(op==="answer" && (typeof choice!=="number" || !Number.isInteger(choice) || choice<0 || choice>=q.options.length))
        throw new Conflict("请选择有效答案");
      const result=respond({first:q.first,selected:null,hint:q.hint!==null},op==="answer"?Number(choice):null,lesson.questions[step-intro][3]);
      db.prepare(`INSERT INTO grammar_attempts(id,point,version,step,hint,first_choice,final_choice,answered)
        VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(point,version,step) DO UPDATE SET
        hint=excluded.hint,first_choice=excluded.first_choice,final_choice=excluded.final_choice,answered=excluded.answered`)
        .run(randomUUID(),id,version,step,Number(result.hint),result.first,result.selected,result.selected!==null?now:null);
    }else throw new Conflict("这一步已结束，请重新查看");
    if(q&&step!==next&&!v.items[step-intro].visited){
      db.prepare("INSERT INTO grammar_attempts VALUES(?,?,?,?,0,NULL,NULL,NULL)").run(randomUUID(),id,version,step);
    }
    db.prepare("UPDATE grammar_progress SET step=?,revision=?,updated=? WHERE point=?").run(next,randomUUID(),now,id);
    const result=view(db,lesson);
    db.exec("COMMIT");
    return result;
  }catch(error){db.exec("ROLLBACK");throw error;}
}

export function exportGrammar(db:DatabaseSync){
  return {version:2,progress:db.prepare("SELECT * FROM grammar_progress").all(),
    attempts:db.prepare("SELECT * FROM grammar_attempts").all()};
}

// Restore by validating and replaying recorded choices. Never trust imported mastery or old revisions.
export function restoreGrammar(db:DatabaseSync, data:unknown){
  const editions=[...lessons,...legacyBasics,legacyClass,legacyQuestions,...oldEditions,...oldEditions.map(t=>({...t,id:archiveId(t.id,t.version)}))];
  const backup=data as {version:number;progress:Progress[];attempts:Attempt[]};
  const invalid=()=>{throw new Error("Invalid grammar backup")};
  if((backup?.version!==1 && backup?.version!==2) || !Array.isArray(backup.progress)||!Array.isArray(backup.attempts)
    || backup.progress.length>editions.length || backup.attempts.length>editions.reduce((n,l)=>n+l.questions.length,0)) invalid();
  db.exec("DELETE FROM grammar_attempts; DELETE FROM grammar_progress");
  const seen=new Set<string>();
  let count=0;
  for(const p of backup.progress){
    const lesson=editions.find(l=>l.id===p.point && l.version===p.version);
    if(!lesson)throw new Error("Unsupported grammar revision");
    const {intro=0,practice=practiceCount}=lesson;
    if(seen.has(p.point)||!Number.isSafeInteger(p.step)||p.step<0||p.step>intro+lesson.questions.length)invalid();
    if(previousEdition(p.point,p.version)&&backup.progress.some(r=>r.point===archiveId(p.point,p.version)))invalid();
    seen.add(p.point);
    const items=backup.attempts.filter(a=>a.point===p.point).sort((a,b)=>a.step-b.step);
    // v2 practice is sparse. Historical spaced reviews still use the strict v1 replay below.
    if(backup.version===2&&p.step<=intro+practice&&p.stage===0&&p.due===null){
      if(!Number.isSafeInteger(p.updated)||p.updated<=0||p.updated>8640000000000000||
        (p.step===intro+practice&&(items.length!==practice||items.some(a=>a.answered===null))))invalid();
      db.prepare("INSERT INTO grammar_progress VALUES(?,?,?,0,NULL,?,?)").run(p.point,p.version,p.step,randomUUID(),p.updated);
      let previous=-1;
      for(const a of items){
        const q=lesson.questions[a.step-intro];
        const valid=(n:number|null)=>n===null||(Number.isInteger(n)&&n>=0&&n<q[2].length);
        if(!Number.isInteger(a.step)||a.step<=previous||!q||a.step<intro||a.step>=intro+practice||a.version!==p.version||
          ![0,1].includes(a.hint)||!valid(a.first_choice)||!valid(a.final_choice)||
          (a.answered===null)!==(a.final_choice===null)||
          (a.answered!==null&&(!Number.isSafeInteger(a.answered)||a.answered<=0||a.answered>8640000000000000))||
          (a.first_choice===null&&a.final_choice!==null)||
          (a.first_choice===q[3]&&a.final_choice!==q[3])||
          (a.first_choice!==null&&a.first_choice!==q[3]&&!a.hint))invalid();
        previous=a.step;
        db.prepare("INSERT INTO grammar_attempts VALUES(?,?,?,?,?,?,?,?)").run(randomUUID(),p.point,p.version,a.step,a.hint,a.first_choice,a.final_choice,a.answered);
        count++;
      }
      continue;
    }
    if(!items.length && intro && p.step<=intro && Number.isSafeInteger(p.updated)){
      db.prepare("INSERT INTO grammar_progress VALUES(?,?,?,0,NULL,?,?)").run(p.point,p.version,p.step,randomUUID(),p.updated);
      continue;
    }
    if(!items.length || p.step<intro || items.length<p.step-intro || items.length>p.step-intro+1)invalid();
    for(const [index,a] of items.entries()){
      const i=index+intro;
      count++;
      const t=a.answered??p.updated;
      const q=lesson.questions[index];
      if(!q||a.version!==p.version||a.step!==i||!Number.isSafeInteger(t)||t<=0||t>8640000000000000-7*DAY||
         ![0,1].includes(a.hint) || (a.answered===null)!==(a.final_choice===null))invalid();
      if(!progress(db,p.point))db.prepare("INSERT INTO grammar_progress VALUES(?,?,0,0,NULL,?,?)").run(p.point,p.version,randomUUID(),t);
      const prev=progress(db,p.point)!;
      if(prev.stage===3 || t<prev.updated || (prev.due && t<prev.due))invalid();
      const valid=(n:number|null)=>n===null || (Number.isInteger(n)&&n>=0&&n<q[2].length);
      if(!valid(a.first_choice)||!valid(a.final_choice)||
        (a.first_choice===null && (a.final_choice!==null||!a.hint)) ||
        (a.first_choice===q[3] && a.final_choice!==a.first_choice) ||
        (a.first_choice!==null && a.first_choice!==q[3] && !a.hint) ||
        (i<p.step && a.answered===null))invalid();
      db.prepare("INSERT INTO grammar_attempts VALUES(?,?,?,?,?,?,?,?)").run(randomUUID(),p.point,p.version,i,a.hint,a.first_choice,a.final_choice,a.answered);
      let {stage,due}=prev;
      if(a.answered!==null && index>=practice-1){
        ({stage,due}=grade(stage,!!a.hint,t,index+1<lesson.questions.length));
      }
      db.prepare("UPDATE grammar_progress SET step=?,stage=?,due=?,updated=? WHERE point=?").run(p.step,stage,due,t,p.point);
    }
  }
  if(count!==backup.attempts.length)invalid();
}
