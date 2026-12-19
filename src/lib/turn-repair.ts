import {getDb,mapSpeakingMessageRow} from "./db";
import {callLLM,extractJSON} from "./llm";
import {cleanFeedback,usableReply} from "./speaking-turn";
import type {SpeakingSession,SpeakingFeedback} from "./types";
import type {TurnRequest} from "./turn-receipt";

// Only the missing field is requested. Never replay the learner's turn or replace an existing answer.
export async function repairTurn(session:SpeakingSession, body:TurnRequest){
  const db=getDb(), kind=body.repair, id=body.messageId;
  if(!kind||!["analysis","example","translation"].includes(kind)||!id||!Number.isSafeInteger(id))
    return Response.json({error:"无效的补充请求"},{status:400});
  const read=db.prepare("SELECT * FROM speaking_messages WHERE id=? AND session_id=?");
  const row=read.get(id,session.id);
  if(!row||(kind!=="example"&&row.role!==(kind==="translation"?"assistant":"user")))return Response.json({error:"消息不存在"},{status:404});
  const msg=mapSpeakingMessageRow(row);
  const next=db.prepare("SELECT content FROM speaking_messages WHERE session_id=? AND id>? AND role='assistant' ORDER BY id LIMIT 1").get(session.id,id);
  const question=msg.role==="assistant"?msg.content:next?.content;
  if((kind==="translation" && msg.replyZh) || (kind==="example" && msg.feedback?.suggestedReply) ||
     (kind==="analysis" && (msg.feedback?.analysisMode==="expression" || msg.feedback?.analysisMode==="repeat")))
    return Response.json({message:msg});
  if(kind==="example" && (!usableReply(question)||session.practiceMode!=="practice"))
    return Response.json({error:"这轮缺少有效问题，请继续对话"},{status:409});
  if(kind==="analysis" && db.prepare("SELECT 1 FROM background_tasks WHERE kind='coach' AND state='running' AND target=?").get(String(id)))
    return Response.json({error:"语法分析仍在进行"},{status:409});
  const instruction=kind==="translation"?"Translate the English text into Chinese as {replyZh:string}.":
    kind==="example"?"Answer the teacher's last question as the learner in first person. Return {suggestedReply:string,suggestedReplyZh:string} in English and Chinese.":
    "Analyze the learner's English, using only genuine errors. Return {corrected:string,grammarNotes:[{original:string,fix:string,reason:string}],hasError:boolean}. Explain in Chinese.";
  const raw=await callLLM([{role:"system",content:"Return JSON only. Level "+session.cefrLevel+". "+instruction},
    {role:"user",content:kind==="example"?String(question):msg.content}],{jsonMode:true,maxTokens:900,temperature:0.3});
  const data=extractJSON<SpeakingFeedback & {replyZh?:string}>(raw);
  const fresh=read.get(id,session.id);
  if(!fresh||fresh.content!==row.content)return Response.json({error:"会话已变化"},{status:409});
  const previous=mapSpeakingMessageRow(fresh).feedback;
  if(kind==="translation"){
    if(typeof data.replyZh!=="string"||!data.replyZh.trim())throw Error("翻译未完成");
    db.prepare("UPDATE speaking_messages SET reply_zh=? WHERE id=? AND session_id=?").run(data.replyZh.trim(),id,session.id);
  }else{
    const f=cleanFeedback(data,msg.content,session.targetWords);
    if(kind==="example"){
      if(!usableReply(f.suggestedReply)||!f.suggestedReplyZh)throw Error("示范未完成");
      Object.assign(f,{analysisMode:"incomplete"},previous,{suggestedReply:f.suggestedReply,suggestedReplyZh:f.suggestedReplyZh});
    }else{
      if(!f.corrected.trim()||!Array.isArray(data.grammarNotes)||f.grammarNotes.length!==data.grammarNotes.length||
        (data.hasError&&!f.grammarNotes.length))throw Error("分析未完成");
      Object.assign(f,{analysisMode:"expression",reading:previous?.reading,suggestedReply:previous?.suggestedReply,
        suggestedReplyZh:previous?.suggestedReplyZh});
    }
    db.prepare("UPDATE speaking_messages SET feedback_json=? WHERE id=? AND session_id=?").run(JSON.stringify(f),id,session.id);
  }
  return Response.json({message:mapSpeakingMessageRow(read.get(id,session.id)!)});
}
