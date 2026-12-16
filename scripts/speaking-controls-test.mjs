// Lightweight hook harness: no microphone, network, browser or paid service.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import ts from "typescript";
import vm from "node:vm";

let cleanup, next, now=0, timers=[], requests=0, output;
const react={
  useRef:current=>({current}),
  useState:initial=>[typeof initial==="function"?initial():initial,()=>{}],
  useCallback:f=>f,
  useEffect:f=>{cleanup=f()},
  memo:f=>f,
};
const deps={
  react, "react/jsx-runtime":{}, "lucide-react":{}, "framer-motion":{},
  "@/lib/speaking-presets":{},
  "@/lib/speech":{stopSpeaking(){output?.onInterrupted()},speakEnglish(text,options){output=options}},
  "@/lib/api":{apiFetch:async()=>{requests++;throw Error("offline")}},
};
const scope=vm.createContext({
  document:{hidden:false},AbortController,AbortSignal,Date:{now:()=>now},clearTimeout(){next=null},
  window:{setTimeout(fn,delay){next=fn;timers.push(delay);return 1},clearTimeout(){next=null}},
});
function load(file){
  const code=ts.transpileModule(readFileSync("src/components/"+file,"utf8"),{
    compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}
  }).outputText;
  const result={};
  vm.runInContext("(function(exports,require){"+code+"})",scope)(result,key=>deps[key]);
  return result;
}
const controls=deps["@/lib/word-clock"]=load("../lib/word-clock.ts");
const clock=controls.createWordClock();
let updates=0;
const remove=clock.subscribe(()=>updates++);
clock.set(0);clock.set(0);clock.set(1);remove();clock.set(2);
assert.equal(updates,2);
const playback=load("useSpeakingPlayback.ts").useSpeakingPlayback({
  visible:true,epoch:()=>1,canPlay:()=>true,accent:"en-US",voice:"test",speechRate:1
});
playback.speakWithSync(1,"first sentence");
const old=output;
old.onStart();
old.onProgress(.9,1);
assert.equal(playback.clock.read(),1);
playback.playSample(2,"another sentence");
output.onStart();
old.onBoundary(99);
old.onEnd();
assert.equal(playback.clock.read(),0);
output.onBoundary(9);
assert.equal(playback.clock.read(),1);
playback.resetPlayback();
output.onBoundary(0);
assert.equal(playback.clock.read(),1);
const {useSpeakingFeedback:simulateFeedback}=load("useSpeakingFeedback.ts");
let messages=[{id:1,sessionId:7,coachState:"pending"}];
const refresh=simulateFeedback(true,7,messages,fn=>{messages=fn(messages)});
while(next){
  const fn=next; next=null; now+=timers.at(-1);
  assert.ok(requests<12);
  await fn();
}
assert.equal(messages[0].coachState,"unavailable");
assert.deepEqual(timers.slice(0,4),[850,3000,6000,8000]);
refresh(1);
assert.equal(messages[0].coachState,"pending");
cleanup();
let evaluations=0;
deps["@/lib/api"].apiFetch=async()=>{evaluations++;return {ok:true,json:async()=>({reading:{},result:{}})}};
const analysis=load("useReadingAnalysis.ts").useReadingAnalysis(()=>{});
const job={audio:Promise.resolve(null),refText:"hi",transcript:"hi",attemptId:"test"};
await Promise.all([analysis.run(10,job),analysis.run(10,job)]);
assert.equal(evaluations,1);
console.log("PASS isolated progress, stale playback, bounded feedback polling and retry");

