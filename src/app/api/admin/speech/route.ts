import {withModelAdmin} from "@/lib/auth";
import {prepareSpeech,speechStatus} from "@/lib/speech-catalog";
export function GET(){
 return withModelAdmin(async()=>Response.json(await speechStatus(),{headers:{"Cache-Control":"no-store"}}));
}
export function POST(){
 return withModelAdmin(async()=>{
  prepareSpeech(true);
  return Response.json(await speechStatus());
 });
}
