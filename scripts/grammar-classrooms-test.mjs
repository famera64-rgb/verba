// Run in a separate Node process. Render the real client components with in-memory lesson views.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createRequire } from "node:module";
import ts from "typescript";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
const loadModule=createRequire(import.meta.url);
const compile=(mod,path)=>{
  const code=ts.transpileModule(readFileSync(path,"utf8"),{compilerOptions:{
    target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true
  }}).outputText;
  const load=mod.require.bind(mod);
  // A review can render without a Next app in this offline harness. It must
  // never try to navigate until a real click takes place.
  mod.require=id=>id==="next/navigation"?{useRouter:()=>({push:()=>assert.fail("Unexpected navigation")})}:load(id.startsWith("@/")?resolve("src",id.slice(2)+(id.endsWith("/relative-guided")?".ts":"")):id);
  mod._compile(code,path);
};
loadModule.extensions[".ts"]=loadModule.extensions[".tsx"]=compile;
// Keep composed className strings meaningful in the server-rendered checks.
loadModule.extensions[".css"]=(mod,path)=>{
  const names=readFileSync(path,"utf8").matchAll(/\.([A-Za-z][\w-]*)/g);
  mod.exports=Object.fromEntries(Array.from(names,([,name])=>[name,name]));
};
const {selections}=loadModule("../src/lib/grammar/relative");
const {isReadingStep,checkReadingStep}=loadModule("../src/lib/grammar/reading-workshop");
const {wordTask,positionOptions}=loadModule("../src/lib/grammar/selection");
function sceneOptions(scene){
  return scene.selection?positionOptions(scene.sentence,scene.kind,scene.selection):selections(scene.kind,scene.sentence,scene.pieces);
}
const {rangeCorrection}=loadModule("../src/lib/grammar/practice");
assert.equal(rangeCorrection({answer:"the book",hint:"重看"},"he"),"重看");
assert.match(rangeCorrection({answer:"in the bag",hint:"重看"},"the bag"),/结尾/);
const {script}=await import("./first-chapter.mjs");
const {lessons}=loadModule("../src/lib/grammar/content");
const {classrooms,validateClassroom}=loadModule("../src/components/grammarClassrooms");
const {chapterPlans,grammarPath}=loadModule("../src/components/grammarChapters");
const third=["B02","B03","B04","B05","B06","B07","B08","B10"];
const thirdCore=third.filter(id=>id!=="B08");
const fourth=["T01","T02","T03","T04","D01","T05","D02","T06","D06"];
const fifth=["C01","R01","R02","C02","C03","C04","C05","C06","R03","R04"];
const sixth=["R05","R06","R07","R08","R09","R10","R11","C09","C10","R12","R13"];
const sixthCore=sixth.filter(id=>id!=="C10"&&id!=="R12");
const {foundation}=await import("./grammar-foundation-fixtures.mjs");
const {advancedExpected}=await import("./grammar-advanced-fixtures.mjs");
const {advancedChapters}=loadModule("../src/lib/grammar/advanced-index");
const {prepareClassroom}=loadModule("../src/components/advancedClassrooms");
const {chapterCases}=loadModule("../src/lib/grammar/advanced-reviews");
const {unitId:combinedId}=loadModule("../src/lib/grammar/relative");
const {relativePoints}=loadModule("../src/components/grammarChapters");
const advanced=advancedChapters.map(({chapter,units,name})=>{
  const core=chapterPlans.find(c=>c.chapter===chapter).core.map(id=>id==="F01"?combinedId:id);
  return {name,chapter,core,optional:units.filter(id=>!core.includes(id))};
});
assert.deepEqual(advancedChapters.flatMap(c=>[...c.units]),Object.keys(advancedExpected));
for(const {chapter,units} of advancedChapters){
  assert(units.every(id=>!classrooms.has(id)),chapter+" eagerly loaded");
  await Promise.all([prepareClassroom(chapter),prepareClassroom(units[0]),prepareClassroom(chapter)]);
  assert(units.every(id=>classrooms.get(id)?.chapter===chapter));
  const story=chapterCases[chapter];
  assert.equal(story.message.length,story.skills.length);
  for(const q of story.questions){
    const source=story.message[q.line];
    assert(source.includes(q.action)&&source.includes(q.evidence),chapter+" review reference");
    if(q.kind==="span"){
      assert(q.hint&&source.split(q.evidence).length===2&&q.evidence.split(" ").length>1);
    }else assert(q.choices[q.answer]&&q.choices.length===q.clues.length&&q.clues.every((s,i)=>Boolean(s)===(i!==q.answer)));
  }
  const screen=chapterPlans.find(c=>c.chapter===chapter).review.Screen;
  const review=renderToStaticMarkup(React.createElement(screen));
  assert(review.includes(story.title)&&review.includes(story.context?.firstRead??story.questions[0].prompt));
  if(story.context)assert(review.includes("听"+story.context.source)&&!review.includes("听留言"));
  if(story.context?.firstRead){
    assert(!review.includes(story.questions[0].prompt)&&!review.includes(story.response.sample));
    assert(!review.includes("点选首尾")&&!review.includes(story.context.translation));
    assert(review.includes(story.context.ready)&&!review.includes("data-focus="));
  }
  if(chapter===22){
    assert(review.includes("点选首尾")&&!review.includes("Only after the meeting"));
    assert(!review.includes(story.response.sample));
    const outcome=renderToStaticMarkup(React.createElement(screen,{resultsOnly:true}));
    assert(outcome.includes(story.response.sample));
  }
  if(chapter===19){
    const transfer=renderToStaticMarkup(React.createElement(screen,{resultsOnly:true}));
    assert(review.includes("周一下午")&&review.includes("周二早上"));
    assert(!review.includes("would be closed today"));
    assert(transfer.includes("would be closed today")&&transfer.includes("asked me to tell the teams"));
    assert(transfer.includes(story.response.sample));
  }
  if(chapter===18){
    const lesson=classrooms.get("H09").presentation;
    const room=renderToStaticMarkup(lesson.questionInput(1,1,"",()=>{},false));
    assert.equal((room.match(/aria-pressed="false"/g)??[]).length,3);
    assert(room.includes(lesson.checks[1].sentence)&&room.includes("C，门开着，灯关着"));
    assert.equal(lesson.checks[1].answer,"C");
  }
}
const advancedChecks=Object.fromEntries(Object.entries(advancedExpected).map(([id,[sections,stops,answers]])=>
  [id,[[1,sections,answers.length],stops,answers]]));
const additions=Object.assign({},...foundation.map(c=>c.lessons),advancedChecks);
const addedIds=Object.keys(additions);
const recorded=[...third,...fourth,...fifth,...sixth,...addedIds];
const fifthCore=fifth.filter(id=>id!=="C05"&&id!=="R04");
const fourthCore=fourth.filter(id=>id!=="D02"&&id!=="D06");
// Exercise grading and explanations must stay out of the browser's board dependencies.
{
  const seen=new Set();
  const tasks=["third","fourth","fifth","sixth",...foundation.map(c=>c.name),...advanced.map(c=>c.name)].map(name=>loadModule.resolve("../src/lib/grammar/"+name+"-tasks"));
  function visit(mod){
    if(seen.has(mod))return;
    seen.add(mod);
    assert(!tasks.includes(mod.filename),"A classroom board imported the exercise answer key");
    for(const child of mod.children)visit(child);
  }
  for(const name of ["AdvancedBoard","advancedClassrooms","ThirdBoard","FourthBoard","FifthBoard","SixthBoard",...foundation.map(c=>c.name[0].toUpperCase()+c.name.slice(1)+"Board")])visit(loadModule.cache[loadModule.resolve("../src/components/"+name)]);
}
const {grammarOutline}=loadModule("../src/lib/grammar/outline");
const outline=grammarOutline();
const plan=states=>grammarPath(lessons.map(({id})=>({id,status:states[id]??"已完成",updated:0})).reverse(),outline);
const fresh=plan({A01:"未开始",Q01:"未开始","Q06-v2":"未开始"});
assert(!fresh.reviewFor(1)&&!plan({Q02:"学习中"}).reviewFor(1)&&!plan({"Q04-v2":"课程已更新"}).reviewFor(1));
assert.deepEqual(plan({"Q05-v2":"需要巩固"}).reviewFor(1).rows.map(r=>r.id),["A01","Q01","Q02","Q03","Q04-v2","Q05-v2","Q06-v2"]);
assert.equal(plan({}).reviewFor(1).rows.length,7);
for(const {chapter,core} of chapterPlans){
  assert(core.length>0&&new Set(core).size===core.length);
  assert(core.every(id=>outline.find(p=>p.id===id)?.chapter===chapter));
}
// Simulate staggered publication without registering draft content or giving it fake progress.
const nextChapter=(states,plans=chapterPlans)=>grammarPath([
  ...lessons.filter(l=>classrooms.get(l.id)?.chapter!==2).map(l=>({id:l.id,status:"已完成"})),
  ...Object.entries(states).map(([id,status])=>({id,status}))
],outline,plans);
const second=nextChapter({A02:"未开始",A03:"未开始",A05:"未开始",A06:"未开始"});
assert.equal(second.recommended.id,"A02");
assert.equal(second.nextAfter("A02").id,"A03");
assert.equal(second.nextAfter("A05").id,"A06");
assert(!second.nextAfter("A03")&&!second.nextAfter("Q06-v2")&&!second.reviewFor(2));
assert.equal(nextChapter({A02:"已完成",A04:"未开始"}).recommended.id,"A02");
assert.equal(nextChapter({A02:"未开始",A03:"学习中"}).recommended.id,"A03");
const custom=[{chapter:2,core:["A02","A03"],review:{title:"示例"}}];
assert(!nextChapter({A02:"已完成"},custom).reviewFor(2));
assert.equal(nextChapter({A02:"已完成",A03:"需要巩固"},custom).reviewFor(2).rows.length,2);
const {LessonBoard,boardTrack}=loadModule("../src/components/LessonBoard");
// Verify the same table interactions for the preview and the published lesson.
{
  const {default:VerbFormsBoard}=loadModule("../src/components/VerbFormsBoard");
  const {A06}=loadModule("../src/lib/grammar/second-guided.json");
  const {chapters,checks}= (await import("./second-chapter.mjs")).script("A06");
  assert.deepEqual(A06.checks,checks);
  assert.deepEqual(A06.tracks.flatMap(t=>t.checkpoints.map(c=>c.step)),[1,2,3,4,5]);
  for(const [index,track] of A06.tracks.entries()){
    const {cues}=boardTrack(track,index);
    assert.deepEqual(cues.map(c=>c.id),chapters[index].rows.map(r=>r.id));
    for(const stop of track.checkpoints){
      const pos=cues.findIndex(c=>c.at===stop.openAt);
      assert.equal(cues[pos].caption,checks[stop.step].prompt);
      assert.equal(cues[pos+1].at,stop.resume);
    }
    for(const cue of cues){
      const step=track.checkpoints.find(c=>c.openAt===cue.at)?.step;
      const selection=step?{value:"",choose:()=>{},locked:false,options:checks[step].pieces}:undefined;
      const html=renderToStaticMarkup(React.createElement(VerbFormsBoard,{cues,id:cue.id,elapsed:0,selection}));
      const at=elapsed=>renderToStaticMarkup(React.createElement(VerbFormsBoard,{cues,id:cue.id,elapsed}));
      if(cue.id==="makeJoin"||cue.id==="shopJoin"){
        assert.match(html,/data-placed="false"/);
        assert.match(at(6),/data-placed="true"/);
        assert.match(at(6),cue.id==="shopJoin"?/aria-label="shopping"/:/aria-label="making"/);
      }
      if(cue.id==="studied"){
        assert.match(at(5.7),/data-struck="true" data-gone="false"/);
        assert.match(at(7),/aria-label="studi \+ ed"/);
        assert.match(at(8),/aria-label="studied"/);
        assert.match(at(0),/data-struck="false"/);
      }
      if(cue.id==="makePick"||cue.id==="doublePick"){
        const pick=(value,locked)=>renderToStaticMarkup(React.createElement(VerbFormsBoard,
          {cues,id:cue.id,elapsed:0,selection:{...selection,value,locked}}));
        assert.match(pick(selection.options[0],false),/data-mistake="true"/);
        assert.match(pick(checks[step].answer,true),/data-correct="true"/);
      }
      if(cue.id==="find"){
        assert.match(html,/Mia plays tennis/);
        assert.equal((html.match(/<button/g)??[]).length,10);
        assert.match(html,/played，过去式/);
        assert.match(html,/played，过去分词/);
      }
      if(cue.id==="verify")assert.doesNotMatch(html,/Mia take photos/);
      if(cue.id==="which")assert.doesNotMatch(html,/<table|data-source/);
      if(cue.id==="partCell")assert.match(html,/have played/);
    }
  }
  for(const word of ["be","am","is","are","was","were","been","being"])
    assert(readFileSync("public/grammar/second/A06/form-"+word+".mp3").length>1300);
  console.log("PASS A06, 5 timed checks and distinct table cells");
}
{
  const {DatabaseSync}=loadModule("node:sqlite");
  const {view,changeGrammar,exportGrammar,restoreGrammar,course,Conflict}=loadModule("../src/lib/grammar/engine");
  const {priorVerbForms:old}=loadModule("../src/lib/grammar/second-lessons");
  const latest=lessons.find(l=>l.id==="A06");
  const db=new DatabaseSync(":memory:");
  const schema=readFileSync("src/lib/db.ts","utf8");
  db.exec("PRAGMA foreign_keys=ON; CREATE TABLE settings(key TEXT PRIMARY KEY,value TEXT);"+
    schema.slice(schema.indexOf("CREATE TABLE IF NOT EXISTS grammar_progress"),schema.indexOf("CREATE TABLE IF NOT EXISTS word_notes")));
  const act=(l,op,choice)=>changeGrammar(db,l,{...view(db,l),op,choice});
  // Answer indices belong to a published question. Reading a new edition
  // cannot silently regrade them, even when the previous course was complete.
  const {priorPractice}=loadModule("../src/lib/grammar/content");
  const empty=exportGrammar(db);
  const priorKeys={"Q04-v2":"walks",R04:"boxes",R09:"四组",C09:"one",B09:"@8",F03:"Ella"};
  assert.deepEqual(priorPractice.map(row=>row.lesson.id).sort(),Object.keys(priorKeys).sort());
  for(const {lesson:original,changed} of priorPractice){
    const {id,version,intro=0,practice=3,questions}=original;
    const target=lessons.find(l=>l.id===id);
    assert.equal(questions[changed][2][questions[changed][3]],priorKeys[id]);
    assert.notDeepEqual(questions[changed],target.questions[changed]);
    if(intro)act(original,"skip");
    for(let i=0;i<practice;i++){
      if(i!==changed&&i===1)act(original,"hint");
      act(original,"answer",questions[i][3]);
      act(original,"next");
    }
    const saved=exportGrammar(db);
    restoreGrammar(db,saved);
    const before=exportGrammar(db);
    const stale=view(db,original);
    const opened=view(db,target,true);
    assert.equal(opened.step,intro+changed);
    assert.equal(opened.replacedQuestion,changed+1);
    assert.equal(opened.question.first,null);
    assert.equal(opened.question.feedback,null);
    assert.deepEqual(opened.review,[]);
    assert.deepEqual(opened.items.map(i=>i.done),Array.from({length:practice},(_,i)=>i!==changed));
    assert.equal(course(db).find(l=>l.id===id).completed,practice-1);
    assert.throws(()=>changeGrammar(db,target,{...stale,op:"answer",choice:0}),Conflict);
    assert.throws(()=>changeGrammar(db,target,{...opened,op:"answer",choice:-1}),Conflict);
    assert.deepEqual(exportGrammar(db),before);
    const updated=act(target,"answer",target.questions[changed][3]);
    assert.equal(updated.complete,true);
    assert.throws(()=>changeGrammar(db,target,{...opened,op:"hint"}),Conflict);
    assert.deepEqual(updated.helpedSteps,[1]);
    act(target,"next");
    const after=exportGrammar(db);
    const archived=after.attempts.filter(a=>a.point===id+"-v"+version);
    assert.equal(archived.length,practice);
    assert.equal(archived.find(a=>a.step===intro+changed).final_choice,questions[changed][3]);
    restoreGrammar(db,after);
    assert.equal(view(db,target,true).review.length,practice);
    if(id==="F03"){
      // A v1 learner who reached spaced review should only redo item one.
      const legacy={...saved,version:1};
      legacy.attempts.forEach((a,i)=>Object.assign(a,{hint:0,answered:100+i}));
      Object.assign(legacy.progress[0],{updated:102,stage:1,due:86400102});
      restoreGrammar(db,legacy);
      assert.equal(view(db,target).step,0);
      const answered=act(target,"answer",target.questions[0][3]);
      assert(answered.complete&&answered.question.feedback.independent);
      const migrated=exportGrammar(db);
      assert.equal(migrated.progress.find(r=>r.point==="F03-v1").due,86400102);
      assert.equal(migrated.progress.find(r=>r.point==="F03").due,null);
      restoreGrammar(db,migrated);
      assert(view(db,target).complete);
    }
    restoreGrammar(db,empty);
  }
  console.log("PASS single replacements, text review, archives, stale and invalid writes");
  act(old,"jump",7);
  act(old,"answer",old.questions[2][3]);
  const partial=exportGrammar(db);
  assert.equal(view(db,latest).step,9);
  assert.deepEqual(view(db,latest).items.map(i=>i.done),[false,false,true,false,false,false,false,false]);
  assert.deepEqual(exportGrammar(db),partial);
  for(const i of [1,0,3,4,5]){
    act(old,"jump",5+i);
    act(old,"answer",old.questions[i][3]);
  }
  act(old,"summary");
  restoreGrammar(db,exportGrammar(db));
  assert.equal(course(db).find(l=>l.id==="A06").completed,6);
  assert.equal(view(db,latest).step,13);
  assert.throws(()=>changeGrammar(db,latest,{...view(db,old),op:"jump",choice:2}),Conflict);
  act(latest,"answer",latest.questions[6][3]);
  act(latest,"next");
  act(latest,"answer",latest.questions[7][3]);
  act(latest,"summary");
  restoreGrammar(db,exportGrammar(db));
  assert.equal(exportGrammar(db).attempts.filter(a=>a.point==="A06-v1").length,6);
  assert.equal(view(db,latest).review.length,8);
  const independent=["Q07","Q08","A08",...recorded];
  for(const id of independent){
    const lesson=lessons.find(l=>l.id===id);
    const before=view(db,lesson);
    act(lesson,"jump",lesson.intro+2);
    assert.throws(()=>changeGrammar(db,lesson,{...before,op:"jump",choice:0}),Conflict);
    const open=view(db,lesson,true);
    assert.deepEqual(open.review,[]);
    assert.equal(open.question.feedback,null);
    assert.equal(open.question.hint,null);
    assert(!("answer" in open.question)&&!("explanation" in open.question));
    act(lesson,"answer",lesson.questions[2][3]);
    const graded=view(db,lesson);
    assert.equal(graded.question.feedback.answer,lesson.questions[2][3]);
    assert.equal(graded.question.feedback.explanation,lesson.questions[2][5]);
    assert.deepEqual(view(db,lesson,true).review,[]);
    assert.throws(()=>act(lesson,"summary"),Conflict);
    const partial=exportGrammar(db);
    restoreGrammar(db,partial);
    assert.throws(()=>changeGrammar(db,lesson,{...graded,op:"next"}),Conflict);
    assert.deepEqual(view(db,lesson).items.map(item=>item.done),lesson.questions.map((_,i)=>i===2));
    for(const i of [4,0,3,1,...lesson.questions.slice(5).map((_,i)=>i+5)].filter(i=>i<lesson.practice)){
      act(lesson,"jump",lesson.intro+i);
      if(i===0&&(recorded.includes(id))){
        const wrong=(lesson.questions[i][3]+1)%lesson.questions[i][2].length;
        act(lesson,"answer",wrong);
        restoreGrammar(db,exportGrammar(db));
        const retry=view(db,lesson);
        assert.equal(retry.question.first,wrong);
        assert.equal(retry.question.hint,lesson.questions[i][4]);
        assert.equal(retry.question.feedback,null);
        assert.deepEqual(retry.review,[]);
      }else if(i===0)act(lesson,"hint");
      act(lesson,"answer",lesson.questions[i][3]);
    }
    act(lesson,"summary");
  }
  restoreGrammar(db,exportGrammar(db));
  for(const id of independent){
    const row=course(db).find(r=>r.id===id);
    const lesson=lessons.find(l=>l.id===id);
    assert.equal(row.completed,lesson.practice);
    assert.deepEqual(row.helpedSteps,[0]);
    assert.equal(view(db,lesson).review.length,lesson.practice);
  }
  const {default:Directory,directoryAt}=loadModule("../src/components/GrammarDirectory");
  const {ReviewResults}=loadModule("../src/components/ChapterReview");
  const directory=(rows,query="",exam=false,chapter=2)=>renderToStaticMarkup(React.createElement(Directory,{
    rows,points:outline,state:{...directoryAt(chapter),query,exam},title:{current:null}
  }));
  const rows=course(db);
  assert.doesNotMatch(directory(rows),/第二章回顾/);
  assert.match(directory(rows,"宾语补足语入门"),/>06<.*表语与宾语补足语入门.*选学/);
  const core=chapterPlans.find(c=>c.chapter===2).core;
  const complete=rows.map(r=>core.includes(r.id)
    ?{...r,completed:r.practice,status:r.helpedSteps.length?"需要巩固":"已完成"}:r);
  const html=directory(complete);
  assert.equal(html.match(/>选学</g)?.length,5);
  assert.match(html,/第四章回顾/);
  const segment2=directory(complete,"",false,5);
  assert.equal(segment2.match(/>选学</g)?.length,4+foundation.flatMap(c=>c.optional).length);
  for(const {chapter,core,title,optional} of foundation){
    const path=grammarPath(complete,outline);
    const unlocked=path.reviewFor(chapter);
    assert.deepEqual(unlocked.rows.map(row=>row.id),core);
    assert(segment2.includes(title+"回顾"));
    for(const key of optional)assert(path.electives.has(key)&&!path.nextAfter(key));
    const scene=renderToStaticMarkup(React.createElement(unlocked.Screen,{}));
    assert.match(scene,/查看解释/);
    assert.doesNotMatch(scene,/听示范/);
    const results=renderToStaticMarkup(React.createElement(unlocked.Screen,{resultsOnly:true,rows:unlocked.rows}));
    assert(results.includes(core.length+" 节核心课"));
    const total=core.reduce((a,id)=>a+additions[id][0][2],0);
    assert(results.includes("完成 "+total+" 题，独立答对 "+(total-core.length)+" 题"));
  }
  assert.match(segment2,/第六章回顾/);
  assert.match(directory(rows,"反身与强调代词"),/>09<.*反身与强调代词.*选学/);
  assert.match(directory(rows,"相互代词"),/>10<.*相互代词.*选学/);
  const lost=grammarPath(complete,outline).reviewFor(6);
  assert.deepEqual(lost.rows.map(row=>row.id),sixthCore);
  const results6=renderToStaticMarkup(React.createElement(lost.Screen,{rows:lost.rows,resultsOnly:true}));
  assert.match(results6,/9 节核心课.*完成 50 题，独立答对 41 题/);
  assert.doesNotMatch(results6,/反身与强调代词|相互代词/);
  const note=renderToStaticMarkup(React.createElement(lost.Screen,{}));
  assert.match(note,/The green one is mine\..*The others are Ben’s\..*Please give them to him/);
  assert.doesNotMatch(note,/they’re mine|听示范|递出两把蓝伞/);
  assert.match(segment2,/第五章回顾/);
  assert.match(directory(rows,"少量与几乎没有"),/>07<.*少量与几乎没有.*选学/);
  assert.match(directory(rows,"分数、百分数与小数"),/>10<.*分数、百分数与小数.*选学/);
  const picnic=grammarPath(complete,outline).reviewFor(5);
  assert.deepEqual(picnic.rows.map(row=>row.id),fifthCore);
  const results5=renderToStaticMarkup(React.createElement(picnic.Screen,{rows:picnic.rows,resultsOnly:true}));
  assert.match(results5,/8 节核心课.*完成 45 题/);
  assert.doesNotMatch(results5,/少量与几乎没有|分数、百分数与小数/);
  const message=renderToStaticMarkup(React.createElement(picnic.Screen,{}));
  assert.match(message,/two bottles of water/);
  assert.doesNotMatch(message,/six cups|听示范|你再带三瓶水/);
  const backToPilots=complete.map(r=>fourth.slice(2).includes(r.id)?{...r,status:"未开始",completed:0}:r);
  assert.match(directory(backToPilots),/2 \/ 7 核心课/);
  assert.doesNotMatch(directory(backToPilots),/第四章回顾/);
  const fourthReview=grammarPath(complete,outline).reviewFor(4);
  assert.deepEqual(fourthReview.rows.map(row=>row.id),fourthCore);
  const results4=renderToStaticMarkup(React.createElement(fourthReview.Screen,{rows:fourthReview.rows,resultsOnly:true}));
  assert.match(results4,/7 节核心课.*完成 39 题/);
  assert.doesNotMatch(results4,/进行体 · 第|>将来表达 · 第/);
  const reading=renderToStaticMarkup(React.createElement(fourthReview.Screen,{}));
  assert.match(reading,/usually ride my bike/);
  assert.doesNotMatch(reading,/send you a photo|听示范|find the bus stop/);
  assert.match(html,/7 \/ 8 核心课/);
  assert.match(directory(rows,"主句谓语识别"),/data-available="true".*>02<.*主句谓语识别/);
  assert.match(directory(rows,"主谓结构"),/data-available="true".*>03<.*主谓结构/);
  assert.match(directory(rows,"主谓宾结构"),/data-available="true".*>04<.*主谓宾结构/);
  assert.match(directory(rows,"系动词与表语"),/data-available="true".*>05<.*系动词与表语/);
  assert.match(directory(rows,"系动词与表语",true),/data-available="true".*>11<.*系动词与表语/);
  assert.match(directory(rows,"双宾语"),/data-available="true".*>06<.*双宾语/);
  assert.match(directory(rows,"必需成分与附加语"),/data-available="true".*>08<.*必需成分与附加语.*选学/);
  assert.match(directory(rows,"宾语与宾语补足语"),/data-available="true".*>07<.*宾语与宾语补足语/);
  assert.match(directory(rows,"存在句"),/data-available="true".*>09<.*存在句/);
  assert.doesNotMatch(html,/第三章回顾/);
  const thirdRows=complete.map(row=>row.id==="B01"?{...row,completed:5,status:"已完成"}:row);
  assert.match(directory(thirdRows),/第三章回顾/);
  const thirdReview=grammarPath(thirdRows,outline).reviewFor(3);
  assert.deepEqual(thirdReview.rows.map(row=>row.id),["B01",...thirdCore]);
  const results3=renderToStaticMarkup(React.createElement(ReviewResults,{
    chapter:"第三章",rows:thirdReview.rows,skills:[]
  }));
  assert.match(results3,/8 节核心课.*完成 40 题，独立答对 33 题/);
  assert.match(results3,/双宾语 · 第 1 题/);
  assert.doesNotMatch(results3,/必需成分与附加语/);
  const exam=directory(rows,"必需成分与附加语",true);
  assert.match(exam,/data-available="true".*>12<.*必需成分与附加语/);
  assert.doesNotMatch(exam,/>选学</);
  assert.match(html,/7 \/ 7 核心课/);
  assert.match(html,/第二章回顾/);
  const results=renderToStaticMarkup(React.createElement(ReviewResults,{
    chapter:"第二章",rows:grammarPath(complete,outline).reviewFor(2).rows,skills:[]
  }));
  assert.match(results,/7 节核心课.*完成 38 题/);
  assert.match(results,/限定与非限定动词 · 第 1 题/);
  assert.doesNotMatch(results,/定语与状语|表语与宾语补足语/);
  console.log("PASS",independent.join(", "),"partial resume, stale submission, grades and backup restore");
  db.close();
  console.log("PASS A06 sparse answers, upgrades, conflicts and backup restore");
}

