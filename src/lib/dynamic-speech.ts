import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { join } from "node:path";
import { atomicAudio, readMP3, speechKey, validMP3 } from "./speech-library";
import { speechCache, trimSpeechCache } from "./storage-maintenance";

type Slot = {
  client: MsEdgeTTS;
  connected: Promise<void>;
  busy: boolean;
  timer?: ReturnType<typeof setTimeout>;
};
type AudioResult = { bytes: Buffer; source: "HIT" | "MISS"; timing: string };
type State = {
  timings?: Map<string, { at:number; value:string }>;
  slots: Map<string, Slot>;
  jobs: Map<string, Promise<AudioResult>>;
  active: number;
};
// Route handlers may live in separate Next bundles in the same server process.
const root = globalThis as typeof globalThis & { verbaSpeechPool?: State };
const pool = root.verbaSpeechPool ??= { slots: new Map<string, Slot>(), jobs: new Map<string, Promise<AudioResult>>(), active: 0 };
const maxSlots = 16;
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
  const client = new MsEdgeTTS({ connectionTimeoutMs: 3400, synthesisTimeoutMs: 5500 });
  const slot: Slot = {
    client, busy: false,
    connected: client.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3),
  };
  if (!pool.slots.has(key) && pool.slots.size < maxSlots) pool.slots.set(key, slot);
  return slot;
}

export function warmSpeech(owner: number, voice: string) {
  const key = owner + ":" + voice;
  if (pool.slots.has(key) || pool.slots.size >= maxSlots) return;
  const slot = create(key, voice);
  void slot.connected.then(() => {
    if (!slot.busy) release(key, slot);
  }, () => { if (!slot.busy) discard(key, slot); });
}

async function render(owner: number, voice: string, text: string): Promise<AudioResult> {
  const path = join(speechCache, speechKey(voice,text)+".mp3");
  const cached = await readMP3(path);
  if (cached) {
    const key=owner+":"+speechKey(voice,text);
    const prepared=timings.get(key);
    timings.delete(key);
    return {bytes:cached,source:"HIT",timing:prepared&&performance.now()-prepared.at<15000?prepared.value:""};
  }
  if (pool.active >= maxSlots) throw Error("Speech capacity reached");
  pool.active++;
  const key = owner + ":" + voice;
  const started = performance.now();
  try {
    for (let attempt=0; ; attempt++) {
      const prior = pool.slots.get(key);
      const reused = prior && !prior.busy;
      const slot = reused ? prior : create(key,voice);
      clearTimeout(slot.timer);
      slot.busy = true;
      let deadline: ReturnType<typeof setTimeout> | undefined;
      try {
        const run = async () => {
          await slot.connected;
          // The library reopens an idle socket that has been closed by the service.
          if (reused) await slot.client.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
          const connected = performance.now();
          let first = 0;
          const parts: Buffer[] = [];
          for await (const part of slot.client.toStream(text).audioStream) {
            first ||= performance.now();
            parts.push(Buffer.from(part));
          }
          const bytes = Buffer.concat(parts);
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
          deadline=setTimeout(()=>reject(Error("Speech deadline")),Math.max(1,9300-(performance.now()-started)));
        })]);
        clearTimeout(deadline);
        release(key,slot);
        await atomicAudio(path,result.bytes).then(()=>void trimSpeechCache()).catch(()=>{});
        return {...result,source:"MISS"};
      } catch (error) {
        clearTimeout(deadline);
        discard(key,slot);
        if (attempt || performance.now()-started>7300) throw error;
      }
    }
  } finally {pool.active--}
}

export function dynamicSpeech(owner:number,voice:string,raw:string,early=false) {
  const text=raw.trim().slice(0,1200);
  const id=owner+":"+speechKey(voice,text);
  const current=pool.jobs.get(id);
  if(current)return current;
  const task=render(owner,voice,text).then(result=>{
    if(early&&result.source==="MISS"){
      if(timings.size>=64)timings.delete(timings.keys().next().value!);
      timings.set(id,{at:performance.now(),value:result.timing});
    }
    return result;
  }).finally(()=>pool.jobs.delete(id));
  pool.jobs.set(id,task);
  return task;
}
