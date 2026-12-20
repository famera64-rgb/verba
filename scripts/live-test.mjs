// Exercise the real route with in-memory SQLite, a controlled clock and a fake cloud.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { EventEmitter } from "node:events";
import ts from "typescript";
import vm from "node:vm";
const db = new DatabaseSync(":memory:");
db.exec(`CREATE TABLE speaking_sessions(id INTEGER PRIMARY KEY,practice_mode TEXT,review_json TEXT,updated_at TEXT);
 CREATE TABLE first_use(user_id INTEGER PRIMARY KEY,protected INTEGER);
 CREATE TABLE users(id INTEGER PRIMARY KEY,username TEXT,role TEXT);
 INSERT INTO speaking_sessions VALUES(1,'live',NULL,NULL);
 CREATE TABLE speaking_messages(id INTEGER PRIMARY KEY,session_id INTEGER,role TEXT,content TEXT,live_order INTEGER);
 CREATE TABLE settings(key TEXT PRIMARY KEY,value TEXT);`);
let now = Date.UTC(2026, 10, 1),
  tick,
  cloud;
class Clock extends Date {
  static now() {
    return now;
  }
}
function registerSocket(socket) {
  cloud = socket;
}
class Mock extends EventEmitter {
  readyState = 1;
  static OPEN = 1;
  sent = [];
  constructor() {
    super();
    registerSocket(this);
  }
  send(raw) {
    this.sent.push(JSON.parse(raw));
  }
  terminate() {
    this.readyState = 3;
  }
  event(type, data = {}) {
    this.emit("message", JSON.stringify({ type, ...data }));
  }
}
let teacher = "live-aiden";
const dbLib = {
  getDb: () => db,
  getAuthDb: () => db,
  mapSpeakingSessionRow: () => ({ id: 1, personaId: teacher, targetWords: [], topic: "weekend" }),
};
const deps = {
  ws: Mock,
  "./db": dbLib,
  "@/lib/db": dbLib,
  "@/lib/auth": { withUserDb: (f) => f(), getCurrentUser: async () => ({ id: 4 }) },
};
const context = vm.createContext({
  crypto,
  Buffer,
  Date: Clock,
  TextEncoder,
  ReadableStream,
  Response,
  process: { env: {} },
  setInterval: (f) => ((tick = f), 1),
  clearInterval: () => {
    tick = null;
  },
});
function load(file) {
  const out = {};
  const code = ts.transpileModule(readFileSync(file, "utf8"), {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
      esModuleInterop: true,
    },
  }).outputText;
  vm.runInContext("(function(exports,require){" + code + "})", context)(out, (k) => {
    assert.ok(deps[k], k);
    return deps[k];
  });
  return out;
}
const presets = deps["./speaking-presets"] = deps["@/lib/speaking-presets"] = load("src/lib/speaking-presets.ts");
assert.equal(presets.LIVE_PERSONAS.length,2);
assert.equal(presets.SPEAKING_PERSONAS.length,4);
assert.equal(presets.getLivePersona("jordan").id,"live-mione");
assert.equal(presets.getLivePersona("anna").id,"live-aiden");
const policy = (deps["./live-policy"] = deps["@/lib/live-policy"] = load("src/lib/live-policy.ts"));
const settings = (deps["@/lib/live-settings"] = load("src/lib/live-settings.ts"));
deps["./live-settings"]=settings;
deps["./module-usage"]=deps["@/lib/module-usage"]={moduleLimits:()=>({live:settings.config().daily}),checkAccount(){},startTextOperation(){},QuotaError:class extends Error{}};
deps["@/lib/ai-usage"]=load("src/lib/ai-usage.ts");
const route = load("src/app/api/speaking/live/route.ts");
const post = (data) =>
  route.POST(
    new Request("http://localhost/api/speaking/live", { method: "POST", body: JSON.stringify(data) }),
  );
