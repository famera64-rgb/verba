import {createHash,randomUUID} from "node:crypto";
import {spawn} from "node:child_process";
import {promises as fs} from "node:fs";
import path from "node:path";
import {MsEdgeTTS,OUTPUT_FORMAT} from "msedge-tts";
import type {SpeakingPersona,SpeakingScenario} from "./speaking-presets";

export type Clip={text:string; voice:string; teacher:string; key:string};
export const speechKey=(voice:string,text:string)=>createHash("sha256").update(voice+":"+text.trim()).digest("hex");
export function fixedClips(teachers:SpeakingPersona[],scenes:SpeakingScenario[]){
 const clips=new Map<string,Clip>();
 const turns=scenes.flatMap(s=>[s.opener,s.suggestedReply,...s.script.flatMap(t=>[t.ai,t.user])]);
 for(const {name,voice} of teachers){
  // Prioritize first turns across all teachers before the rest of the script.
  const lines=[...scenes.map(s=>s.opener),...scenes.map(s=>s.script[1]?.ai),
   "Hi! I'm "+name+". Ready to practice English together?",
   "Hi there! I'm "+name+". Great to see you today!",
   "Hey! I'm "+name+". Ready to bring your new words into real conversation?",
   "Good to see you! I'm "+name+", and I'll be your speaking partner today.",
   "What's on your mind today? We can chat about your day, a movie you watched, or anything you'd like to practice!",
   "Fantastic job! You've completed all 10 turns of this scenario smoothly.",...turns];
  for(const line of lines){
   if(!line?.trim())continue;
   const text=line.trim(),key=speechKey(voice,text);
   clips.set(key,{key,teacher:name,text,voice});
  }
 }
 const opening=new Set(scenes.flatMap(s=>[s.opener,s.script[1]?.ai]));
 return new Map([...clips].sort((a,b)=>Number(opening.has(b[1].text))-Number(opening.has(a[1].text))));
}
export function validMP3(b:Buffer){
 if(b.length<800)return false;
 // 24 kHz mono MP3 frames, including VBR/Xing headers and optional ID3 tags.
 let i=b.toString("ascii",0,3)==="ID3"?10+((b[6]<<21)|(b[7]<<14)|(b[8]<<7)|b[9]):0;
 let frames=0;
 while(i+4<=b.length){
  if(b[i]!==255||(b[i+1]&254)!==242||(b[i+2]&12)!==4)return false;
  const rate=[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160,0][b[i+2]>>4];
  if(!rate)return false;
  i+=rate*3+((b[i+2]>>1)&1);
  frames++;
 }
 return frames>=8&&i===b.length;
}
export async function readMP3(file:string){
 try{const b=await fs.readFile(file);return validMP3(b)?b:null}catch{return null}
}
export async function atomicAudio(file:string,b:Buffer){
 await fs.mkdir(path.dirname(file),{recursive:true});
 const tmp=file+"."+randomUUID()+".tmp";
 try{await fs.writeFile(tmp,b,{flag:"wx"});await fs.rename(tmp,file)}
 finally{await fs.unlink(tmp).catch(()=>{})}
}
export async function synthesize(text:string,voice:string){
 if(process.env.VERBA_SPEECH_CACHE_ONLY==="true")throw Error("Cache miss");
 const tts=new MsEdgeTTS();
 let timer:ReturnType<typeof setTimeout>|undefined;
 try{
  return await Promise.race([new Promise<never>((_,reject)=>{timer=setTimeout(()=>reject(Error("TTS timeout")),15000)}),
   (async()=>{
    await tts.setMetadata(voice,OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const {audioStream}=tts.toStream(text);
    const parts:Buffer[]=[];
    for await(const part of audioStream)parts.push(Buffer.from(part));
    const b=Buffer.concat(parts);
    if(!validMP3(b))throw Error("Invalid speech");
    return b;
   })()]);
 }finally{clearTimeout(timer);tts.close()}
}
function normalize(b:Buffer){
 return new Promise<Buffer>((resolve,reject)=>{
  const trim="silenceremove=start_periods=1:start_duration=0.02:start_threshold=-52dB:start_silence=0.07";
  const proc=spawn("ffmpeg",["-nostdin","-loglevel","error","-i","pipe:0","-af",
    trim+",areverse,"+trim+",areverse,loudnorm=I=-18:TP=-2:LRA=9",
    "-ar","24000","-ac","1","-b:a","48k","-f","mp3","pipe:1"],{windowsHide:true,timeout:12000});
  const parts:Buffer[]=[];
  proc.stdout.on("data",p=>parts.push(p));
  proc.stderr.resume();
  proc.stdin.on("error",()=>{});
  proc.on("error",reject);
  proc.on("close",code=>{
    const audio=Buffer.concat(parts);
    if(code!==0||!validMP3(audio)||audio.length<b.length*0.55)return reject(Error("Audio processing failed"));
    resolve(audio);
  });
  proc.stdin.end(b);
 });
}
const scope=globalThis as typeof globalThis & {speechWrites?:Map<string,Promise<Buffer>>};
const writing=scope.speechWrites??=new Map<string,Promise<Buffer>>();
export function fixedFile(root:string,key:string){return path.join(root,"tts-fixed","v1",key+".mp3")}
export function ensureClip(root:string,clip:Clip){
 const file=fixedFile(root,clip.key);
 const pending=writing.get(file);
 if(pending)return pending;
 const task=(async()=>{
  const hit=await readMP3(file);
  if(hit)return hit;
  const raw=await readMP3(path.join(root,"tts-cache",clip.key+".mp3"))??await synthesize(clip.text,clip.voice);
  const result=await normalize(raw).catch(()=>raw);
  await atomicAudio(file,result);
  return result;
 })().finally(()=>writing.delete(file));
 writing.set(file,task);
 return task;
}
export async function inspectLibrary(root:string,clips:Map<string,Clip>){
 const teachers:Record<string,{total:number;ready:number}>={};
 let bytes=0;
 const missing:Clip[]=[];
 const list=[...clips.values()];
 for(let i=0;i<list.length;i+=16){
  const chunk=list.slice(i,i+16);
  const files=await Promise.all(chunk.map(c=>readMP3(fixedFile(root,c.key))));
  chunk.forEach((c,n)=>{
    const count=teachers[c.teacher]??={total:0,ready:0};
    count.total++;
    const file=files[n];
    if(file){count.ready++;bytes+=file.length}else missing.push(c);
  });
 }
 return {teachers,bytes,total:list.length,ready:list.length-missing.length,missing};
}
export async function fillLibrary(root:string,clips:Map<string,Clip>,progress?:(done:number,failed:number)=>void){
 const {missing,ready}=await inspectLibrary(root,clips);
 let done=ready,failed=0,errors=0;
 async function worker(){
  while(missing.length&&errors<6){
   const clip=missing.shift();
   if(!clip)return;
   try{await ensureClip(root,clip);done++;errors=0}
   catch{failed++;errors++}
   progress?.(done,failed);
   await new Promise(r=>setTimeout(r,180));
  }
 }
 await Promise.all([worker(),worker()]);
 return {done,failed,remaining:missing.length};
}
