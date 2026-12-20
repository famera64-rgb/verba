// Playback adapter test. No network, audio device or TTS provider is involved.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const code=ts.transpileModule(readFileSync("src/lib/speech.ts","utf8"),{
  compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}
}).outputText;
let owner=1, calls=0, behavior="unavailable", played=0, alerts=0, synthetic=0;
const api={}, jobs=[];
const tick=()=>new Promise(ok=>setImmediate(ok));
class Audio {
  pause(){}
  async play(){
    if(behavior==="blocked"){this.onerror();throw Error("blocked")}
    played++;
    this.onplaying();
    this.onended();
  }
}
const dependencies={
  "./speaking-presets":{isQwenVoice:()=>false},
  "./api":{accountId:()=>owner,apiFetch:async url=>{
    calls++;
    if(behavior==="hold")await new Promise(resolve=>jobs.push({url,resolve}));
    if(behavior==="unavailable")return new Response("",{status:502});
    return new Response("fixture",{headers:{"Content-Type":"audio/mpeg"}});
  }},
  "./learning-audio":{audioIdentity:(accent,voice)=>voice||accent}
};
vm.runInNewContext(code,{require:name=>dependencies[name],exports:api,Audio,performance,URL,AbortSignal,Event,clearInterval,clearTimeout,
  window:{setTimeout,clearTimeout,dispatchEvent(){alerts++},speechSynthesis:{speak(){synthetic++},cancel(){}}}});
let errors=0,ends=0;
const options={voice:"Lukas",onError(){errors++},onEnd(){ends++}};
api.speakEnglish("Trust",options);
await tick();
assert.deepEqual([errors,ends,played,calls],[1,0,0,1]);
behavior="blocked";
api.speakEnglish("Trust",options);
await tick();
assert.deepEqual([errors,ends,played,calls],[2,0,0,2]);
behavior="ok";
api.speakEnglish("Trust",options);
await tick();
api.speakEnglish("Trust",options);
assert.deepEqual([played,calls,ends],[2,3,2]);
owner++;
api.speakEnglish("Trust",options);
await tick();
assert.equal(calls,4);
behavior="hold";
const pending=["a","b","c"].map(t=>api.preloadEnglish(t));
assert.equal(jobs.length,2);
api.speakEnglish("c");
assert.equal(jobs.length,3);
assert.match(jobs[2].url,/text=c/);
api.stopSpeaking();
jobs.forEach(j=>j.resolve());
await Promise.all(pending);
assert.equal(played,3);
behavior="unavailable";
api.speakEnglish("no audio");
await tick();
assert.deepEqual([alerts,synthetic],[1,0]);
console.log("PASS · retry, one error per failure, no system voice, priority, interruption, cache and owner isolation");
