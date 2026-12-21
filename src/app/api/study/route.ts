import { withUserDb } from "@/lib/auth";
import { change, plan, initZone, StudyConflict, type StudyAction } from "@/lib/study";
import { answerPatch } from "@/lib/study-wire";

function reply(body: unknown, start: number, status = 200) {
  const response = Response.json(body, { status });
  const elapsed = Math.round(performance.now() - start);
  response.headers.set("Cache-Control","private, no-store");
  response.headers.set("Server-Timing", "study;dur="+elapsed);
  if (elapsed >= 300 || status >= 500) console.warn("[study]", {status,ms:elapsed});
  return response;
}

export async function GET(req: Request) {
  const start = performance.now();
  return withUserDb(async () => {
    initZone(req);
    return reply(plan(),start);
  });
}

export async function POST(req: Request) {
  const start = performance.now();
  return withUserDb(async () => {
    initZone(req);
    const a: (StudyAction & {known?:unknown}) | null = await req.json().catch(()=>null);
    if (!a || typeof a !== "object") return reply({error:"请求无效"},start,400);
    try {
      const result = change(a);
      if (a.op === "answer" && req.headers.get("X-Study-Reply")==="patch-v1") {
        const patch = answerPatch(result,a,a.known);
        return reply(patch ? {token:a.token,patch} : {token:a.token,plan:result},start);
      }
      if (a.op === "answer" && req.headers.get("X-Study-Reply")==="full-v1")
        return reply({token:a.token,plan:result},start);
      return reply(result,start);
    } catch (error) {
      if (error instanceof StudyConflict)
        return reply({ error: a.op === "undo" ? "进度已变化，未撤回。请核对最新记录" : "学习计划已变化，请核对进度后继续", plan: plan() },start,409);
      // An uncertain outcome must be retried under the original token.
      return reply({error:"暂时无法确认保存"},start,503);
    }
  });
}
