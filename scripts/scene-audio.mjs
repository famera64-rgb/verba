// Offline import. Only current, explicitly published scene hashes may be stored.
import {resolve,join} from "node:path";
import {createInterface} from "node:readline";
import {QWEN_PERSONAS,SPEAKING_SCENARIOS} from "../src/lib/speaking-presets.ts";
import {fixedClips,readMP3,validMP3} from "../src/lib/speech-library.ts";
import {openScenes,sceneAudio,storeScene} from "../src/lib/scene-store.ts";
const root=resolve(process.env.VERBA_DATA_DIR||"data");
const clips=fixedClips(QWEN_PERSONAS,SPEAKING_SCENARIOS);
const mode=process.argv[2]||"--check";
if(!["--check","--reuse","--missing","--import"].includes(mode))throw Error("Unknown mode");
const db=openScenes(root,mode==="--reuse"||mode==="--import");
const valid=clip=>{
  const audio=db&&sceneAudio(db,clip);
  return audio&&validMP3(audio)?audio:null;
};
let added=0,failed=0;
try{
  if(mode==="--reuse"){
    for(const clip of clips.values()){
      if(valid(clip))continue;
      const audio=await readMP3(join(root,"tts-cache",clip.key+".mp3"));
      if(audio){storeScene(db,clip,audio);added++}
    }
  }
  if(mode==="--import"){
    for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
      if(!line.trim())continue;
      const row=JSON.parse(line);
      const clip=clips.get(row.key);
      if(!clip||row.voice!==clip.voice)throw Error("Unexpected clip");
      if(valid(clip))continue;
      const bytes=Buffer.from(row.audio||"","base64");
      if(!validMP3(bytes)){failed++;console.error(clip.teacher,clip.key.slice(0,10),row.error||"Invalid MP3");continue}
      storeScene(db,clip,bytes);
      if(++added%50===0)console.log({added,failed});
    }
  }
  const missing=[],teachers={};
  let bytes=0;
  for(const clip of clips.values()){
    const audio=valid(clip);
    if(!audio){missing.push(clip);continue}
    bytes+=audio.length;
    teachers[clip.teacher]=(teachers[clip.teacher]||0)+1;
  }
  if(mode==="--missing")console.log(JSON.stringify(missing));
  else{
    const integrity=db?.prepare("PRAGMA integrity_check").get()?.integrity_check;
    console.log({added,failed,ready:clips.size-missing.length,total:clips.size,bytes,teachers,integrity,
      missing:missing.length,charactersMissing:missing.reduce((sum,c)=>sum+c.text.length,0)});
    if(mode!=="--reuse"&&(missing.length||integrity!=="ok"))process.exitCode=1;
  }
}finally{db?.close()}
