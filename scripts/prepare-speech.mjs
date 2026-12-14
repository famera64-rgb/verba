import {resolve} from "node:path";
import {SPEAKING_PERSONAS,SPEAKING_SCENARIOS} from "../src/lib/speaking-presets.ts";
import {fixedClips,fillLibrary,inspectLibrary} from "../src/lib/speech-library.ts";
const root=resolve(process.env.VERBA_DATA_DIR||"data");
const clips=fixedClips(SPEAKING_PERSONAS,SPEAKING_SCENARIOS);
if(!process.argv.includes("--check")){
 const result=await fillLibrary(root,clips,(done,failed)=>{
  if(done%50===0||failed)console.log("Ready",done,"of",clips.size,"failed",failed)
 });
 if(result.failed||result.remaining)process.exitCode=1;
}
const {ready,total,bytes,teachers}=await inspectLibrary(root,clips);
console.log(JSON.stringify({ready,total,bytes,teachers}));
