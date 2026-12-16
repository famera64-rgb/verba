import { withModelAdmin } from "@/lib/auth";
import { entry, inventory, publish, release } from "@/lib/lexicon";

export const dynamic = "force-dynamic";
const options = {headers:{"Cache-Control":"private, no-store"}};
export function GET(req:Request) {
  return withModelAdmin(async () => {
    const params = new URL(req.url).searchParams;
    const word = params.get("word")?.trim().toLowerCase();
    return Response.json(word ? {item:entry(word),release} :
      inventory(params.get("filter") ?? "all",params.get("pilot")==="1"),options);
  });
}

export function PUT(req:Request) {
  return withModelAdmin(async () => {
    const body = await req.json().catch(()=>null);
    const item = typeof body?.word==="string" ? entry(body.word) : null;
    if (!item || body.release!==release || !Number.isSafeInteger(body.updated) ||
        (body.sense!=="" && !item.senses.some(s=>s.id===body.sense)) ||
        !Array.isArray(body.phrases) || body.phrases.length > item.phrases.length ||
        !body.phrases.every((p:unknown)=>typeof p==="string" && item.phrases.includes(p))) {
      return Response.json({error:"请选择当前版本的词义与搭配"},{status:400});
    }
    const zh=body.zh===undefined ? item.review?.zh??"" : body.zh;
    if(typeof zh!=="string"||zh.length>600||(zh.trim()&&!/[一-龥]/.test(zh)))
      return Response.json({error:"请填写有效中文释义，最多 600 字"},{status:400});
    if (!publish(item,body.sense,[...new Set<string>(body.phrases)],body.updated,zh.trim()))
      return Response.json({error:"已有更新，请重新查询后再保存"},{status:409});
    return Response.json({item:entry(item.word),release},options);
  });
}
