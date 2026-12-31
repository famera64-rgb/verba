import {mkdirSync,existsSync,readFileSync} from "node:fs";
import * as first from "./first-chapter.mjs";
import {DatabaseSync} from "node:sqlite";
import {model} from "./grammar-class-takes.mjs";
import {run,pcm,seconds,encode,normalize,english} from "./grammar-mix.mjs";
import {atomicAudio,speechKey,validMP3} from "../src/lib/speech-library.ts";
// A partial edit needs only the selected source recordings. Keep every other
// track and its timing intact, including the separately mastered explanations.
import {alignCaptions} from "./align-guided-captions.mjs";
import {chapterChoice,guidedChapter,chapterNames} from "./guided-chapters.mjs";
const collection=chapterChoice(process.argv.slice(2),false)?.name??"first";
const {script,units}=await guidedChapter(collection);
const withExplanations=collection!=="first";
const manifest="src/lib/grammar/"+collection+"-guided.json";
const selection=process.argv.find(a=>a.startsWith("--only="))?.slice(7);
const unitFilter=process.argv.find(a=>a.startsWith("--unit="))?.slice(7);
if(unitFilter!==undefined&&(!units.includes(unitFilter)||selection!==undefined))throw Error("Choose a single valid unit or a list of parts.");
const fullChapter=selection===undefined&&unitFilter===undefined;
// One manifest covers all the lessons in a chapter. Serialise read/mix/write
// across CLI processes, including --only and --unit. This empty build-local
// lock is released by the OS even if the process is killed halfway through.
mkdirSync("build/grammar-recordings",{recursive:true});
const guard=new DatabaseSync("build/grammar-recordings/"+collection+".mix-lock");
try{
  guard.exec("BEGIN EXCLUSIVE");
}catch(error){
  guard.close();
  if(error.errcode===5)throw Error("A "+collection+" chapter mix is still running. Wait for it to finish before starting another.");
  throw error;
}
try{
  await assemble();
}finally{
  guard.close();
}

async function assemble(){
  const data=fullChapter||(!existsSync(manifest)&&unitFilter)?{}:JSON.parse(readFileSync(manifest,"utf8"));
  const only=selection===undefined?null:new Set(selection.split(","));
  for(const item of only??[]){
    const [unit,part]=item.split(":");
    // All chapters number explanations after the teaching tracks, in source order.
    const count=units.includes(unit)&&data[unit]?data[unit].tracks.length+script(unit).solutions.length:0;
    if(!units.includes(unit)||item!==unit+":"+Number(part)||!Number.isInteger(+part)||+part<1||+part>count)
      throw Error("Expected an existing lesson and chapter, e.g. --only=Q01:1,Q02:3");
  }
  for(const unit of unitFilter?[unitFilter]:units){
    if(only&&![...only].some(item=>item.startsWith(unit+":")))continue;
    const {chapters,checks,solutions,reference=[]}=script(unit);
    const base="/grammar/"+collection+"/"+unit;
    mkdirSync("public"+base,{recursive:true});
    const tracks=only?data[unit].tracks:[];
    const explanations=only?data[unit].explanations:[];
    if(only&&tracks.length!==chapters.length)throw Error("Chapter count changed: rebuild the entire lesson");
    const extras=[];
    for(const row of reference){
      if(row.readingStep&&extras.at(-1)?.[0].readingStep===row.readingStep)extras.at(-1).push(row);
      else extras.push([row]);
    }
    for(const [i,rows] of [...chapters.map(c=>c.rows),...solutions,...extras].entries()){
      if(only&&!only.has(unit+":"+(i+1)))continue;
      const teaching=i<chapters.length;
      const parts=[],cues=[],checkpoints=[];
      let n=0;
      const add=buf=>{n+=buf.length;parts.push(buf);};
      const wait=s=>add(Buffer.alloc(2*Math.round(s*24000)));
      wait(teaching?(i===0?1.35:.75):.2);
      for(const row of rows){
        const path="build/grammar-recordings/"+speechKey(model+":"+row.voice,row.spoken??first.recordingText(row));
        const reader=row.voice==="Jennifer";
        const master=existsSync(path+".pcm");
        const raw=master?readFileSync(path+".pcm"):run(["-i",path+".mp3",...(reader?[]:["-af",normalize]),...pcm]);
        const source=row.filter&&!master?run([...pcm,"-i","pipe:0","-af",row.filter,...pcm],raw):raw;
        const clip=reader&&!master?english(source):source;
        if(clip.length<4800||clip.length>48000*(row.text.length*.85+3))throw Error("Check recording "+row.text);
        const at=seconds(n);
        // Linked questions hand off directly to the next prompt, without a second seek point.
        if(checkpoints.at(-1)?.continues&&checkpoints.at(-1).openAt===cues.at(-1)?.at){
          if(!row.stop)throw Error("Linked question needs another prompt");
          checkpoints.at(-1).resume=at;
        }
        cues.push({id:row.id??"c"+cues.length,at,caption:reader?"":row.text,lines:row.lines});
        add(clip);
        if(row.stop){
          const {step,label,review,continues}=row.stop;
          checkpoints.push({step,label,...(continues?{continues}:{}),review:cues[review].at,openAt:at,at:seconds(n)+.25,resume:seconds(n)+row.gap-.15});
        }
        wait(row.gap);
      }
      if(i>=chapters.length+solutions.length){
        const step=rows[0].readingStep;
        if(step){
          if(!/^\d+$/.test(step)||!checks[step]?.listen)throw Error("Unknown classroom reading");
          const audio=encode(Buffer.concat(parts));
          if(!validMP3(audio))throw Error("Invalid classroom reading "+unit);
          await atomicAudio("public"+base+"/listen-"+step+".mp3",audio);
          continue;
        }
        const word=rows[0].text.toLowerCase().replace(/\.$/,"");
        if(!/^[a-z]+$/.test(word))throw Error("Expected a single reference word");
        await atomicAudio("public"+base+"/form-"+word+".mp3",encode(Buffer.concat(parts)));
        continue;
      }
      const file=base+"/"+(teaching?"chapter-"+(chapters[i].asset??i+1):"explain-"+(i-chapters.length+1))+".mp3";
      const out=encode(Buffer.concat(parts));
      if(!validMP3(out))throw Error(file);
      await atomicAudio("public"+file,out);
      if(teaching)tracks[i]={file,seconds:seconds(n),cues,checkpoints,beats:[0,...cues.map(c=>c.at)]};
      else if(withExplanations)explanations[i-chapters.length]={file,seconds:seconds(n),cues:cues.map(({at})=>({at}))};
      console.log(file,seconds(n));
    }
    data[unit]={phases:chapters.map(c=>c.title),checks,tracks,...(withExplanations?{explanations}:{})};
    if(chapterNames.indexOf(collection)>=10)Object.assign(data[unit],alignCaptions(data[unit]));
    await atomicAudio("build/grammar-recordings/"+unit+"-mix.json",Buffer.from(JSON.stringify(data[unit])));
  }
  await atomicAudio(manifest,Buffer.from(JSON.stringify(data,null,2)+"\n"));
}
