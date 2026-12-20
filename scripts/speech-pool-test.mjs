// Run with Node 22: no external calls or user files.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import vm from "node:vm";
import ts from "typescript";

const files = new Map();
let clients = 0, broken = false;
class Client {
  id = ++clients;
  async setMetadata(voice) {
    assert.ok(!this.closed);
    this.voice = voice;
  }
  close() { this.closed = true; }
  toStream(text) {
    const value = this.voice + "/" + text + "/" + this.id;
    return { audioStream: (async function* () {
      if (broken) { broken=false; throw Error("disconnected"); }
      yield Buffer.from(value);
    })() };
  }
}
const libs = {
  "./speaking-presets": {isQwenVoice:()=>false}, "./qwen-speech": {},
  "node:path": {join: (...parts) => parts.join("/")},
  "msedge-tts": {MsEdgeTTS:Client, OUTPUT_FORMAT:{}},
  "./storage-maintenance": {speechCache:"test", trimSpeechCache(){}},
  "./speech-library": {
    validMP3: b => b.length > 0,
    readMP3: async file => files.get(file),
    atomicAudio: async (file,data) => files.set(file,data),
    speechKey: (voice,text) => createHash("sha256").update(voice+":"+text).digest("hex"),
  },
};
const js=ts.transpileModule(readFileSync("src/lib/dynamic-speech.ts","utf8"),{
  compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}
}).outputText;
const api={};
vm.runInNewContext(js,{exports:api,require:k=>libs[k],performance,Buffer,setTimeout,clearTimeout});
api.warmSpeech(1,"Emma");
const say=(owner,text,voice="Emma")=>api.dynamicSpeech(owner,voice,text);
const [one,other,duplicate,parallel]=await Promise.all([say(1,"one"),say(2,"two"),say(1,"one"),say(1,"three")]);
assert.equal(one.bytes.toString(),"Emma/one/1");
assert.equal(one,duplicate);
assert.equal(other.bytes.toString(),"Emma/two/2");
assert.equal(parallel.bytes.toString(),"Emma/three/3");
assert.equal((await say(1,"next")).bytes.toString(),"Emma/next/1");
assert.equal((await say(1,"next")).source,"HIT");
assert.equal((await say(1,"different","Ava")).bytes.toString(),"Ava/different/4");
broken=true;
const retry=await say(1,"again");
assert.equal(retry.bytes.toString(),"Emma/again/5");
assert.match(retry.timing,/retry/);
console.log("PASS · prewarm, reuse, isolation, deduplication, parallel playback, cache and reconnect");
for (const voice of ["en-US-EmmaMultilingualNeural","en-US-AndrewMultilingualNeural","en-US-AvaMultilingualNeural","en-GB-RyanNeural"]) {
  const test=await say(8,"Same lesson",voice);
  assert.ok(test.bytes.toString().startsWith(voice+"/"));
  assert.equal((await say(8,"Same lesson",voice)).source,"HIT");
  assert.equal((await say(9,"Same lesson",voice)).source,"MISS");
}
console.log("PASS · four persona voices use separate per-account caches");
