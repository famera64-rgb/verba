import { DB_DIR } from "./db";
import { SPEAKING_PERSONAS, SPEAKING_SCENARIOS, qwenEnabled } from "./speaking-presets";
import { fillLibrary, fixedClips, inspectLibrary, validMP3, type Clip } from "./speech-library";
import { openScenes, sceneAudio, storeScene } from "./scene-store";
import { dynamicSpeech } from "./dynamic-speech";

export const catalog = fixedClips(SPEAKING_PERSONAS, SPEAKING_SCENARIOS);
const shared = globalThis as typeof globalThis & {verbaSpeechJob?:{busy:boolean;failed:number}};
const job = shared.verbaSpeechJob ??= {busy:false,failed:0};

function inspectScenes() {
  const teachers:Record<string,{total:number;ready:number}> = {};
  const missing: Clip[] = [];
  let bytes = 0;
  const db = openScenes(DB_DIR);
  try {
    for (const clip of catalog.values()) {
      const teacher = teachers[clip.teacher] ??= {total:0,ready:0};
      teacher.total++;
      const audio = db && sceneAudio(db,clip);
      if (audio && validMP3(audio)) {
        teacher.ready++;
        bytes += audio.length;
      } else missing.push(clip);
    }
    return {teachers,missing,bytes,ready:catalog.size-missing.length,total:catalog.size};
  } finally { db?.close(); }
}

// Only catalog entries are public. Never store a personal recording or generated reply here.
export async function fixedSceneAudio(clip: Clip) {
  if (!qwenEnabled || catalog.get(clip.key) !== clip) throw Error("Unknown scene");
  const db = openScenes(DB_DIR);
  try {
    const hit = db && sceneAudio(db,clip);
    if (hit && validMP3(hit)) return hit;
  } finally { db?.close(); }

  // Share in-flight repairs; the owner-independent key only covers fixed scripts.
  const {bytes} = await dynamicSpeech(0,clip.voice,clip.text,false,true);
  const writer = openScenes(DB_DIR,true);
  if (!writer) throw Error("Scene store unavailable");
  try { storeScene(writer,clip,bytes); } finally { writer.close(); }
  return bytes;
}

async function repairScenes() {
  const {missing} = inspectScenes();
  let done = 0, failed = 0, consecutive = 0;
  for (const clip of missing) {
    try {
      await fixedSceneAudio(clip);
      done++;
      consecutive = 0;
    } catch {
      job.failed = ++failed;
      if (++consecutive >= 3) break;
    }
    await new Promise(resolve=>setTimeout(resolve,400));
  }
  return {failed,remaining:missing.length-done-failed};
}

export function prepareSpeech(manual=false) {
  // Startup must never initiate a paid bulk operation.
  if (job.busy || (qwenEnabled && !manual)) return;
  job.busy = true;
  job.failed = 0;
  const task = qwenEnabled ? repairScenes() : fillLibrary(DB_DIR,catalog,(_,failed)=>{job.failed=failed});
  void task.then(({failed,remaining})=>{job.failed=failed+remaining})
    .catch(()=>{job.failed=1})
    .finally(()=>{job.busy=false});
}
export async function speechStatus() {
  const {teachers,bytes,total,ready} = qwenEnabled ? inspectScenes() : await inspectLibrary(DB_DIR,catalog);
  return {teachers,bytes,total,ready,...job};
}
