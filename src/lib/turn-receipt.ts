import {createHash} from "node:crypto";
import {getDb,mapSpeakingMessageRow} from "./db";

export type TurnRequest={
  turnId?:string; parent?:number; generation?:string;
  content?:string; step?:number; reference?:string; voiceInput?:boolean;
  demoMode?:boolean; autoSpeak?:boolean; repair?: "translation"|"analysis"|"example"; messageId?:number;
};
export class StaleTurn extends Error {}
export function checkTurn(session:number, body:TurnRequest) {
  if(body.turnId===undefined)return {};
  const db=getDb();
  const id=body.turnId;
  const generation=String(db.prepare("SELECT value FROM settings WHERE key='study_generation'").get()?.value??"initial");
  if(typeof id!=="string" || !/^[a-z0-9-]{16,80}$/i.test(id) || generation!==body.generation)
    throw new StaleTurn();
  const signature=createHash("sha256").update(JSON.stringify([session,body.parent,body.generation,
    body.content?.trim(),body.step,body.reference,!!body.voiceInput,!!body.demoMode])).digest("hex");
  const receipt=db.prepare("SELECT * FROM speaking_receipts WHERE token=?").get(id);
  if(receipt){
    if(receipt.signature!==signature)throw new StaleTurn();
    const read=db.prepare("SELECT * FROM speaking_messages WHERE id=? AND session_id=?");
    const user=read.get(receipt.user_id,session), reply=read.get(receipt.reply_id,session);
    if(!user||!reply)throw new StaleTurn();
    return {replay:{userMessage:mapSpeakingMessageRow(user),assistantMessage:mapSpeakingMessageRow(reply),replayed:true}};
  }
  if(body.parent!==db.prepare("SELECT coalesce(max(id),0) AS head FROM speaking_messages WHERE session_id=?").get(session)?.head)
    throw new StaleTurn();
  return {record:(user:number,reply:number)=>{
    db.prepare("INSERT INTO speaking_receipts(token,signature,user_id,reply_id) VALUES(?,?,?,?)").run(id,signature,user,reply);
  }};
}