const board={frame:(_,id)=>id==="b"?"自定板书":undefined,beats:()=>[1.4]};
const {cues,beats}=boardTrack({cues:[{id:"a",at:1,caption:"",lines:["*look*::看"]},{id:"b",at:3,caption:"",lines:[]}],checkpoints:[{openAt:1,resume:2.8}]},0,board);
assert.deepEqual(beats,[0,1,1.4,2.8]);
const replaySource={cues:[{at:1},{at:3},{at:5}],checkpoints:[{openAt:1,resume:2.8,review:0},{openAt:5,resume:7,review:3}]};
const replayTiming=boardTrack(replaySource,0);
assert.equal(replayTiming.checkpoints[1].review,replayTiming.cues[1].at);
assert.equal(replaySource.checkpoints[1].review,3);
const at=time=>renderToStaticMarkup(React.createElement(LessonBoard,{phase:0,time,cues,board}));
assert(at(1).includes("<b>look</b>")&&at(2.8).includes("自定板书"));
assert.equal(fresh.recommended.id,"A01");
assert.equal(fresh.nextAfter("A01").id,"Q01");
assert.equal(fresh.nextAfter("Q05-v2").id,"Q06-v2");
assert(!fresh.nextAfter("Q06-v2")&&!fresh.nextAfter("B01"));
assert.equal(fresh.nextAfter("Q01").id,"Q06-v2","Skip intervening completed lessons");
assert.equal(plan({Q02:"课程已更新","Q06-v2":"未开始"}).nextAfter("Q01"),undefined,"Never skip an outdated lesson");
assert.equal(plan({Q02:"学习中","Q06-v2":"未开始"}).nextAfter("Q01").id,"Q02");
assert.equal(plan({Q01:"需要巩固"}).recommended.id,"Q01");
assert.equal(plan({}).recommended.id,advanced.at(-1).core.at(-1));
if(advancedChapters.some(c=>c.chapter===14)){
  for(const completed of [false,true])for(const remedial of [false,true]){
    const state=plan({[combinedId]:completed?"已完成":"未开始",...Object.fromEntries([...relativePoints].map(id=>[id,remedial?"已完成":"未开始"]))});
    const core=advanced.find(c=>c.chapter===14).core;
    assert.equal(Boolean(state.reviewFor(14)),completed);
    assert.deepEqual(state.progressFor(14),{done:core.length-Number(!completed),total:core.length});
    assert.equal(state.byPoint.get("F01").id,"F01");
    if(completed)assert.equal(state.reviewFor(14).rows.filter(r=>r.id===combinedId).length,1);
    else assert.equal(state.afterChapter(13).id,combinedId);
  }
}
for(const {core,chapter,optional} of [...foundation,...advanced]){
  const extra=Object.fromEntries(optional.map(id=>[id,"学习中"]));
  for(const [i,id] of core.entries()){
    const path=plan({...extra,[id]:"未开始"});
    assert.equal(path.recommended.id,id);
    assert.equal(path.afterChapter(chapter-1).id,id);
    assert(!path.reviewFor(chapter)&&!plan({[id]:"课程已更新"}).reviewFor(chapter));
    if(i)assert.equal(path.nextAfter(core[i-1]).id,id);
  }
  const path=plan(extra);
  assert(path.reviewFor(chapter)&&!path.nextAfter(core.at(-1)));
  assert.deepEqual(path.progressFor(chapter),{done:core.length,total:core.length});
}
// The general directory and the classroom's next button must agree. Optional
// classes never block the chapter review or change the independent exam route.
for(const {chapter,units,core} of advancedChapters.filter(c=>c.chapter>=20)){
  assert.deepEqual(outline.filter(p=>p.chapter===chapter).map(p=>p.id),units);
  assert.deepEqual(units.slice(0,core.length),core);
}
assert.deepEqual(outline.filter(p=>p.chapter>=20&&p.chapter<=22&&p.priority).map(p=>[p.id,p.priority]),[["N02",45]]);
// A direct long-sentence session and the exam use the same row, but differ
// in what should follow it. Test all point-to-point handoffs, including text.
{
  const state=grammarPath(lessons.map(({id})=>({id,status:"未开始",updated:0})),outline);
  const numbered=state.examPoints;
  assert.equal(numbered.length,60);
  assert.equal(state.examLead.id,"A01");
  for(const [i,point] of numbered.entries()){
    assert.equal(point.priority,i+1);
    const row=state.byPoint.get(point.id);
    assert(row,"Missing exam point "+point.id);
    assert.equal(state.nextExam(row.id)?.id,state.byPoint.get(numbered[i+1]?.id)?.id,point.id);
  }
  for(const [i,chapter] of chapterPlans.entries()){
    const core=chapter.core.map(id=>id==="F01"?combinedId:state.byPoint.get(id)?.id);
    assert(core.every(Boolean),"Missing core "+chapter.chapter);
    for(const [j,id] of core.entries())assert.equal(state.nextAfter(id)?.id,core[j+1],id);
    const following=chapterPlans[i+1]?.core[0];
    assert.equal(state.afterChapter(chapter.chapter)?.id,following==="F01"?combinedId:state.byPoint.get(following)?.id);
  }
  // Recompute after every completed course as a continuous session would.
  const general=chapterPlans.flatMap(p=>p.core.map(id=>id==="F01"?combinedId:state.byPoint.get(id).id));
  for(const route of [general,numbered.map(p=>state.byPoint.get(p.id).id)]){
    const records=lessons.map(({id})=>({id,status:"未开始",updated:0}));
    for(const [i,id] of route.entries()){
      const path=grammarPath(records,outline);
      assert.equal((route===general?path.recommended:path.examLead)?.id,id,"resume at "+id);
      const row=records.find(r=>r.id===id);
      row.status=i%4?"已完成":"需要巩固";row.updated=i+1;
    }
    const end=grammarPath(records,outline);
    if(route===general){
      for(const c of chapterPlans)assert(end.reviewFor(c.chapter),"missing review "+c.chapter);
      assert(!end.longLead);
    }else assert.equal(end.byPoint.get(combinedId).status,"未开始");
  }
  assert.equal(state.longLead.id,"P01");
  assert.equal(state.nextExam("P01").id,"F01");
  assert.equal(state.nextAfter("P01").id,"P02");
  assert.equal(state.nextExam("O07").id,"P09");
  assert.equal(state.nextAfter("O07").id,"O08");
  const session=plan({P02:"需要巩固",P03:"学习中",P07:"学习中",P08:"学习中",O08:"未开始"});
  assert.equal(session.longLead.id,"P03");
  assert.equal(session.nextAfter("P01").id,"P03");
  assert.equal(session.examLead.id,"P03");
  assert(!session.reviewFor(23)&&!session.reviewFor(24));
  assert(!plan({P07:"未开始",P08:"学习中"}).longLead);
  assert.equal(plan({P07:"未开始"}).reviewFor(24).rows.length,8);
  assert(!plan({P02:"课程已更新",P03:"未开始"}).nextAfter("P01"));
}
const afterSix=plan({C10:"学习中",R12:"未开始"});
assert.deepEqual(afterSix.progressFor(6),{done:9,total:9});
assert.deepEqual(afterSix.reviewFor(6).rows.map(r=>r.id),sixthCore);
assert(!afterSix.nextAfter("R13")&&!afterSix.nextAfter("C10")&&!afterSix.nextAfter("R12"));
assert(!afterSix.afterChapter(6));
for(const [i,id] of sixthCore.entries()){
  const path=plan({[id]:"未开始",C10:"学习中",R12:"学习中"});
  assert(!path.reviewFor(6)&&!plan({[id]:"课程已更新"}).reviewFor(6));
  assert.equal(path.recommended.id,id);
  assert.equal(path.afterChapter(5).id,id);
  if(i)assert.equal(path.nextAfter(sixthCore[i-1]).id,id);
}
assert(!plan({R05:"课程已更新",R06:"未开始"}).afterChapter(5));
const skipExtras=plan({C05:"未开始",R04:"学习中"});
assert.deepEqual(skipExtras.progressFor(5),{done:8,total:8});
assert.deepEqual(skipExtras.reviewFor(5).rows.map(row=>row.id),fifthCore);
assert(!skipExtras.nextAfter("R03"));
for(const [i,id] of fifthCore.entries()){
  const path=plan({[id]:"未开始",C05:"学习中",R04:"未开始"});
  assert(!path.reviewFor(5)&&!plan({[id]:"课程已更新"}).reviewFor(5));
  assert.equal(path.recommended.id,id);
  assert.equal(path.afterChapter(4).id,id);
  if(i)assert.equal(path.nextAfter(fifthCore[i-1]).id,id);
}
assert(!plan({C01:"课程已更新",R01:"未开始"}).afterChapter(4));
const justStarted=plan({T01:"未开始",T02:"未开始"});
assert.equal(justStarted.afterChapter(3).id,"T01");
assert.equal(justStarted.recommended.id,"T01");
assert.equal(justStarted.nextAfter("T01").id,"T02");
assert.deepEqual(plan({}).progressFor(4),{done:7,total:7});
assert.deepEqual(plan({D02:"未开始",D06:"学习中"}).reviewFor(4).rows.map(r=>r.id),fourthCore);
for(const [i,id] of fourthCore.entries()){
  const partial=plan({[id]:"未开始"});
  assert(!partial.reviewFor(4));
  assert.equal(partial.afterChapter(3).id,id);
  if(i)assert.equal(partial.nextAfter(fourthCore[i-1]).id,id);
}
assert(!plan({D02:"未开始",D06:"未开始"}).nextAfter("T06"));
assert(!plan({T01:"课程已更新",T02:"未开始"}).afterChapter(3));
assert.deepEqual([...plan({}).electives],["Q07","Q08","B08","D02","D06","C05","R04","C10","R12",...foundation.flatMap(c=>c.optional),...advanced.flatMap(c=>c.chapter===14?[...relativePoints,...c.optional]:c.optional)]);
for(const [i,id] of thirdCore.entries()){
  const path=plan(Object.fromEntries(thirdCore.slice(i).map(unit=>[unit,"未开始"])));
  assert.equal(path.recommended.id,id);
  assert.equal(path.nextAfter(thirdCore[i-1]??"B01").id,id);
  assert.equal(path.afterChapter(2).id,id);
  assert.deepEqual(path.progressFor(3),{done:i+1,total:8});
  assert(!path.nextAfter("B10")&&!path.reviewFor(3));
  assert(!plan({[id]:"课程已更新"}).reviewFor(3));
}
assert.equal(plan({B08:"学习中",B10:"未开始"}).nextAfter("B07").id,"B10");
assert.equal(plan({B08:"学习中",B10:"未开始"}).recommended.id,"B10");
assert(!plan({B10:"未开始"}).nextAfter("B08"));
for(const status of ["未开始","学习中","已完成","需要巩固","课程已更新"]){
  const p=plan({B08:status,B06:"需要巩固"});
  assert.deepEqual(p.progressFor(3),{done:8,total:8});
  assert.deepEqual(p.reviewFor(3).rows.map(r=>r.id),["B01",...thirdCore]);
}
assert.equal(plan({B03:"学习中",B04:"未开始"}).recommended.id,"B03");
assert.equal(plan({B04:"学习中",B05:"未开始"}).recommended.id,"B04");
assert.equal(plan({B05:"学习中"}).nextAfter("B04").id,"B05");
assert(!plan({B05:"课程已更新"}).nextAfter("B04"));
assert(!plan({}).afterChapter(2));
const elective=plan({Q07:"学习中",Q08:"未开始",A08:"未开始"});
assert.equal(elective.recommended.id,"A08");
assert.equal(elective.nextAfter("A07").id,"A08");
assert(!elective.reviewFor(2));
assert.deepEqual(elective.progressFor(2),{done:6,total:7});
const done=plan({Q07:"学习中",Q08:"未开始",A02:"需要巩固",B01:"未开始"});
assert.deepEqual(done.progressFor(2),{done:7,total:7});
assert.deepEqual(done.reviewFor(2).rows.map(r=>r.id),["A02","A03","A04","A05","A06","A07","A08"]);
assert.equal(done.afterChapter(2).id,"B01");
assert.equal(plan({A03:"学习中"}).afterChapter(1).id,"A03");
assert.equal(plan({Q07:"未开始",A06:"未开始"}).afterChapter(1).id,"A06");
assert(!nextChapter({A02:"已完成",A04:"未开始"}).afterChapter(1));
assert.equal(done.recommended.id,"B01");
assert.equal(plan({Q07:"学习中",Q08:"学习中",A05:"学习中"}).recommended.id,"A05");
assert.equal(plan({A02:"未开始",A03:"未开始"}).recommended.id,"A02");
assert.equal(plan({A03:"未开始"}).nextAfter("A02").id,"A03");
assert.equal(plan({A04:"未开始"}).nextAfter("A03").id,"A04");
assert.equal(plan({A05:"未开始"}).nextAfter("A04").id,"A05");
assert.equal(plan({A06:"未开始"}).nextAfter("A05").id,"A06");
assert.equal(plan({A07:"未开始"}).nextAfter("A06").id,"A07");
assert(!plan({}).nextAfter("A08")&&!plan({}).nextAfter("Q07"));
assert.equal(plan({Q02:"未开始","Q04-v2":"学习中"}).recommended.id,"Q04-v2");
assert.equal(plan({Q01:"学习中"}).nextAfter("A01").status,"学习中");
const {default:Player,WordSelection,GuidedQuestion,rehearsalView}=loadModule("../src/components/ClauseClass");
function checkLineChoices(html,options){
  assert.match(html,/data-lines="true"/);
  for(const line of options){
    assert.equal(html.split(line).length,2,"重复显示整句 "+line);
    assert(html.includes(">"+line+"</button>"));
  }
}
{
  const scene=classrooms.get("B04").presentation.checks[1];
  const question=overrides=>renderToStaticMarkup(React.createElement(GuidedQuestion,{scene:{...scene,...overrides}}));
  const html=question();
  checkLineChoices(html,scene.pieces);
  assert.match(html,/查看词义/);
  assert.doesNotMatch(html,/aria-pressed="true"/);
  for(const pieces of [["第一句","第二句"],scene.pieces.slice().reverse()]){
    const other=question({pieces,answer:pieces[1]});
    assert.doesNotMatch(other,/data-lines="true"/);
    for(const line of scene.pieces)assert(other.includes(">"+line+"</p>"));
  }
}
const {relationPath}=loadModule("../src/components/GrammarRelation");
{
  const sentence="Ben is a cook. Ben is cooking.";
  const selection={linkFrom:6};
  const task=wordTask(sentence,selection);
  assert.notEqual(task.key(1),task.key(5));
  assert.deepEqual(task.locate("@5"),[5,5]);
  assert.equal(task.label("@5"),"is（第 6 个词）");
  const scope={scope:[2,5]};
  const box="Please bring the box of pencils.";
  assert.deepEqual(positionOptions(box,"word",scope),["@2","@3","@4","@5"]);
  assert.equal(wordTask(box,scope).key(1,3),"");
  assert.throws(()=>wordTask(box,{scope:[2,6]}));
  const dash="The audience — mostly students — waited in silence.";
  const punctuated=wordTask(dash,{});
  assert.equal(punctuated.label("@6"),"waited（第 5 个词）");
  assert.equal(positionOptions(dash,"word",{}).indexOf("@6"),6);
  const visual=renderToStaticMarkup(React.createElement(WordSelection,{
    kind:"word",sentence:dash,selection:{},pieces:[],onPick:()=>{}
  }));
  assert(visual.includes("waited（第 5 个词）")&&!visual.includes("—（第"));
  const repeated=wordTask("in the room and in the room",{});
  assert.equal(repeated.key(6,4),"@4-6");
  assert.deepEqual(repeated.locate("@4-6"),[4,6]);
  assert.equal(repeated.locate("@6-4"),undefined);
  assert.equal(positionOptions(box,"span",scope).length,10);
  const render=(value,correct,opts={})=>renderToStaticMarkup(React.createElement(WordSelection,{
    sentence,selection,kind:"word",value,correct,locked:correct,pieces:[],onPick:()=>{},...opts
  }));
  assert.doesNotMatch(render("@1",false),/data-from="true"/);
  assert.match(render("@5",true),/data-to="true"[^>]*>is<\/button>/);
  assert.match(render("@5",true),/data-from="true"[^>]*>cooking\./);
  const bag={sentence:"The keys are in the blue bag.",selection:{extend:[4,6]}};
  assert.equal(render("@1",false,bag).match(/data-ink="true"/g).length,3);
  assert.equal(render("@3",true,bag).match(/data-ink="true"/g).length,4);
  assert.doesNotMatch(render("",false,{sentence:"a coffee cup",selection:{}}),/cupp/);
  assert.deepEqual(wordTask("the old man in the park").locate("the park"),[4,5]);
  const visitors="Ben shows the visitors a photo of the school.",kept={retain:[2,3]};
  const next=wordTask(visitors,kept);
  assert.equal(next.key(8,4),"@4-8");
  assert.equal(next.key(0,1),"@0-1");
  for(const key of ["@2","@2-4","@1-8","@1-3"])assert.equal(next.locate(key),undefined);
  assert(!positionOptions(visitors,"span",kept).includes("@1-8"));
  assert.throws(()=>wordTask(visitors,{...kept,extend:[0,1]}));
  const board={left:100,top:50,width:400,height:200};
  const a={left:150,top:70,width:40,height:20},b={...a,left:350,top:130};
  assert.match(relationPath(board,a,b,800,400),/^M 140 77 C .* 540 163$/);
  assert.match(relationPath(board,b,a,800,400),/^M 540 163 C .* 140 77$/);
  assert.match(relationPath(board,b,a,800,400,true),/ V /);
  assert.match(relationPath(board,a,{...b,top:70},400,200,true),/ Q /);
  console.log("PASS repeated words, restricted selection, retained range, relation geometry");
}
const {course:preview,questions}=loadModule("../src/app/grammar-preview/a01");
for(const l of lessons.filter(l=>l.unit==="互动课堂"))assert(classrooms.has(l.id),l.id);
assert(!classrooms.has(preview.id)&&!lessons.some(l=>l.id===preview.id));
assert(classrooms.has("A01"));
assert.throws(()=>validateClassroom({...preview,skills:[]},5,4),/逐题回顾/);
assert.throws(()=>validateClassroom({...preview,starts:[0,3,2,3,4]},5,4),/课堂阶段/);
const baseline={
  ...Object.fromEntries(addedIds.map(id=>[id,additions[id][0]])),
  R05:[1,4,6],R06:[1,4,6],R07:[1,4,5],R08:[1,4,6],R09:[2,4,6],R10:[1,4,5],R11:[1,4,6],C09:[2,4,5],C10:[1,4,5],R12:[1,4,5],R13:[1,4,5],
  C01:[1,4,5],R01:[1,4,6],R02:[1,4,5],C02:[1,4,5],C03:[1,5,6],C04:[1,4,6],C05:[1,3,5],C06:[1,5,6],R03:[1,4,6],R04:[2,4,6],
  T03:[1,5,6],T04:[1,4,6],D01:[1,4,5],T05:[1,4,5],D02:[1,3,4],T06:[1,4,6],D06:[1,3,4],T01:[1,5,6],T02:[1,4,5],"relative-clauses-v2":[2,25,10],T07:[3,3,5],"Q06-v2":[2,5,5],B01:[2,6,5],B02:[1,5,5],B03:[1,5,5],B04:[1,5,5],B05:[1,5,5],B06:[1,5,5],B07:[1,4,5],B08:[1,4,5],B10:[1,5,5],
  A02:[2,4,5],A03:[1,4,5],A04:[1,5,5],A05:[1,5,5],A06:[2,7,8],A07:[1,5,5],A08:[1,5,5],Q07:[1,4,5],Q08:[1,4,5]};
