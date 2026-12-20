import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {EventEmitter} from "node:events";
import {createRequire} from "node:module";
import vm from "node:vm";
import ts from "typescript";
const native = createRequire(import.meta.url);
const fixtures = {};
function load(name) {
  const code=ts.transpileModule(readFileSync("src/lib/"+name+".ts","utf8"),{
    compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}
  }).outputText;
  const api={};
  vm.runInNewContext(code,{exports:api,require:id=>fixtures[id]??native(id),process:{env:{
    NODE_ENV:"production",NEXT_PUBLIC_VERBA_QWEN_TTS:"true"
  }},performance,Buffer,setTimeout,clearTimeout,ReadableStream,Uint8Array});
  return api;
}
const presets=fixtures["./speaking-presets"]=load("speaking-presets");
const teachers=presets.SPEAKING_PERSONAS;
assert.equal(teachers.map(p=>p.name).join(","),"Aiden,Jennifer,Andre");
assert.equal(new Set(teachers.map(p=>p.avatarUrl)).size,3);
for (const p of teachers) {
  assert.ok(existsSync("public"+p.avatarUrl));
  assert.equal(presets.practiceTeacher(p.id),p);
  assert.equal(presets.getPersonaById(p.id),p);
  assert.ok(presets.isQwenVoice(p.voice));
}
for (const scene of presets.SPEAKING_SCENARIOS)
  assert.ok(teachers.some(p=>p.id===scene.defaultPersonaId));
assert.equal(presets.getPersonaById("anna").name,"Anna");
assert.equal(presets.getLivePersona("jordan").name,"Mione");
assert.equal(presets.isQwenVoice("Aiden"),false);
assert.equal(presets.narrationVoice("en-US"),teachers[0].voice);
assert.equal(presets.narrationVoice("en-GB"),teachers[2].voice);

let commits=0;
class TestSocket extends EventEmitter {
  static OPEN=1;
  readyState=1;
  constructor(){super();TestSocket.latest=this;queueMicrotask(()=>this.event("session.created"))}
  event(type,fields={}){this.emit("message",JSON.stringify({type,...fields}))}
  send(raw){
    const e=JSON.parse(raw);
    if(e.type==="session.update")this.event("session.updated",{session:e.session});
    if(e.type==="input_text_buffer.commit")commits++;
  }
  terminate(){this.readyState=3;this.emit("close")}
}
fixtures.ws=TestSocket;
fixtures["./live-settings"]={config:()=>({space:"test",secret:"test"})};
fixtures["./qwen-speech"]=load("qwen-speech");
const files=new Map();
fixtures["./storage-maintenance"]={speechCache:"test",trimSpeechCache(){}};
fixtures["./speech-library"]={speechKey:(v,t)=>v+"-"+t,validMP3:b=>b.length===6,
  readMP3:async f=>files.get(f),atomicAudio:async(f,b)=>files.set(f,b)};
const costs=[],editions=[];
fixtures["./ai-usage"]={reserveSpeech:(owner,text)=>ok=>costs.push([owner,text,ok])};
fixtures["./module-usage"]={startModule:(owner,feature,edition)=>ok=>editions.push([owner,feature,edition,ok])};
const {dynamicSpeech,streamSpeech}=load("dynamic-speech");
const voice=teachers[0].voice;
const tick=()=>new Promise(ok=>setImmediate(ok));
const job=dynamicSpeech(1,voice,"Test",true);
await tick();
const chunk=s=>TestSocket.latest.event("response.audio.delta",{delta:Buffer.from(s).toString("base64")});
chunk("abc");
await tick();
const a=streamSpeech(1,voice,"Test",false).getReader();
const b=streamSpeech(1,voice,"Test",false).getReader();
assert.equal(Buffer.from((await a.read()).value).toString(),"abc");
await a.cancel();
assert.equal(Buffer.from((await b.read()).value).toString(),"abc");
chunk("def");
TestSocket.latest.event("response.done",{response:{status:"completed"}});
assert.equal(Buffer.from((await b.read()).value).toString(),"def");
assert.ok((await b.read()).done);
assert.equal((await job).bytes.toString(),"abcdef");
assert.equal(await new Response(streamSpeech(1,voice,"Test",false)).text(),"abcdef");
assert.equal(commits,1);
assert.equal((await dynamicSpeech(1,voice,"Test",false,false,"cached")).source,"HIT");
const failed=dynamicSpeech(2,voice,"Test",false,false,"article");
await tick();
chunk("abc");TestSocket.latest.event("error");
await assert.rejects(failed);
assert.equal(commits,2);
assert.equal(files.size,1);
assert.deepEqual(costs,[[1,"Test",true],[2,"Test",false]]);
assert.deepEqual(editions,[[2,"audio","article",false]]);
console.log("PASS Qwen: personas, narration, Live isolation, prefix replay, interruption, deduplication, private cache and incomplete audio");
