import {mkdirSync,existsSync,readFileSync} from "node:fs";
import * as first from "./first-chapter.mjs";
import {model} from "./grammar-class-takes.mjs";
import {run,pcm,seconds,encode,normalize,english} from "./grammar-mix.mjs";
import {atomicAudio,speechKey,validMP3} from "../src/lib/speech-library.ts";
// A partial edit needs only the selected source recordings. Keep every other
// track and its timing intact, including the separately mastered explanations.
const second=process.argv.includes("--second");
const {script,units}=second?await import("./second-chapter.mjs"):first;
const collection=second?"second":"first";
const manifest="src/lib/grammar/"+collection+"-guided.json";
const selection=process.argv.find(a=>a.startsWith("--only="))?.slice(7);
const data=selection===undefined?{}:JSON.parse(readFileSync(manifest,"utf8"));
const only=selection===undefined?null:new Set(selection.split(","));
for(const item of only??[]){
  const [unit,part]=item.split(":");
  // Both chapters number explanations after the teaching tracks, in source order.
  const count=units.includes(unit)?data[unit].tracks.length+script(unit).solutions.length:0;
  if(!units.includes(unit)||item!==unit+":"+Number(part)||!Number.isInteger(+part)||+part<1||+part>count)
    throw Error("Expected an existing lesson and chapter, e.g. --only=Q01:1,Q02:3");
}
for(const unit of units){
  if(only&&![...only].some(item=>item.startsWith(unit+":")))continue;
  const {chapters,checks,solutions}=script(unit);
  const base="/grammar/"+collection+"/"+unit;
  mkdirSync("public"+base,{recursive:true});
  const tracks=only?data[unit].tracks:[];
  const explanations=only?data[unit].explanations:[];
  if(only&&tracks.length!==chapters.length)throw Error("Chapter count changed: rebuild the entire lesson");
  for(const [i,rows] of [...chapters.map(c=>c.rows),...solutions].entries()){
    if(only&&!only.has(unit+":"+(i+1)))continue;
    const teaching=i<chapters.length;
    const parts=[],cues=[],checkpoints=[];
    let n=0;
    const add=buf=>{n+=buf.length;parts.push(buf);};
    const wait=s=>add(Buffer.alloc(2*Math.round(s*24000)));
    wait(teaching?(i===0?1.35:.75):.2);
    for(const row of rows){
      const path="build/grammar-recordings/"+speechKey(model+":"+row.voice,first.recordingText(row));
      const reader=row.voice==="Jennifer";
      const master=existsSync(path+".pcm");
      const raw=master?readFileSync(path+".pcm"):run(["-i",path+".mp3",...(reader?[]:["-af",normalize]),...pcm]);
      const source=row.filter&&!master?run([...pcm,"-i","pipe:0","-af",row.filter,...pcm],raw):raw;
      const clip=reader&&!master?english(source):source;
      if(clip.length<4800||clip.length>48000*(row.text.length*.85+3))throw Error("Check recording "+row.text);
      const at=seconds(n);
      cues.push({id:row.id??"c"+cues.length,at,caption:reader?"":row.text,lines:row.lines});
      add(clip);
      if(row.stop){
        const {step,label,review}=row.stop;
        checkpoints.push({step,label,review:cues[review].at,openAt:at,at:seconds(n)+.25,resume:seconds(n)+row.gap-.15});
      }
      wait(row.gap);
    }
    const file=base+"/"+(teaching?"chapter-"+(i+1):"explain-"+(i-chapters.length+1))+".mp3";
    const out=encode(Buffer.concat(parts));
    if(!validMP3(out))throw Error(file);
    await atomicAudio("public"+file,out);
    if(teaching)tracks[i]={file,seconds:seconds(n),cues,checkpoints,beats:[0,...cues.map(c=>c.at)]};
    else if(second)explanations[i-chapters.length]={file,seconds:seconds(n),cues:cues.map(({at})=>({at}))};
    console.log(file,seconds(n));
  }
  data[unit]={phases:chapters.map(c=>c.title),checks,tracks,...(second?{explanations}:{})};
  await atomicAudio("build/grammar-recordings/"+unit+"-mix.json",Buffer.from(JSON.stringify(data[unit])));
}
await atomicAudio(manifest,Buffer.from(JSON.stringify(data,null,2)+"\n"));
