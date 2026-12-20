import {reserveSpeech} from "./ai-usage";
import {startModule} from "./module-usage";
import { QwenSpeech } from "./qwen-speech";
import { isQwenVoice } from "./speaking-presets";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { join } from "node:path";
import { atomicAudio, readMP3, speechKey, validMP3 } from "./speech-library";
import { speechCache, trimSpeechCache } from "./storage-maintenance";

type Slot = {
  client: MsEdgeTTS | QwenSpeech;
  connected: Promise<void>;
  busy: boolean;
  timer?: ReturnType<typeof setTimeout>;
};
type AudioResult = { bytes: Buffer; source: "HIT" | "MISS"; timing: string };
type Feed = {
  chunks: Buffer[];
  listeners: Set<ReadableStreamDefaultController<Uint8Array>>;
};
type State = {
  feeds?: Map<string, Feed>;
  timings?: Map<string, { at:number; value:string }>;
  slots: Map<string, Slot>;
  jobs: Map<string, Promise<AudioResult>>;
  active: number;
};
// Route handlers may live in separate Next bundles in the same server process.
const root = globalThis as typeof globalThis & { verbaSpeechPool?: State };
const pool = root.verbaSpeechPool ??= { slots: new Map<string, Slot>(), jobs: new Map<string, Promise<AudioResult>>(), active: 0 };
const feeds = root.verbaSpeechPool!.feeds ??= new Map<string, Feed>();
const maxSlots = 16;
// The provider can accept a turn long before sending audio. Allow a healthy
// stream to finish within a single budget, below the browser's 12 s deadline.
const inactivityMs = 8500;
const totalMs = 10000;
const minRetryMs = 2700;
const timings=(root.verbaSpeechPool!.timings??=new Map<string,{at:number;value:string}>());

function discard(key: string, slot: Slot) {
  clearTimeout(slot.timer);
  if (pool.slots.get(key) === slot) pool.slots.delete(key);
  slot.client.close();
}

function release(key: string, slot: Slot) {
  if (pool.slots.get(key) !== slot) return discard(key, slot);
  slot.busy = false;
  slot.timer = setTimeout(() => discard(key, slot), 60000);
  slot.timer.unref();
}

function create(key: string, voice: string): Slot {
  const client = isQwenVoice(voice) ? new QwenSpeech() : new MsEdgeTTS({ connectionTimeoutMs: 3400, synthesisTimeoutMs: inactivityMs });
  const slot: Slot = {
    client, busy: false,
    connected: client.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3),
  };
  if (!pool.slots.has(key) && pool.slots.size < maxSlots) pool.slots.set(key, slot);
  return slot;
}

export function warmSpeech(owner: number, voice: string) {
  const key = owner + ":" + voice;
  if (typeof process!=="undefined" && process.env.VERBA_SPEECH_CACHE_ONLY==="true")return;
  if (pool.slots.has(key) || pool.slots.size >= maxSlots) return;
  const slot = create(key, voice);
  void slot.connected.then(() => {
    if (!slot.busy) release(key, slot);
  }, () => { if (!slot.busy) discard(key, slot); });
}

