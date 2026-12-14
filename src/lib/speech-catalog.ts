import { DB_DIR } from "./db";
import {SPEAKING_PERSONAS,SPEAKING_SCENARIOS} from "./speaking-presets";
import {fillLibrary,fixedClips,inspectLibrary} from "./speech-library";

export const catalog=fixedClips(SPEAKING_PERSONAS,SPEAKING_SCENARIOS);
const shared=globalThis as typeof globalThis & {verbaSpeechJob?:{busy:boolean;failed:number}};
const job=shared.verbaSpeechJob??={busy:false,failed:0};
export function prepareSpeech(){
 if(job.busy)return;
 job.busy=true;
 job.failed=0;
 void fillLibrary(DB_DIR,catalog,(_,failed)=>{job.failed=failed})
 .then(({failed,remaining})=>{job.failed=failed+remaining})
 .catch(()=>{job.failed=1})
 .finally(()=>{job.busy=false});
}
export async function speechStatus(){
 const {teachers,bytes,total,ready}=await inspectLibrary(DB_DIR,catalog);
 return {teachers,bytes,total,ready,...job};
}
