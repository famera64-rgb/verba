// Master public speech locally. Only record-grammar-v2 --continuous --record can request new takes.
import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";
import {join} from "node:path";
import {intro,teacher,model,takes,notes,prompts} from "./grammar-class-takes.mjs";
import {atomicAudio,speechKey,validMP3} from "../src/lib/speech-library.ts";
const folder="public/grammar/relative";
const original=JSON.parse(readFileSync("src/lib/grammar/relative-audio.json","utf8"));
const pcm=["-ar","24000","-ac","1","-f","s16le"];
const run=(args,input)=>execFileSync(process.env.FFMPEG_PATH||"ffmpeg",["-hide_banner","-loglevel","error",...args,"pipe:1"],
  {input,maxBuffer:48*1024*1024,windowsHide:true});
const subdir=teacher.toLowerCase();
const source=run(["-i",join(folder,original.lesson.file),...pcm]);
const captions={};
// Relative to the start of each Cherry paragraph. "girl" doubles as a seek target
// after a correct answer and must land inside the silence before 两句话.
const openingOffsets={
  listen:1.32,girl:1.16,question:3.47,replace:6.61,move:9.83,listenAgain:12.69,
  focus:2.86,explain:6.53,rule:8.25,hide:1.53,check:3.5,
  meaning:1.15,detail:4.2,restore:5.96
};
const seconds=n=>+(n/48000).toFixed(3);
const encode=data=>run([...pcm,"-i","pipe:0","-b:a","96k","-f","mp3"],data);
const normalize="loudnorm=I=-19:TP=-2:LRA=8";
function introduction(){
  const parts=[];
  let bytes=0;
  for(const [index,take] of intro.entries()){
    const id=take.captions[0][0];
    const start=original.lesson.starts[id];
    const next=intro[index+1]?.captions[0][0]??"turn";
    const end=original.lesson.starts[next]-take.pause;
    // Only Jennifer's English is reused. The original narration is never spliced into a new voice.
    const reader=take.recording.startsWith("Jennifer-");
    const part=reader?run([...pcm,"-i","pipe:0","-af",normalize,...pcm],
      source.subarray(Math.round(start*24000)*2,Math.round(end*24000)*2)):decode("opening-"+id);
    const duration=seconds(part.length);
    let last=-1;
    for(const [cue] of take.captions){
      const at=cue===id?0:openingOffsets[cue];
      if(!(at>last&&at<duration))throw Error("Invalid opening cue "+cue);
      last=at;
      captions[cue]=+(seconds(bytes)+at).toFixed(3);
    }
    const gap=Buffer.alloc(Math.round(24000*take.pause)*2);
    parts.push(part,gap);
    bytes+=part.length+gap.length;
  }
  return Buffer.concat(parts);
}
function decode(id){
  if(id==="intro")return introduction();
  if(id.startsWith("en-")){
    const file="en-US-"+id.slice(3)+".mp3";
    if(!Object.values(original["en-US"].examples).includes(file))throw Error(file);
    return run(["-i",join(folder,file),"-af",normalize,...pcm]);
  }
  const take=takes.find(t=>t.id===id);
  if(!take)throw Error("Unknown take "+id);
  const key=speechKey(model+":"+take.voice,take.text);
  return run(["-i",join("build/grammar-recordings",key+".mp3"),"-af",
    (take.voice==="Jennifer"?"atempo=0.90,":"")+normalize,...pcm]);
}
// Each pause belongs to the preceding utterance. Checkpoints sit inside these gaps.
const chapters={
  opening:[["intro",.25],["name",3.25],["middle",.82]],
  book:[["en-14",.55],["book",1.05],["boughtBook",.55],["bought",1.55],["place",1.55],
    ["insert",.88],["en-7",.55],["which",1.12],["en-8",.55],["select",1.55],["back",1.4]],
  tickets:[["en-2",.62],["tickets",1.78],["price",1.6],["core",2.25],["turn",1.18]],
  roles:[["en-5",.58],["caller",1.5],["subject",2],["en-6",.55],["receiver",1.55],["omit",1.85],
    ["rule",2.65],["en-9",.65],["shelf",1.55],["fell",1.8],["en-15",.54],["repeat",1.5],["once",2],
    ["en-3",.55],["nurse",1.5],["gap",2.2],["order",1.55],["en-10",.62],["ordered",1.55]],
  challenge:[["en-11",.56],["verb",1.8],["adverb",1.85],["en-4",.78],["policy",1.55],
    ["reduced",1.5],["restore",2.25],["finish",1.4]],
  recap:[["recapLesson",.55]]
};
const tracks={};
for(const [id,takes] of Object.entries(chapters)){
  const parts=[],starts={},lengths={};
  let samples=0;
  function silence(sec){const count=Math.round(sec*24000);parts.push(Buffer.alloc(count*2));samples+=count;}
  if(id!=="opening"&&id!=="recap")silence(2.7);
  for(const [name,pause] of takes){
    const data=decode(name);
    starts[name]=+(samples/24000).toFixed(3);
    lengths[name]=+(data.length/48000).toFixed(3);
    parts.push(data);samples+=data.length/2;silence(pause);
  }
  const file=subdir+"/class-"+id+".mp3";
  const output=encode(Buffer.concat(parts));
  if(!validMP3(output))throw Error("Invalid master "+id);
  await atomicAudio(join(folder,file),output);
  tracks[id]={file,seconds:+(samples/24000).toFixed(3),starts,lengths};
  console.log(id,tracks[id].seconds);
}
tracks.opening.captions=captions;
async function extras(entries,prefix){
  const files={};
  for(const id of Object.keys(entries)){
    const key=prefix+"-"+id;
    const file=subdir+"/"+key+".mp3";
    const data=encode(decode(key));
    if(!validMP3(data))throw Error("Invalid clip "+id);
    await atomicAudio(join(folder,file),data);
    files[id]=file;
  }
  return files;
}
tracks.voice={teacher,reader:"Jennifer",feedback:await extras(prompts,"feedback"),explanations:await extras(notes,"explain")};
await atomicAudio("src/lib/grammar/relative-guided.json",Buffer.from(JSON.stringify(tracks,null,2)+"\n"));
