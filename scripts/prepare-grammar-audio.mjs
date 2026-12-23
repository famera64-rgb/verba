// Offline mix only. No API calls, credentials, or student data.
// node --experimental-strip-types scripts/prepare-grammar-audio.mjs [recording directory]
import {execFileSync} from "node:child_process";
import {readFile,writeFile} from "node:fs/promises";
import {join} from "node:path";
import {validMP3,atomicAudio} from "../src/lib/speech-library.ts";
import {lessonTakes} from "../src/lib/grammar/relative-narration.ts";

const source=process.argv[2]||".next/lesson-audition/relative";
const dir="public/grammar/relative";
const manifest="src/lib/grammar/relative-audio.json";
const previous=JSON.parse(await readFile(manifest,"utf8"));
// This mix uses the six original takes only. Never synthesize error examples,
// Chinese ordering instructions or multi-line comparisons as English.
const sentences=Object.keys(previous["en-US"].examples).filter(line=>/^en-US-[1-6]\.mp3$/.test(previous["en-US"].examples[line]));
if(sentences.length!==6)throw Error("Missing original example tracks");
const ffmpeg=(input,args)=>execFileSync("ffmpeg",["-nostdin","-loglevel","error",...args,"pipe:1"],
  {input,windowsHide:true,maxBuffer:16000000,timeout:30000});
const encode=pcm=>ffmpeg(pcm,["-f","s16le","-ar","24000","-ac","1","-i","pipe:0","-codec:a","libmp3lame","-b:a","96k","-f","mp3"]);

const cache=new Map();
async function clip(recording){
  if(!cache.has(recording)){
    const data=await readFile(join(source,recording+".mp3"));
    const tempo=recording.startsWith("Jennifer-")?"atempo=0.90,":"";
    const pcm=ffmpeg(data,["-i","pipe:0","-af",tempo+"loudnorm=I=-18:TP=-2:LRA=8",
      "-ar","24000","-ac","1","-f","s16le"]);
    if(pcm.length<16000)throw Error("Short recording: "+recording);
    cache.set(recording,pcm);
  }
  return cache.get(recording);
}

const starts={},audio=[],outputs=new Map();
let samples=0;
for(const {recording,pause,captions} of lessonTakes){
  const part=await clip(recording);
  let last=-1;
  for(const [id,offset] of captions){
    if(id in starts||offset<=last||offset>=part.length/48000)throw Error("Check cue: "+id);
    starts[id]=Number((samples/24000+offset).toFixed(3));
    last=offset;
  }
  const space=Buffer.alloc(Math.round(24000*pause)*2);
  audio.push(part,space);
  samples+=(part.length+space.length)/2;
}

const file="classroom.mp3";
outputs.set(file,encode(Buffer.concat(audio)));
const examples={...previous["en-US"].examples};
for(const text of sentences){
  // Keep the sentence-to-recording mapping stable when the order of the exercises changes.
  const filename=previous["en-US"].examples[text];
  const id=filename?.match(/^en-US-(\d+)\.mp3$/)?.[1];
  if(!id||!previous["en-GB"].examples[text])throw Error("Missing recording mapping for "+text);
  examples[text]=filename;
  outputs.set(filename,encode(await clip("Jennifer-example"+id)));
}
for(const [name,data] of outputs)if(!validMP3(data))throw Error("Invalid output: "+name);
const seconds=Number((samples/24000).toFixed(3));
const result={
  lesson:{...previous.lesson,file,teacher:"Maia",reader:"Jennifer",starts,seconds},
  "en-US":{voice:"Jennifer",examples},
  "en-GB":{voice:previous["en-GB"].voice,examples:previous["en-GB"].examples},
};
for(const [name,data] of outputs)await atomicAudio(join(dir,name),data);
await writeFile(manifest,JSON.stringify(result,null,2)+"\n");
console.log({seconds,starts,examples:sentences.size});
