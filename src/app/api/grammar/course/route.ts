import { classroomId } from "@/lib/grammar/first";
import { withUserDb } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { unitId,legacyId } from "@/lib/grammar/relative";
import { lessons } from "@/lib/grammar/content";
import { questionsId } from "@/lib/grammar/questions";
import { grammarOutline } from "@/lib/grammar/outline";
import { changeGrammar, Conflict, course, view } from "@/lib/grammar/engine";

function reply(data:unknown,status=200){
  return Response.json(data,{status,headers:{"Cache-Control":"private, no-store"}});
}
function enabled(){
  return process.env.NODE_ENV==="development" || process.env.NEXT_PUBLIC_VERBA_GRAMMAR==="true" ||
    process.env.VERBA_LOCAL_ONLY==="true";
}
export async function GET(req:Request){
  if(!enabled())return reply({},404);
  return withUserDb(async()=>{
    const params=new URL(req.url).searchParams;
    const id=params.get("id");
    if(params.has("directory"))return reply({rows:course(getDb()),points:grammarOutline()});
    if(!id)return reply(course(getDb()));
    const lesson=lessons.find(l=>l.id===(id===legacyId?unitId:id==="Q06"?questionsId:classroomId(id)));
    if(!lesson)return reply({error:"找不到课程"},404);
    try{return reply(view(getDb(),lesson,params.get("review")==="1"));}
    catch(e){if(e instanceof Conflict)return reply({error:e.message},409);throw e;}
  });
}

export async function POST(req:Request){
  if(!enabled())return reply({},404);
  return withUserDb(async()=>{
    const data=await req.json().catch(()=>null);
    const lesson=lessons.find(l=>l.id===data?.id);
    if(!lesson)return reply({error:"找不到课程"},400);
    try{return reply(changeGrammar(getDb(),lesson,data));}
    catch(e){if(e instanceof Conflict)return reply({error:e.message},409);throw e;}
  });
}
