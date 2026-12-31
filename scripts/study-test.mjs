// Run after npm run build. Starts a private local server with a new database.
import assert from "node:assert/strict";
import { chapters as questionChapters } from "./questions-takes.mjs";
import { chapters as subjectChapters } from "./subject-takes.mjs";
import { DatabaseSync } from "node:sqlite";
import { spawn } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import {isLookupText,dottedHeadwordAt,exampleTarget} from "../src/lib/word-match.ts";
import { learningAudio } from "../src/lib/learning-audio.ts";
import { resolve } from "node:path";
import { once } from "node:events";
import { createServer } from "node:net";
import { empty, typeLetter } from "../src/lib/spell.ts";

import {interactions,introSteps,phaseStarts,selections} from "../src/lib/grammar/relative.ts";
import {teacherTakes,readerTakes} from "../src/lib/grammar/relative-lesson.ts";
import {newExplanations,exerciseNotes,explanations} from "../src/lib/grammar/explanations.ts";
import {intro,teacher,notes,prompts} from "./grammar-class-takes.mjs";
import {speechKey,validMP3} from "../src/lib/speech-library.ts";
const tracks=JSON.parse(readFileSync("src/lib/grammar/relative-audio.json","utf8"));
const scenes=Object.values(interactions);
const {voice,...mixes}=JSON.parse(readFileSync("src/lib/grammar/relative-guided.json","utf8"));
assert.equal(voice.teacher,teacher);
assert.equal(voice.reader,"Jennifer");
for(const [files,lines] of [[voice.feedback,prompts],[voice.explanations,notes]]){
  assert.deepEqual(Object.keys(files),Object.keys(lines));
  for(const file of Object.values(files)){
    assert.ok(file.startsWith(teacher.toLowerCase()+"/"));
    assert.ok(validMP3(readFileSync(resolve("public/grammar/relative",file))),file);
  }
}
assert.deepEqual(phaseStarts,[0,1,8,10,21,25]);
assert.equal(introSteps,25);
assert.deepEqual(Object.keys(interactions),["1","7","8","9","11","15","16","23","24","measures"]);
assert.equal(interactions.measures.answer,"measures");
assert.ok(interactions.measures.sentence.split(" ").includes(interactions.measures.answer));
assert.ok(mixes.challenge.starts.measures-mixes.challenge.starts.restore-mixes.challenge.lengths.restore>1);
assert.ok(mixes.challenge.starts.finish>mixes.challenge.starts.measures);
assert.equal(interactions[8].answer,"tickets");
assert.equal(interactions[9].answer,"price");
assert.ok(!Object.hasOwn(mixes.book.starts,"en-8"));
assert.ok(mixes.roles.starts.ticketShort<mixes.roles.starts["en-5"]);
assert.ok(mixes.roles.starts.leadVerb>mixes.roles.starts.ordered);
assert.deepEqual(Object.keys(mixes),["opening","book","tickets","roles","challenge","recap"]);
const used=[];
for(const {file,seconds,starts,lengths} of Object.values(mixes)){
  assert.ok(validMP3(readFileSync(resolve("public/grammar/relative",file))),file);
  let end=0;
  for(const [id,at] of Object.entries(starts)){
    assert.ok(at>=end && lengths[id]>0,id);
    end=at+lengths[id];
    if(id.startsWith("en-"))assert.ok(Object.values(tracks["en-US"].examples).includes("en-US-"+id.slice(3)+".mp3"));
    else if(id!=="intro")used.push(id);
  }
  assert.ok(end<=seconds,file);
}
let previousCue=-1;
for(const [id] of intro.flatMap(take=>take.captions)){
  const at=mixes.opening.captions[id];
  assert.ok(at>previousCue&&at<mixes.opening.lengths.intro,id);
  previousCue=at;
}
assert.deepEqual(used.sort(),Object.keys({...teacherTakes,...readerTakes}).sort());
for(const name of Object.values(exerciseNotes))assert.ok(explanations[name],name);
function checkTake(file,voice,text){
  assert.equal(tracks.lesson.supplements[file],speechKey("qwen3-tts-flash-realtime:"+voice,text),file);
  assert.ok(validMP3(readFileSync(resolve("public/grammar/relative",file))),file);
}
for(const [name,text] of Object.entries(newExplanations)){
  checkTake("explain-"+name+".mp3","Maia",text);
}
for(const [text,file] of Object.entries(tracks["en-US"].examples)){
  if(!Object.hasOwn(tracks.lesson.supplements,file))continue;
  checkTake(file,"Jennifer",text);
}
for(const accent of ["en-US","en-GB"]){
  for(const [sentence,file] of Object.entries(tracks[accent].examples)){
    assert.ok(readFileSync(resolve("public/grammar/relative",file)).length>800,file);
    assert.ok(!scenes.some(s=>s.remove&&s.sentence===sentence),"Do not read incorrect examples");
  }
}
for(const scene of scenes){
  const options=scene.kind==="insert"?["book","end"]:selections(scene.kind,scene.sentence,scene.pieces);
  assert.equal(options.filter(x=>x===scene.answer).length,1,scene.prompt);
  if(scene.remove)assert.ok(tracks["en-US"].examples[scene.sentence.replace(" "+scene.answer+" "," ")]);
}
const tenseMix=JSON.parse(readFileSync("src/lib/grammar/tense-guided.json","utf8"));
assert.equal(tenseMix.length,3);
for(const [i,t] of tenseMix.entries()){
  assert.ok(validMP3(readFileSync(resolve("public",t.file.slice(1)))));
  assert.ok(t.cues.every((c,n)=>c.text&&c.at>(t.cues[n-1]?.at??0)&&c.at<t.seconds));
  for(const task of [[],["team"],["books","movie"]][i]){
    const start=t.cues.findIndex(c=>c.id===task&&c.part===(task==="team"?1:0));
    assert.ok(start>=0);
    assert.equal(t.cues[start+1].id,task+"Answer");
    assert.ok(t.cues[start+1].at-t.cues[start].at>2);
  }
}
const questionMix=JSON.parse(readFileSync("src/lib/grammar/questions-guided.json","utf8"));
assert.equal(questionMix.length,5);
const recap=questionMix[4].cues;
for(const suffix of ["Do","Short"]){
  const i=recap.findIndex(c=>c.id==="recall"+suffix);
  assert.ok(i>=0 && recap[i].lines.every(line=>!/[→*]/.test(line)));
  assert.equal(recap[i+1].id,"verify"+suffix);
  assert.ok(questionChapters[4][i].gap>=5);
}
assert.deepEqual(recap.find(c=>c.id==="recallShort").lines,["Is Lily free after school?","Does Lily like tennis?"]);
assert.deepEqual(recap.filter(c=>["method","ordinary","respond"].includes(c.id)).map(c=>c.lines.length),[1,2,3]);
assert.deepEqual(recap.at(-1).lines.map(line=>line.split(" → ")[0]),["有 be 动词","普通动词","简短回答"]);
for(const [i,track] of questionMix.entries()){
  assert.deepEqual(track.cues.map(({id,lines,caption})=>({id,lines,caption})),
    questionChapters[i].map(({id,lines,text,voice})=>({id,lines,caption:voice==="Jennifer"?"":text})));
  assert.ok(validMP3(readFileSync(resolve("public",track.file.slice(1)))));
  assert.ok(validMP3(readFileSync(resolve("public/grammar/questions/explain-"+(i+1)+".mp3"))));
  assert.ok(track.cues.every((c,n)=>c.lines.length&&c.at>(track.cues[n-1]?.at??0)&&c.at<track.seconds));
  if(i){
    const cue=track.cues.findIndex(c=>c.id===[null,"pickBe","pickReply","pickVerb","pickType"][i]);
    assert.ok(cue>=0);
    assert.equal(track.cues[cue+1].id,[null,"moved","reply","made","is"][i]);
    assert.ok(track.cues[cue+1].at-track.cues[cue].at>2);
  }
}
const subjectMix=JSON.parse(readFileSync("src/lib/grammar/subject-guided.json","utf8"));
assert.equal(subjectMix.length,6);
for(const [i,track] of subjectMix.entries()){
  assert.ok(validMP3(readFileSync(resolve("public",track.file.slice(1)))));
  assert.deepEqual(track.cues.map(({id,caption,lines})=>({id,caption,lines})),
    subjectChapters[i].map(({id,text,translation,lines})=>({id,caption:translation??text,lines})));
  for(const [n,c] of track.cues.entries()){
    assert.ok(c.at>(track.cues[n-1]?.at??0)&&c.at<track.seconds&&c.lines.length>0);
    if(c.id.startsWith("pick"))assert.ok(track.cues[n+1].at-c.at>2);
  }
}
assert.deepEqual(subjectMix.flatMap(t=>t.cues.filter(c=>c.id.startsWith("pick")).map(c=>c.id)),
  ["pickDog","pickHead","pickBag","pickWalls","pickColor"]);
