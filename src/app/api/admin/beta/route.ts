import { withModelAdmin } from "@/lib/auth";
import {
  betaTransaction,
  betaDb,
  changeInvites,
  invitations,
  savePolicy,
  InviteError,
} from "@/lib/beta";
import {
  getAdminUsageSummary,
  getQuotaConfig,
  saveQuotaConfig,
} from "@/lib/ai-usage";
import { moduleLimits, usageTables, validateLimits } from "@/lib/module-usage";

function snapshot(req: Request) {
  const section = new URL(req.url).searchParams.get("section");
  const headers = { "Cache-Control": "private, no-store" };
  if (section === "invites") return Response.json(invitations(), { headers });
  const today = getAdminUsageSummary(),
    month = getAdminUsageSummary("month");
  const limits = moduleLimits();
  if (section === "users") {
    const db = usageTables();
    const usage = db
      .prepare("SELECT * FROM module_daily WHERE day=?")
      .all(today.day);
    const todayById=new Map(today.accounts.map(a=>[a.id,a]));
    const monthById=new Map(month.accounts.map(a=>[a.id,a]));
    const counts=new Map<number,Record<string,number>>();
    for(const row of usage){
      const account=Number(row.account);
      if(!counts.has(account))counts.set(account,{});
      counts.get(account)![String(row.feature)]=Number(row.n);
    }
    const users = db
      .prepare(
        `SELECT u.id,u.username,u.display_name AS name,u.role,u.created_at AS created,
 c.batch,coalesce(m.state,'active') AS state,m.limits,m.seen,m.source FROM users u
 LEFT JOIN beta_codes c ON c.account=u.id LEFT JOIN beta_members m ON m.account=u.id
 WHERE NOT EXISTS(SELECT 1 FROM first_use f WHERE f.user_id=u.id AND f.ready=0)
 ORDER BY m.seen DESC,u.id DESC`,
      )
      .all()
      .map((u) => {
        const day = todayById.get(Number(u.id));
        return {
          ...u,
          limits: JSON.parse(String(u.limits ?? "{}")),
          today: day?.micro ?? 0,
          month: monthById.get(Number(u.id))?.micro ?? 0,
          used: {
            ...counts.get(Number(u.id)),
            live: Math.ceil((day?.liveSeconds ?? 0) / 60),
          },
        };
      });
    return Response.json(
      {
        limits,
        users,
        batches: db
          .prepare("SELECT id,name FROM beta_batches ORDER BY id DESC")
          .all(),
      },
      { headers },
    );
  }
  const { dailyBudgetYuan, textEnabled, exemptBudget, soeDaily, avatarDaily } =
    today.config;
  return Response.json(
    {
      limits,
      dailyBudgetYuan,
      textEnabled,
      exemptBudget,
      soeDaily,
      avatarDaily,
      today: today.totals.micro,
      month: month.totals.micro,
      services: month.byService.map((r) => ({
        label: r.label,
        month: r.micro,
        today: today.byService.find((t) => t.key === r.key)?.micro ?? 0,
      })),
    },
    { headers },
  );
}
export function GET(req: Request) {
  return withModelAdmin(async () => snapshot(req));
}
export function POST(req: Request) {
  return withModelAdmin(async () => {
    if(req.headers.get("content-type")?.split(";")[0]!=="application/json" ||
      ["same-site","cross-site"].includes(req.headers.get("sec-fetch-site")??""))
      return Response.json({error:"请求来源无效"},{status:403});
    try {
      const body = await req.json();
      betaTransaction(() => {
        const db = betaDb();
        if (body.action === "limits") {
          const limits = validateLimits(body.limits);
          if (
            body.dailyBudgetYuan === 0 &&
            getQuotaConfig().dailyBudgetYuan > 0 &&
            body.confirmUnlimited !== true
          )
            throw new InviteError("请确认解除预算限制");
          const {
            dailyBudgetYuan,
            textEnabled,
            exemptBudget,
            soeDaily,
            avatarDaily,
          } = body;
          saveQuotaConfig({
            dailyBudgetYuan,
            textEnabled,
            exemptBudget,
            soeDaily,
            avatarDaily,
          });
          savePolicy("limits", JSON.stringify(limits));
        } else if (body.action === "user") {
          const id = Number(body.id);
          if (
            !db
              .prepare(
                "SELECT 1 FROM users WHERE id=? AND role!='admin' AND username!='sen'",
              )
              .get(id) ||
            !["active", "paused", "blocked"].includes(body.state)
          )
            throw new InviteError("不能修改此账号");
          db.prepare(
            `INSERT INTO beta_members(account,state,limits) VALUES(?,?,?) ON CONFLICT(account) DO UPDATE SET state=excluded.state,limits=excluded.limits`,
          ).run(
            id,
            body.state,
            JSON.stringify(validateLimits(body.limits, true)),
          );
          if (body.state === "blocked") {
            db.prepare("DELETE FROM login_sessions WHERE user_id=?").run(id);
            db.prepare("UPDATE first_use SET ticket=NULL WHERE user_id=?").run(
              id,
            );
          }
        } else changeInvites(body);
      });
    } catch (e) {
      return Response.json(
        {
          error:
            e instanceof Error &&
            !e.message.includes("SQL") &&
            /[一-鿿]/.test(e.message)
              ? e.message
              : "操作失败，请检查输入或刷新重试",
        },
        { status: 400 },
      );
    }
    return snapshot(req);
  });
}
