// Offline only. Record with record-grammar-v2.mjs --tense after budget approval.
import {existsSync,readFileSync} from "node:fs";
import {story,tenseTakes} from "./tense-takes.mjs";
import {model} from "./grammar-class-takes.mjs";
import {run,pcm,seconds,encode,normalize,english} from "./grammar-mix.mjs";
import {atomicAudio,speechKey,validMP3} from "../src/lib/speech-library.ts";

// Caption changes in the speech gaps of each continuous Cherry take.
const offsets={
  invite:[5.52],living:[4.5],leave:[2.46,5.85],compare:[2,5.76],
  team:[4.9],teamAnswer:[3.94],visits:[3.28],count:[5.33],one:[3.05],
};
const tracks=[];
for(const [i,rows] of story.entries()){
  const parts=[],cues=[];
  let bytes=0;
  function append(data){parts.push(data);bytes+=data.length;}
  const wait=n=>append(Buffer.alloc(Math.round(n*24000)*2));
  wait(i===0?1.65:1.15);
  for(const [id,gap,...lines] of rows){
    const {voice,text}=tenseTakes.find(t=>t.id===id);
    const key=speechKey(model+":"+voice,text);
    const reader=voice==="Jennifer";
    const path="build/grammar-recordings/"+key;
    // Recovered masters are already paced and normalized at 24 kHz.
    const mastered=existsSync(path+".pcm");
    const raw=mastered?readFileSync(path+".pcm"):run(["-i",path+".mp3","-af",reader?"atempo=0.90":normalize,...pcm]);
    // Shorten the teacher's longer explanations without speeding up the English models.
    const pace=reader?1:1.09;
    const clip=reader?(mastered?raw:english(raw)):run([...pcm,"-i","pipe:0","-af","atempo="+pace,...pcm],raw);
    const starts=[0,...offsets[id]??[]].map(t=>t/pace);
    if(starts.length!==lines.length||starts.at(-1)>=seconds(clip.length))throw Error(id);
    lines.forEach((text,j)=>cues.push({id,part:j,text,at:+(seconds(bytes)+starts[j]).toFixed(3)}));
    append(clip);
    wait(gap>=1.5?gap:gap*.77);
  }
  const file="/grammar/tense/chapter-"+(i+1)+".mp3";
  const audio=encode(Buffer.concat(parts));
  if(!validMP3(audio))throw Error(file);
  await atomicAudio("public"+file,audio);
  tracks.push({file,seconds:seconds(bytes),cues});
  console.log(file,seconds(bytes));
}
await atomicAudio("src/lib/grammar/tense-guided.json",Buffer.from(JSON.stringify(tracks,null,2)+"\n"));
