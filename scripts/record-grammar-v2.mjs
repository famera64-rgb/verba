// Offline authoring only. No network unless explicitly run with --record.
import {existsSync, readFileSync, appendFileSync, mkdirSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {join} from "node:path";
import {DatabaseSync} from "node:sqlite";
import {randomUUID} from "node:crypto";
import WebSocket from "ws";
import {newExplanations} from "../src/lib/grammar/explanations.ts";
import {takes as relativeTakes,model} from "./grammar-class-takes.mjs";
import {tenseTakes} from "./tense-takes.mjs";
import {questionTakes} from "./questions-takes.mjs";
import {subjectTakes} from "./subject-takes.mjs";
import {bridges} from "../src/lib/grammar/relative-bridges.ts";
import {atomicAudio,readMP3,speechKey,validMP3} from "../src/lib/speech-library.ts";

const manifest="src/lib/grammar/relative-audio.json";
const tracks=JSON.parse(readFileSync(manifest,"utf8"));
const dir="public/grammar/relative";
const cache="build/grammar-recordings";
const original=Object.entries(newExplanations).map(([id,text])=>({id,text,voice:"Maia",file:"explain-"+id+".mp3"}));
for(const [text,file] of Object.entries(tracks["en-GB"].examples)){
  if(/^en-GB-(7|8|9|10|11|12)\.mp3$/.test(file))original.push({text,file:file.replace("en-GB","en-US"),voice:"Jennifer"});
}
for(const [i,text] of ["I bought a book.","The book is interesting.","I bought it."].entries()){
  original.push({text,file:"en-US-"+(13+i)+".mp3",voice:"Jennifer"});
}
const tense=process.argv.includes("--tense");
const questions=process.argv.includes("--questions");
const subject=process.argv.includes("--subject");
import {reviewTakes} from "./grammar-review-takes.mjs";
import {chapterChoice,guidedChapter} from "./guided-chapters.mjs";
const selected=chapterChoice(process.argv.slice(2),true);
const chapter=selected?.unit;
const review=chapter==="review";
const authoring=selected&&!review&&await guidedChapter(selected.name);
if(chapter&&!review&&!authoring.units.includes(chapter))throw Error("Unknown lesson");
const classroom=review?reviewTakes(selected.name):chapter?authoring.script(chapter).takes:subject?subjectTakes:questions?questionTakes:tense?tenseTakes:relativeTakes;
const continuous=!!chapter||subject||questions||tense||process.argv.includes("--continuous");
const only=process.argv.find(arg=>arg.startsWith("--only="))?.slice(7).split(",");
if(only&&(!continuous||only.some(id=>!classroom.some(t=>t.id===id))))throw Error("Unknown classroom take");
const takes=continuous
  ?classroom.filter(t=>!only||only.includes(t.id))
  :process.argv.includes("--bridges")
  ?Object.entries(bridges).map(([id,text])=>({text,voice:"Maia",file:"bridge-"+id+".mp3"}))
  :original;
if(original.length!==27||new Set(takes.map(t=>t.file)).size!==takes.length)throw Error("Check the recording list");
console.log("Planned clips",takes.length,"Text characters",takes.reduce((n,t)=>n+[...t.text].length,0));
const edited=hash=>continuous&&!review&&existsSync(join(cache,hash+".pcm"));
const counted=new Set();
let estimate=0,missing=0;
for(const {text,voice} of takes){
  const hash=speechKey(model+":"+voice,text);
  if(counted.has(hash)||edited(hash)||await readMP3(join(cache,hash+".mp3")))continue;
  counted.add(hash);
  estimate+=[...text].reduce((n,c)=>n+(/[\u3400-\u9fff]/u.test(c)?2:1),0);
  missing++;
}
console.log("Uncached takes",missing,"Estimated billable characters",estimate);
if(!process.argv.includes("--record")||!missing)process.exit(0);
const maxUnits=Number(process.argv.find(arg=>arg.startsWith("--max-units="))?.split("=")[1]??(chapter||tense||questions||subject?0:Infinity));
if(!(estimate<=maxUnits))throw Error("Recording exceeds approved character budget");
if(existsSync(".env.local"))process.loadEnvFile(".env.local");
let space=process.env.DASHSCOPE_WORKSPACE_ID,secret=process.env.DASHSCOPE_API_KEY;
const dbPath=join(process.env.VERBA_DATA_DIR||"data","verba.db");
if(!space&&!secret&&existsSync(dbPath)){
  const db=new DatabaseSync(dbPath,{readOnly:true});
  try{
    const conf=JSON.parse(db.prepare("SELECT value FROM settings WHERE key=?").get("live_config_v1")?.value||"{}");
    space=conf.space;
    secret=conf.secret;
  }finally{db.close();}
}
if(!/^llm-[a-z0-9-]+$/i.test(space??"")||!/^sk-[\w.-]+$/.test(secret??""))throw Error("Missing Beijing workspace or API key");
const ffmpeg=process.env.FFMPEG_PATH||"ffmpeg";
execFileSync(ffmpeg,["-version"],{windowsHide:true,stdio:"ignore"});
mkdirSync(cache,{recursive:true});

function record({voice,text}){
  return new Promise((resolve,reject)=>{
    const socket=new WebSocket("wss://"+space+".cn-beijing.maas.aliyuncs.com/api-ws/v1/realtime?model="+model,{
      headers:{Authorization:"Bearer "+secret},handshakeTimeout:10000
    });
    const chunks=[];
    const send=(type,body={})=>socket.send(JSON.stringify({event_id:randomUUID(),type,...body}));
    const timer=setTimeout(()=>fail("Timeout"),90000);
    function fail(msg){clearTimeout(timer);reject(Error(msg));socket.terminate();}
    socket.on("error",()=>fail("TTS connection failed"));
    socket.on("close",()=>{clearTimeout(timer);reject(Error("Connection ended early"));});
    socket.on("message",data=>{
      try{
        const e=JSON.parse(data.toString());
        switch(e.type){
          case "session.created":
            send("session.update",{session:{voice,mode:"commit",language_type:voice==="Jennifer"?"English":"Auto",response_format:"mp3",sample_rate:24000}});
            break;
          case "session.updated":
            if(e.session.voice!==voice)return fail("Voice mismatch");
            send("input_text_buffer.append",{text});
            send("input_text_buffer.commit");
            break;
          case "response.audio.delta":
          case "response.output_audio.delta":chunks.push(Buffer.from(e.delta,"base64"));break;
          case "response.done":
            if(e.response.status!=="completed")return fail("Incomplete audio");
            clearTimeout(timer);
            resolve({data:Buffer.concat(chunks),usage:e.response.usage??e.usage??{}});
            socket.close();
            break;
          case "error":fail("TTS rejected request: "+String(e.error?.code??"unknown").replace(/[^\w.-]/g,"").slice(0,60));break;
        }
      }catch{fail("Unexpected TTS event");}
    });
  });
}

const hashes=tracks.lesson.supplements??={};
for(const take of takes){
  const {file,text,voice}=take;
  const hash=speechKey(model+":"+voice,text);
  const dest=join(dir,file);
  if(edited(hash))continue;
  if(!continuous&&hashes[file]===hash&&await readMP3(dest))continue;
  const raw=join(cache,hash+".mp3");
  let data=await readMP3(raw);
  if(!data){
    const clip=await record(take);
    data=clip.data;
    const receipt={file,hash,voice,usage:clip.usage,characters:[...text].length};
    appendFileSync(join(cache,"usage.jsonl"),JSON.stringify(receipt)+"\n");
    console.log(file,receipt.usage);
    if(!validMP3(data))throw Error("Invalid recording "+file);
    await atomicAudio(raw,data);
  }
  // The continuous chapter is normalized and encoded once by assemble-grammar-guided.
  if(continuous)continue;
  const filter=(voice==="Jennifer"?"atempo=0.90,":"")+"loudnorm=I=-18:TP=-2:LRA=8";
  const mp3=execFileSync(ffmpeg,["-nostdin","-loglevel","error","-i","pipe:0","-af",filter,
    "-ar","24000","-ac","1","-b:a","96k","-f","mp3","pipe:1"],{input:data,windowsHide:true});
  if(!validMP3(mp3))throw Error("Encoding failed "+file);
  await atomicAudio(dest,mp3);
  hashes[file]=hash;
  if(voice==="Jennifer")tracks["en-US"].examples[text]=file;
  await atomicAudio(manifest,Buffer.from(JSON.stringify(tracks,null,2)+"\n"));
}
