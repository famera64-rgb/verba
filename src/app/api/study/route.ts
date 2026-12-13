import { withUserDb } from "@/lib/auth";
import { change, plan, initZone } from "@/lib/study";
export async function GET(req: Request) {
  return withUserDb(async () => {
    initZone(req);
    return Response.json(plan());
  });
}
export async function POST(req: Request) {
  return withUserDb(async () => {
    initZone(req);
    try {
      return Response.json(change(await req.json()));
    } catch {
      return Response.json({ error: "学习计划已变化，请核对进度后继续", plan: plan() }, { status: 409 });
    }
  });
}
