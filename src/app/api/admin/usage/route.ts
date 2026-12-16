import { withModelAdmin } from "@/lib/auth";
import { getAdminUsageSummary, getQuotaConfig, saveQuotaConfig, type UsageRange } from "@/lib/ai-usage";

export const dynamic = "force-dynamic";

export function GET(req: Request) {
  return withModelAdmin(async () => {
    const url = new URL(req.url);
    const rawRange = url.searchParams.get("range");
    const range: UsageRange = rawRange === "7d" || rawRange === "all" ? rawRange : "today";
    return Response.json(getAdminUsageSummary(range), {
      headers: { "Cache-Control": "private, no-store" },
    });
  });
}

export function PUT(req: Request) {
  return withModelAdmin(async () => {
    try {
      const body = await req.json();
      if(body.dailyBudgetYuan===0 && getQuotaConfig().dailyBudgetYuan>0 && body.confirmUnlimited!==true)
        return Response.json({error:"请确认解除全站预算限制"},{status:400});
      saveQuotaConfig(body);
      const range: UsageRange =
        body.range === "7d" || body.range === "all" ? body.range : "today";
      return Response.json(getAdminUsageSummary(range), {
        headers: { "Cache-Control": "private, no-store" },
      });
    } catch (err) {
      return Response.json(
        { error: err instanceof Error ? err.message : "限额配置无效" },
        { status: 400 },
      );
    }
  });
}
