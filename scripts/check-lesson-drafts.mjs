// Text-only rehearsal. Run before recording. Key placement is an editorial
// signal, never a reason to shuffle choices under a saved answer index.
import assert from "node:assert/strict";
import {captionSplits} from "./align-guided-captions.mjs";
import {chapterNames,guidedChapter} from "./guided-chapters.mjs";
import {reviewTakes} from "./grammar-review-takes.mjs";
import {isReadingStep,checkReadingStep} from "../src/lib/grammar/reading-workshop.ts";
import {selections} from "../src/lib/grammar/relative.ts";
import {positionOptions,wordTask} from "../src/lib/grammar/selection.ts";

// This guide/task format has been shared since chapter seven. New registrations
// are checked by default, including reviews unless rehearsing unfinished chapters.
const names=chapterNames.slice(chapterNames.indexOf("seventh"));
const onlyLessons=process.argv.includes("--lessons-only");
const selected=process.argv.slice(2).filter(a=>a!=="--lessons-only");
assert(selected.every(name=>names.includes(name)),"Select a guided chapter, e.g. seventh");
for(const name of selected.length?selected:names)await checkChapter(name);

async function checkChapter(name){
  const {script,units}=await guidedChapter(name);
  const guides=await import("../src/lib/grammar/"+name+".ts");
  const tasks=(await import("../src/lib/grammar/"+name+"-tasks.ts"))[name+"Tasks"];
  const formats={},keys={};
  let last,run=0;
  const slots=new Map();
  const clean=s=>s.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu,"");
  const note=(where,text)=>console.log("REVIEW",where,text);
  for(const id of units){
    const observed=new Map();
    const {steps,topics,cover,summary}=guides[name+"Lessons"][id];
    const guide=guides[name+"Practice"][id];
    const {chapters,checks,solutions,takes}=script(id);
    assert.equal(cover.length,3);
    assert.equal(steps,chapters.length);
    assert(summary.length&&summary.every(s=>s.rule&&s.examples.length&&s.examples.every(([en,zh])=>en&&zh)));
    assert.equal(tasks[id].length,topics.length,id);
    for(const [i,q] of tasks[id].entries()){
      const where=id+" #"+(i+1);
      const [label,phase,cue]=topics[i];
      assert(label&&chapters[phase].rows.some(r=>r.id===cue&&!r.stop),where+" missing example");
      const pair=guide.pairs?.[i],kind=pair?"pair":q.options?"choice":q.kind??"word";
      formats[kind]=(formats[kind]??0)+1;
      const scope=guide.selection?.[i];
      const options=q.options??(scope?positionOptions(q.sentence,kind,scope):selections(kind,q.sentence,q.pieces));
      const list=pair?pair.choices.flatMap(a=>options.map(b=>a+" / "+b)):options;
      assert(list.includes(q.answer)&&new Set(list).size===list.length,where+" invalid or duplicate options");
      if(pair){
        assert.equal(q.sentence.split("___").length,3,where+" paired task needs two visible blanks");
        assert.equal(q.answer.split(" / ")[0],pair.correct,where+" incorrect first-stage feedback");
      }else assert(q.sentence.split("___").length<=2,where+" missing pairing");
      if(kind==="word"||kind==="span"){
        // The player tokenises whitespace. Old unnumbered answers used literal
        // spaces. The same label must still identify one unique selection.
        assert(wordTask(q.sentence,scope).locate(q.answer),where+" unreachable selection");
      }
      if(kind==="order"){
        if(guide.special?.[i]==="neutralOrder"){
          const labels=q.pieces.map(v=>v.replace(/[.?!]$/,"").toLowerCase());
          assert.equal(new Set(labels).size,labels.length,where+" visually indistinguishable choices");
        }
        assert(q.pieces.length>=2&&q.pieces.length<=4&&q.pieces.join(" ")!==q.answer,where+" word order");
        if(!guide.special?.[i]&&q.pieces.some(w=>/[.?!]$/.test(w)))note(where,"final punctuation");
      }
      if(kind==="choice"){
        const k=options.indexOf(q.answer);
        const counts=keys[list.length]??=Array(list.length).fill(0);
        counts[k]++;
        const pos=list.length+"-"+k;
        run=last===pos?run+1:1;
        last=pos;
        if(run>=4)note(where,"same correct slot "+run+" times");
      }else{last=undefined;run=0}
      assert.equal(solutions[i].at(-1).text,q.why,where);
    }
    for(const check of Object.values(checks)){
      if(isReadingStep(check)){checkReadingStep(check);continue;}
      const options=check.selection?positionOptions(check.sentence,check.kind,check.selection):selections(check.kind,check.sentence,check.pieces);
      assert(options.includes(check.answer)&&new Set(options).size===options.length,id+" "+check.prompt);
      if(check.kind==="word"||check.kind==="span"){
        assert(wordTask(check.sentence,check.selection).locate(check.answer),id+" unreachable classroom selection");
      }
      assert(check.hint&&check.prompt.length<=42&&check.answer);
    }
    for(const {title,rows} of chapters){
      assert(title&&rows.length&&rows[0].lines?.length&&!rows.at(-1).stop,id+" "+title);
      for(const r of rows){
        assert(Array.isArray(r.lines)&&r.lines.every(line=>typeof line==="string"&&!(line.match(/\*/g)?.length%2)),id+" "+r.id);
        // Advanced lessons use the same punctuation boundaries when mastering audio.
        if(chapterNames.indexOf(name)>=10&&r.voice==="Cherry")captionSplits(r.text);
        const art=guides[name+"Art"]?.[id]?.[r.id];
        if(art?.kind==="text"){
          const [count,offset="0",levels]=art.items;
          if(levels!==undefined){
            const depth=levels.split(",");
            assert(depth.length===r.lines.length&&depth.every(k=>/^[012]$/.test(k)),id+" reading levels "+r.id);
          }
          assert(Number.isInteger(+count)&&+count>0&&+count<=r.lines.length&&+offset>=0,id+" reading mask "+r.id);
          assert(!r.lines.slice(+count).some(line=>line.includes("*")),id+" hidden emphasis "+r.id);
        }
        if(art?.kind==="lift"){
          const [step,offset,left,insert,right,verb]=art.items;
          const raised=["apart","verb","lift"].includes(step);
          assert(left&&insert&&right&&+offset>=0&&(!verb||right.startsWith(verb)),id+" missing words "+r.id);
          const source=r.lines[0].split("::")[0].replace(/[*~]/g,"");
          assert.equal(source,left+(raised?"":insert)+" "+right,id+" misplaced phrase "+r.id);
        }
        if(!r.stop)continue;
        const {step}=r.stop;
        const check=checks[step],at=rows.indexOf(r);
        const before=rows.slice(Math.max(0,at-2),at);
        const where=id+" · "+title+" · "+step;
        assert.equal(r.text,check.prompt,where);
        assert(r.stop.review<at&&!rows[r.stop.review].stop,where+" review must precede the question");
        if(check.kind==="choice"){
          const slot=check.pieces.indexOf(check.answer);
          const key=check.pieces.length;
          for(const [tracker,threshold] of [[observed,3],[slots,4]]){
            const old=tracker.get(key);
            const count=old?.slot===slot?old.count+1:1;
            tracker.set(key,{slot,count});
            if(count===threshold)note(where,"课堂同题型连续 "+count+" 次答案在第 "+(slot+1)+" 项");
          }
        }
        // These are editing leads. A repeated sentence can test a different relation.
        const target=clean(check.sentence);
        const prior=before.flatMap(c=>c.lines);
        if(target.length>=6&&prior.some(x=>clean(x.split("::")[0])===target))
          note(where,"沿用刚展示的句子，核对是否需要新的判断");
        if(isReadingStep(check))continue;
        const picked=check.selection?wordTask(check.sentence,check.selection).label(check.answer).split("（")[0]:check.answer;
        const evidence=clean(picked);
        if(evidence.length>=2&&[title,r.text,...before.map(c=>c.text),...prior.filter(x=>x.includes("*")||x.includes("~"))].some(x=>clean(x).includes(evidence)))
          note(where,"答案在标题、口令或最近两拍出现，复核是否泄题");
      }
    }
    const rows=[...chapters.flatMap(s=>s.rows),...solutions.flat()];
    for(const [i,row] of rows.entries()){
      assert(!/___|undefined|\*|@\d|::/.test(row.text),id+" "+row.text);
      if(row.voice==="Jennifer"){
        assert(!/[一-龥]/u.test(row.text),id+" "+row.text);
        // The speaker may stress words or pause. Catch stale take overrides
        // before spending money. A real pronunciation rewrite needs a listen.
        const words=s=>s.normalize("NFKC").toLowerCase().replace(/[’']/g,"").match(/[\p{L}\p{N}]+/gu);
        if(row.spoken)assert.deepEqual(words(takes[i].text),words(row.text),id+" mismatched reading "+row.text);
      }
    }
    console.log(id,steps+" sections",Object.keys(checks).length+" stops",topics.length+" tasks");
  }
  if(!onlyLessons)for(const take of reviewTakes(name))assert(take.text&&!/[一-龥]/u.test(take.text));
  console.log({formats,keys});
}
