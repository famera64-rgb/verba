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
  mod.require=id=>load(id.startsWith("@/")?resolve("src",id.slice(2)+(id.endsWith("/relative-guided")?".ts":"")):id);
  mod._compile(code,path);
};
loadModule.extensions[".ts"]=loadModule.extensions[".tsx"]=compile;
loadModule.extensions[".css"]=mod=>{mod.exports={};};
const {selections}=loadModule("../src/lib/grammar/relative");
const {script}=await import("./first-chapter.mjs");
const {lessons}=loadModule("../src/lib/grammar/content");
const {classrooms,validateClassroom}=loadModule("../src/components/grammarClassrooms");
const {default:Player}=loadModule("../src/components/ClauseClass");
const {course:preview,questions}=loadModule("../src/app/grammar-preview/a01");
for(const l of lessons.filter(l=>l.unit==="互动课堂"))assert(classrooms.has(l.id),l.id);
assert(!classrooms.has(preview.id)&&!lessons.some(l=>l.id===preview.id));
assert(classrooms.has("A01"));
assert.throws(()=>validateClassroom({...preview,skills:[]},5,4),/逐题回顾/);
assert.throws(()=>validateClassroom({...preview,starts:[0,3,2,3,4]},5,4),/课堂阶段/);
const baseline={"relative-clauses-v2":[2,25,10],T07:[3,3,5],"Q06-v2":[2,5,5],B01:[2,6,5]};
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
  if(course.basic){
    const {tracks,checks,review}=course.presentation;
    const parsed=script(course.basic);
    assert.equal(tracks.length,parsed.chapters.length);
    const seen=new Set();
    for(const [i,t] of tracks.entries()){
      assert(readFileSync("public"+t.file).length>2000);
      assert.equal(t.cues.length,parsed.chapters[i].rows.length);
      for(const [n,c] of t.cues.entries()){
        assert(c.at>(t.cues[n-1]?.at??0)&&c.at<t.seconds);
        assert.deepEqual(c.lines,parsed.chapters[i].rows[n].lines);
      }
      for(const stop of t.checkpoints){
        assert(stop.review<stop.openAt&&stop.openAt<stop.at&&stop.at<stop.resume&&stop.resume<t.seconds);
        assert(!seen.has(stop.step));
        seen.add(stop.step);
        const q=checks[stop.step];
        const choices=selections(q.kind,q.sentence,q.pieces);
        assert.equal(choices.filter(v=>v===q.answer).length,1,q.sentence);
      }
    }
    assert.equal(seen.size,Object.keys(checks).length);
    for(const [n,,step] of course.skills.flatMap(g=>g.topics)){
      const t=tracks[step];
      const cue=t.cues.find(c=>c.id===review[n]);
      assert(cue&&!t.checkpoints.some(c=>c.openAt===cue.at));
      assert(readFileSync("public/grammar/first/"+course.basic+"/explain-"+(n+1)+".mp3").length>2000);
      assert.equal(parsed.solutions[n].at(-1).text,l.questions[n][5]);
    }
  }
  const review=l.questions.slice(0,practice).map(([prompt,sentence,options,answer,hint,explanation,kind="choice",pieces=[]])=>{
    assert(options[answer]&&hint&&explanation);
    return {prompt,sentence,options,kind,pieces,hint,first:answer,selected:answer,feedback:{answer,explanation,independent:false}};
  });
  const total=intro+practice;
  function render(step,solved=false){
    const q=review[step-intro];
    const lesson={id,step,total,practiceCount:practice,complete:solved,
      question:!q?null:solved?q:{...q,hint:null,first:null,selected:null,feedback:null},
      items:review.map(()=>({done:solved,helped:solved})),helpedSteps:solved?review.map((_,i)=>i):[],review:step===total?review:[]};
    return renderToStaticMarkup(React.createElement(Player,{course,lesson,accent:"en-US",busy:false}));
  }
  for(let i=0;i<intro;i++){
    const html=render(i);
    const phase=starts.findLastIndex(n=>n<=i);
    assert(html.includes('aria-label="'+phases[phase]+'" aria-current="step"'),id+" phase "+i);
  }
  for(let i=intro;i<total;i++){
    assert(render(i).includes("练习题号"));
    assert(render(i,true).includes("在提示下答对了"));
  }
  const recap=render(total,true);
  for(let i=1;i<=practice;i++)assert(recap.includes("回看第 "+i+" 题的讲解"));
  console.log("PASS",id,intro,"teaching steps,",practice,"exercises and review");
}
