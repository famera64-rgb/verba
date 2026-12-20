import assert from "node:assert/strict";
import {mkdtempSync,unlinkSync,rmdirSync,existsSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {QWEN_PERSONAS, SPEAKING_SCENARIOS} from "../src/lib/speaking-presets.ts";
import {fixedClips,speechKey} from "../src/lib/speech-library.ts";
import {openScenes,sceneFile,sceneAudio,storeScene} from "../src/lib/scene-store.ts";

const root = mkdtempSync(join(tmpdir(),"verba-scene-test-"));
const clips = fixedClips(QWEN_PERSONAS,SPEAKING_SCENARIOS);
const sample = [...clips.values()][0];
const bytes = Buffer.alloc(1000,31);
let writer,reader;
try {
  assert.equal(openScenes(root),null);
  writer = openScenes(root,true);
  reader = openScenes(root);
  for (const teacher of QWEN_PERSONAS) {
    for (const scene of SPEAKING_SCENARIOS) {
      for (const line of [scene.opener,scene.suggestedReply,...scene.script.flatMap(turn=>[turn.ai,turn.user])]) {
        const entry=clips.get(speechKey(teacher.voice,line));
        assert.equal(entry?.teacher,teacher.name);
        assert.equal(entry.text,line.trim());
      }
    }
  }
  storeScene(writer,sample,bytes);
  assert.deepEqual(sceneAudio(reader,sample),bytes);
  assert.equal(sceneAudio(reader,{...sample,text:"Different line"}),null);
  assert.equal(sceneAudio(reader,{...sample,voice:"Other"}),null);
  writer.prepare("UPDATE scene_audio SET audio=?").run(Buffer.alloc(1000,6));
  assert.equal(sceneAudio(reader,sample),null);
  storeScene(writer,sample,bytes);
  assert.deepEqual(sceneAudio(reader,sample),bytes);
  assert.equal(reader.prepare("SELECT count(*) AS n FROM scene_audio").get().n,1);
  assert.throws(()=>storeScene(reader,sample,bytes));
  console.log("PASS fixed scene catalog, SQLite storage, voice isolation, checksum, repair and read-only playback");
} finally {
  reader?.close();
  writer?.close();
  if (existsSync(sceneFile(root))) unlinkSync(sceneFile(root));
  if (existsSync(join(root,"tts-fixed"))) rmdirSync(join(root,"tts-fixed"));
  rmdirSync(root);
}
