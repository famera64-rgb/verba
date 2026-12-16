import {withUserDb} from "@/lib/auth";
import {getDb} from "@/lib/db";
import {readNote,resolveNote,validNote,writeNote} from "@/lib/word-notes";

export const dynamic="force-dynamic";
function reply(data:unknown,status=200){
  return Response.json(data,{status,headers:{"Cache-Control":"private, no-store"}});
}

export function GET(req:Request){
  return withUserDb(async()=>{
    const db=getDb();
    const word=resolveNote(db,new URL(req.url).searchParams.get("word"));
    return word?reply(readNote(db,word)):reply({error:"无效词条"},400);
  });
}

export function PUT(req:Request){
  return withUserDb(async()=>{
    const data=await req.json().catch(()=>null);
    const db=getDb();
    const word=resolveNote(db,data?.word);
    if(!word||!validNote(data.body,data.quote)||typeof data.revision!=="string"||data.revision.length>64)
      return reply({error:"笔记格式或长度不正确"},400);
    const ok=writeNote(db,word,data.body,data.quote,data.revision);
    return reply(readNote(db,word),ok?200:409);
  });
}
