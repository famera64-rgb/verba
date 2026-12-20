// Replay observed timings using a virtual clock, without a connection or audio files.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const source=readFileSync("src/lib/dynamic-speech.ts","utf8");
const code=ts.transpileModule(source,{
  compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}
}).outputText;

async function replay(events) {
  let now=0, calls=0, writes=0;
  const jobs=new Set();
  function later(fn,delay) {
    const job={at:now+delay,fn,unref(){}};
    jobs.add(job);
    return job;
  }
  const wait=delay=>new Promise(done=>later(done,delay));
  class Client {
    constructor(options){this.timeout=options.synthesisTimeoutMs}
    async setMetadata(){
      this.event=events[calls++]??events.at(-1);
      await wait(this.event.open);
    }
    close(){this.closed=true}
    toStream(){
      const {event,timeout}=this; const isClosed=()=>this.closed;
      return {audioStream:(async function*(){
        const {open,start,first,end,closed}=event;
        await wait(start-open);
        if(closed){await wait(closed-start);throw Error("Stream closed before the synthesis completed")}
        if(!first || first-start>timeout){
          await wait(timeout);
          throw Error("Speech timed out");
        }
        await wait(first-start);
        if(isClosed())throw Error("Stream closed");
        yield Buffer.from("audio");
        await wait(end-first);
      })()};
    }
  }
  const libs={
    "./speaking-presets":{isQwenVoice:()=>false}, "./qwen-speech":{},
    "node:path":{join:()=>""},
    "msedge-tts":{MsEdgeTTS:Client,OUTPUT_FORMAT:{}},
    "./storage-maintenance":{speechCache:"",trimSpeechCache(){}},
    "./speech-library":{speechKey:()=>"test",readMP3:async()=>null,validMP3:()=>true,atomicAudio:async()=>{writes++}},
  };
  const api={};
  runInNewContext(code,{exports:api,require:k=>libs[k],Buffer,performance:{now:()=>now},setTimeout:later,clearTimeout:j=>jobs.delete(j)});
  let settled;
  api.dynamicSpeech(1,"test","fixture").then(()=>{settled=true},()=>{settled=false});
  for(;;){
    await new Promise(done=>setImmediate(done));
    if(settled!==undefined)break;
    const job=[...jobs].sort((a,b)=>a.at-b.at)[0];
    if(!job||job.at>20000)break;
    jobs.delete(job);
    now=job.at;
    job.fn();
  }
  return {ok:settled,calls,writes,now};
}
const slow={open:209,start:250,first:7504,end:9086};
const fast={open:204,start:248,first:766,end:893};
const lost={open:252,start:300,closed:2518};
const tests=await Promise.all([[slow],[lost,fast],[lost,lost],[{open:209,start:250}],
  [{open:225,start:300,first:5016,end:8104}],[{open:200,start:250,first:5000,end:18000}]].map(replay));
console.log("slow, reconnect, closed twice, silent, slow download, stalled download",tests);
assert.deepEqual(tests.map(({ok,calls,writes})=>[ok,calls,writes]),[
  [true,1,1],[true,2,1],[false,2,0],[false,1,0],[true,1,1],[false,1,0]
]);
assert.ok(tests[5].now<=10000);
console.log("PASS · slow but valid, early disconnect, silent server, bounded download");