assert.equal((await post({ session: 1 })).status, 400);
settings.saveConfig({
  ...policy.defaults,
  enabled: true,
  asrEnabled:true,asrDaily:30,
  space: "test",
  secret: "fake-only",
  budget: 0.01,
});
assert.equal(settings.stats().secret, undefined);
assert.deepEqual(["A1","B1","C1"].map(l=>policy.pauseMs(l)), [3000,2200,1500]);
assert.ok(policy.pauseMs("B1","fast") < policy.pauseMs("B1","slow"));
assert.equal(policy.liveDay(Date.UTC(2026, 11, 14, 16)), "2026-12-15");
assert.equal(
  policy.estimate({
    input_tokens: 100,
    output_tokens: 100,
    input_tokens_details: { audio_tokens: 10 },
    output_tokens_details: { audio_tokens: 80 },
  }),
  1245,
);
assert.equal(policy.phrases("One. Two words.").at(-1), "Two words.");
let events;
async function start() {
  const r = await post({ session: 1 });
  assert.equal(r.status, 200);
  cloud.event("session.created");
  cloud.event("session.updated");
  assert.equal(cloud.sent[0].session.voice, teacher==="live-aiden"?"Aiden":"Mione");
  assert.equal(cloud.sent[0].session.turn_detection.type,"semantic_vad");
  assert.match(cloud.sent[0].session.instructions,teacher==="live-aiden"?/General American/:/British English/);
  const reader = r.body.getReader();
  events = reader;
  const ready = JSON.parse(new TextDecoder().decode((await reader.read()).value));
  assert.ok(ready.token);
  return ready.token;
}
const token = await start();
assert.equal((await post({ session: 1 })).status, 409);
assert.equal((await post({ token: "invalid", stop: true })).status, 410);
const feed = () => post({ token, audio: "AAAA", image: "/9j/" });
await feed();
assert.equal(cloud.sent.at(-1).type, "input_image_buffer.append");
cloud.event("input_audio_buffer.speech_started", { item_id: "u" });
const nextEvent = async () => JSON.parse(new TextDecoder().decode((await events.read()).value));
assert.equal((await nextEvent()).type, "listening");
for (const stash of ["a move", "a movie"]) {
  cloud.event("conversation.item.input_audio_transcription.delta", { item_id: "u", text: "I saw ", stash });
  assert.deepEqual(await nextEvent(), { type: "partial", id: "u", text: "I saw ", stash });
}
assert.equal(db.prepare("SELECT COUNT(*) n FROM speaking_messages").get().n, 0);
cloud.event("input_audio_buffer.speech_stopped");
cloud.event("response.created", { response: { id: "r" } });
cloud.event("response.audio_transcript.delta", { delta: "Sure!" });
cloud.event("response.done", { response: { id: "r", usage: { input_tokens: 20, output_tokens: 40 } } });
cloud.event("conversation.item.input_audio_transcription.completed", {
  item_id: "u",
  transcript: "Hello",
});
assert.equal(
  db.prepare("SELECT content FROM speaking_messages ORDER BY live_order").get().content,
  "Hello",
);
cloud.event("response.created", { response: { id: "old" } });
cloud.event("input_audio_buffer.speech_started", { item_id: "u2" });
cloud.event("conversation.item.input_audio_transcription.completed",{item_id:"u2",transcript:"你好"});
cloud.event("response.audio_transcript.delta", { response_id: "old", delta: "stale" });
cloud.event("response.done", { response: { id: "old" } });
cloud.event("input_audio_buffer.speech_stopped");
assert.equal(db.prepare("SELECT count(*) n FROM speaking_messages").get().n, 2);
cloud.event("response.created", { response: { id: "mid" } });
cloud.event("response.audio_transcript.delta", { response_id: "mid", delta: "Half spoken reply" });
cloud.event("input_audio_buffer.speech_started", { item_id: "u3" });
cloud.event("response.audio_transcript.delta", { response_id: "mid", delta: " late tail" });
cloud.event("response.done", { response: { id: "mid" } });
cloud.event("input_audio_buffer.speech_stopped");
assert.equal(db.prepare("SELECT count(*) n FROM speaking_messages").get().n, 3);
assert.equal(
  db.prepare("SELECT content FROM speaking_messages ORDER BY live_order DESC LIMIT 1").get().content,
  "Half spoken reply",
);
for (let s = 1; s <= 60; s++) {
  now += 1000;
  await feed();
  tick();
  if (s === 15) assert.equal(cloud.sent.at(-1).type, "input_audio_buffer.append");
  if (s === 30) assert.equal(policy.idlePhase(s, 60), "warning");
  if (s === 45) assert.equal(policy.idlePhase(s, 60), "countdown");
}
assert.equal(cloud.readyState, 3);
assert.equal(settings.stats().usage[0].seconds, 60);
teacher="live-mione";
await start();
cloud.event("response.done", { response: { usage: { input_tokens: 2000 } } });
assert.equal(cloud.readyState, 3);
assert.equal((await post({ session: 1 })).status, 400);
const asr = load("src/app/api/speaking/asr/route.ts");
const voice = body => asr.POST(new Request("http://localhost/api/speaking/asr",{method:"POST",body:JSON.stringify(body)}));
const begin = async () => {
  const res = await voice({});
  assert.equal(res.status,200);
  events=res.body.getReader();
  cloud.event("session.created");
  assert.equal(cloud.sent[0].session.input_audio_transcription.language,"en");
  cloud.event("session.updated");
  return (await nextEvent()).token;
};
settings.saveConfig({...settings.config(),enabled:false});
assert.equal(settings.config().asrEnabled,true);
const key = await begin();
assert.equal((await voice({})).status,409);
assert.equal((await voice({token:"wrong",cancel:true})).status,410);
await voice({token:key,audio:Buffer.alloc(4800).toString("base64")});
assert.equal(cloud.sent.at(-1).type,"input_audio_buffer.append");
for(const id of ["a","b"]){
  cloud.event("conversation.item.input_audio_transcription.text",{item_id:id,text:"a ",stash:"move"});
  assert.equal((await nextEvent()).stash,"move");
  if(id==="b"){
    await voice({token:key,finish:true});
    assert.equal(cloud.sent.at(-1).type,"session.finish");
  }
  cloud.event("conversation.item.input_audio_transcription.completed",{item_id:id,transcript:"a movie"});
  assert.equal((await nextEvent()).text,"a movie");
}
cloud.event("session.finished");
assert.equal((await nextEvent()).type,"done");
assert.equal(db.prepare("SELECT ms FROM asr_usage").get().ms,150);
assert.equal(db.prepare("SELECT micro FROM asr_usage").get().micro,policy.estimateAsr(150));
assert.equal(settings.stats().usage[0].seconds,60);
assert.equal(settings.stats().asrUsage[0].ms,150);
assert.equal(settings.stats().asrUsage[0].micro,policy.estimateAsr(150));
const nextKey=await begin();
await voice({token:nextKey,cancel:true});
assert.equal(cloud.readyState,3);
assert.equal((await voice({token:nextKey,finish:true})).status,410);
await begin();
now+=11000;
tick();
assert.equal(cloud.readyState,3);
console.log("PASS English ASR: partial, final flush, isolation, metering, cancellation, timeout");
db.close();
console.log(
  "Live mock: config, access, audio, camera, transcript ordering, interruption, idle cutoff and cost limits passed",
);
