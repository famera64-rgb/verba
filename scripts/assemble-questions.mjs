// Offline build. Record missing cues with record-grammar-v2.mjs --questions first.
import {readFileSync,mkdirSync,existsSync} from "node:fs";
import * as questions from "./questions-takes.mjs";
import * as subjects from "./subject-takes.mjs";
const subject=process.argv.includes("--subject");
const {chapters,solutions}=subject?subjects:questions;
const takes=subject?subjects.subjectTakes:questions.questionTakes;
import {model} from "./grammar-class-takes.mjs";
import {run,pcm,seconds,encode,normalize,english} from "./grammar-mix.mjs";
import {atomicAudio,speechKey,validMP3} from "../src/lib/speech-library.ts";
const unit=subject?"subject":"questions";
const base="/grammar/"+unit;
mkdirSync("public"+base,{recursive:true});
const tracks=[];
const sets=process.argv.includes("--teaching-only")?chapters:[...chapters,...solutions];
for(const [index,rows] of sets.entries()){
  const teaching=index<chapters.length;
  const parts=[],cues=[];
  let bytes=0;
  function add(data){parts.push(data);bytes+=data.length;}
  const wait=n=>add(Buffer.alloc(Math.round(24000*n)*2));
  wait(teaching?(index===0?1.4:.8):.18);
  for(const {id,text,lines,gap,voice,translation} of rows){
    const path="build/grammar-recordings/"+speechKey(model+":"+voice,takes.find(t=>t.id===id).text);
    const reader=voice==="Jennifer";
    const mastered=existsSync(path+".pcm");
    const raw=mastered?readFileSync(path+".pcm"):run(["-i",path+".mp3",...(reader?[]:["-af",normalize]),...pcm]);
    const clip=mastered?raw:reader?english(raw):run([...pcm,"-i","pipe:0","-af","atempo=1.09",...pcm],raw);
    // An isolated click follows "ready" after 300 ms of silence. Keep cue timing intact.
    if(id==="ready"&&!mastered)clip.fill(0,Math.round(1.22*24000)*2);
    if(!clip.length||cues.some(c=>c.id===id))throw Error(id);
    cues.push({id,at:seconds(bytes),caption:reader?(translation??""):text,lines});
    add(clip);
    wait(gap);
  }
  const file=base+"/"+(teaching?"chapter-"+(index+1):"explain-"+(index-chapters.length+1))+".mp3";
  const data=encode(Buffer.concat(parts));
  if(!validMP3(data))throw Error(file);
  await atomicAudio("public"+file,data);
  if(teaching)tracks.push({file,seconds:seconds(bytes),cues});
  console.log(file,seconds(bytes));
}
await atomicAudio("src/lib/grammar/"+unit+"-guided.json",Buffer.from(JSON.stringify(tracks,null,2)+"\n"));