async function render(owner: number, voice: string, text: string, shared:boolean, feed?:Feed, edition?:string): Promise<AudioResult> {
  const path = join(speechCache, speechKey(shared?voice:owner+":"+voice,text)+".mp3");
  const cached = await readMP3(path);
  if (cached) {
    const key=owner+":"+speechKey(voice,text);
    const prepared=timings.get(key);
    timings.delete(key);
    return {bytes:cached,source:"HIT",timing:prepared&&performance.now()-prepared.at<15000?prepared.value:""};
  }
  if (typeof process!=="undefined" && process.env.VERBA_SPEECH_CACHE_ONLY==="true") throw Error("Cache miss");
  if (pool.active >= maxSlots) throw Error("Speech capacity reached");
  const finish=edition?startModule(owner,"audio",edition):undefined;
  let charge:ReturnType<typeof reserveSpeech>|undefined,success=false;
  pool.active++;
  const key = owner + ":" + voice;
  const started = performance.now();
  try {
    if(isQwenVoice(voice))charge=reserveSpeech(owner,text);
    for (let attempt=0; ; attempt++) {
      const prior = pool.slots.get(key);
      const reused = prior && !prior.busy;
      const slot = reused ? prior : create(key,voice);
      clearTimeout(slot.timer);
      slot.busy = true;
      let deadline: ReturnType<typeof setTimeout> | undefined;
      let phase="connect";
      try {
        const run = async () => {
          await slot.connected;
          // The library reopens an idle socket that has been closed by the service.
          if (reused) await slot.client.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
          const connected = performance.now();
          phase="first";
          let first = 0;
          const parts: Buffer[] = feed?.chunks ?? [];
          for await (const part of slot.client.toStream(text).audioStream) {
            first ||= performance.now();
            phase="download";
            const chunk = Buffer.from(part);
            parts.push(chunk);
            if (feed) for (const reader of feed.listeners) reader.enqueue(new Uint8Array(chunk));
          }
          const bytes = Buffer.concat(parts);
          phase="validate";
          if (!validMP3(bytes)) throw Error("Incomplete MP3");
          const end = performance.now();
          const timing = [
            "connect;dur="+Math.round(connected-started),
            "first;dur="+Math.round(first-connected),
            "rest;dur="+Math.round(end-first),
            "synthesis;dur="+Math.round(end-started),
            attempt ? "retry" : reused ? "warm" : "cold",
          ].join(", ");
          return {bytes,timing};
        };
        const result = await Promise.race([run(),new Promise<never>((_,reject)=>{
          deadline=setTimeout(()=>reject(Error("Speech deadline")),Math.max(1,totalMs-(performance.now()-started)));
        })]);
        clearTimeout(deadline);
        success=true;
        release(key,slot);
        await atomicAudio(path,result.bytes).then(()=>void trimSpeechCache()).catch(()=>{});
        return {...result,source:"MISS"};
      } catch (error) {
        clearTimeout(deadline);
        const message=error instanceof Error?error.message:"";
        const reason=/timeout|timed out|deadline/i.test(message)?"timeout":
          /429|rate limit/i.test(message)?"rate_limit":/403|forbidden/i.test(message)?"refused":
          /closed|disconnect/i.test(message)?"closed":phase==="validate"?"invalid_mp3":"unknown";
        console.warn("[speech.request]",{phase,reason,attempt:attempt+1,reused:!!reused,ms:Math.round(performance.now()-started)});
        discard(key,slot);
        if (attempt || (isQwenVoice(voice) && phase !== "connect") || reason==="rate_limit" || reason==="refused" || totalMs-(performance.now()-started)<minRetryMs) throw error;
      }
    }
  } finally {pool.active--;try{charge?.(success)}finally{finish?.(success)}}
}

export function dynamicSpeech(owner:number,voice:string,raw:string,early=false,shared=false,edition?:string) {
  const text=raw.trim().slice(0,1200);
  const id=(shared?"public":owner)+":"+speechKey(voice,text);
  const current=pool.jobs.get(id);
  if(current)return current;
  const started=performance.now();
  const feed: Feed | undefined = isQwenVoice(voice) ? {chunks:[],listeners:new Set()} : undefined;
  if (feed) feeds.set(id,feed);
  const task=render(owner,voice,text,shared,feed,edition).then(result=>{
    console.info("[speech.ready]",{source:result.source,early,ms:Math.round(performance.now()-started)});
    if(early&&result.source==="MISS"){
      if(timings.size>=64)timings.delete(timings.keys().next().value!);
      timings.set(id,{at:performance.now(),value:result.timing});
    }
    return result;
  }).finally(()=>{pool.jobs.delete(id);feeds.delete(id);});
  pool.jobs.set(id,task);
  return task;
}

// A reply can start synthesizing before its translation reaches the client.
// Replay the prefix to late subscribers, then follow the same job to completion.
// Stopping a player detaches just that reader; only validated audio is cached.
export function streamSpeech(owner:number,voice:string,text:string,shared:boolean) {
  text = text.trim().slice(0,1200);
  const job = dynamicSpeech(owner,voice,text,false,shared);
  const feed = feeds.get((shared?"public":owner)+":"+speechKey(voice,text));
  let reader: ReadableStreamDefaultController<Uint8Array> | undefined;
  return new ReadableStream<Uint8Array>({
    start(controller) {
      reader = controller;
      if (feed) {
        for (const chunk of feed.chunks) controller.enqueue(new Uint8Array(chunk));
        feed.listeners.add(controller);
      }
      void job.then(result=>{
        if (!reader) return;
        if (!feed?.chunks.length) reader.enqueue(new Uint8Array(result.bytes));
        reader.close();
      },()=>reader?.error(Error("Speech unavailable"))).finally(()=>feed?.listeners.delete(controller));
    },
    cancel() {
      if (reader) feed?.listeners.delete(reader);
      reader = undefined;
    },
  });
}
