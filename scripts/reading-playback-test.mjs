import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import ts from "typescript";

// No account, DOM, network or generated audio required.
const source = readFileSync("src/components/useArticlePlayback.ts","utf8");
const code = ts.transpileModule(source,{compilerOptions:{
  module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022
}}).outputText;
const entries = new Map();
let state, audio, cleanup, requests = 0, resumes = 0, rate, pending;
const speech = {
  speakEnglish(text,options){ audio={text,...options}; requests++; },
  stopSpeaking(){ audio?.onInterrupted(); audio=undefined; },
  pauseSpeaking(){}, resumeSpeaking(){ resumes++; },
  setSpeakingRate(v){ rate=v; },
  preloadEnglish(text,accent){
    if (accent==="en-GB") return new Promise(resolve=>{pending=resolve});
    return Promise.resolve(true);
  }
};
const deps={
  react:{
    useState:initial=>[initial,v=>{state=v}],
    useRef:current=>({current}),
    useLayoutEffect:fn=>{cleanup=fn()},
  },
  "framer-motion":{useMotionValue:v=>({get:()=>v,set:x=>{v=x}})},
  "@/lib/speaking-presets":{narrationVoice:a=>a==="en-US"?"Aiden":"Andre"},
  "@/lib/speech":speech,
};
const api={};
vm.runInNewContext(code,{exports:api,require:k=>deps[k],queueMicrotask,document:{hidden:false},
  localStorage:{getItem:k=>entries.get(k),setItem:(k,v)=>entries.set(k,v),removeItem:k=>entries.delete(k)}});
const article={id:5,createdAt:"2026-12-01"};
const mount=async(account=1)=>{
  const p=api.useArticlePlayback(account,article,["First.","Second.","Last."],"en-US",1);
  await Promise.resolve();
  return p;
};
let p=await mount();
p.toggle();
audio.onStart();
audio.onProgress(1,2);
assert.equal(p.progress.get(),1/6);
p.setRate(1.2);
assert.equal(rate,1.2);
assert.equal(requests,1);
const attempt=p.switchAccent("en-GB");
pending(false);
await attempt;
assert.equal(resumes,1);
assert.equal(state.retry,"en-GB");
const stale=p.switchAccent("en-GB");
p.seek(1);
pending(true);
await stale;
assert.equal(audio.text,"Second.");
assert.equal(audio.voice,"Aiden");
audio.onStart();
speech.stopSpeaking(); // another player took the audio channel
assert.equal(state.phase,"paused");
p.toggle();
assert.equal(audio.text,"Second.");
audio.onStart();
p.toggle();
const paused=p.switchAccent("en-GB");
pending(true);
await paused;
assert.equal(state.phase,"paused");
assert.equal(requests,3);
cleanup();
p=await mount(2);
assert.equal(state.index,0);
cleanup();
p=await mount();
assert.equal(state.index,1);
p.toggle();
assert.equal(audio.voice,"Andre");
audio.onEnd();
assert.equal(audio.text,"Last.");
audio.onEnd();
assert.equal(state.phase,"ended");
assert.equal(p.progress.get(),1);
cleanup();
p=await mount();
assert.equal(state.index,0);
api.forgetPlayback(1,article);
assert.equal(entries.size,0);
console.log("PASS reader: rate, rollback, stale switch, interruption, paused seek, resume, owner isolation, completion and deletion");
