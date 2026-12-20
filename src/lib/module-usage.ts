import { AsyncLocalStorage } from "node:async_hooks";
import { randomUUID } from "node:crypto";
import { betaDb, betaTransaction, memberState, policy } from "./beta";
import {
  defaults,
  features,
  modules,
  type Feature,
  type Limits,
} from "./modules";
import { liveDay } from "./live-policy";

export class QuotaError extends Error {}
export function validateLimits(input: unknown, partial = false) {
  if (!input || typeof input !== "object" || Array.isArray(input))
    throw Error("请检查额度");
  const result: Partial<Limits> = {};
  for (const key of features) {
    const v = (input as Limits)[key];
    if (partial && v === undefined) continue;
    if (
      !Number.isSafeInteger(v) ||
      v < -1 ||
      v > (key === "live" ? 1440 : 100000)
    )
      throw Error("请检查" + modules[key][0] + "额度");
    result[key] = v;
  }
  return result;
}
export function moduleLimits(account?: number): Limits {
  const base = { ...defaults, ...JSON.parse(policy("limits") ?? "{}") };
  if (!account) return base;
  const row = betaDb()
    .prepare("SELECT limits FROM beta_members WHERE account=?")
    .get(account);
  return { ...base, ...JSON.parse(String(row?.limits ?? "{}")) };
}
export function checkAccount(account: number) {
  if (memberState(account) !== "active")
    throw new QuotaError("此账号的 AI 服务已暂停，请联系管理员");
}
const preparedTables = new WeakSet();
export function usageTables() {
  const db = betaDb();
  if(preparedTables.has(db))return db;
  db.exec(`CREATE TABLE IF NOT EXISTS module_daily(account INTEGER,day TEXT,feature TEXT,n INTEGER,PRIMARY KEY(account,day,feature));
 CREATE TABLE IF NOT EXISTS module_pending(id TEXT PRIMARY KEY,account INTEGER,day TEXT,feature TEXT,edition TEXT,expires INTEGER);
 CREATE INDEX IF NOT EXISTS module_expiry ON module_pending(expires);
 CREATE TABLE IF NOT EXISTS narration_versions(account INTEGER,edition TEXT,PRIMARY KEY(account,edition));`);
  preparedTables.add(db);
  return db;
}
// A single operation can involve multiple model calls. Only commit when the product result succeeds.
export function startModule(account: number, feature: Feature, edition = "") {
  const db = usageTables(),
    day = liveDay(),
    id = randomUUID();
  const slot = betaTransaction(() => {
    checkAccount(account);
    const limit = moduleLimits(account)[feature];
    if(limit===0)throw new QuotaError(modules[feature][0]+"已暂停");
    db.prepare("DELETE FROM module_pending WHERE expires<=?").run(Date.now());
    if (
      edition &&
      db
        .prepare(
          "SELECT 1 FROM narration_versions WHERE account=? AND edition=?",
        )
        .get(account, edition)
    )
      return false;
    const used = Number(
      db
        .prepare(
          "SELECT n FROM module_daily WHERE account=? AND day=? AND feature=?",
        )
        .get(account, day, feature)?.n ?? 0,
    );
    const pending = Number(
      db
        .prepare(
          "SELECT COUNT(DISTINCT COALESCE(NULLIF(edition,''),id)) AS n FROM module_pending WHERE account=? AND day=? AND feature=?",
        )
        .get(account, day, feature)?.n,
    );
    const same =
      edition &&
      db
        .prepare(
          "SELECT 1 FROM module_pending WHERE account=? AND day=? AND edition=?",
        )
        .get(account, day, edition);
    if (!same && limit > 0 && used + pending >= limit)
      throw new QuotaError(
        modules[feature][0] +
          "今日额度已用完，明天再试",
      );
    db.prepare("INSERT INTO module_pending VALUES(?,?,?,?,?,?)").run(
      id,
      account,
      day,
      feature,
      edition,
      Date.now() + 600000,
    );
    return true;
  });
  return (success: boolean) => {
    if (!slot) return;
    betaTransaction(() => {
      if (
        !db.prepare("DELETE FROM module_pending WHERE id=?").run(id).changes ||
        !success
      )
        return;
      if (edition) {
        if (
          !db
            .prepare("INSERT OR IGNORE INTO narration_versions VALUES(?,?)")
            .run(account, edition).changes
        )
          return;
        db.prepare(
          "DELETE FROM module_pending WHERE account=? AND edition=?",
        ).run(account, edition);
      }
      db.prepare(
        "INSERT INTO module_daily VALUES(?,?,?,1) ON CONFLICT(account,day,feature) DO UPDATE SET n=n+1",
      ).run(account, day, feature);
    });
  };
}
const operations = new AsyncLocalStorage<{
  feature: Feature;
  finish?: (ok: boolean) => void;
  closed?: boolean;
  denied?: string;
}>();
export function startTextOperation(account: number) {
  const op = operations.getStore();
  if (op && !op.closed && !op.finish) {
    try {
      op.finish = startModule(account, op.feature);
    } catch (e) {
      if (e instanceof QuotaError) op.denied = e.message;
      throw e;
    }
  }
}
export async function counted(kind: string, run: () => Promise<Response>) {
  const feature = (
    {
      article: "article",
      example: "example",
      turn: "turn",
      analysis: "qa",
      followup: "qa",
      qa: "qa",
      translation: "qa",
    } as Record<string, Feature>
  )[kind];
  if (!feature) return run();
  return operations.run({ feature }, async () => {
    const op = operations.getStore()!;
    let ok = false;
    try {
      const response = await run();
      if (op.denied)
        return Response.json({ error: op.denied }, { status: 429 });
      ok = response.ok;
      return response;
    } finally {
      op.closed = true;
      op.finish?.(ok);
    }
  });
}