for(let i=1;i<=5;i++)assert.ok(validMP3(readFileSync("public/grammar/subject/explain-"+i+".mp3")));
const chapterReview=JSON.parse(readFileSync("src/lib/grammar/first-review.json","utf8"));
assert.deepEqual(chapterReview.map(t=>t.cues.map(c=>c.id)),[
  ["intro","draft","ask"],["you","ben","check"],["negative","sport"],["ready","result","subject","verb","object","end"]
]);
for(const {file,cues,seconds} of chapterReview){
  assert.ok(validMP3(readFileSync("public"+file)),file);
  assert.ok(cues.every((c,i)=>c.text&&c.at>(cues[i-1]?.at??0)&&c.at<seconds),file);
}
if(process.argv.includes("--grammar-audio-only")){
  console.log("PASS grammar audio, captions and interactions");
  process.exit(0);
}
for(const word of ["I","a","Mr.","Ms.","No.","p.m.","B.C.","i.e.","don't","look up"])assert.ok(isLookupText(word),word);
assert.equal(isLookupText("This is a sentence."),false);
assert.deepEqual(dottedHeadwordAt("at 3 p.m.",7),{start:5,end:9});
let s = empty;
for (const letter of "xxx") s = typeLetter(s, letter, "cat");
assert.equal(s.hint, 1);
s = typeLetter(s, "c", "cat");
s = typeLetter(s, "x", "cat");
assert.equal(s.hint, 2);
assert.equal(s.typed, "");
for (const letter of "cat") s = typeLetter(s, letter, "cat");
assert.equal(s.typed, "cat");
s = empty;
for (const letter of "xxcxxax") s = typeLetter(s, letter, "cat");
assert.equal(s.hint, 1);
const dir = mkdtempSync(resolve(".next", "test-study-"));
const socket = createServer();
socket.listen(0, "127.0.0.1");
await once(socket, "listening");
const port = socket.address().port;
socket.close();
const proc = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)],
  {
    stdio: ["ignore", "pipe", "inherit"],
    env: { ...process.env, VERBA_DATA_DIR: dir, VERBA_PREPARE_SPEECH:"false", VERBA_SPEECH_CACHE_ONLY:"true", VERBA_REQUIRE_AUTH: "false", VERBA_LOCAL_ONLY:"true", VERBA_DEFAULT_API_KEY: "" },
  },
);
async function request(path = "study", data, status = 200, method) {
  const response = await fetch("http://127.0.0.1:" + port + "/api/" + path, {
    method: method ?? (data ? (path === "settings" ? "PUT" : "POST") : "GET"),
    headers: {
      "Content-Type": "application/json",
      "X-Study-Zone": "Asia/Shanghai",
      "X-Restore": "replace",
    },
    body: data ? JSON.stringify(data) : undefined,
  });
  const value = await response.json();
  assert.equal(response.status, status, JSON.stringify(value).slice(0, 200));
  return value;
}
async function runStudyTests(){
  await new Promise((ok, fail) => {
    const t = setTimeout(() => fail(Error("Server timeout")), 15000);
    proc.stdout.on("data", (b) => {
      if (String(b).includes("Ready")) {
        clearTimeout(t);
        ok();
      }
    });
  });
  {
    const endpoint = "grammar/course";
    const get = () => request(endpoint+"?id=F04");
    const act = (v,op,choice,status=200) => request(endpoint,{
      id:v.id,version:v.version,revision:v.revision,generation:v.generation,op,choice
    },status);
    const before = await request("backup");
    const old = structuredClone(before);
    delete old.grammar;
    const start = await get();
    assert.equal(start.question.feedback,null);
    const wrong = await act(start,"answer",0);
    assert.equal(wrong.question.first,0);
    assert.ok(wrong.question.hint);
    await act(start,"answer",1,409);
    const saved = await request("backup");
    await request("backup",old);
    assert.equal((await get()).question.first,0);
    await request("backup",saved);
    await act(wrong,"answer",1,409);
    let v = await act(await get(),"answer",1);
    assert.equal(v.question.feedback.independent,false);
    v = await act(v,"next");
    v = await act(v,"hint");
    v = await act(v,"answer",0);
    assert.equal(v.question.feedback.independent,false);
    v = await act(v,"next");
    v = await act(v,"answer",1);
    assert.equal(v.complete,true);
    v = await act(v,"next");
    assert.equal(v.review.length,3);
    assert.equal(v.question,null);
    await act(v,"answer",0,409);
    const completed = await request("backup");
    assert.equal(completed.grammar.attempts.length,3);
    await request("backup",completed);
    assert.equal((await get()).complete,true);
    completed.grammar.attempts[0].first_choice=999;
    await request("backup",completed,400);
    assert.equal((await get()).step,3);
    const legacy=await request("backup");
    legacy.grammar.version=1;
    await request("backup",legacy);
    assert.equal((await get()).review.length,3);
    await request("backup",await request("backup"));
    assert.equal((await get()).complete,true);
    await request("backup",before);
    assert.equal((await get()).step,0);
    const unit=()=>request(endpoint+"?id=relative-clauses-v2");
    const initial=await request("backup");
    const older=structuredClone(initial);
    const point="relative-clauses",time=Date.now();
    older.grammar.progress.push({point,version:1,step:10,stage:0,due:null,updated:time});
    for(const [step,first,final] of [[8,1,1],[10,2,2],[15,2,1],[17,null,null]]){
      older.grammar.attempts.push({point,version:1,step,hint:step===15?1:0,
        first_choice:first,final_choice:final,answered:final===null?null:time});
    }
    await request("backup",older);
    const upgraded=await unit();
    assert.equal(upgraded.version,2);
    assert.equal(upgraded.question.sentence,"The girl ___ sits next to me is my best friend.");
    assert.deepEqual(upgraded.question.options,["who","who she","she","不填"]);
    assert.ok(upgraded.items[0].done&&!upgraded.items[2].visited&&!upgraded.items[7].visited&&upgraded.items[9].visited);
    await act({...upgraded,version:1},"answer",2,409);
    const incorrect=await act(upgraded,"answer",1);
    assert.ok(incorrect.question.hint&&!incorrect.question.feedback);
    const revised=await act(incorrect,"answer",0);
    assert.equal(revised.question.feedback.independent,false);
    const both=await request("backup");
    assert.equal(both.grammar.attempts.filter(a=>a.point===point).length,4);
    await request("backup",both);
    assert.equal((await unit()).question.selected,0);
    await request("backup",initial);
    const first=await unit();
    v=await act(first,"advance");
    assert.equal(v.step,1);
    await act(first,"skip",undefined,409);
    await request("backup",await request("backup"));
    assert.equal((await unit()).step,1);
    v=await act(await unit(),"skip");
    const answers=["engineer","that Dad made","who","The teacher I met yesterday teaches physics.","不能","it","you found","宾语","risen","that researchers presented last week"];
    const intro=v.step;
    assert.equal(intro,25);
    v=await act(v,"jump",intro+9);
    v=await act(v,"answer",v.question.options.indexOf(answers[9]));
    assert.equal(v.complete,false);
    await act(v,"summary",undefined,409);
    await act(v,"jump",intro+10,409);
    v=await act(v,"next");
    assert.equal(v.step,intro);
    v=await act(v,"next");
    v=await act(v,"hint");
    v=await act(v,"jump",intro);
    await request("backup",await request("backup"));
    v=await unit();
    assert.ok(v.items[0].visited&&!v.items[0].done&&v.items[1].helped&&v.items[9].done);
    for(const [i,a] of answers.slice(0,9).entries()){
      if(i===1)assert.ok(v.question.hint);
      const choice=v.question.options.indexOf(a);
      assert.ok(choice>=0);
      v=await act(v,"answer",choice);
      assert.equal(v.question.feedback.independent,i!==1);
      v=await act(v,"next");
    }
    assert.deepEqual(v.helpedSteps,[1]);
    assert.equal(v.complete,true);
    assert.equal(v.review.length,10);
    await request("backup",await request("backup"));
    assert.equal((await unit()).review.length,10);
    const b01=()=>request(endpoint+"?id=B01");
    const originalB01=await request("backup");
    let subject=await act(await b01(),"skip");
    for(const [i,answer] of ["The girl by the window","dog","The cat","price","boys"].entries()){
      assert.equal(subject.step,6+i);
      assert.equal(subject.question.kind,["span","word","span","word","word"][i]);
      if(i===4)subject=await act(subject,"hint");
      if(i===1){
        subject=await act(subject,"answer",subject.question.options.indexOf("small"));
        await request("backup",await request("backup"));
        subject=await b01();
        assert.equal(subject.question.options[subject.question.first],"small");
      }
      subject=await act(subject,"answer",subject.question.options.indexOf(answer));
      assert.equal(subject.question.feedback.independent,i!==1&&i!==4);
      subject=await act(subject,"next");
    }
    await request("backup",await request("backup"));
    assert.deepEqual((await b01()).helpedSteps,[1,4]);
    assert.equal((await b01()).review.length,5);
    // The two editions share a numeric answer index, but the fifth sentence changed.
    const legacyB01=await request("backup");
    for(const row of [...legacyB01.grammar.progress,...legacyB01.grammar.attempts]){
      if(row.point==="B01")row.version=1;
    }
    await request("backup",legacyB01);
    const newB01=await b01();
    assert.equal(newB01.version,2);
    assert.equal(newB01.updatedEdition,true);
    assert.equal(newB01.step,10);
    assert.equal(newB01.question.first,null);
    assert.equal(newB01.question.hint,null);
    assert.deepEqual(newB01.items.map(a=>a.done),[true,true,true,true,false]);
    assert.equal((await request("backup")).grammar.progress.find(r=>r.point==="B01").version,1);
    await act({...newB01,version:1},"answer",1,409);
    const updatedB01=await act(newB01,"answer",newB01.question.options.indexOf("boys"));
    assert.equal(updatedB01.complete,true);
    assert.deepEqual(updatedB01.helpedSteps,[1]);
    const combinedB01=await request("backup");
    assert.equal(combinedB01.grammar.attempts.filter(a=>a.point==="B01-v1").length,5);
    await request("backup",combinedB01);
    assert.equal((await b01()).complete,true);
    await request("backup",originalB01);
    const q06=()=>request(endpoint+"?id=Q06");
    const beforeQuestions=await request("backup");
    const withLegacy=structuredClone(beforeQuestions);
    withLegacy.grammar.progress.push({point:"Q06",version:1,step:0,stage:0,due:null,updated:Date.now()});
    withLegacy.grammar.attempts.push({point:"Q06",version:1,step:0,hint:0,first_choice:0,final_choice:0,answered:Date.now()});
    await request("backup",withLegacy);
    let questions=await q06();
    assert.equal(questions.id,"Q06-v2");
    assert.equal(questions.active,false);
    questions=await act(questions,"skip");
    for(const [n,answer] of [1,0,2,1,3].entries()){
      assert.equal(questions.step,5+n);
      if(n===3){
        questions=await act(questions,"hint");
        questions=await act(questions,"answer",0);
        assert.equal(questions.question.feedback,null);
        await request("backup",await request("backup"));
        questions=await q06();
        assert.equal(questions.question.first,0);
      }
      questions=await act(questions,"answer",answer);
      assert.equal(questions.question.feedback.independent,n!==3);
      questions=await act(questions,"next");
    }
    assert.equal(questions.review.length,5);
    const bothQuestions=await request("backup");
    assert.equal(bothQuestions.grammar.attempts.filter(a=>a.point==="Q06").length,1);
    await request("backup",bothQuestions);
    assert.deepEqual((await q06()).helpedSteps,[3]);
    await request("backup",beforeQuestions);
    const tense=()=>request(endpoint+"?id=T07");
    const preTense=await request("backup");
    for(const version of [1,2]){
      const oldTense=structuredClone(preTense);
      oldTense.grammar.progress.push({point:"T07",version,step:8,stage:0,due:null,updated:time});
      [0,1,1,0,version===1?1:0].forEach((choice,i)=>oldTense.grammar.attempts.push({
        point:"T07",version,step:i+3,hint:0,first_choice:choice,final_choice:choice,answered:time,
      }));
      await request("backup",oldTense);
      const update=await tense();
      assert.equal(update.version,3);
      assert.equal(update.step,5);
      assert.deepEqual(update.items.map(a=>a.done),[true,true,false,true,false]);
      assert.deepEqual(update.question.options,["have stayed","stayed"]);
      await act({...update,version},"answer",1,409);
      const hotel=await act(update,"answer",1);
      const race=await act(hotel,"next");
      assert.deepEqual(race.question.options,["have run / won","ran / won","have run / have won"]);
      const retried=await act(race,"answer",version);
      assert.ok(retried.question.hint&&!retried.question.feedback);
      const snapshot=await request("backup");
      assert.equal(snapshot.grammar.attempts.filter(a=>a.point==="T07-v"+version).length,5);
      await request("backup",snapshot);
      const corrected=await act(await tense(),"answer",0);
      assert.equal(corrected.question.feedback.independent,false);
      await request("backup",preTense);
    }
    let t=await tense();
    assert.equal(t.total,8);
    t=await act(t,"jump",2);
    await request("backup",await request("backup"));
    t=await tense();
    assert.equal(t.step,2);
    t=await act(t,"jump",7);
    t=await act(t,"answer",t.question.options.indexOf("have run / won"));
    await act(t,"summary",undefined,409);
    t=await act(t,"next");
    assert.equal(t.step,3);
    t=await act(t,"answer",1);
    assert.ok(t.question.hint&&!t.question.feedback);
    for(const choice of ["worked","have known","stayed","我已经看过这部电影三次了。"]){
      t=await act(t,"answer",t.question.options.indexOf(choice));
      assert.equal(t.question.feedback.answer,t.question.selected);
      t=await act(t,"next");
    }
    assert.deepEqual(t.helpedSteps,[0]);
    await request("backup",await request("backup"));
    assert.equal((await tense()).review.length,5);
    assert.equal((await unit()).review.length,10);
    await request("backup",before);
    // Fresh first-chapter units must coexist with saved Q04/Q05 text exercises.
    const history=structuredClone(before);
    for(const point of ["Q04","Q05"]){
      history.grammar.progress.push({point,version:1,step:0,stage:0,due:null,updated:Date.now()});
      history.grammar.attempts.push({point,version:1,step:0,hint:1,first_choice:null,final_choice:null,answered:null});
    }
    await request("backup",history);
    const keys={
      A01:["Cats","read","名词","like","动词"],
      Q01:["am","are","is","are","are"],
      Q02:["Girls","sing songs","The book","is happy","is a student"],
      Q03:["opens","Anna","the car","没有宾语","没有宾语"],
      Q04:["walk","play / plays","watches","flies","has"],
      Q05:["I am not hungry.","are not","do not","does not / study","do not / have"],
      A02:["clear / clearly","nice","packed","slowly","形容词"]
    };
    for(const [id,answers] of Object.entries(keys)){
      const load=()=>request(endpoint+"?id="+id);
      let current=await load();
      assert.equal(current.id,["Q04","Q05"].includes(id)?id+"-v2":id);
      assert.equal(current.practiceCount,5);
      assert.equal(current.step,0);
      await act(current,"jump",1);
      current=await load();
      assert.equal(current.step,1);
      current=await act(current,"skip");
      assert.equal(current.question.feedback,null);
      await act(current,"summary",undefined,409);
      for(const [i,key] of answers.entries()){
        const n=current.question.options.indexOf(key);
        assert(n>=0,id+key);
        if(i===1){
          await act(current,"answer",(n+1)%current.question.options.length);
          current=await load();
          assert(current.question.hint);
        }
        current=await act(current,"answer",n);
        assert.equal(current.question.feedback.answer,n);
        assert.equal(current.question.feedback.independent,i!==1);
        const peek=await request(endpoint+"?id="+id+"&review=1");
        assert.equal(peek.review.length,i===answers.length-1?5:0);
        assert.equal(peek.revision,current.revision);
        assert.equal((await load()).step,current.step);
        current=await act(current,"next");
      }
      assert.equal(current.review.length,5);
      assert.deepEqual(current.helpedSteps,[1]);
    }
    await request("backup",await request("backup"));
    const recovered=(await request("backup")).grammar;
    for(const id of ["Q04","Q05"]){
      assert.equal(recovered.attempts.filter(a=>a.point===id).length,1);
      assert.equal(recovered.attempts.filter(a=>a.point===id+"-v2").length,5);
    }
    const oldChapter=await request("backup");
    for(const [point,version,step] of [["Q02",1,4],["Q04-v2",2,5],["Q05-v2",2,9],["A02",1,4]]){
      oldChapter.grammar.progress.find(p=>p.point===point).version=version;
      for(const a of oldChapter.grammar.attempts.filter(a=>a.point===point)){
        a.version=version;
        if((point==="Q02"||point==="Q04-v2")&&a.step===step)a.first_choice=a.final_choice=1;
        if(point==="A02"&&a.step===step)a.first_choice=a.final_choice=0;
      }
    }
    await request("backup",oldChapter);
    for(const [point,id,version,index,key] of [["Q02","Q02",1,0,"Girls"],["Q04-v2","Q04",2,0,"walk"],["Q05-v2","Q05",2,3,"does not / study"],["A02","A02",1,0,"clear / clearly"]]){
      const v=await request(endpoint+"?id="+id);
      assert.equal(v.version,id==="Q04"?4:version+1);
      assert.equal(v.replacedQuestion,index+1);
      assert.deepEqual(v.items.map(i=>i.done),[0,1,2,3,4].map(i=>i!==index));
      assert.equal(v.question.selected,null);
      await act({...v,version},"answer",0,409);
      const answered=await act(v,"answer",v.question.options.indexOf(key));
      assert(answered.complete);
      const saved=await request("backup");
      assert.equal(saved.grammar.attempts.filter(a=>a.point===point+"-v"+version).length,5);
      await request("backup",saved);
      assert((await request(endpoint+"?id="+id)).complete);
    }
    await request("backup",before);
    console.log("PASS · 第一章六课、A02 双空换题与历史兼容");
    console.log("PASS · 语法首答、提示、续学、过期写入、跳题、统一结算和备份兼容");
  }
  if(process.argv.includes("--grammar-only"))return;
  async function alignedGloss(word, zh, en, pos) {
    const {entry} = await request("vocab/lookup", {word});
    const {entries} = await request("dict/search?q="+word);
    for(const hit of [entry, entries.find(x=>x.word.toLowerCase()===word)]){
      assert.ok(hit,word);
      assert.ok(hit.meaningZh.includes(zh),word);
      assert.match(hit.meaningEn,en,word);
      assert.equal(hit.partOfSpeech,pos,word);
    }
  }
  const initial = await request();
  await alignedGloss("major","主修专业",/main subject/,"n");
  await alignedGloss("see","看见",/eyes/,"v");
  await alignedGloss("tell","告诉",/information/,"v");
  const db = new DatabaseSync(resolve(dir, "verba.db"));
  db.exec("UPDATE words SET status='fuzzy',next_review_at='2020-01-01' WHERE id IN (1,2)");
  await request("settings", { dailyWordGoal: 3, reviewLimit: 1 });
  let p = await request();
  assert.equal(p.limit, 1);
  const action = (op, fields = {}) => ({
    day: p.day,
    version: p.version,
    kind: "review",
    op,
    token: crypto.randomUUID(),
    ...fields,
  });
  const edit = (w, rating) => ({
    word:w.word, createdAt:w.createdAt, revision:w.memoryRevision, token:crypto.randomUUID(),
    day:p.day, generation:p.generation, rating,
  });
  const patch = (w, data, status) => request("vocab/" + w.id, data, status, "PATCH");
  const [first, second] = p.queue.learn;
  const original = edit(first, "mastered");
  await patch(first, {rating:"mastered"}, 400);
  const [a, b, c] = await Promise.all([
    patch(first, original), patch(first, original), patch(second, edit(second, "fuzzy")),
  ]);
  assert.deepEqual(a.word, b.word);
  assert.equal(a.word.repetitions, 1);
  assert.equal(c.word.status, "fuzzy");
  assert.equal((await request()).learn, 0);
  assert.equal(db.prepare("SELECT count(*) n FROM study_days").get().n, 0);
  await patch(first, edit(first, "fuzzy"), 409);
  assert.deepEqual((await patch(first, edit(a.word, "mastered"))).word, a.word);
  await patch(first, edit(a.word, "new"));
  await patch(second, edit(c.word, "new"));
  await patch(first, original, 409);
  const freshSecond = (await request("vocab/" + second.id)).word;
  const staleBatch = {
    action: "mastered", token: crypto.randomUUID(), day:p.day, generation:p.generation,
    targets:[freshSecond, first].map(w => ({
      id:w.id, word:w.word, createdAt:w.createdAt, revision:w.memoryRevision,
    })),
  };
  await request("vocab/batch", staleBatch, 409);
  assert.equal((await request("vocab/" + second.id)).word.memoryRevision, freshSecond.memoryRevision);
  p = await request("study", action("start"));
  await request("settings", { dailyWordGoal: 20, reviewLimit: 2 });
  assert.equal((await request()).base, 3);
  const id = p.queue.review[0].id;
  const answer = action("answer", { id, attempt: { mode: "dictation", errors: 1, hint: 0 } });
  p = await request("study", answer);
  assert.equal(p.retry.length, 1);
  await patch(p.retry[0], edit(p.retry[0], "mastered"), 409);
  assert.equal((await request()).retry[0].id, id);
  assert.equal((await request("study", answer)).version, p.version);
  await request("study", { ...answer, token: crypto.randomUUID() }, 409);
  p = await request(
    "study",
    action("answer", { id, retry: true, attempt: { mode: "dictation", errors: 0, hint: 0 } }),
  );
  assert.equal(p.passed, 1);
  assert.equal(p.review, 1);
  assert.equal(p.retry.length, 0);
  assert.equal(p.available.review, 1);
  await request("study", action("extra", { amount: 5 }), 409);
  p = await request("study", action("extra", { amount: 1 }));
  assert.equal(p.cap, 2);
  const other = p.queue.review[0].id;
  for (const retry of [false, true]) {
    p = await request(
      "study",
      action("answer", { id: other, retry, attempt: { mode: "dictation", errors: 4, hint: 2 } }),
    );
    assert.ok(p.checked);
  }
  assert.equal(p.weak[0].id, other);
  for (let i = 0; i < 3; i++)
    p = await request(
      "study",
      action("answer", {
        kind: "learn",
        id: p.queue.learn[0].id,
        attempt: { mode: "cards", errors: 0, hint: 0, grade: "mastered" },
      }),
    );
  assert.ok(p.complete);
  assert.equal(p.learn, 3);
  assert.equal(p.candidates[0].id, other);
  await request("study", action("extra", { kind: "learn", amount: 5, bookId: -1 }), 409);
  p = await request("study", action("extra", { kind: "learn", amount: 5 }));
  assert.ok(p.available.learn > 12);
  assert.equal(p.target, 8);
  assert.ok(p.complete);
  await request("study", action("start", { day: "2001-01-01" }), 409);
  const learned = p.studied.find((w) => w.kind === "learn");
  await request(
    "wordbooks/import",
    { bookName: "跨词书测试", rawContent: learned.word + ",已学\nnewexample,新词" },
    201,
  );
  p = await request();
  assert.equal(p.available.learn, 0);
  await request("study", action("extra", { kind: "learn", amount: 1 }), 409);
  assert.equal(p.queue.learn.length, 1);
  assert.equal(p.queue.learn[0].word, "newexample");
  assert.equal(p.learn, 3);
  const generated = await request("articles/generate", { words: [], demoMode: true }, 200);
  assert.deepEqual(generated.article.targetWords, []);
  const profile = { englishLevel: "B1", learningGoal: "日常提升" };
  const spelling = {prompt:false, meaning:true, pronounce:false, pause:"manual"};
  await request("settings", { ...profile, spelling });
  await request("settings", {spelling: {...spelling,pause:7}}, 400);
  assert.deepEqual((await request("settings")).spelling, spelling);
  await request("settings", { englishLevel: "Z9" }, 400);
  assert.deepEqual((await request("wordbooks?includeCatalog=1")).recommendations, ["ngsl"]);
  const latest = p.studied.find(w => w.id === p.undo);
  assert.ok(latest);
  const staleUndo = action("undo", {kind:latest.kind, id:latest.id});
  const reset = await patch(latest, edit(latest, "new"));
  assert.equal(reset.word.status, "new");
  assert.equal(reset.word.studiedTodayDate, p.day);
  await request("study", staleUndo, 409);
  p = await request();
  assert.equal(p.learn, 3);
  assert.equal(p.undo, null);
  await request("study", { ...staleUndo, version:p.version }, 409);
  const preRestore = edit(reset.word, "mastered");
  const backup = await request("backup");
  assert.equal(backup.preferences.englishLevel, "B1");
  const legacy = structuredClone(backup);
  assert.deepEqual(backup.preferences.spelling, spelling);
  for (const word of legacy.words) delete word.memory_revision;
  delete legacy.preferences.spelling;
  delete legacy.preferences.englishLevel;
  delete legacy.preferences.learningGoal;
  for (const book of legacy.wordbooks) {
    delete book.catalog_tag;
    delete book.catalog_version;
  }
  await request("backup", legacy);
  await patch(latest, preRestore, 409);
  assert.notEqual((await request("vocab/" + latest.id)).word.memoryRevision, reset.word.memoryRevision);
  assert.equal((await request("settings")).englishLevel, "B1");
  assert.deepEqual((await request("settings")).spelling, spelling);
  await request("settings", { englishLevel: null, learningGoal: null, spelling:{...spelling,pause:0} });
  await request("backup", backup);
  assert.deepEqual((await request("settings")).spelling, spelling);
  assert.equal((await request("settings")).learningGoal, profile.learningGoal);
  assert.equal((await request("settings")).englishLevel, profile.englishLevel);
  assert.equal((await request("dashboard")).plan.version, p.version);
  await request("backup", { ...backup, study_days: [{ day: "bad", value: "{}" }] }, 400);
  assert.equal((await request()).version, p.version);
  assert.equal(initial.day, p.day);
  const zone = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Shanghai" });
  assert.equal(zone.format(Date.parse(p.end)), p.day);
  assert.notEqual(zone.format(Date.parse(p.end) + 1), p.day);
  assert.equal((await request("dict/search?q=resilient")).entries[0].word, "resilient");
  const { catalogCounts } = await request("wordbooks?includeCatalog=1");
  assert.equal(catalogCounts.spoken, 721);
  assert.equal(catalogCounts.ngsl, 2809);
  assert.equal(catalogCounts.nawl, 957);
  await request("wordbooks/import", { presetTag: "unknown" }, 400);
  const books = [];
  for (const presetTag of ["spoken", "ngsl", "nawl", "zk", "gk", "cet4", "cet6", "ky", "ielts", "toefl", "gre", "pilot"]) {
    const result = await request("wordbooks/import", { presetTag, setActive: false }, 201);
    books.push(result.wordbookId);
    const imported = result.wordbooks.find(book => book.id === result.wordbookId);
    assert.equal(imported.catalogTag, presetTag);
    assert.ok(imported.catalogVersion);
    assert.ok(result.totalProcessed > 0);
    assert.equal(result.totalProcessed, catalogCounts[presetTag]);
    assert.equal(db.prepare("SELECT count(*) n FROM wordbook_words WHERE wordbook_id=?").get(result.wordbookId).n, result.totalProcessed);
    if (presetTag === "spoken") db.exec("UPDATE words SET status='fuzzy' WHERE word='the'");
    if (presetTag === "nawl") {
      assert.equal(db.prepare("SELECT count(DISTINCT word_id) n FROM wordbook_words WHERE wordbook_id IN (?,?,?)").get(...books).n, 3790);
      assert.equal(db.prepare("SELECT count(*) n FROM words WHERE word='the' AND status='fuzzy'").get().n, 1);
    }
  }
  await alignedGloss("major","主修专业",/main subject/,"n");
  await alignedGloss("see","看见",/eyes/,"v");
  await alignedGloss("kind","仁慈",/caring/,"adj");
  await alignedGloss("bank","河岸",/financial institution.*river.*account/,"n");
  await alignedGloss("baffle","使困惑",/unable to understand/,"v");
  await alignedGloss("octogenarian","八十九岁",/eighty-nine/,"adj");
  await alignedGloss("trumpet","小号",/brass instrument/,"n");
  const oldLabel=db.prepare("SELECT meaning_zh,meaning_en FROM words WHERE word='hijack'").get();
  const setLabel=db.prepare("UPDATE words SET meaning_zh=?,meaning_en=? WHERE word='hijack'");
  setLabel.run("v. 抢劫","");
  await alignedGloss("hijack","劫持",/vehicle by force/,"v");
  assert.equal((await request("vocab/lookup",{word:"hijack"})).entry.originalMeaningZh,"v. 抢劫");
  setLabel.run("v. 我的笔记","my own words");
  const personal=(await request("vocab/lookup",{word:"hijack"})).entry;
  assert.equal(personal.meaningZh,"v. 我的笔记");
  assert.equal(personal.meaningEn,"my own words");
  setLabel.run(oldLabel.meaning_zh,oldLabel.meaning_en);
  const savedMajor=db.prepare("SELECT meaning_en FROM words WHERE word='major'").get();
  db.exec("UPDATE words SET meaning_en='My own definition' WHERE word='major'");
  assert.equal((await request("vocab/lookup",{word:"major"})).entry.meaningEn,"My own definition");
  db.prepare("UPDATE words SET meaning_en=? WHERE word='major'").run(savedMajor.meaning_en);
  const sample = JSON.parse(readFileSync("src/lib/learning-sample.json", "utf8"));
  const learning = new DatabaseSync("resources/learning.sqlite",{readOnly:true});
  assert.equal(learning.prepare("SELECT count(*) n FROM content WHERE length(zh)>0").get().n,15116);
  assert.equal(learning.prepare("SELECT count(DISTINCT en) n FROM candidate WHERE credit LIKE '%tatoeba.org%'").get().n,4003);
  const senses=new DatabaseSync("resources/senses.sqlite",{readOnly:true});
  assert.equal(senses.prepare("SELECT count(*) n FROM triage").get().n,749);
  assert.equal(senses.prepare("SELECT public_zh FROM triage WHERE word='reservior'").get().public_zh,null);
  assert.equal(senses.prepare("SELECT count(*) n FROM example WHERE source='original-1'").get().n,60);
  for(const word of ["feet","goods","children"]){
    const zh=senses.prepare("SELECT pos||'. '||gloss AS zh FROM public_sense WHERE word=?").get(word).zh;
    assert.equal((await request("dict/search?q="+word)).entries.find(e=>e.word===word).meaningZh,zh);
    assert.equal((await request("vocab/lookup",{word})).entry.meaningZh,zh);
    const active=(await request("vocab?wordbookId=all&q="+word)).words.find(w=>w.word===word);
    assert.equal(active?.meaningZh,zh,word);
    assert.equal(active.hasPublicExamples,true);
    const {examples}=await request("vocab/reference?word="+word);
    assert.equal(examples.length,1);
    assert.ok(examples[0].en.toLowerCase().includes(word) && examples[0].zh && examples[0].context);
  }
  const apply = (await request("vocab/reference?word=apply")).examples;
  assert.deepEqual(apply.map(e=>[e.pos,e.gloss,e.context]),[["v","申请","基础"],["v","应用","B1"],["v","适用","进阶"]]);
  assert.equal(new Set(apply.map(e=>e.senseId)).size,3);
  for (const e of apply) {
    assert.ok(senses.prepare("SELECT 1 FROM example_link l JOIN example e ON e.id=l.example_id WHERE l.sense_id=? AND e.en=?").get(e.senseId,e.en));
  }
  const go=await request("vocab/reference?word=go");
  const future=go.examples.find(e=>e.gloss.startsWith("be going to"));
  assert.equal(exampleTarget("go",future.senseId),"going to");
  assert.ok(future.en.includes("going to"));
  const light=await request("vocab/reference?word=light");
  const bankSenses=(await request("vocab/reference?word=bank")).senses;
  assert.match(bankSenses.find(s=>s.gloss==="银行").definition,/financial institution/);
  assert.match(bankSenses.find(s=>s.gloss==="河岸，堤岸").definition,/river/);
  const weight=light.senses.find(s=>s.gloss==="轻的");
  assert.ok(light.relations.some(r=>r.senseId===weight.senseId && r.target==="heavy" && r.kind==="antonym"));
  assert.ok(light.relations.some(r=>r.senseId===weight.senseId && r.phrase==="light luggage" && r.phraseZh==="轻便的行李"));
  const charge=await request("vocab/reference?word=charge");
  const charging=charge.senses.find(s=>s.gloss==="充电");
  assert.equal(charge.relations.find(r=>r.phrase==="charge your phone").senseId,charging.senseId);
  assert.ok(charge.relations.filter(r=>r.kind==="collocation").every(r=>r.phraseZh && !r.target));
  assert.ok((await request("vocab/reference?word=large")).relations.some(r=>r.target==="big" && r.note && r.targetGloss));
  const right=await request("vocab/reference?word=right");
  for(const [gloss,opposite] of [["正确的","wrong"],["右边的","left"]]){
    const {senseId}=right.senses.find(s=>s.pos==="adj" && s.gloss===gloss);
    assert.deepEqual(right.relations.filter(r=>r.senseId===senseId && r.kind==="antonym").map(r=>r.target),[opposite]);
  }
  const globalWord=await request("vocab/reference?word=global");
  assert.deepEqual(globalWord.senses.slice(0,2).map(s=>s.gloss),["全球的","全局的"]);
  assert.ok(globalWord.examples.some(e=>e.gloss==="全球的" && e.en.includes("global network")));
  assert.ok(globalWord.examples.some(e=>e.gloss==="全局的" && e.en.includes("global setting")));
  assert.equal(light.examples.length,5);
  assert.deepEqual((await request("vocab/reference?word=newexample")).examples,[]);
  for (const [word,pos,gloss] of [
    ["tram","n","有轨电车"], ["subtle","adj","细微的，不易察觉的"],
    ["pi","n","圆周率"], ["genus","n","属（生物分类单位）"], ["cashier","n","收银员"],
    ["placebo","n","安慰剂"], ["sibling","n","兄弟姐妹中的一人"], ["zesty","adj","味道鲜明的"],
    ["stereotype","n","刻板印象"], ["projector","n","放映机"],
    ["p.m.","abbr","午后，下午"], ["b.c.","abbr","公元前"], ["mm","abbr","毫米"],
    ["no.","n","号码"], ["i.e.","adv","也就是"],
    ["charge","v","收费"], ["features","n","特征"], ["airline","n","航空公司"],
    ["dream","n","梦"], ["free","adj","免费的"], ["about","prep","关于"],
    ["kid","n","小孩"], ["kettle","n","烧水壶"], ["mr.","n","先生（用于姓氏前）"],
    ["weekday","n","工作日（周一至周五）"], ["cd-rom","n","只读光盘"],
  ]) {
    const {examples} = await request("vocab/reference?word="+word);
    const example=examples.find(e=>e.pos===pos && e.gloss===gloss);
    assert.ok(example,word);
    assert.equal(examples.length,senses.prepare("SELECT count(*) n FROM public_sense JOIN example_link ON id=sense_id WHERE word=?").get(word).n);
    if (word === "pi") assert.ok(example.en.includes("3.14") && example.zh.includes("3.14"));
    assert.ok(senses.prepare(`SELECT 1 FROM sense s JOIN example_link l ON s.id=l.sense_id
      JOIN example e ON l.example_id=e.id WHERE s.id=? AND s.word=? AND s.priority='main'
      AND e.source='reviewed-1' AND e.en=? AND e.zh=? AND e.cefr=?`)
      .get(example.senseId,word,example.en,example.zh,example.context),word);
  }
  for (const word of ["p.m.","b.c.","tram","subtle","stereotype","mm","mr.","ms.","kilo","weekday","cd-rom","album","closely","appointment","judgment","kettle"]) {
    const expected=senses.prepare("SELECT pos||'. '||gloss AS zh FROM public_sense WHERE word=?").get(word).zh;
    const {entry}=await request("vocab/lookup",{word:word.toUpperCase()});
    assert.equal(entry.word.toLowerCase(),word);
    assert.equal(entry.meaningZh,expected,word);
    assert.equal(entry.hasPublicExamples,true,word);
  }
  assert.equal((await request("vocab/lookup",{word:"application."})).entry.word,"application");
  senses.close();
  const target = "application";
  const dictionary = (await request("dict/search?q="+target)).entries[0];
  const lookup = (await request("vocab/lookup",{word:target})).entry;
  const card = (await request("vocab?wordbookId=all&q="+target)).words.find(w=>w.word===target);
  assert.equal(card.hasPublicExamples,true);
  assert.equal(dictionary.meaningZh,"n. 申请、申请表、应用，运用、应用程序");
  assert.equal(lookup.meaningZh,dictionary.meaningZh);
  assert.equal(card.meaningZh,dictionary.meaningZh);
  assert.deepEqual(card.ipa,lookup.ipa);
  assert.deepEqual(dictionary.ipa,lookup.ipa);
  assert.ok(card.ipa.us && card.ipa.uk);
  learning.close();
  assert.equal(catalogCounts.pilot, 100);
  assert.equal(Object.keys(sample).length, 100);
  const sentences = new Set();
  for (const [word, item] of Object.entries(sample)) {
    assert.match(item.uk, /^\/.+\/$/);
    assert.match(item.us, /^\/.+\/$/);
    for (const { en, zh } of [item.basic, item.advanced]) {
      assert.ok(en.toLowerCase().split(/[^a-z]+/).includes(word), word);
      assert.match(zh, /\p{Script=Han}/u);
      sentences.add(en);
    }
  }
  assert.equal(sentences.size, 200);
  // Frame fixtures only test routing, never contact the speech provider.
  for (const [accent, voice] of Object.entries(learningAudio.voices)) {
    const frame = Buffer.alloc(144, accent === "en-US" ? 1 : 2);
    frame.set([255, 243, 100, 192]);
    const bytes = Buffer.concat(Array(10).fill(frame));
    const folder = resolve(dir, "tts-learning", learningAudio.release, accent);
    mkdirSync(folder, { recursive: true });
    writeFileSync(resolve(folder, "book.mp3"), bytes);
    const url = "http://127.0.0.1:" + port + "/api/tts?accent=" + accent + "&text=book";
    const response = await fetch(url);
    assert.equal(response.headers.get("x-tts-cache"), "RECORDING");
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), bytes);
    const digest = createHash("sha256").update(voice+":"+target).digest("hex");
    mkdirSync(resolve(folder,digest.slice(0,2)),{recursive:true});
    writeFileSync(resolve(folder,digest.slice(0,2),digest+".mp3"),bytes);
    const full = await fetch("http://127.0.0.1:"+port+"/api/tts?accent="+accent+"&text="+target);
    assert.equal(full.headers.get("x-tts-cache"),"RECORDING");
    assert.deepEqual(Buffer.from(await full.arrayBuffer()), bytes);
    const key = createHash("sha256").update(voice + ":book").digest("hex");
    mkdirSync(resolve(dir, "tts-cache"), {recursive:true});
    writeFileSync(resolve(dir, "tts-cache", key + ".mp3"), bytes);
    // Explicit persona audio uses the account namespace, distinct from the shared word pack.
    const personal=createHash("sha256").update("1:"+voice+":book").digest("hex");
    writeFileSync(resolve(dir,"tts-cache",personal+".mp3"),bytes);
    const actor=await fetch(url+"&voice="+voice);
    assert.equal(actor.headers.get("x-tts-cache"),"HIT");
    assert.equal(actor.headers.get("cache-control"),"private, no-store");
    assert.equal((await fetch(url+"&voice=unknown")).status,400);
    writeFileSync(resolve(folder, "book.mp3"), "broken");
    assert.equal((await fetch(url)).headers.get("x-tts-cache"), "HIT");
  }
  console.log("PASS · 词书数量及共享进度", catalogCounts);
  db.close();
  console.log("PASS · 拼写提示、计划锁定、复习上限、幂等、冲突、强化、推荐、加练、跨日拒绝、备份与回滚");
}
try {
  await runStudyTests();
} finally {
  proc.kill();
}