for(const [id,expected] of Object.entries(baseline)){
  const l=lessons.find(l=>l.id===id);
  assert.deepEqual([l.version,l.intro,l.practice],expected);
  assert(classrooms.has(id));
}
for(const course of [...classrooms.values(),preview]){
  const {id,starts,phases}=course;
  const l=course===preview?{questions,practice:questions.length,intro:4}:lessons.find(l=>l.id===id);
  const {intro,practice}=l;
  validateClassroom(course,practice,intro);
  if(course.chapter===2||recorded.includes(id)){
    const collection=course.practice.recording.split("/")[0];
    const {script}=await import("./"+collection+"-chapter.mjs");
    const source=script(id);
    assert.deepEqual(source.chapters.map(c=>c.title),phases.slice(0,-2));
    const {tracks,checks,Board,review}=course.presentation;
    assert.deepEqual(source.checks,checks);
    if(advancedChecks[id]){
      // At the same audio position, a mid-motion pause or seek must reconstruct the
      // same diagram. Stepping to the cue boundary deliberately shows the finished form.
      const seek=(phase,key,offset)=>{
        const track=tracks[phase],start=track.cues.find(c=>c.id===key).at;
        const time=start+offset;
        assert(time<track.seconds&&track.cues.findLast(c=>c.at<=time).id===key,key+" held past its cue");
        const view=playing=>renderToStaticMarkup(React.createElement(Board,{phase,time,playing}));
        if(offset>0)assert.equal(view(false).replace('data-playing="false"','data-playing="true"'),view(true),id+" pause "+key);
        return view(false);
      };
      // An oral comparison keeps both lines in place. Replaying either side
      // must select exactly the line the teacher is explaining.
      const art=loadModule("../src/lib/grammar/"+collection)[collection+"Art"][id];
      for(const [key,guide] of Object.entries(art)){
        if(guide.kind==="lift"||guide.kind==="text"){
          const phase=tracks.findIndex(t=>t.cues.some(c=>c.id===key));
          const track=tracks[phase],cue=track.cues.find(c=>c.id===key);
          const duration=(track.cues.find(c=>c.at>cue.at)?.at??track.seconds)-cue.at;
          const [step,delay="0",left,insert,right,verb]=guide.items;
          assert(Number(delay)>=0&&Number(delay)<duration-.35,id+" mark after speech "+key);
          if(guide.kind==="text"){
            assert(+step>=1&&+step<=cue.lines.length,id+" paragraph mask "+key);
            const visible=seek(phase,key,Number(delay)+.15);
            assert.equal((visible.match(/aria-hidden="true"/g)??[]).length,cue.lines.length-Number(step),id+" reserved lines "+key);
          }else{
            assert(left&&insert&&right&&(!verb||right.startsWith(verb)),id+" split points "+key);
            if(step==="lift"||step==="back"){
              assert(duration>Number(delay)+2,id+" rushed lift "+key);
              const raised=step==="lift"?2:.16;
              const down=step==="lift"?.16:2;
              const apart=seek(phase,key,+delay+raised);
              const whole=seek(phase,key,+delay+down);
              assert(apart.includes('aria-label="'+left+" "+right+" ("),id+" opening "+key);
              assert(whole.includes('aria-label="'+left+insert+" "+right+'"'),id+" restoring "+key);
              assert(seek(phase,key,+delay+.56).includes("暂时移开"),id+" lost phrase "+key);
            }
          }
          continue;
        }
        if(guide.kind!=="follow")continue;
        const phase=tracks.findIndex(t=>t.cues.some(c=>c.id===key)),t=tracks[phase];
        const cue=t.cues.find(c=>c.id===key),until=t.cues.find(c=>c.at>cue.at)?.at??t.seconds;
        const changes=guide.at??t.beats.filter(at=>at>cue.at&&at<until).map(at=>at-cue.at);
        assert.equal(guide.rows.length,changes.length+1,id+" "+key+" focus points");
        const times=[0,...changes,until-cue.at];
        for(const [index,row] of guide.rows.entries()){
          assert(times[index+1]-times[index]>.55,id+" "+key+" rushed comparison");
          const frame=seek(phase,key,(times[index]+times[index+1])/2);
          const marks=[...frame.matchAll(/data-mark="(focus|plain)"/g)].map(m=>m[1]);
          assert.deepEqual(marks,cue.lines.map((_,line)=>line===row?"focus":"plain"),id+" "+key);
        }
      }
      if(id==="L06"){
        const forming=seek(0,"train",.8);
        assert.match(forming,/We left at nine.*We missed the train/s);
        assert.match(forming,/aria-hidden="true">we /);
        assert.doesNotMatch(seek(0,"train",2.7),/aria-hidden="true">we /);
        assert.match(seek(1,"condition",2),/data-mark="true"><span data-mark="false">had/);
        assert.match(seek(1,"result",2),/data-mark="true">would have caught/);
      }
      if(id==="M04"){
        assert.match(seek(0,"shift",1.98),/translate\([^)]*, -1.72em/);
        // The destination is visibly open as the time phrase lands, even
        // when navigation stops between the move and the teacher's next cue.
        for(const frame of [seek(0,"shift",0),seek(0,"shift",3.5),seek(0,"subject",.1)]){
          assert.match(frame,/aria-label="Only after lunch. Leave a space before Mia/);
          assert.match(frame,/class="auxiliary"><i style="opacity:1"/);
        }
        assert.match(seek(0,"carry",4.2),/translateY\(1.68em\)[^>]*>did/);
        const settled=seek(0,"base",3);
        assert.match(settled,/translateY\(0em\)[^>]*>did/);
        assert.match(settled,/data-mark="true">notice</);
        assert.match(settled,/class="auxiliary"><i style="opacity:0"/);
        assert.match(settled,/aria-label="Only after lunch did Mia notice the error[.]"/);
        assert.match(settled,/grid-template-columns:0fr;opacity:0/);
      }
      if(id==="N02"||id==="N03"){
        const apart=seek(0,"lift",3);
        assert.match(apart,/translate\(-50%, -2\.12em\)/);
        assert.match(apart,/grid-template-columns:0fr/);
        const back=seek(0,"back",3.4);
        assert.match(back,/translate\(0%, 0em\)/);
        assert.match(back,/grid-template-columns:1fr/);
        assert(back.includes(id==="N02"?", I think,":"— all six of them —"));
      }
      if(id==="N04"){
        assert.match(seek(1,"patient",3),/translate\(0%, 2.98em\)[^>]*>The/);
        assert.match(seek(1,"verb",3),/data-mark="true"[^>]*>was /);
        assert.match(seek(1,"manner",4),/data-mark="true"[^>]*>suddenly/);
        assert(!seek(1,"sentence",1).includes("city council"));
      }
      if(id==="U13"){
        assert.match(seek(1,"nightZh",1.4),/data-mark="focus">used to work</);
        assert.match(seek(1,"nightZh",3.2),/data-mark="focus">am used to working</);
      }
      if(id==="J10"){
        assert.match(seek(0,"trim",0),/--cue-offset:-2s/);
        assert.match(seek(0,"trim",.75),/--cue-offset:-0.75s/);
        assert.match(seek(0,"trim",3),/>you are<\/span> using the machine/);
      }
      if(id==="H06"){
        const frame=seek(0,"foxZh",.5);
        assert.match(frame,/carrying chairs/i);
        assert.match(frame,/乔在搬椅子/);
      }
      if(id==="O06"){
        // The two time cues and the conclusion use the existing paragraph.
        for(const frame of [seek(1,"there",3),seek(1,"both",2.4),seek(1,"both",6)]){
          assert(frame.includes('class="text"')&&frame.includes("The train left"));
          assert.equal(frame.match(/data-mark="focus"/g)?.length,1);
        }
      }
      if(id==="P03"){
        // The second that belongs to the ring. Its extra indent should appear
        // on cue, without recentering the whole sentence or revealing labels.
        const first=seek(0,"ring",.5),outer=seek(0,"which",.5),inner=seek(0,"which",3);
        for(const frame of [first,outer,inner,seek(0,"jobs",1)]){
          assert(frame.includes("padding-inline-end:3.3em"));
          assert.equal((frame.match(/<small /g)??[]).length,3);
        }
        assert(!outer.includes("哪枚戒指</small>")&&!outer.includes("translateX(3.3em)"));
        assert(inner.includes("translateX(3.3em)"));
      }
      if(id==="V01"){
        const persons=offset=>[...seek(0,"sameZh",offset).matchAll(/style="opacity:([0-9.]+);transform:[^"]+">(she|me)<\/span>/g)].map(m=>[m[2],Number(m[1])]);
        assert.deepEqual(persons(2),[["she",0],["me",0]]);
        assert.deepEqual(persons(5),[["she",1],["me",0]]);
        assert.deepEqual(persons(8),[["she",1],["me",1]]);
      }
      if(id==="V03"){
        assert.match(seek(1,"flip",3),/data-front="true"[^>]*>is.*data-front="false"[^>]*>the ticket office/s);
        assert.match(seek(1,"flip",5.25),/translate\([^)]*, -1.16em\)/);
        assert.match(seek(1,"flip",7),/data-front="false"[^>]*>the ticket office.*data-front="true"[^>]*>is/s);
      }
    }
    const stages=tracks.flatMap(t=>t.checkpoints.map(c=>c.step));
    assert.equal(new Set(stages).size,{A02:6,A03:6,A04:5,A05:4,A06:5,A07:5,A08:4,Q07:4,Q08:4,B02:3,B03:3,B04:3,B05:3,B06:4,B07:4,B08:2,B10:3,T01:4,T02:3,T03:4,T04:4,D01:3,T05:3,D02:3,T06:3,D06:2,
      C01:3,R01:4,R02:3,C02:4,C03:4,C04:3,C05:3,C06:3,R03:3,R04:3,...Object.fromEntries(sixth.map(k=>[k,k==="R12"||k==="R13"?2:3])),...Object.fromEntries(addedIds.map(k=>[k,additions[k][1].length]))}[id]);
    if(recorded.includes(id)){
      assert.deepEqual(stages,Array.from({length:stages.length},(_,i)=>i+1));
      for(const [phase,t] of tracks.entries()){
        assert(t.beats.every((at,i)=>at>=0&&at<t.seconds&&(!i||at>t.beats[i-1])),id+" non-monotonic board step");
        // A separate stop inside a spoken cue should change what the learner
        // sees. Identical frames here make the next button feel unresponsive.
        if(fourth.includes(id)||fifth.includes(id)||sixth.includes(id)||additions[id]){
          let previous="",lastCue;
          const captions=new Map();
          for(const time of t.beats){
            const cue=t.cues.findLast(c=>c.at<=time);
            const current=renderToStaticMarkup(React.createElement(Board,{phase,time,playing:false}));
            if(id==="E01"&&phase===1&&(cue?.id==="here"||cue?.id==="transfer")){
              // Both phrases need a full board-width travel, including on a paused seek.
              assert.match(current,/data-front="(?:true|false)" style="left:100%;transform:translate\(-100%, 0em\)"/);
              const from=current.indexOf('data-front="true"'),to=current.indexOf('data-front="false"');
              assert(from>=0&&to>=0&&(cue.id==="here"?from<to:to<from),"E01 phrase order");
            }
            if(id==="I09"&&cue?.id==="move"){
              // Keep the original question for comparison. The embedded phrase
              // uses statement order, even when navigating by the next button.
              assert.match(current,/Where is the bus\?/);
              assert.match(current,/where .*data-front="false"[^>]*>the bus.*data-front="true"[^>]*>is</s);
            }
            if(cue&&cue===lastCue)assert.notEqual(current,previous,id+" redundant stop "+cue.id+" at "+time);
            if(cue&&(fifth.includes(id)||sixth.includes(id)||additions[id]||cue.id==="sum")){
              const page=current.match(/class="subtitle"><p>(.*?)<\/p>/)?.[1]??"";
              const pages=captions.get(cue)??[];
              if(page!==pages.at(-1))pages.push(page);
              captions.set(cue,pages);
            }
            lastCue=cue;
            previous=current;
          }
          const closing=phase===tracks.length-1&&id!=="T01"&&id!=="T02";
          for(const cue of t.cues){
            if(!fifth.includes(id)&&!sixth.includes(id)&&!additions[id]&&!(closing&&cue.id==="sum"))continue;
            const pages=captions.get(cue)??[];
            const where=id+" "+phase+" "+cue.id;
            assert(pages.every(page=>page.length<=42),where+" captions must fit the board");
            assert.equal(pages.join(""),cue.caption,where+" missing or repeated text after a seek");
          }
          if(advancedChecks[id]){
            // Each page follows an actual spoken phrase. A short last example needs no compulsory recap.
            for(const cue of t.cues)if(cue.caption.length>42)assert(captions.get(cue).length>1,id+" long caption");
          }else if(closing){
            const pages=captions.get(t.cues.find(c=>c.id==="sum"));
            assert(pages?.length>1&&pages.every(Boolean),id+" closing captions must be paced");
          }
        }
        for(const stop of t.checkpoints){
          const rows=source.chapters[phase].rows;
          const cue=rows.find(row=>row.stop?.step===stop.step);
          assert.equal(t.cues[cue.stop.review].at,stop.review,id+" stale replay point");
          assert.equal(stop.label,cue.stop.label,id+" stale checkpoint label");
          const mutedReview=checks[stop.step].listening?.mutedReview;
          if(mutedReview)assert(t.cues.some(c=>c.id===mutedReview&&c.at<stop.openAt&&c.caption),id+" missing muted explanation");
          const prompt=renderToStaticMarkup(React.createElement(Board,{phase,time:stop.openAt}));
          assert.doesNotMatch(prompt,/data-tone="focus"|data-mark="focus"|data-open="true"/);
          const reading=checks[stop.step];
          if(isReadingStep(reading)){
            checkReadingStep(reading);
            const html=renderToStaticMarkup(React.createElement(course.presentation.Reading,{scene:reading}));
            assert(!html.includes(reading.translation)&&!html.includes("<mark")&&!html.includes("继续讲解"));
            if(reading.divisions)assert(!html.includes(reading.divisions[1].translation)&&!html.includes("两种分句方法"));
            if(reading.kind==="structure"){
              assert(!html.includes('data-ink="true"')&&!html.includes('data-kept="true"'));
              for(const [i,part] of reading.parts.entries()){
                const keep=reading.parts[1-i];
                const task=wordTask(reading.sentence,{retain:[keep.start,keep.end]});
                assert(task.key(part.start,part.end),id+" cannot complete the second selection");
              }
            }
            if(reading.listen)assert(loadModule("node:fs").statSync("public/grammar/"+collection+"/"+id+"/listen-"+stop.step+".mp3").size>1000);
            continue;
          }
          const input=renderToStaticMarkup(React.createElement(GuidedQuestion,{scene:reading}));
          const kept=checks[stop.step].selection?.retain;
          if(kept){
            const prev=t.checkpoints.find(c=>c.step===stop.step-1);
            assert(prev?.continues);
            assert.equal(checks[prev.step].sentence,checks[stop.step].sentence);
            assert.deepEqual(wordTask(checks[prev.step].sentence,checks[prev.step].selection).locate(checks[prev.step].answer),kept);
            const length=kept[1]-kept[0]+1;
            assert.equal(input.match(/aria-pressed="true"/g)?.length,length);
            assert.equal(input.match(/data-kept="true"/g)?.length,length);
            assert.doesNotMatch(input,/data-ink="true"/);
          }else assert.doesNotMatch(input,/aria-pressed="true"|data-ink="true"/);
        }
      }
      const recording=loadModule("../src/lib/grammar/"+collection+"-guided.json")[id];
      assert.equal(recording.explanations.length,practice);
      for(const [index,audio] of recording.explanations.entries()){
        assert.equal(audio.file,"/grammar/"+collection+"/"+id+"/explain-"+(index+1)+".mp3");
        assert.equal(audio.cues.length,source.solutions[index].length);
        assert(audio.cues.every(c=>Object.keys(c).length===1&&c.at>=0&&c.at<audio.seconds));
        assert(!JSON.stringify(recording).includes(l.questions[index][5]),id+" contains a graded explanation");
      }
      for(const [index,aid] of Object.entries(course.practice.aids)){
        const [,sentence,answers,correct]=l.questions[index];
        if(aid.aside)assert(sentence.includes(aid.aside));
        for(const key of Object.keys(aid.wordHints??{}))assert(answers.includes(key)&&answers[correct]!==key);
      }
    }
    if(id==="A02"){
      const q=l.questions[0];
      assert.equal(q[2][q[3]],"clear / clearly");
      assert.equal(course.practice.pairs[0].correct,"clear");
      assert.equal(source.solutions[0][0].text,"Mia has a clear voice. She speaks clearly.");
      const room=tracks[0].cues.find(c=>c.id==="roomCheck");
      const roomFrame=at=>renderToStaticMarkup(React.createElement(Board,{phase:0,time:room.at+at}));
      assert.match(roomFrame(3),/形容词 \+ 名词/);
      assert.doesNotMatch(roomFrame(3),/主语 \+ be/);
      assert.match(roomFrame(6),/主语 \+ be/);
      assert.equal(checks[1].sentence,"Mia has a quiet dog.");
      assert.equal(checks[1].answer,"@4");
      assert.equal(checks[1].selection.linkFrom,3);
      assert.equal(checks[5].answer,"slow");
      assert.equal(checks[6].answer,"easily");
      const frame=(cue,offset)=>renderToStaticMarkup(React.createElement(Board,{phase:2,time:tracks[2].cues.find(c=>c.id===cue).at+offset}));
      assert.match(frame("happyBuild",9.8),/data-struck="true" data-gone="false"/);
      assert.match(frame("happyBuild",11.6),/aria-label="happi \+ ly"/);
      assert.match(frame("wave",0),/aria-label="happily"/);
      assert.match(frame("easyBuild",6.9),/data-placed="true"/);
      assert.match(frame("easyBuild",1),/data-placed="false"/);
    }
    if(id==="B02"){
      const frame=(phase,key,offset=0)=>renderToStaticMarkup(React.createElement(Board,{
        phase,time:tracks[phase].cues.find(c=>c.id===key).at+offset
      }));
      assert.match(frame(1,"finite",3),/data-open="true".*过去用/);
      assert.match(frame(1,"missing"),/data-tone="focus">is</);
      assert.doesNotMatch(frame(1,"missing"),/data-tone="focus"> reading/);
      assert.match(frame(1,"extend",.3),/data-stroke="true"/);
      assert.match(frame(1,"group"),/data-tone="focus"> reading/);
      assert.match(frame(1,"book",4),/data-tone="reference"> reading.*data-tone="focus">a book/);
      assert.match(frame(3,"short"),/data-soft="true"/);
      assert.match(frame(3,"restore",1),/data-soft="false".*data-tone="focus">is carrying/);
      assert.match(frame(3,"likes",2),/data-tone="focus">likes.*that Ben sings/);
      assert.doesNotMatch(frame(4,"recall"),/data-tone="focus"|data-open="true"/);
    }
    if(third.includes(id)&&id!=="B02"){
      // Re-enter a cue directly as well as stepping to the end of the spoken phrase.
      const frame=(phase,key,end=false)=>{
        const track=tracks[phase];
        const i=track.cues.findIndex(c=>c.id===key);
        assert(i>=0,id+" missing "+key);
        const time=end?(track.cues[i+1]?.at??track.seconds)-.05:track.cues[i].at;
        return renderToStaticMarkup(React.createElement(Board,{phase,time}));
      };
      for(const key of id==="B03"?["recall","try"]:id==="B04"||id==="B05"?["recall","which"]:[]){
        assert.doesNotMatch(frame(4,key,true),/data-tone="focus"|data-open="true"/);
      }
      if(id==="B03"){
        assert.doesNotMatch(frame(2,"long"),/soundly|at home|every afternoon/);
        assert.match(frame(2,"long",true),/The baby sleeps.*soundly.*at home.*every afternoon/);
        assert.match(frame(2,"soft",true),/data-tone="focus">The baby sleeps.*data-soft="true"/);
        assert.doesNotMatch(frame(2,"reread"),/data-soft="true"/);
        assert.match(frame(3,"skeleton"),/The girl in blue.*is dancing.*data-soft="true".*on stage/);
        assert.match(frame(3,"boysWhy",true),/The boys in green.*data-tone="focus">are running/);
      }else if(id==="B04"){
        assert.match(frame(0,"switch",true),/data-tone="reference">The door.*data-tone="focus">the door/);
        assert.match(frame(1,"why",true),/data-tone="focus">the game/);
        assert.doesNotMatch(frame(2,"up"),/upstairs/);
        assert.match(frame(2,"stop",true),/data-tone="focus">a small .*box.*data-tone="false">upstairs/);
        assert.match(frame(3,"direct",true),/data-tone="focus">music/);
        assert.match(frame(3,"preposition",true),/data-tone="reference">to.*data-tone="focus">music/);
        assert.match(frame(3,"busWhy",true),/data-tone="reference">for.*data-tone="focus">the bus/);
      }else if(id==="B05"){
        // Jumping into the description must leave the door exactly where the action ended.
        const door=(key,end=false)=>{
          const svg=frame(0,key,end).match(/<svg\b.*?<\/svg>/)?.[0];
          assert(svg,"Door missing in "+key);
          return svg;
        };
        const opened=door("opens",true);
        assert.equal(door("close",true),door("opens"));
        assert.notEqual(door("opens"),opened);
        for(const key of ["pause","now","state","stateZh"]){
          assert.equal(door(key),opened);
          assert.equal(door(key,true),opened);
        }
        assert.match(frame(0,"compare",true),/发生的变化.*现在的状态/);
        assert.match(frame(1,"back",true),/data-link="true"/);
        assert.match(frame(1,"pattern",true),/data-link="false".*主语.*系动词.*表语/);
        assert.match(frame(2,"degree"),/data-show="false"/);
        assert.match(frame(2,"very",true),/data-show="true"/);
        assert.match(frame(2,"range",true),/data-range="true"/);
        const scene=checks[3];
        checkLineChoices(renderToStaticMarkup(React.createElement(GuidedQuestion,{scene})),scene.pieces);
      }else if(id==="B06"){
        assert.match(frame(0,"what",true),/地图在米娅手中/);
        assert.match(frame(0,"who",true),/本接过了地图/);
        assert.match(frame(0,"two"),/本接过了地图/);
        assert.match(frame(1,"whole",true),/data-tone="reference">the visitors.*data-tone="focus">a photo of the school/);
        assert.equal(tracks[1].checkpoints[0].resume,tracks[1].checkpoints[1].openAt);
        assert.match(frame(3,"move",true),/data-show="true".*a map.*data-show="true".*to<\/span> Ben/);
        assert.match(frame(3,"toZh",true),/data-tone="focus".*介词短语/);
      }else if(id==="B07"){
        assert.match(frame(0,"back",true),/data-link="true".*data-tone="focus">Mia/);
        assert.match(frame(1,"subject",true),/蓝色的长椅.*data-tone="focus">blue/);
        assert.match(frame(1,"earlier",true),/上色前的长椅.*data-soft="true"/);
        assert.match(frame(1,"paint"),/上色前的长椅.*data-soft="true"/);
        assert.match(frame(1,"paint",true),/蓝色的长椅.*data-soft="false"/);
        assert.match(frame(1,"paintZh",true),/data-link="true".*the bench.*data-tone="focus">blue/);
        assert.match(frame(2,"samZh",true),/data-link="true".*data-tone="focus">a real hero/);
      }else if(id==="B08"){
        for(const key of ["cup","cupZh","scene"]){
          assert.match(frame(1,key,true),/厨房和杯子.*translate\(87 114/);
        }
        assert.match(frame(1,"shelf",true),/杯子放在厨房的架子上.*data-tone="focus">on the shelf/);
        assert.match(frame(2,"alone",true),/data-soft="true"/);
        assert.match(frame(2,"detail",true),/data-soft="false".*data-tone="focus">by the gate/);
      }else if(id==="B10"){
        assert.match(frame(2,"add"),/桌上有一本书/);
        assert.match(frame(2,"add",true),/桌上有两本书/);
        assert.match(frame(2,"head",true),/data-active="true">box/);
        assert.match(frame(2,"single",true),/data-tone="focus">is/);
        assert.match(frame(2,"be"),/There ___ two bags/);
        assert.doesNotMatch(frame(3,"pick"),/花园里的两只小狗/);
        assert.match(frame(3,"dogsZh"),/花园里的两只小狗/);
        assert.match(frame(4,"find",true),/那本书在哪儿？.*aria-hidden="true">The book is/);
        assert.match(frame(4,"known"),/那本书在哪儿？.*aria-hidden="false">The book is/);
      }
    }
    assert(course.summary.every(note=>note.heading&&note.rule));
    if(id==="A07"){
      assert.deepEqual(l.questions.map(q=>q[2][q[3]]),["连接状态","@2","表达动作","@2","第二句"]);
      assert.deepEqual(Object.values(checks).map(q=>q.answer),["Mia is running.","@2","@0","I have a camera.","Ben has made soup."]);
      const frame=(cue,offset)=>renderToStaticMarkup(React.createElement(Board,{phase:4,time:tracks[4].cues.find(c=>c.id===cue).at+offset}));
      assert.doesNotMatch(frame("soupPick",1),/data-focus="true"|data-pair="true"/);
      assert.match(frame("soupWhy",3.6),/made · 过去分词/);
      assert.match(frame("soupWhy",6.2),/data-pair="true"/);
      assert.match(frame("happyWhy",6.5),/系动词 · 连接状态/);
      assert.match(frame("method",11),/助动词 · 帮助表达完成/);
      assert.equal(checks[2].sentence,checks[3].sentence);
      const [a,b]=tracks[2].checkpoints;
      assert(a.continues&&!b.continues&&a.resume===b.openAt);
      for(const [phase,t] of tracks.entries())for(const {step} of t.checkpoints){
        const input=renderToStaticMarkup(course.presentation.questionInput(phase,step,"",()=>{},false));
        assert(!input.includes("undefined"));
        if(step===2||step===3){
          assert.match(input,/Do（第 1 个词）/);
          assert.match(input,/do（第 3 个词）/);
          assert.equal(input.includes('data-retained="true"'),step===3);
          assert.equal(input.includes('aria-pressed="true"'),step===3);
        }
        for(const value of Object.keys(checks[step].wordHints??{}))assert(sceneOptions(checks[step]).includes(value));
      }
    }else if(id==="A06"){
      const binary=Object.values(checks).filter(s=>s.pieces?.length===2);
      assert.equal(new Set(binary.map(c=>c.pieces.indexOf(c.answer))).size,2);
      assert.deepEqual(l.questions.map(q=>q[2][q[3]]),["write","writing","written","还不能确定","过去分词","be","carried","planning"]);
      const frame=(phase,name)=>renderToStaticMarkup(React.createElement(Board,{phase,time:tracks[phase].cues.find(c=>c.id===name).at}));
      assert.match(frame(5,"present"),/am · is · are/);
      assert.doesNotMatch(frame(6,"recallPast"),/data-target="true"|Mia took/);
      assert.match(frame(6,"whyCount"),/has taken/);
      assert.match(frame(6,"close"),/is taking/);
      const input=renderToStaticMarkup(course.presentation.questionInput(3,3,"",()=>{},false));
      assert.match(input,/play，原形/);
      const ref=renderToStaticMarkup(React.createElement(course.practice.Reference));
      assert.match(ref,/written/);
      assert.doesNotMatch(ref,/data-target="true"/);
    }else if(id==="A05"){
      assert.deepEqual(Object.values(checks).map(q=>q.answer),["photo","@1","@3","ball"]);
      for(const scene of Object.values(checks)){
        const options=sceneOptions(scene);
        assert.equal(new Set(options).size,options.length);
        for(const key of Object.keys(scene.wordHints??{}))assert(options.includes(key));
      }
      const frame=(phase,name)=>renderToStaticMarkup(React.createElement(Board,{phase,time:tracks[phase].cues.find(c=>c.id===name).at}));
      assert(frame(0,"small").includes('data-small="true"'));
      assert(frame(0,"city").includes('data-visible="true"'));
      for(const key of ["photo","school"]){
        assert(frame(1,key).includes('data-focus="none"'));
        assert(frame(1,key+"Zh").includes('data-focus="'+key+'"'));
      }
      assert(renderToStaticMarkup(course.presentation.questionFrame(1,React.createElement("button",null,"photo"))).includes('data-focus="none"'));
      assert.deepEqual(checks[3].selection.scope,[2,6]);
      assert.deepEqual(course.practice.selection[3].scope,[2,5]);
      assert.deepEqual(l.questions.map(([,sentence,options,index],i)=>{
        const task=course.practice.selection[i];
        return task?wordTask(sentence,task).label(options[index]).split("（")[0]:options[index];
      }),["bags","picture","boat","box","bus"]);
    }else if(id==="A04"){
      const opening=key=>renderToStaticMarkup(React.createElement(Board,{phase:0,time:tracks[0].cues.find(c=>c.id===key).at}));
      assert(opening("intro").includes('aria-label="一张桌子"'));
      assert(opening("on").includes('aria-label="钥匙在桌面上"'));
      assert(opening("under").includes('aria-label="钥匙在桌子下面"'));
      assert(opening("name").includes('data-focus="object"'));
      assert(opening("group").includes('data-focus="phrase"'));
      assert(opening("reread").includes('data-focus=""'));
      const role=(key,offset)=>renderToStaticMarkup(React.createElement(Board,{phase:2,time:tracks[2].cues.find(c=>c.id===key).at+offset}));
      assert(!role("heRole",0).includes("主语 · 主格"));
      assert.match(role("heRole",8),/主语 · 主格/);
      assert.match(role("himRole",5),/介词的宾语 · 宾格/);
      assert(!role("meRole",4).includes("主语 · 主格"));
      assert.doesNotMatch(role("sheRole",3),/her|→/);
      assert.match(role("herCheck",5),/she → her/);
      assert.match(role("herCheck",7),/with her<\/span>/);
      assert.equal(checks[4].answer,"her");
      assert.match(checks[4].wordHints.she,/宾格/);
      assert.equal(checks[5].answer,"@2-3");
      const bag=wordTask(checks[1].sentence,checks[1].selection);
      assert.deepEqual(bag.locate(checks[1].answer),checks[2].selection.extend);
      assert.equal(checks[1].sentence,checks[2].sentence);
      assert.equal(checks[2].answer,"@3");
      const expected=["on","my red bag","on the old wall","her","after lunch"];
      for(const [i,[,sentence,options,index,,,kind]] of l.questions.entries()){
        const task=course.practice.selection[i],answer=options[index];
        assert.equal(task?wordTask(sentence,task).label(answer).split("（")[0]:answer,expected[i]);
        if(task)assert.equal(kind,"span");
      }
    }else if(fourth.includes(id)){
      const answers=l.questions.map(q=>q[2][q[3]]);
      // Seek directly to a spoken beat. No animation or previous frame should
      // be required to understand the paused board.
      const frame=(phase,cue,offset)=>{
        const track=tracks[phase];
        const start=track.cues.find(c=>c.id===cue).at;
        const at=start+offset;
        assert.equal(track.cues.findLast(c=>c.at<=at).id,cue);
        return renderToStaticMarkup(React.createElement(Board,{phase,time:at,playing:false}));
      };
      if(id==="T01"){
        assert.equal(checks[1].sentence,"Ben is waiting outside.");
        assert.equal(checks[1].answer,"@1-2");
        assert.doesNotMatch(checks[1].prompt,/两个词/);
        assert.doesNotMatch(frame(1,"map",8),/you · we/);
        assert.match(checks[2].hint,/You ___ ready/);
        assert.deepEqual(answers,["@2-3","am","are / drawing","writing","Two dogs are running.","她这段时间在学西班牙语"]);
        assert.equal(l.questions[4][6],"order");
        assert.deepEqual(l.questions[4][2],selections("order","",l.questions[4][7]));
        const input=renderToStaticMarkup(course.presentation.questionInput(2,3,"",()=>{},false));
        assert.match(input,/确认拼写/);
        assert.doesNotMatch(input,/sitting/i);
        assert.equal(course.presentation.questionInput(1,2,"",()=>{},false),null);
        assert.match(frame(3,"novel",1),/摊开的小说/);
        assert.match(frame(3,"novel",4.7),/合上的小说/);
        assert.match(frame(2,"drop",3.5),/data-cut="true" data-hidden="false"/);
        assert.match(frame(2,"drop",5),/data-visible="true"/);
      }else if(id==="T02"){
        assert.deepEqual(answers,["Leo walks home.","are running","We are staying with our grandparents.","has / is having","know"]);
        const repeated=frame(1,"limit",4.1),week=frame(1,"limit",7.5);
        const dots=html=>html.match(/<circle [^>]+>/g);
        assert.equal(dots(repeated).length,7);
        assert.deepEqual(dots(week),dots(repeated),"A change of scope cannot erase any ride");
        assert.match(repeated,/data-tone="focus">every day/);
        assert.match(week,/data-tone="focus">this week/);
        const tail=frame(0,"simple",4);
        assert.match(tail,/data-current="true">s</);
        assert.doesNotMatch(tail,/data-tone="focus"/);
      }else{
        const expected={
          T03:[["were","played","planned","went"],["were","was","waited","moved / carried","stopped","left"]],
          T04:[["Were","Did","go","didn’t leave"],["Were","Did / leave","didn’t call","weren’t","Yes, I did.","Were they busy yesterday?"]],
          D01:[["九点","两种都有可能","stops"],["opens","去年的日常安排","arrived","这句话没有说","stopped / stops"]],
          T05:[["were","不能确定","看不出谁先开始"],["was waiting","were / running","@5-6","started","两件事有一段时间同时在做"]],
          D02:[["可以同时成立","信息不够","Anna wrote a letter."],["不能确定","We made a poster.","He was cooking when I came in.","他跑了十分钟"]],
          T06:[["carry","are","第二种"],["answer","is / learn","We are going to cook together.","杯子正在摇晃","win","We decided yesterday."]],
          D06:[["还不能确定","第一句也可以"],["The show starts at seven.","我约好了周五看牙","I’ll get you some water.","我俩已经确认了时间和地点"]]
        };
        assert.deepEqual(Object.values(checks).map(c=>c.answer),expected[id][0],id);
        assert.deepEqual(answers,expected[id][1],id);
        for(const scene of Object.values(checks)){
          const options=sceneOptions(scene);
          for(const value of Object.keys(scene.wordHints??{}))assert(options.includes(value)&&scene.answer!==value);
        }
        if(id==="T03"){
          assert.doesNotMatch(checks[3].prompt,/符合|双写/);
          assert.match(frame(2,"planSound",0),/plan/);
          const lookup=tracks[3];
          assert.equal(lookup.checkpoints[0].review,lookup.cues.find(c=>c.id==="bus").at);
          const entry=renderToStaticMarkup(course.presentation.questionInput(2,3,"",()=>{},false));
          assert.match(entry,/写出 plan 的正确形式/);
          assert.doesNotMatch(entry,/planned/i);
          assert.match(renderToStaticMarkup(course.presentation.questionInput(3,4,"",()=>{},false)),/过去式.*过去分词.*>go<.*>went<.*>gone</);
        }
        if(id==="T04"){
          const [start,finish]=tracks[1].checkpoints;
          assert(start.continues&&start.resume===finish.openAt);
          assert.doesNotMatch(phases[1],/Did|还原/i);
          assert.equal(checks[2].sentence,"She went to the park.\n___ she ___ to the park?");
          assert.equal(checks[2].sentence.replace("___",checks[2].answer),checks[3].sentence);
          assert.notEqual(checks[2].wordHints.Was,checks[2].wordHints.Does);
          assert.match(frame(1,"parkZh",3.4),/data-tone="focus">Did/);
          assert.match(frame(1,"parkZh",5),/data-tone="reference">went.*data-tone="focus">go/);
          assert.equal(start.review,tracks[1].cues.find(c=>c.id==="help").at);
          assert.equal(finish.review,tracks[1].cues.find(c=>c.id==="did").at);
          assert.match(frame(0,"front",7),/aria-label="Was she late/);
        }
        if(id==="D01"){
          const dots=html=>html.match(/<circle [^>]+>/g);
          assert.equal(dots(frame(0,"repeat",9)).length,7);
          assert.deepEqual(dots(frame(0,"repeat",9)),dots(frame(0,"window",7)));
          assert.equal(tracks[2].checkpoints.length,0);
          assert.match(frame(2,"linked",5.2),/Friday.*data-tone="focus">opened/);
          assert.match(frame(3,"sum",13),/Friday.*opened/);
        }
        if(id==="T05"){
          assert.match(frame(0,"shift",4),/摊开的小说.*data-out="true"/);
          assert.match(frame(1,"scene",5),/电话响的一刻，读书的动作正在进行/);
          assert.match(frame(2,"reverse",1.67),/--arc:1;--travel:0.5/);
          assert.match(frame(2,"reversed",.1),/data-reverse="true"/);
        }
        if(id==="D02")assert.match(frame(1,"paths",7),/5 km.*3 km/);
        if(id==="T06"){
          assert.match(frame(2,"cloud",.1),/乌云正飘来/);
          assert.doesNotMatch(frame(2,"seen",2),/转述打算|根据迹象预测/);
          assert.match(frame(2,"reason",1),/根据迹象预测/);
          assert.match(frame(2,"reason",5),/转述打算/);
        }
        if(id==="D06"){
          assert.equal(checks[1].sentence,"We’re meeting at eight.");
          assert.equal(tracks[1].checkpoints.length,0);
          assert.match(frame(0,"compare",6),/08:00.*09:00/);
        }
      }
      for(const [i,[,sentence,options,correct]] of l.questions.entries()){
        assert.equal(options.filter(x=>x===options[correct]).length,1);
        assert(!/___|@\d/.test(source.solutions[i][0].text));
        if(course.practice.pairs?.[i])assert.equal(sentence.split("___").length,3);
      }
    }else if(fifth.includes(id)||sixth.includes(id)||additions[id]){
      const expected={
        ...Object.fromEntries(addedIds.map(k=>[k,additions[k].slice(1)])),
        C01:[["pears","rice","glasses"],["books","rice","玻璃这种材料","papers","paper"]],
        R01:[["dishes","babies","不止一只","children"],["computers","brushes","cities","keys","children","一只"]],
        R02:[["bottles","slices","再来一片"],["bottles","two slices","pieces / advice","We need three glasses of milk.","再来两杯茶"]],
        C02:[["a pen","an","a","a"],["a notebook","an","a","an","a"]],
        C03:[["The","Please open the window.","The water","第一句"],["The","the","Birds","the soup","Music","猫一般需要躲藏的地方"]],
        C04:[["many","many bottles","many"],["many","much","many / cups","a lot of","much","We have a lot of boxes."]],
        C05:[["a few","little","没问题，第一句只说还有几个"],["a few","Few","a little","little","我有几张票"]],
        C06:[["boy’s","the boys’ tent","men’s"],["Ben’s","teachers’","一个男孩的几本书","women’s","box","What is the name of the book?"]],
        R03:[["只拿第三个包","12th","second"],["four","the second","23rd","13th","fifth","six"]],
        R04:[["two thirds","three five","@5"],["three fifths","quarter","zero point four two","sixty percent","书","还不能确定"]],
        R05:[["He helps her.","me","them"],["She","her","us","him","Please wait for me.","They / me"]],
        R06:[["your","@1-2","ours"],["my","yours","her","their / theirs","Yes, it’s mine.","his"]],
        R07:[["右边","these","远处的两个"],["This","That","These / are","Those trees are tall.","these"]],
        R08:[["请你喝点果汁","anyone","三个里随便挑一个"],["any","给你倒咖啡","Someone","anything","哪个座位都可以","Anyone"]],
        R09:[["child","Each","三位都选"],["team","Each","one","一组也没有","两间都开着","teams / are"]],
        R10:[["两支","一支","都不能用"],["两支","挑其中任意一张","零个","road","Neither / clock"]],
        R11:[["the other","其余两枚","Other"],["another","The other","三本","other","Others","the others"]],
        C09:[["hat","ones","it"],["the red coat","ones","I want the one by the window.","it","从盒里借一支，哪支都行"]],
        C10:[["her","yourselves","强调本亲自做的"],["herself","myself","yourself","themselves","安娜亲自动手"]],
        R12:[["两人互画对方","They help each other."],["each other","themselves","杰克也给安娜打了电话","They trust one another.","The neighbors help each other."]],
        R13:[["It’s seven o’clock.","刚才那只包"],["你的手机","占主语位置，说明时间","It","到海滩有五公里","It is three kilometers to the school."]]
      };
      assert.deepEqual(Object.values(checks).map(s=>s.answer??s.kind),expected[id][0]);
      assert.deepEqual(l.questions.map(q=>q[2][q[3]]),expected[id][1]);
      for(const [step,scene] of Object.entries(checks)){
        if(isReadingStep(scene))continue;
        const options=sceneOptions(scene);
        if(scene.pieces?.length===1){
          const phase=tracks.findIndex(t=>t.checkpoints.some(stop=>stop.step===Number(step)));
          const html=renderToStaticMarkup(course.presentation.questionInput(phase,Number(step),"",()=>{},false));
          assert.match(html,/<input/);
          assert(!html.includes(scene.answer));
          for(const v of Object.keys(scene.wordHints??{}))assert(/^[a-z]+$/.test(v)&&v!==scene.answer);
        }else for(const v of Object.keys(scene.wordHints??{}))assert(options.includes(v)&&v!==scene.answer);
      }
      for(const [i,[,sentence,options,correct,,,kind,pieces]] of l.questions.entries()){
        assert.equal(options.filter(x=>x===options[correct]).length,1);
        assert(!/___|@\d|[一-龥]/.test(source.solutions[i][0].text));
        if(course.practice.pairs?.[i])assert.equal(sentence.split("___").length,3);
        if(kind==="order")assert.deepEqual(options,selections("order","",pieces));
      }
      const frame=(phase,cue,offset=0)=>{
        const track=tracks[phase];
        const time=track.cues.find(c=>c.id===cue).at+offset;
        assert.equal(track.cues.findLast(c=>c.at<=time).id,cue);
        return renderToStaticMarkup(React.createElement(Board,{phase,time,playing:false}));
      };
      if(sixth.includes(id)||additions[id]){
        const {questionInput,questionFrame}=course.presentation;
        for(const [phase,track] of tracks.entries()){
          for(const stop of track.checkpoints){
            const scene=checks[stop.step];
            if(isReadingStep(scene)){
              const marker=track.cues.findIndex(c=>c.at===stop.openAt);
              assert.equal(track.cues[marker].caption,scene.prompt);
              assert.equal(track.cues[marker+1].at,stop.resume);
              continue;
            }
            const question=renderToStaticMarkup(React.createElement(GuidedQuestion,{
              scene,frame:questionFrame?.bind(null,phase),renderInput:questionInput?.bind(null,phase,stop.step)
            }));
            assert.doesNotMatch(question,/aria-pressed="true"|data-chosen="correct"|data-empty="true"/);
            const marker=track.cues.findIndex(c=>c.at===stop.openAt);
            assert.equal(track.cues[marker].caption,scene.prompt);
            assert.equal(track.cues[marker+1].at,stop.resume);
            const worked=questionInput?.(phase,stop.step,scene.answer,()=>{},true);
            if(worked){
              const html=renderToStaticMarkup(worked);
              assert.match(html,/disabled=""/);
              const count={S05:{1:1},K01:{0:1},S07:{2:1},C08:{0:1},S11:{1:1},Q11:{2:1},R09:{2:3},R10:[2,1,1],R11:{1:2},R12:{1:1},R07:{0:1,2:1}}[id]?.[phase];
              if(count!==undefined)assert.equal((html.match(/aria-pressed="true"/g)??[]).length,count,id+" worked example "+phase);
              if((id==="S05"||id==="S11"||id==="Q11")&&count){
                assert.match(html,/data-close="true" aria-hidden="true"/);
                if(id==="Q11")assert.match(html,/>Don’t<\/span>/);
              }
              if(id==="R10"){
                // The option to choose no pens must not single out "neither".
                assert.match(question,/aria-pressed="false" data-empty="false"[^>]*>一支也不选/);
                assert.match(question,/disabled="">确认选择/);
                assert.doesNotMatch(question,/data-show="true"|data-excluded="true"|data-choice="true"/);
                if(phase===2){
                  assert.match(html,/aria-pressed="true" data-empty="true"/);
                  assert.doesNotMatch(html,/aria-label="(蓝笔|橙笔)" aria-pressed="true"/);
                }
              }
              if(id==="R11"){
                assert.doesNotMatch(question,/button [^>]*aria-label="第[一三]枚"/);
                assert.equal((question.match(/已取/g)??[]).length,2);
                assert.equal((question.match(/aria-pressed="false"/g)??[]).length,2);
              }
              if(id==="R07"&&phase!==1){
                assert.match(question,/data-speaker="right"/);
                assert.match(question,/aria-label="右边的 Ben 在说话"/);
                assert.doesNotMatch(question,/指向[左右]边|data-lit="true"|data-chosen=/);
                assert.match(html,phase===0?/Ben 指向右边/:/Ben 指向左边/);
              }
              if(id==="R12"&&phase===1){
                assert.match(question,/Mia → Mia，Ben → Ben/);
                assert.match(question,/Mia → Ben，Ben → Mia/);
              }
            }
          }
        }
        // Check the meaningful contrast, including a direct seek to the result.
        if(id==="S01"){
          const picked=frame(0,"point");
          assert.match(picked,/蓝包在中间/);
          assert.equal(picked.match(/data-keep="false"/g)?.length,2);
        }
        if(id==="S05"){
          assert.match(frame(0,"smallZh"),/报名 20 人，现有 16 个座位/);
          assert.match(frame(0,"bigZh"),/报名 20 人，现有 20 个座位/);
          assert.match(frame(0,"no"),/报名 22 人，现有 20 个座位/);
          assert.match(frame(1,"start",3),/报名 22 人，现有 22 个座位/);
          const slots=renderToStaticMarkup(questionInput(1,2,"",()=>{},false));
          assert.match(slots,/放在 warm 前面.*放在 warm 后面/);
          assert.doesNotMatch(slots,/在形容词后|在名词前/);
          assert.match(frame(1,"warmZh",3),/warm .*enough/);
        }
        if(id==="K01"){
          assert.doesNotMatch(frame(0,"than"),/aria-label="[^"]*5kg/);
          assert.match(frame(0,"keep"),/aria-label="[^"]*5kg/);
          assert.match(frame(4,"hold"),/蓝线2km，绿线4km，橙线5km/);
          assert.match(frame(1,"contrast",5),/data-hold="true"[^>]*>w、x、y/);
          assert.match(frame(1,"contrast",7),/data-hold="false"[^>]*>w、x、y/);
        }
        if(id==="K02"){
          assert.match(frame(0,"swap"),/蓝包 2 公斤，100 元。橙包 3 公斤，100 元/);
          assert.doesNotMatch(frame(0,"swap"),/data-emphasis="true"/);
          assert.match(checks[3].sentence,/___ bike/);
        }
        if(id==="K04"){
          assert.match(frame(1,"longer"),/红绳长度待求/);
          assert.doesNotMatch(frame(1,"longer"),/6 m|\+ 2 m/);
          assert.match(frame(1,"solve",8),/红绳六米/);
          assert.match(frame(2,"sum",1),/data-difference="true"/);
          assert.match(frame(2,"sum",4),/data-difference="false"/);
          assert.match(frame(2,"sum",7),/data-difference="true"/);
        }
        if(id==="S07"){
          assert.match(frame(0,"atZh"),/不能确定内外/);
          assert.match(frame(1,"toZh"),/路线通向图书馆门口/);
          assert.match(frame(1,"intoZh"),/人在图书馆里面/);
        }
        if(id==="M01"){
          assert.match(frame(0,"turn"),/aria-label="Mia is ready\."/);
          assert.match(frame(0,"ask"),/aria-label="Is Mia ready\?"/);
          assert.match(frame(1,"stillZh"),/aria-label="Will Mia be waiting here\?"/);
        }
        if(id==="M02"){
          assert.match(frame(0,"who"),/>主语<\/span>/);
          assert.match(frame(1,"otherZh"),/>Ben\.<\/div>/);
          assert.match(frame(1,"contrast",4.6),/aria-hidden="false" lang="zh">宾语/);
        }
        if(id==="Q11"){
          assert.deepEqual(tracks.map(t=>t.checkpoints.length),[0,1,1,0]);
          assert.match(frame(0,"signZh",5),/指示牌提醒你.*data-tone="focus">Enter/);
        }
        if(id==="Q09"){
          assert.doesNotMatch(checks[3].sentence+checks[3].prompt+checks[3].pieces,/周五|Friday/);
          assert.match(frame(1,"clarify"),/待确认/);
          assert.match(frame(1,"nineZh"),/data-filled="true".*9:00/);
          assert.match(frame(1,"satZh"),/安排值班.*周六/);
          assert.match(frame(1,"yesZh"),/统计人数.*人数加一/);
          assert.match(frame(3,"sum",2),/订票 · 需要车次/);
          assert.match(frame(3,"sum",5),/只统计人数/);
        }
        if(id==="Q12"){
          assert.doesNotMatch(phases[2],/how/i);
          assert.equal(checks[1].listening.mutedReview,"one");
          assert.doesNotMatch(checks[1].prompt,/元音|辅音/);
          const sound=tracks[0].cues.find(c=>c.id==="sound");
          assert.equal(tracks[0].checkpoints[0].review,sound.at);
          const old=muted=>renderToStaticMarkup(React.createElement(GuidedQuestion,{scene:checks[1],muted}));
          assert.match(old(true),/What ___ old bridge!.*<details[^>]* open="".*oʊ/);
          assert.match(old(false),/重听单词/);
          assert.notEqual(checks[1].wordHints.a,checks[1].wordHints["不加冠词"]);
          assert.match(frame(0,"soundRule",1.8),/data-tone="focus">old/);
          assert.match(frame(0,"soundRule",3.4),/data-tone="focus">an/);
          assert.match(frame(0,"islandZh"),/湖中有一座小岛/);
          assert.match(frame(1,"skyZh"),/晴朗的天空/);
        }
        if(id==="Q13"){
          assert.match(frame(0,"here",6),/aria-hidden="false" lang="zh">撇号/);
          assert.match(frame(1,"has"),/> has<\/span>/);
          assert.match(frame(2,"reply"),/aria-hidden="true" style="grid-template-columns:0fr"><span[^>]*> at the gate/);
        }
        if(id==="S10"){
          assert.equal(checks[3].remove,true);
          assert.match(frame(2,"arrival"),/arrived at/);
        }
        if(id==="S11"){
          assert.match(frame(0,"after"),/Turn on the microphone/);
          assert.match(frame(0,"define"),/Turn the microphone on/);
          assert.match(frame(1,"rule"),/代词放中间/);
          assert.doesNotMatch(phases[1]+phases[2],/中间|后面|不可拆/);
          assert.doesNotMatch(frame(2,"catsZh",2),/不能拆开/);
          assert.match(frame(2,"catsZh",2),/data-tone="focus">after.*介词/);
          assert.match(frame(2,"keepZh",2),/data-tone="focus">look after.*不能拆开/);
          assert.match(frame(2,"contrast",1),/Turn .*data-tone="focus">them/);
          assert.match(frame(2,"contrast",3),/look after.*data-tone="focus">them.*Turn/);
        }
        if(id==="S12"){
          assert.match(frame(2,"wasZh"),/之前未知/);
          assert.match(frame(2,"gotZh"),/原来有声音/);
        }
        if(id==="D09"){
          assert.match(frame(1,"pair"),/The box of cables is missing/);
          assert.match(frame(1,"boxes"),/The boxes of cables are missing/);
          assert.match(frame(1,"why"),/The cables in the box are missing/);
          assert.match(frame(2,"try"),/米娅检查三盏灯/);
          assert.match(frame(2,"tryZh",4),/米娅检查一盏灯/);
          assert.match(frame(2,"duty",3.2),/两位同学检查一盏灯/);
          const recall=renderToStaticMarkup(questionInput(2,3,"",()=>{},false));
          assert.match(recall,/看原形.*Two students.*<input.*one light every day/);
          assert.doesNotMatch(recall,/aria-label="[^"]*check/);
          assert.match(frame(2,"resultZh",6),/aria-label="Two students check one light every day\.".*data-emphasis="true">students.*data-emphasis="true"/);
          assert.match(frame(2,"resultZh",7),/data-emphasis="true".*check<\/span>/);
        }
        if(id==="S13"){
          assert.match(frame(2,"unit"),/一支乐队/);
          assert.match(frame(2,"members"),/乐队里的三位成员/);
        }
        if(id==="S06"){
          const task=renderToStaticMarkup(React.createElement(GuidedQuestion,{scene:checks[2]}));
          assert.match(task,/send the list by six.*stay here until six.*17:30.*发完名单后离开/);
          assert.doesNotMatch(task,/差半小时|提前办完/);
          assert.match(frame(2,"sent",3),/17:30 发出名单/);
          assert.match(frame(2,"done",4.2),/17:30 离开.*差半小时/);
          assert.match(frame(0,"hourZh"),/五月十二日十点/);
        }
        if(id==="C07"){
          assert.match(frame(1,"place"),/厂房很小/);
          assert.match(frame(1,"product"),/汽车很小/);
        }
        if(id==="S09"){
          assert.deepEqual(tracks.map(t=>t.checkpoints.length),[0,1,1,0]);
          const ids=tracks[2].cues.map(c=>c.id);
          assert(ids.indexOf("reasonZh")<ids.indexOf("answer")&&ids.indexOf("answerZh")<ids.indexOf("reasonTry"));
        }
        if(id==="B09"){
          assert.match(frame(2,"laughShort"),/data-fold="true"/);
          assert.match(frame(2,"laugh"),/data-fold="false"/);
          assert.match(frame(2,"laughShort"),/in the room near the stairs/);
          assert.match(frame(0,"short"),/data-fold="true"/);
          assert.match(frame(0,"back",3.6),/data-fold="false"/);
          assert.match(frame(0,"back",3.6),/The box of maps is missing/);
          assert.match(frame(2,"s"),/data-fold="true"/);
        }
        if(id==="R05"){
          assert.match(frame(0,"turn",.6),/Mia → Ben/);
          assert.match(frame(0,"turn",5),/Ben → Mia/);
          assert.match(frame(1,"first"),/data-speaker="right".*Ben → Mia/);
          assert.match(frame(1,"flip",3),/data-speaker="left".*Ben → Mia/);
        }
        if(id==="R07"){
          const first=tracks[0];
          const [stop]=first.checkpoints;
          for(const beat of first.beats.filter(t=>t>=stop.review&&t<stop.resume)){
            const picture=renderToStaticMarkup(React.createElement(Board,{phase:0,time:beat,playing:false}));
            assert.doesNotMatch(picture,/指向[左右]边|data-lit="true"|自己身边|很轻/i);
            const cue=first.cues.findLast(c=>c.at<=beat);
            assert.doesNotMatch(cue.lines.join(" "),/light|heavy/i);
          }
          assert.match(frame(0,"ben"),/data-speaker="right"/);
          assert.match(frame(0,"stable",2.34),/Mia 指向右边/);
          assert.match(frame(0,"stable",4),/Ben 指向右边/);
        }
        if(id==="R10"){
          for(const phase of [1,2]){
            const t=tracks[phase];
            const before=t.cues.filter(c=>c.at<t.checkpoints[0].openAt);
            assert(before.length);
            assert(!before.some(c=>/\bpens?\b|蓝笔|橙笔|一支笔|两支笔/i.test(c.caption+c.lines.join(" "))));
          }
          assert.match(frame(1,"eitherZh",1.45),/左边的笔袋可以选/);
          assert.match(frame(1,"eitherZh",2.81),/右边的笔袋可以选/);
          assert.equal(frame(2,"neitherZh",1.64).match(/钥匙不合适/g)?.length,2);
          assert.doesNotMatch(frame(2,"neither"),/data-show="true"/);
          assert.match(frame(1,"choice",2.07),/蓝笔已装入笔袋/);
          assert.doesNotMatch(frame(1,"choice",2.07),/橙笔已装入笔袋/);
          assert.match(frame(1,"choice",3.61),/橙笔已装入笔袋/);
          assert.doesNotMatch(frame(1,"choice",3.61),/蓝笔已装入笔袋/);
          assert.match(frame(2,"test",3.5),/蓝笔写不出字/);
          assert.doesNotMatch(frame(2,"test",3.5),/橙笔写不出字/);
          assert.match(frame(2,"test",5.9),/蓝笔写不出字.*橙笔写不出字/);
        }
        if(id==="R12"){
          assert.match(frame(0,"firstZh",4),/Mia → Ben，拍照/);
          assert.match(frame(0,"secondZh",4),/Mia → Ben，Ben → Mia/);
          assert.match(frame(1,"selves"),/Mia → Mia，Ben → Ben/);
          assert.deepEqual(tracks.map(t=>t.checkpoints.length),[0,1,1,0]);
          assert.doesNotMatch(frame(0,"firstZh",1.7),/Mia → Ben/);
          assert.doesNotMatch(frame(0,"secondZh",1.24),/Ben → Mia/);
          assert.doesNotMatch(frame(1,"compare",8.3),/ → |data-tone="focus"/);
          assert.doesNotMatch(frame(1,"drew"),/ → /);
          const arrows=tracks[1].cues.find(c=>c.id==="drewZh");
          const stops=tracks[1].beats.filter(t=>t>arrows.at).map(t=>frame(1,"drewZh",t-arrows.at));
          assert.match(stops[0],/Mia → Ben，画画/);
          assert.match(stops[1],/Mia → Ben，Ben → Mia，画画/);
          for(const html of stops)assert.doesNotMatch(html,/stroke-dashoffset="(?!0")/);
        }
        if(id==="C10"){
          assert.match(frame(0,"answer",1.6),/Anna → Mia/);
          assert.doesNotMatch(frame(0,"answer",1.6),/Anna → Anna/);
          assert.match(frame(0,"again"),/Anna → Anna/);
          assert.doesNotMatch(frame(0,"again"),/Anna → Mia/);
        }
        if(id==="R13"){
          assert.equal(tracks[2].checkpoints.length,0);
          assert.doesNotMatch(frame(2,"km"),/___/);
          assert.match(frame(0,"subject",9),/虚主语/);
          assert.match(frame(2,"far"),/这里到车站/);
          assert.match(frame(2,"park"),/这里到公园/);
        }
      }
      if(id==="R01"){
        for(const [phase,step] of [[1,2],[3,4]]){
          const input=renderToStaticMarkup(course.presentation.questionInput(phase,step,"",()=>{},false));
          assert.match(input,/确认拼写/);
          assert(!input.includes(checks[step].answer));
        }
      }
      if(id==="C02"){
        for(const [step,cue] of [[2,"hour"],[3,"university"]]){
          const scene=checks[step];
          assert.equal(scene.listening.word,cue);
          const html=muted=>renderToStaticMarkup(React.createElement(GuidedQuestion,{scene,muted}));
          assert(!frame(1,cue).toLowerCase().includes(cue));
          assert(!html(false).toLowerCase().includes(cue));
          assert.match(html(false),/重听单词/);
          assert.match(html(true),/<details [^>]*open=""/);
          assert(html(true).includes(scene.listening.cue));
        }
      }
      if(id==="C03"){
        assert.match(checks[4].sentence,/A child needs sleep\.\nA child is waiting outside\./);
      }
      if(id==="C04"){
        const before=tracks[1].cues.filter(c=>c.at<=tracks[1].checkpoints[0].openAt);
        assert(!before.some(c=>c.lines.join(" ").includes("bottles")));
        assert.doesNotMatch(frame(1,"milkZh",6),/bottles/);
        assert.match(frame(1,"quantity",0),/many bottles of milk/);
      }
      if(id==="C05"){
        assert.equal(frame(0,"some").match(/<svg.*?<\/svg>/)?.[0],frame(0,"few").match(/<svg.*?<\/svg>/)?.[0]);
        assert.match(frame(2,"bound",4),/还不够十个/);
      }
      if(id==="C06"){
        assert.deepEqual(checks[2].pieces,["the boy’s tent","the boys’ tent"]);
        assert.match(frame(2,"coatsLine"),/men/);
        assert.match(frame(1,"change",5),/两个女孩，一个包/);
        assert.match(frame(1,"bags",5),/一个女孩，两个包/);
      }
      if(id==="R03"){
        assert.doesNotMatch(frame(0,"third",1),/指出第/);
        assert.match(frame(0,"place",1),/指出第3个/);
        assert.doesNotMatch(frame(1,"teens",6),/12(?:<[^>]+>)*th/);
        assert.match(frame(1,"rowZh",1),/12.*th/);
        assert.doesNotMatch(frame(0,"choose"),/指出第/);
        assert.match(frame(1,"notice",6),/data-hold="true">\s*→\s*fi/);
        assert.match(frame(1,"fifth",2.4),/data-out="true".*ve.*data-visible="false".*th/);
        assert.match(frame(1,"fifth",4),/data-visible="true".*th/);
      }
      if(id==="R04"){
        assert.match(frame(0,"one"),/4 等份，标出其中 1 份/);
        assert.match(frame(0,"away"),/4 等份，标出其中 1 份/);
        assert.match(frame(0,"away",2),/4 等份，标出其中 3 份/);
        assert.match(frame(0,"three"),/4 等份，标出其中 3 份/);
        assert.match(frame(0,"usual"),/一整个蛋糕/);
        assert.match(frame(0,"usual",4),/3 等份，标出其中 1 份/);
        assert.match(frame(2,"diff",8),/左边每组两个，右边每组三个/);
        assert.doesNotMatch(frame(2,"whole"),/每组/);
        assert.equal(checks[3].answer,"@5");
        assert.equal(checks[3].selection.linkFrom,2);
        assert.match(checks[3].sentence,/50% of the drinks and 20% of the cakes/);
      }
    }else if(["A08","Q07","Q08",...third].includes(id)){
      const expected={
        B02:["@2-3","play","@6-7"],
        B03:["第一句","方式","@0-5"],
        B04:["A goal ends the game.","@2-4","介词的宾语"],
        B05:["@3","@2-4","The soup tastes great."],
        B06:["@2-3","@4-8","@2","I give Leo a pen."],
        B07:["@2","@4","@3-5","They make Mia captain."],
        B08:["@7-9","补充玩的地点"],
        B10:["The umbrella is by the door.","are","@2-4"],
        A08:["@1","@2","@2","仍然承担时态"],
        Q07:["@1","睡在哪儿","@2","in the red coat"],
        Q08:["@4","my desk","@2","第二句"],
      };
      assert.deepEqual(Object.values(checks).map(c=>c.answer),expected[id]);
      if(id==="A08"){
        assert.equal(checks[1].sentence,"Mia is running.");
        assert(!tracks[0].cues.filter(c=>c.at<=tracks[0].checkpoints[0].openAt).some(c=>c.lines.join(" ").includes(" are ")));
        assert.match(renderToStaticMarkup(course.presentation.questionFrame(0,null)),/两个人在跑步.*Mia → They/);
      }
      if(id==="Q08")assert.doesNotMatch(checks[1].prompt,/后面|最后/);
      if(id==="B03")assert.equal(checks[1].sentence,"The bell rings.\nBen rings the bell.");
      if(id==="B04"||id==="B07"){
        const phase=id==="B04"?3:0;
        const frame=(name,elapsed)=>renderToStaticMarkup(React.createElement(Board,{phase,time:tracks[phase].cues.find(c=>c.id===name).at+elapsed}));
        assert.doesNotMatch(frame(id==="B04"?"bus":"friendsRead",0),/data-link="true"/);
        assert.match(frame(id==="B04"?"busWhy":"why",6),/data-link="true"/);
        if(id==="B07")assert.equal(checks[1].sentence,"Sam makes Lily happy.");
      }
      for(const scene of Object.values(checks)){
        const options=sceneOptions(scene);
        for(const value of Object.keys(scene.wordHints??{}))assert(options.includes(value)&&scene.answer!==value);
      }
      const answers={
        B02:["is washing","cook","are 与 are building","is talking","love"],
        B03:["arrives","时间","The dog runs","The baby smiles.","The man in black is sleeping"],
        B04:["the window","介词的宾语","The driver stops the bus.","动词的直接宾语","a long story"],
        B05:["tastes","very bright","直接宾语","The dog smells bad.","表语"],
        B06:["her friend","a picture of the moon","his mother","They make Leo a hat.","Anna gives Ben the key."],
        B07:["Ben","They paint the gate red.","warm","a great teacher","We make Leo a sandwich."],
        B08:["必需成分","附加语","under a chair","in a bowl","回答时重要，语法上是附加语"],
        B10:["a new student","are","is","There is a chair by the window.","The ticket is in my bag."],
        A08:["is","listening","They cooked at home.","限定动词","are"],
        Q07:["girl","状语","状语","opens","with glasses"],
        Q08:["heavy","clean","Leo","宾语补足语","第二句"]
      };
      assert.deepEqual(l.questions.map(([,sentence,options,index],i)=>{
        const task=course.practice.selection[i];
        return task?wordTask(sentence,task).label(options[index]).split("（")[0]:options[index];
      }),answers[id]);
    }else{
      const transfer=checks[id==="A02"?4:3];
      const words=transfer.sentence.replace(/[.]/g,"").split(" ");
      assert.equal(words[transfer.selection.linkFrom],id==="A02"?"very":"it");
      assert.equal(words[Number(transfer.answer.slice(1))],id==="A02"?"quietly":"pencil");
      if(id==="A03")assert(transfer.wordHints["@6"].includes("桌子"));
    }
    for(const [phase,t] of tracks.entries()){
      assert(readFileSync("public"+t.file).length>2000);
      const rows=source.chapters[phase].rows;
      assert.equal(t.cues.length,rows.length);
      for(const [i,cue] of t.cues.entries()){
        assert.equal(cue.id,rows[i].id);
        assert.deepEqual(cue.lines,rows[i].lines);
        assert.equal(cue.caption,rows[i].voice==="Cherry"?rows[i].text:"");
        const html=renderToStaticMarkup(React.createElement(Board,{phase,time:cue.at}));
        assert(!html.includes("undefined")&&!html.includes("___|"),id+" / "+phase+" / "+cue.id);
        assert(!html.includes("~"));
        // Legacy boards also use an empty ~~ as a slot. For multiple
        // muted fragments on one line, verify each rendered reference.
        for(const line of cue.lines){
          const marks=line.split("~").length-1;
          if(marks<=2)assert([0,2].includes(marks));
          else{
            assert.equal(line.match(/~[^~*]+~/g)?.length,marks/2,id+" / "+cue.id);
            assert.equal(html.match(/data-mark="reference"/g)?.length,marks/2,id+" / "+cue.id);
          }
        }
        if(cue.lines.some(line=>line.includes("["))){
          assert.equal(html.match(/data-from="true"/g)?.length,1);
          assert.equal(html.match(/data-to="true"/g)?.length,1);
        }
      }
      for(const stop of t.checkpoints){
        const scene=checks[stop.step];
        assert(stop.review<stop.openAt&&stop.openAt<stop.at&&stop.at<stop.resume&&stop.resume<t.seconds);
        assert(t.beats.includes(stop.resume)&&t.cues.some(c=>c.at===stop.openAt&&c.caption===scene.prompt));
        if(isReadingStep(scene)){
          checkReadingStep(scene);
          assert.equal(typeof course.presentation.Reading,"function");
          assert(!scene.answer&&!scene.pieces,"A reading pause must not grade an open response");
        }else assert.equal(sceneOptions(scene).filter(v=>v===scene.answer).length,1);
        if(scene.speakers)assert.equal(scene.speakers.length,scene.sentence.split("\n").length);
        assert(t.cues.some(c=>c.at===stop.resume&&c.caption!==scene.prompt));
      }
    }
    for(const [i,,step] of course.skills.flatMap(g=>g.topics)){
      const t=tracks[step],cue=t.cues.find(c=>c.id===review[i]);
      assert(cue&&!t.checkpoints.some(c=>c.openAt===cue.at));
      assert.equal(source.solutions[i].at(-1).text,l.questions[i][5]);
      assert(readFileSync("public/grammar/"+course.practice.recording+"/explain-"+(i+1)+".mp3").length>2000);
    }
  }
  if(id==="Q06-v2"){
    const {tracks,checks,Board}=course.presentation;
    const stops=tracks.flatMap(t=>t.checkpoints);
    assert.deepEqual(stops.map(c=>c.step),[1,2,3,4,5,6,7]);
    for(const [phase,t] of tracks.entries()){
      for(const [j,time] of t.beats.entries()){
        assert(time<t.seconds&&(!j||time>t.beats[j-1]));
        const frame=renderToStaticMarkup(React.createElement(Board,{phase,time}));
        assert(!frame.includes("undefined"));
      }
      for(const stop of t.checkpoints){
        assert(stop.review<stop.openAt&&stop.openAt<stop.at&&stop.at<stop.resume);
        assert(t.beats.includes(stop.resume));
        const q=checks[stop.step];
        for(const part of [q,q.followUp].filter(Boolean)){
          assert.equal(sceneOptions(part).filter(v=>v===part.answer).length,1);
        }
        if(q.followUp)assert.equal(q.sentence.replace("___",q.answer),q.followUp.sentence);
      }
    }
    const frame=(phase,id,offset=0)=>{
      const t=tracks[phase],time=t.cues.find(c=>c.id===id).at+offset;
      assert(time<(t.cues.find(c=>c.at>time-offset+.01)?.at??t.seconds));
      return renderToStaticMarkup(React.createElement(Board,{phase,time}))
        .replace(/<p [^>]*aria-hidden="true"[^>]*>.*?<\/p>/gs,"");
    };
    const text=(...args)=>frame(...args).replace(/<[^>]+>/g,"");
    assert(frame(0,"wonder").includes(">Mia</p>"));
    assert(!text(0,"wonder",4).includes("Does Mia like tea?"));
    assert(text(0,"askTea").includes("Does Mia like tea?"));
    assert.equal(text(1,"move").split("Mia").length,2);
    assert(text(1,"move",1).replaceAll(" ","").includes("IsMiaastudent?"));
    assert(text(2,"meaning").includes("Are they friends?"));
    assert(!text(2,"meaning").includes("Do they like music?"));
    assert(text(2,"meaning",6).includes("___ they like music?"));
    assert(!text(2,"echo").includes("Yes, I do."));
    assert(text(2,"echo",4).includes("Yes, I do."));
    assert(!text(3,"does").includes("Does Mia"));
    const visible=(...args)=>frame(...args).replace(/<span [^>]*aria-hidden="true"[^>]*>.*?<\/span>/gs,"").replace(/<[^>]+>/g,"");
    assert(visible(3,"does",3).includes("Does Mia ___ music?"));
    assert(visible(3,"why").includes("Does Mia like music?"));
    assert(visible(3,"why",5).includes("Mia likes music."));
    assert(!frame(3,"why",5).includes("data-cross"));
    assert(frame(3,"why",5).includes('data-ending="true">like'));
    assert.equal(checks[7].answer,"Is Lily free after school?");
    assert(!text(4,"recallDo").includes("Does Lily"));
    assert(visible(4,"verifyDo",8).includes("Does Lily like tennis?"));
    assert(!text(4,"recallShort").includes("Yes, she is."));
    assert(!text(4,"verifyShort").includes("No, she doesn’t."));
    assert(text(4,"verifyNot").includes("No, she doesn’t."));
    assert(frame(4,"method").includes('aria-hidden="true">'));
    assert(!frame(4,"respond").includes('aria-hidden="true">'));

  }
  if(course.basic){
    const {tracks,checks,review}=course.presentation;
    const {Board}=course.presentation;
    const parsed=script(course.basic);
    assert.deepEqual(parsed.chapters.map(c=>c.title),phases.slice(0,-2));
    assert.equal(tracks.length,parsed.chapters.length);
    const seen=new Set();
    for(const [i,t] of tracks.entries()){
      assert(readFileSync("public"+t.file).length>2000);
      assert.equal(t.cues.length,parsed.chapters[i].rows.length);
      for(const [n,c] of t.cues.entries()){
        assert(c.at>(t.cues[n-1]?.at??0)&&c.at<t.seconds);
        assert.deepEqual(c.lines,parsed.chapters[i].rows[n].lines);
        const row=parsed.chapters[i].rows[n];
        assert.equal(c.caption,row.voice==="Cherry"?row.text:"");
      }
      for(const stop of t.checkpoints){
        assert(stop.review<stop.openAt&&stop.openAt<stop.at&&stop.at<stop.resume&&stop.resume<t.seconds);
        const row=parsed.chapters[i].rows[t.cues.findIndex(c=>c.at===stop.openAt)];
        assert.equal(row.stop.step,stop.step);
        // boardTrack shows the answer frame during the short lead-in to its recording.
        assert.equal(t.cues.findLastIndex(c=>c.at<=stop.review),row.stop.review);
        if(["Q01","Q02","Q03","Q04"].includes(course.basic)){
          // Returning to a check should not play another invitation with no way to answer it.
          assert(!t.checkpoints.some(prev=>prev.openAt>=stop.review&&prev.openAt<stop.openAt),
            id+" earlier prompt on replay of "+stop.label);
        }
        assert(!seen.has(stop.step));
        seen.add(stop.step);
        const q=checks[stop.step];
        assert.equal(q.prompt,parsed.checks[stop.step].prompt);
        if(q.prompt!==row.text){
          // The full narration must remain legible across the translation and the question.
          const translation=q.sentence.split("\n")[1];
          assert(translation&&!q.prompt.includes(translation));
          const words=s=>s.replace(/[，。]/gu,"");
          assert(words(row.text).endsWith(words(translation+q.prompt)));
        }
        const choices=sceneOptions(q);
        assert.equal(choices.filter(v=>v===q.answer).length,1,q.sentence);
        for(const wrong of Object.keys(q.wordHints??{})){
          assert(choices.includes(wrong)&&wrong!==q.answer,id+" unexpected feedback for "+wrong);
        }
        // Pausing on the resume point must not leave the old question on screen.
        assert.equal(t.beats.filter(at=>Math.abs(at-stop.resume)<.2).length,1);
        assert(t.beats.includes(stop.resume));
        const frame=renderToStaticMarkup(React.createElement(Board,{phase:i,time:stop.resume}));
        assert(!frame.includes(q.prompt),id+" stale prompt "+stop.label);
        // This comparison revisits stories before identifying the time phrase in c15.
        if(course.basic==="Q03"&&q.answer==="没有宾语"){
          assert(frame.includes("stories")&&!frame.includes(q.answer));
          const time=t.cues.find(c=>c.id==="c15").at+4;
          assert(time>stop.resume&&renderToStaticMarkup(React.createElement(Board,{phase:i,time})).includes(q.answer));
        }else assert(frame.replace(/<[^>]+>/g,"").includes(q.answer)||q.kind!=="choice"||course.basic==="A01",id+" missing answer "+stop.label);
        if(stop.continues){
          const next=t.checkpoints[t.checkpoints.indexOf(stop)+1];
          assert(next&&next.openAt>stop.resume);
          assert.equal(q.sentence.replace("___",q.answer),checks[next.step].sentence);
        }
      }
      for(const [j,time] of t.beats.entries()){
        assert(time<t.seconds&&(!j||time>t.beats[j-1]));
        const board=renderToStaticMarkup(React.createElement(Board,{phase:i,time}));
        assert(board.length&&!board.includes("undefined"));
      }
    }
    assert.equal(seen.size,Object.keys(checks).length);
    if(course.basic==="Q04")assert.notEqual(checks[4].wordHints.wash,checks[4].wordHints.washs);
    const markup=(phase,id,offset=0)=>{
      const time=tracks[phase].cues.find(c=>c.id===id).at+offset;
      return renderToStaticMarkup(React.createElement(Board,{phase,time}));
    };
    const visible=(phase,id,offset=0)=>{
      return markup(phase,id,offset).replace(/<p [^>]*aria-hidden="true"[^>]*>.*?<\/p>/gs,"")
        .replace(/<span [^>]*data-hidden="true"[^>]*>.*?<\/span>/gs,"").replace(/<[^>]+>/g,"");
    };
    if(course.basic==="A01"){
      assert(!visible(2,"c1").includes("I watch birds."));
      assert(visible(2,"c4",5).includes("观察 · 动词"));
      assert(!visible(2,"c15").includes("一次散步 · 名词"));
      assert(visible(2,"c16",6).includes("步行 · 动词"));
      assert(!visible(3,"c4").includes("手表 · 名词"));
    }
    if(course.basic==="Q01"){
      assert.deepEqual(Object.values(checks).map(c=>c.answer),["am","are","is","is","are"]);
      for(const q of Object.values(checks))assert.deepEqual(q.pieces,["am","is","are"]);
      assert.deepEqual(tracks[2].checkpoints.map(c=>c.label),["一个男孩","几个男孩"]);
      assert(!visible(2,"c4",2.5).includes("teachers"));
      assert(!visible(2,"c5").includes("说身份"));
      assert(!visible(2,"c6",1.2).includes("说状态"));
      assert.match(markup(2,"c6",1.8),/aria-hidden="false">说状态/);
      assert.match(markup(2,"c6",1.8),/aria-hidden="true">说身份/);
      assert.match(markup(2,"c6",3.2),/aria-hidden="false">说身份/);
      assert(!visible(2,"c6",3.2).includes("中间这个词"));
      assert.equal((markup(2,"c6",4.8).match(/data-ending="true">They/g)??[]).length,2);
      assert.equal((markup(2,"c6",6.2).match(/data-ending="true">are/g)??[]).length,2);
      assert.match(checks[5].wordHints.is,/boys/);
      assert(!/主语|代词/.test(JSON.stringify([checks,tracks,l.questions])));
      assert(visible(0,"c0").includes("I like tea.")&&!visible(0,"c0").includes("I am Mia."));
      assert(visible(0,"c2",1.5).includes("I like tea.I am Mia."));
      assert(visible(0,"c5").includes("I am Mia.I am tired."));
      assert(!visible(0,"c8").includes("She is tired."));
      assert(visible(0,"c10",3).includes("You are tired."));
      assert(!visible(2,"c10").includes("Mia → she"));
      assert(visible(2,"c12",3).includes("Mia and Leo → they"));
      assert(visible(3,"c6").includes("Mia and Leo … ready."));
      assert(visible(3,"c7").includes("Mia and Leo are ready."));
      assert(!visible(3,"c11").includes("they → are"));
      assert(visible(3,"c13",7).includes("Mia and Leo → they → are"));
    }
    if(course.basic==="Q02"){
      assert.deepEqual(Object.values(checks).map(c=>c.answer),["The dogs","run","plays tennis","is small","is a student"]);
      assert.match(checks[3].wordHints.plays,/动作/);
      assert.match(checks[4].wordHints.is,/找到了动词/);
      assert.match(rangeCorrection(checks[4],"cat is small"),/多圈/);
      assert.match(checks[5].wordHints.is,/身份/);
      assert(!visible(1,"c8").includes("主语"));
      assert(visible(1,"c9",1).includes("Leo主语"));
      assert(!markup(1,"c9",1).includes('data-whole="true"'));
      assert(markup(1,"c11").includes('data-whole="true"'));
      assert(!visible(2,"c13").includes("主语"));
      assert(visible(2,"c14",1.5).includes("We主语")&&!visible(2,"c14",1.5).includes("游泳"));
      assert(visible(2,"c14",3).includes("游泳这个动作")&&!visible(2,"c14",3).includes("完整谓语"));
      assert(visible(2,"c14",7.5).includes("swim完整谓语"));
      assert(visible(2,"c5").includes("Anna主语 is a teacher完整谓语"));
      assert.match(markup(0,"c8"),/data-anchor="true"[^>]*>The/);
      assert.match(markup(0,"c11"),/data-anchor="true"[^>]*>sing/);
      assert(visible(0,"c12").includes("再点原词"));
      assert(!markup(1,"c4").includes('data-whole="true"'));
      assert(!markup(1,"c6").includes('data-whole="true"'));
      assert(markup(1,"c6",2).includes('data-whole="true"'));
      assert.match(markup(2,"c3",2),/data-ending="true">quiet/);
      assert(markup(2,"c3",4).includes('data-whole="true"'));
      assert.equal(visible(3,"c3").split("完整谓语").length-1,1);
    }
    if(course.basic==="Q03"){
      assert.deepEqual(tracks[2].checkpoints.map(c=>checks[c.step].answer),["stories","没有宾语","the door"]);
      assert.match(checks[6].wordHints.door,/小词/);
      assert.match(checks[6].wordHints["open the door"],/谓语/);
      assert(!visible(2,"c17").includes("主语"));
      assert(!visible(2,"c18",1).includes("We主语"));
      assert(visible(2,"c18",2).includes("We主语")&&!visible(2,"c18",2).includes("宾语"));
      assert(!markup(2,"c20").includes(">宾语<"));
      assert(markup(2,"c20",1.5).includes(">宾语<"));
      assert(!visible(0,"c5").includes("宾语"));
      assert(!markup(0,"c6").includes(">宾语<"));
      assert(markup(0,"c6",4.5).includes(">宾语<"));
      assert.equal(visible(0,"c7").split("Mia").length-1,2);
      assert(!visible(1,"c3").includes("利奥得到帮助"));
      assert(visible(1,"c5").includes("Leo helps Mia."));
      assert(!visible(1,"c5").includes("米娅得到帮助"));
      assert(!visible(2,"c7").includes("stories"));
      assert(!visible(2,"c12").includes("多久读一次"));
      assert(visible(2,"c15",4).includes("每天 · 没有宾语"));
      assert.match(markup(2,"c15",4),/data-ending="true">every day/);
      assert(markup(2,"c21").includes('data-whole="true"'));
      assert(!visible(3,"c3").includes("多久读一次"));
      assert.match(markup(3,"c4"),/data-ending="true">every day/);
      assert(!markup(3,"c4").includes('data-ending="true">Leo'));
    }
    if(course.basic==="Q04"){
      assert.equal(seen.size,9);
      assert.equal(checks[4].answer,"washes");
      const firstStop=tracks[2].checkpoints[0];
      for(const at of tracks[2].beats.filter(t=>t<firstStop.openAt)){
        const frame=renderToStaticMarkup(React.createElement(Board,{phase:2,time:at}));
        assert(!frame.replace(/<[^>]+>/g,"").includes("washes"));
      }
      assert.match(markup(2,"c6",2),/data-letter="true">sh/);
      assert(!visible(2,"c6",2).includes("也要加"));
      assert.match(markup(2,"c6",5.3),/data-ending="true">es/);
      assert.match(markup(2,"c8",1.7),/data-joined="false"/);
      assert.match(markup(2,"c8",2.5),/data-joined="true"/);
      assert.deepEqual(tracks[3].checkpoints.map(c=>checks[c.step].answer),["have","has"]);
      assert.deepEqual(checks[8].pieces,checks[9].pieces);
      assert.match(checks[8].wordHints.has,/女孩/);
      assert.match(checks[9].wordHints.have,/哥哥|车/);
      assert.match(markup(3,"c12"),/data-ending="true">has/);
      assert.match(markup(3,"c12",3.5),/data-ending="true">have/);
      assert.equal(checks[5].answer,"fixes");
      assert.notEqual(checks[5].wordHints.fix,checks[5].wordHints.fixs);
      assert.match(markup(2,"c9",7.1),/data-joined="false"/);
      assert.match(markup(2,"c9",8.5),/data-joined="true"/);
      assert.match(markup(2,"c9",9.3),/data-inserted="true"/);
      assert(!visible(2,"c15").includes("homework"));
      assert(visible(2,"c19").includes("She does her homework at five."));
      assert.match(markup(0,"c9"),/data-ending="true">is</);
      assert.match(markup(0,"c11",2),/data-ending="true">walks</);
      assert(!markup(0,"c11",2).includes('data-ending="true">is'));
      assert.match(markup(1,"c7",5),/data-ending="true">s</);
      assert(visible(2,"c24",3).includes("I study English."));
      assert.match(markup(2,"c24",5.6),/data-inserted="false"/);
      assert.match(markup(2,"c24",7.1),/data-inserted="true"/);
      assert.equal(tracks[3].checkpoints.length,2);
      assert(!visible(4,"c0").includes("Lily"));
      assert.match(markup(4,"c6"),/data-inserted="true"/);
      assert.match(l.questions[0][1],/Mia and I/);
      assert.equal(l.questions[0][2][l.questions[0][3]],"walk");
      assert.match(course.practice.hint(0,"are walk",null),/are/);
      assert.match(course.practice.hint(0,"walks",null),/we/);
    }
    if(course.basic==="Q05"){
      assert(!visible(0,"c2").includes("not tired"));
      assert(visible(0,"c3").includes("Mia is not tired."));
      assert(visible(2,"c4").includes("Mia does not … tea."));
      assert(visible(2,"c4",3).includes("Mia does not like tea."));
      assert.equal(Object.keys(checks).length,8);
      assert.doesNotMatch(phases[1]+phases[2],/do(?:es)? not|原形/i);
      assert(!visible(1,"c7",8.5).includes("do not"));
      assert.deepEqual(tracks.flatMap(t=>t.checkpoints.filter(c=>c.continues).map(c=>c.step)),[3]);
      assert.deepEqual(tracks[3].checkpoints.map(c=>checks[c.step].answer),["study","have"]);
      for(const cue of ["c10","c13"]){
        assert(!visible(3,cue).includes("does not"));
        assert(visible(3,cue,1.8).includes("Mia does not …"));
      }
      assert(!visible(3,"c16").includes("___"));
      assert(visible(3,"c16",2).includes("They …"));
      assert(!visible(3,"c16",2).includes("They do not"));
      assert(!visible(3,"c17",2).includes("They do not have"));
      assert(visible(3,"c18",3).includes("They do not have a ball."));
      assert(visible(4,"c16").includes("doesn’t → does not"));
      assert(!visible(5,"c4").includes("does not like"));
      assert(visible(5,"c6",13).includes("We do not like tea."));
      for(const step of [2,3,4,5,6,7,8]){
        const q=checks[step];
        assert(q.sentence.includes("\n"));
        for(const option of q.pieces)if(option!==q.answer)assert(q.wordHints[option]);
      }
    }
    for(const [n,,step] of course.skills.flatMap(g=>g.topics)){
      const t=tracks[step];
      const cue=t.cues.find(c=>c.id===review[n]);
      assert(cue&&!t.checkpoints.some(c=>c.openAt===cue.at));
      if(id==="Q04-v2"&&n===1)assert(cue.lines.join(" ").includes("studies")&&t.cues[t.cues.indexOf(cue)+1].caption.includes("打球"));
      if(id==="Q05-v2"&&n===1)assert(cue.lines.join(" ").includes("They are busy."));
      if(id==="Q05-v2"&&n===2)assert(t.cues.slice(0,4).some(c=>c.lines.join(" ").includes("like tea.")));
      assert(readFileSync("public/grammar/first/"+course.basic+"/explain-"+(n+1)+".mp3").length>2000);
      assert.equal(parsed.solutions[n].at(-1).text,l.questions[n][5]);
    }
  }
  const review=l.questions.slice(0,practice).map(([prompt,sentence,options,answer,hint,explanation,kind="choice",pieces=[]],index)=>{
    const selection=course.practice?.selection?.[index];
    if(selection)assert.deepEqual(options,positionOptions(sentence,kind,selection));
    assert(options[answer]&&hint&&explanation);
    return {prompt,sentence,options,kind,pieces,hint,first:answer,selected:answer,feedback:{answer,explanation,independent:false}};
  });
  const total=intro+practice;
  function render(step,solved=false,nextCourse){
    const q=review[step-intro];
    const lesson={id,step,total,practiceCount:practice,complete:solved,
      question:!q?null:solved?q:{...q,hint:null,first:null,selected:null,feedback:null},
      items:review.map(()=>({done:solved,helped:solved})),helpedSteps:solved?review.map((_,i)=>i):[],review:step===total?review:[]};
    return renderToStaticMarkup(React.createElement(Player,{course,lesson,accent:"en-US",busy:false,nextCourse}));
  }
  for(let i=0;i<intro;i++){
    const html=render(i);
    const phase=starts.findLastIndex(n=>n<=i);
    if(course.presentation.kind!=="cards"){
      assert.equal((html.match(/<h2\b/g)??[]).length,1,id+" · single section heading");
      assert(html.includes("</span>"+phases[phase]+"</h2>"),id+" · "+phases[phase]);
      if(!i)assert(html.includes('<em lang="en">')&&html.includes("<h1>"),id+" · cover");
    }
    assert(html.includes('aria-label="'+phases[phase]+'" aria-current="step"'),id+" phase "+i);
  }
  for(let i=intro;i<total;i++){
    const open=render(i),graded=render(i,true);
    assert(open.includes("练习题号"));
    assert(graded.includes("在提示下答对了"));
    if(recorded.includes(id)){
      assert.doesNotMatch(open,/听讲解和例句|aria-pressed="true"|data-ink="true"/);
      assert(!open.includes(l.questions[i-intro][5]));
      assert.match(graded,/听讲解和例句/);
      assert(graded.includes(l.questions[i-intro][5]));
    }
  }
  if(id==="P01"){
    const bank=render(intro+4);
    assert.match(bank,/>the tickets</);
    assert.match(bank,/>on Friday</);
    assert.doesNotMatch(bank,/>on friday<|>arrived today\.</);
  }
  if(id==="C09"){
    const bank=render(intro+2);
    assert.match(bank,/>I want</);
    assert.match(bank,/>by the window</);
  }
  if(id==="T01"){
    const bank=render(intro+4);
    assert.match(bank,/>running<.*>two dogs<.*>are</);
    assert.doesNotMatch(bank,/Two dogs|running\./);
    const {blankAnswer,respond}=loadModule("../src/lib/grammar/practice");
    const source={id,total,practiceCount:practice,review:review.map(q=>({...q,first:null,selected:null}))};
    const answers=review.map(q=>respond(blankAnswer(),q.feedback.answer,q.feedback.answer));
    const key=review[3].feedback.answer,wrong=review[3].options.indexOf("writeing");
    answers[3]=respond(blankAnswer(),wrong,key);
    const view=()=>rehearsalView(source,{cursor:practice,answers});
    assert.deepEqual(view().review,[]);
    const wrongOnce=answers[3];
    answers[3]=respond(wrongOnce,key,key);
    const corrected=view();
    const recap=(lesson)=>renderToStaticMarkup(React.createElement(Player,{course,lesson,accent:"en-US",busy:false}));
    assert.equal(corrected.review[3].first,wrong);
    assert.equal(corrected.review[3].selected,key);
    assert.match(recap(corrected),/提示后答对/);
    assert.doesNotMatch(recap(corrected),/两次未答对/);
    answers[3]=respond(wrongOnce,wrong,key);
    assert.match(recap(rehearsalView(corrected,{cursor:practice,answers})),/两次未答对/);
    assert.equal(corrected.review[3].selected,key);
    assert.equal(source.review[3].selected,null);
  }
  if(id==="B02"){
    const marked=render(intro+3);
    assert.match(marked,/aria-label="已标出的从句".*drives.*bus/);
    assert.match(render(intro+4),/aria-label="已标出的从句"[^>]*>that Mia tells</);
    assert.match(marked,/查看词义/);
    assert.doesNotMatch(marked,/disabled=""[^>]*aria-label="drives/);
  }
  const lineQuestion={B03:3,B04:2,B05:3,B06:4,B07:4,B10:4}[id];
  if(lineQuestion!==undefined){
    checkLineChoices(render(intro+lineQuestion),l.questions[lineQuestion][2]);
    assert.match(render(intro+lineQuestion,true),/data-lines="true" data-correct="true"/);
  }
  const nextThird=thirdCore.find((_,i)=>(thirdCore[i-1]??"B01")===id);
  if(nextThird)assert.match(render(total,true,{title:classrooms.get(nextThird).title}),/学习下一课/);
  if(id===third.at(-1))assert.doesNotMatch(render(total,true),/学习下一课/);
  const recap=render(total,true);
  // A note can be a single paragraph, a rule, or a rule with worked examples.
  const noteKeys=new Set();
  const recapText=recap.replace(/<[^>]*>/g,"");
  const includesText=text=>recapText.includes(renderToStaticMarkup(React.createElement(React.Fragment,null,text)));
  for(const note of course.summary){
    const key=typeof note==="string"?note:note.heading;
    assert(key.trim()&&!noteKeys.has(key),id+" empty or duplicate note "+key);
    noteKeys.add(key);
    assert(includesText(key),id+" missing note "+key);
    if(typeof note==="string")continue;
    assert(note.rule.trim()&&includesText(note.rule),id+" missing rule "+key);
    for(const [example,meaning] of note.examples??[]){
      assert(example.trim()&&meaning.trim()&&example.split("*").length%2===1,id+" malformed example "+example);
      assert(includesText(example.replaceAll("*",""))&&includesText(meaning),id+" missing example "+example);
    }
  }
  if(id==="A01"){
    assert(render(total,true,{title:"be 的一般现在时"}).includes("学习下一课"));
    assert(render(total,true,{resume:true}).includes("继续下一课"));
    assert(!render(intro,false,{resume:true}).includes("继续下一课"));
  }
  for(let i=1;i<=practice;i++)assert(recap.includes("回看第 "+i+" 题的讲解"));
  console.log("PASS",id,intro,"teaching steps,",practice,"exercises and review");
}
