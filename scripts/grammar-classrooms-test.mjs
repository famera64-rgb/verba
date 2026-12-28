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
const board={frame:(_,id)=>id==="b"?"自定板书":undefined,beats:()=>[1.4]};
const {cues,beats}=boardTrack({cues:[{id:"a",at:1,caption:"",lines:["*look*::看"]},{id:"b",at:3,caption:"",lines:[]}],checkpoints:[{openAt:1,resume:2.8}]},0,board);
assert.deepEqual(beats,[0,1,1.4,2.8]);
const at=time=>renderToStaticMarkup(React.createElement(LessonBoard,{phase:0,time,cues,board,heading:"示例"}));
assert(at(1).includes("<b>look</b>")&&at(2.8).includes("自定板书"));
assert.equal(fresh.recommended.id,"A01");
assert.equal(fresh.nextAfter("A01").id,"Q01");
assert.equal(fresh.nextAfter("Q05-v2").id,"Q06-v2");
assert(!fresh.nextAfter("Q06-v2")&&!fresh.nextAfter("Q01")&&!fresh.nextAfter("B01"));
assert.equal(plan({Q01:"需要巩固"}).recommended.id,"Q01");
assert.equal(plan({}).recommended.id,"A03");
assert.equal(plan({A02:"未开始",A03:"未开始"}).recommended.id,"A02");
assert.equal(plan({A03:"未开始"}).nextAfter("A02").id,"A03");
assert(!plan({}).nextAfter("A03")&&!plan({}).reviewFor(2));
assert.equal(plan({Q02:"未开始","Q04-v2":"学习中"}).recommended.id,"Q04-v2");
assert.equal(plan({Q01:"学习中"}).nextAfter("A01").status,"学习中");
const {default:Player,WordSelection}=loadModule("../src/components/ClauseClass");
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
const baseline={"relative-clauses-v2":[2,25,10],T07:[3,3,5],"Q06-v2":[2,5,5],B01:[2,6,5],A02:[2,4,5],A03:[1,4,5]};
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
  if(course.chapter===2){
    const {script}=await import("./second-chapter.mjs");
    const source=script(id);
    const {tracks,checks,Board,review}=course.presentation;
    assert.deepEqual(source.checks,checks);
    const stages=tracks.flatMap(t=>t.checkpoints.map(c=>c.step));
    assert.equal(new Set(stages).size,id==="A02"?5:6);
    if(id==="A02"){
      const q=l.questions[0];
      assert.equal(q[2][q[3]],"clear / clearly");
      assert.equal(course.practice.pairs[0].correct,"clear");
      assert.equal(source.solutions[0][0].text,"Mia has a clear voice. She speaks clearly.");
      assert.equal(checks[4].answer,"slow");
      assert(course.summary.every(note=>note.heading&&note.rule));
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
        assert(!html.includes("undefined")&&!html.includes("___|"));
        if(cue.lines.some(line=>line.includes("["))){
          assert.equal(html.match(/data-from="true"/g)?.length,1);
          assert.equal(html.match(/data-to="true"/g)?.length,1);
        }
      }
      for(const stop of t.checkpoints){
        const scene=checks[stop.step];
        assert(stop.review<stop.openAt&&stop.openAt<stop.at&&stop.at<stop.resume&&stop.resume<t.seconds);
        assert(t.beats.includes(stop.resume)&&t.cues.some(c=>c.at===stop.openAt&&c.caption===scene.prompt));
        assert.equal(sceneOptions(scene).filter(v=>v===scene.answer).length,1);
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
    assert(!text(0,"wonder").includes("Does Mia like tea?"));
    assert(text(0,"askTea").includes("Does Mia like tea?"));
    assert.equal(text(1,"move").split("Mia").length,2);
    assert(text(1,"move",1).replaceAll(" ","").includes("IsMiaastudent?"));
    assert(!text(2,"meaning").includes("do not"));
    assert(text(2,"meaning",7).includes("do not"));
    assert(!text(3,"does").includes("Does Mia"));
    assert(text(3,"does",5).includes("Does Mia … music?"));
    assert(text(3,"why").includes("Does Mia like music?"));
    assert(!frame(3,"why").includes('data-cross="true"'));
    assert(frame(3,"why",2).includes('data-cross="true"'));
    assert(!text(3,"why",2).includes("Mia does not like tea."));
    assert(text(3,"why",3.5).includes("Mia does not like tea."));
    assert(!text(4,"recallBe").includes("Is the room quiet?"));
    assert(frame(4,"method").includes('data-later="true"'));
    assert(!frame(4,"method",5).includes('data-later="true"'));
  }
  if(course.basic){
    const {tracks,checks,review}=course.presentation;
    const {Board}=course.presentation;
    const parsed=script(course.basic);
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
        assert(!seen.has(stop.step));
        seen.add(stop.step);
        const q=checks[stop.step];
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
        assert(frame.replace(/<[^>]+>/g,"").includes(q.answer)||q.kind!=="choice"||course.basic==="A01",id+" missing answer "+stop.label);
        if(stop.continues){
          const next=t.checkpoints[t.checkpoints.indexOf(stop)+1];
          assert(next&&next.openAt>stop.resume);
          assert.equal(q.sentence.replace("___",q.answer),checks[next.step].sentence);
        }
      }
      for(const [j,time] of t.beats.entries()){
        assert(time<t.seconds&&(!j||time>t.beats[j-1]));
        const board=renderToStaticMarkup(React.createElement(Board,{phase:i,time}));
        assert(board.includes(phases[i])||i===0&&time<t.cues[0].at);
      }
    }
    assert.equal(seen.size,Object.keys(checks).length);
    if(course.basic==="Q02"){
      assert.match(checks[5].wordHints.is,/找到了动词/);
      assert.match(rangeCorrection(checks[5],"cat is small"),/多圈/);
    }
    if(course.basic==="Q04")assert.notEqual(checks[4].wordHints.wash,checks[4].wordHints.washs);
    const markup=(phase,id,offset=0)=>{
      const time=tracks[phase].cues.find(c=>c.id===id).at+offset;
      return renderToStaticMarkup(React.createElement(Board,{phase,time}));
    };
    const visible=(phase,id,offset=0)=>{
      return markup(phase,id,offset).replace(/<p [^>]*aria-hidden="true"[^>]*>.*?<\/p>/gs,"")
        .replace(/<span data-hidden="true"[^>]*>.*?<\/span>/gs,"").replace(/<[^>]+>/g,"");
    };
    if(course.basic==="A01"){
      assert(!visible(2,"c1").includes("I watch birds."));
      assert(visible(2,"c4",5).includes("观察 · 动词"));
      assert(!visible(2,"c15").includes("一次散步 · 名词"));
      assert(visible(2,"c16",6).includes("步行 · 动词"));
      assert(!visible(3,"c4").includes("手表 · 名词"));
    }
    if(course.basic==="Q01"){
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
      assert.equal(seen.size,8);
      assert.match(markup(0,"c9"),/data-ending="true">is</);
      assert.match(markup(0,"c11",2),/data-ending="true">walks</);
      assert(!markup(0,"c11",2).includes('data-ending="true">is'));
      assert.match(markup(1,"c7",5),/data-ending="true">s</);
      assert(visible(2,"c13",3).includes("I study English."));
      assert.match(markup(2,"c13",5.6),/data-inserted="false"/);
      assert.match(markup(2,"c13",7.1),/data-inserted="true"/);
      assert.equal(tracks[3].checkpoints.length,2);
      assert(!visible(4,"c0").includes("Lily"));
      assert.match(markup(4,"c6"),/data-inserted="true"/);
      assert.equal(l.questions[0][2][l.questions[0][3]],"walks");
      assert.match(course.practice.hint(0,"is walks",null),/is/);
      assert.match(course.practice.hint(0,"walk",null),/she/);
    }
    if(course.basic==="Q05"){
      assert(!visible(0,"c2").includes("not tired"));
      assert(visible(0,"c3").includes("Mia is not tired."));
      assert(visible(2,"c4").includes("Mia does not … tea."));
      assert(visible(2,"c4",3).includes("Mia does not like tea."));
      assert(!visible(3,"c18").includes("___"));
      assert(visible(3,"c18",2).includes("They …"));
      assert(!visible(3,"c18",2).includes("They do not"));
      assert(!visible(3,"c19",2).includes("They do not have"));
      assert(visible(3,"c20",3).includes("They do not have a ball."));
      assert(visible(4,"c16").includes("doesn’t → does not"));
      assert(!visible(5,"c4").includes("does not like"));
      assert(visible(5,"c6",13).includes("We do not like tea."));
      for(const step of [3,4,5,6,7,8,9,10]){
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
    assert(html.includes('aria-label="'+phases[phase]+'" aria-current="step"'),id+" phase "+i);
  }
  for(let i=intro;i<total;i++){
    assert(render(i).includes("练习题号"));
    assert(render(i,true).includes("在提示下答对了"));
  }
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
