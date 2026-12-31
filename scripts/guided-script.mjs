import assert from "node:assert/strict";
import {isReadingStep,checkReadingStep} from "../src/lib/grammar/reading-workshop.ts";
import {recordingText} from "./first-chapter.mjs";

// These chapters share recording and checkpoint mechanics. The lesson decides
// the order, number of stops, board, and pacing of each example.
export function guidedScript(unit,exercises){
  const chapters=[],checks={};
  let step=0;
  function part(title,asset){chapters.push({title,asset,rows:[]});}
  function say(id,text,lines,gap=.8,voice="Cherry"){
    const rows=chapters.at(-1).rows;
    assert(!rows.some(r=>r.id===id)&&text&&gap>0,id);
    rows.push({id,text,lines:lines??rows.at(-1).lines,gap,voice});
  }
  function read(id,text,lines=[text],gap=.92){say(id,text,lines,gap,"Jennifer");}
  function ask(id,label,reviewId,prompt,scene,continues=false){
    const rows=chapters.at(-1).rows;
    const review=rows.findIndex(r=>r.id===reviewId);
    assert(review>=0&&scene.hint&&scene.sentence,label);
    if(isReadingStep(scene))checkReadingStep({...scene,prompt});
    else assert(scene.answer,label);
    checks[++step]={kind:scene.pieces?"choice":"word",prompt,...scene};
    say(id,prompt,scene.sentence.split("\n"),1.65);
    rows.at(-1).stop={step,label,review,...(continues?{continues}:{})};
  }

  function finish(reference=[],readings={}){
    // Optional readings are separate from the teacher track. Keep a pause at
    // each line break even if two sentences happen to share the same voice.
    const listening=Object.entries(checks).flatMap(([step,check])=>
      isReadingStep(check)&&check.listen?check.sentence.split("\n").map(text=>
        ({voice:"Jennifer",text,gap:.66,readingStep:step})):[]);
    if(listening.length)reference=reference.concat(listening);
    const solutions=exercises.map(q=>[
      {voice:"Jennifer",text:q.reading??q.answer.split(" / ").reduce((line,word)=>line.replace("___",word),q.sentence).replaceAll("\n"," "),gap:.75},
      ...(q.echo?[{voice:"Jennifer",text:q.echo,gap:.85}]:[]),
      {voice:"Cherry",text:q.why,gap:.8}
    ]);
    const takes=[...chapters.flatMap(c=>c.rows),...solutions.flat(),...reference].map((row,i)=>{
      // Listening corrections apply equally to examples, repetitions and graded explanations.
      // The transcript that the learner reads is never used to store a pronunciation hint.
      const edit=row.voice==="Jennifer"&&Object.hasOwn(readings,row.text)?readings[row.text]:null;
      if(edit?.spoken)row.spoken=edit.spoken;
      if(edit?.filter)row.filter=edit.filter;
      const id=unit+"-"+i;
      return {id,file:id+".mp3",text:row.spoken??recordingText(row),voice:row.voice};
    });
    return {chapters,checks,solutions,takes,reference};
  }
  return {chapters,part,say,read,ask,finish};
}

// The public board, server exercises and recording script share unit IDs.
// Only the recording tools need both the script and the scored explanations.
export function guidedCollection(practice,teachers,readings={}){
  const units=Object.keys(teachers);
  assert.deepEqual(units,Object.keys(practice),"Recording and exercise order differ");
  function script(unit){
    assert(Object.hasOwn(teachers,unit));
    const lesson=guidedScript(unit,practice[unit]);
    teachers[unit](lesson);
    return lesson.finish([],readings[unit]);
  }
  return {units,script};
}
