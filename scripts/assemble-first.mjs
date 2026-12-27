import {mkdirSync,existsSync,readFileSync} from "node:fs";
import {script,units,recordingText} from "./first-chapter.mjs";
import {model} from "./grammar-class-takes.mjs";
import {run,pcm,seconds,encode,normalize,english} from "./grammar-mix.mjs";
import {atomicAudio,speechKey,validMP3} from "../src/lib/speech-library.ts";
const data={};
for(const unit of units){
  const {chapters,checks,solutions}=script(unit);
  const base="/grammar/first/"+unit;
  mkdirSync("public"+base,{recursive:true});
  const tracks=[];
  for(const [i,rows] of [...chapters.map(c=>c.rows),...solutions].entries()){
    const teaching=i<chapters.length;
    const parts=[],cues=[],checkpoints=[];
    let n=0;
    const add=buf=>{n+=buf.length;parts.push(buf);};
    const wait=s=>add(Buffer.alloc(2*Math.round(s*24000)));
    wait(teaching?(i===0?1.35:.75):.2);
    for(const row of rows){
      const path="build/grammar-recordings/"+speechKey(model+":"+row.voice,recordingText(row));
      const reader=row.voice==="Jennifer";
      const master=existsSync(path+".pcm");
      const raw=master?readFileSync(path+".pcm"):run(["-i",path+".mp3","-af",reader?(recordingText(row).includes(", ")?"anull":"atempo=0.90"):normalize,...pcm]);
      const clip=reader&&!master?english(raw):raw;
      if(clip.length<4800||clip.length>48000*(row.text.length*.85+3))throw Error("Check recording "+row.text);
      const at=seconds(n);
      cues.push({id:"c"+cues.length,at,caption:reader?"":row.text,lines:row.lines});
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
    if(teaching)tracks.push({file,seconds:seconds(n),cues,checkpoints,beats:[0,...cues.map(c=>c.at)]});
    console.log(file,seconds(n));
  }
  data[unit]={phases:chapters.map(c=>c.title),checks,tracks};
  await atomicAudio("build/grammar-recordings/"+unit+"-mix.json",Buffer.from(JSON.stringify(data[unit])));
}
await atomicAudio("src/lib/grammar/first-guided.json",Buffer.from(JSON.stringify(data,null,2)+"\n"));
