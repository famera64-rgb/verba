import { getAuthDb } from "./db";
import { liveDay } from "./live-policy";
import { ledger as liveLedger } from "./live-settings";

const QUOTA_KEY = "ai_quota_v1";

export type QuotaConfig = {
  dailyTokenLimit: number; // 0 = unlimited for regular users
  dailyBudgetYuan: number; // 0 = unlimited site-wide daily budget
  exemptAdmins: boolean;
  overrides: Record<string, number>; // userId -> -1 unlimited, 0 paused, >0 custom daily token limit
};

export const DEFAULT_QUOTA_CONFIG: QuotaConfig = {
  dailyTokenLimit: 150000,
  dailyBudgetYuan: 20,
  exemptAdmins: true,
  overrides: {},
};

// Reference unit prices in RMB micro-yuan per 1,000 tokens (1 RMB = 1,000,000 micro-yuan).
// These are transparent estimates; actual billing is subject to each provider's invoice.
type PriceRate = { inputPer1k: number; cachedPer1k: number; outputPer1k: number };

function priceForModel(model: string): PriceRate {
  const m = model.toLowerCase();
  if (m.includes("deepseek-reasoner") || m.includes("r1")) {
    return { inputPer1k: 4000, cachedPer1k: 1000, outputPer1k: 16000 };
  }
  if (m.includes("deepseek")) {
    return { inputPer1k: 2000, cachedPer1k: 500, outputPer1k: 8000 };
  }
  if (m.includes("gpt-4o-mini") || m.includes("4.1-mini") || m.includes("4.1-nano")) {
    return { inputPer1k: 1100, cachedPer1k: 550, outputPer1k: 4400 };
  }
  if (m.includes("gpt-4o") || m.includes("gpt-4.1")) {
    return { inputPer1k: 18000, cachedPer1k: 9000, outputPer1k: 72000 };
  }
  if (m.includes("gemini") && m.includes("flash")) {
    return { inputPer1k: 1000, cachedPer1k: 250, outputPer1k: 4000 };
  }
  if (m.includes("gemini") && m.includes("pro")) {
    return { inputPer1k: 9000, cachedPer1k: 2250, outputPer1k: 36000 };
  }
  if (m.includes("claude") && m.includes("haiku")) {
    return { inputPer1k: 5800, cachedPer1k: 600, outputPer1k: 29000 };
  }
  if (m.includes("claude")) {
    return { inputPer1k: 22000, cachedPer1k: 2200, outputPer1k: 110000 };
  }
  if (m.includes("qwen") && (m.includes("turbo") || m.includes("flash"))) {
    return { inputPer1k: 300, cachedPer1k: 150, outputPer1k: 600 };
  }
  if (m.includes("qwen") && m.includes("max")) {
    return { inputPer1k: 2400, cachedPer1k: 1200, outputPer1k: 9600 };
  }
  if (m.includes("qwen")) {
    return { inputPer1k: 800, cachedPer1k: 400, outputPer1k: 2000 };
  }
  if (m.includes("moonshot") || m.includes("kimi")) {
    return { inputPer1k: 4000, cachedPer1k: 1000, outputPer1k: 16000 };
  }
  if (m.includes("glm")) {
    return { inputPer1k: 1000, cachedPer1k: 500, outputPer1k: 2000 };
  }
  return { inputPer1k: 2000, cachedPer1k: 500, outputPer1k: 8000 };
}

export function estimateLlmMicro(
  model: string,
  promptTokens: number,
  completionTokens: number,
  cachedTokens = 0,
): number {
  const rate = priceForModel(model);
  const cached = Math.max(0, Math.min(promptTokens, cachedTokens));
  const uncached = Math.max(0, promptTokens - cached);
  const out = Math.max(0, completionTokens);
  const micro =
    (uncached * rate.inputPer1k + cached * rate.cachedPer1k + out * rate.outputPer1k) / 1000;
  return Math.max(0, Math.ceil(micro));
}

export function estimateSoeMicro(durationSeconds: number): number {
  const sec = Number.isFinite(durationSeconds) && durationSeconds > 0 ? durationSeconds : 1;
  return Math.max(3000, Math.ceil(sec * 400));
}

export function usageLedger() {
  const db = liveLedger();
  db.exec(`
    CREATE TABLE IF NOT EXISTS ai_usage_daily (
      account INTEGER NOT NULL,
      day TEXT NOT NULL,
      service TEXT NOT NULL,
      model TEXT NOT NULL,
      calls INTEGER NOT NULL DEFAULT 0,
      input_units INTEGER NOT NULL DEFAULT 0,
      output_units INTEGER NOT NULL DEFAULT 0,
      cached_units INTEGER NOT NULL DEFAULT 0,
      micro INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (account, day, service, model)
    );
    CREATE INDEX IF NOT EXISTS idx_ai_usage_day ON ai_usage_daily(day);
  `);
  return db;
}

export function getQuotaConfig(): QuotaConfig {
  const row = getAuthDb().prepare("SELECT value FROM settings WHERE key=?").get(QUOTA_KEY);
  if (!row) return { ...DEFAULT_QUOTA_CONFIG, overrides: {} };
  try {
    const parsed = JSON.parse(String(row.value || "{}")) as Partial<QuotaConfig>;
    const overrides: Record<string, number> = {};
    if (parsed.overrides && typeof parsed.overrides === "object") {
      for (const [k, v] of Object.entries(parsed.overrides)) {
        if (/^\d+$/.test(k) && Number.isInteger(v) && v >= -1 && v <= 50000000) {
          overrides[k] = v;
        }
      }
    }
    return {
      dailyTokenLimit:
        Number.isInteger(parsed.dailyTokenLimit) &&
        parsed.dailyTokenLimit! >= 0 &&
        parsed.dailyTokenLimit! <= 50000000
          ? parsed.dailyTokenLimit!
          : DEFAULT_QUOTA_CONFIG.dailyTokenLimit,
      dailyBudgetYuan:
        typeof parsed.dailyBudgetYuan === "number" &&
        Number.isFinite(parsed.dailyBudgetYuan) &&
        parsed.dailyBudgetYuan >= 0 &&
        parsed.dailyBudgetYuan <= 10000
          ? parsed.dailyBudgetYuan
          : DEFAULT_QUOTA_CONFIG.dailyBudgetYuan,
      exemptAdmins: typeof parsed.exemptAdmins === "boolean" ? parsed.exemptAdmins : true,
      overrides,
    };
  } catch {
    return { ...DEFAULT_QUOTA_CONFIG, overrides: {} };
  }
}

export function saveQuotaConfig(input: Partial<QuotaConfig>): QuotaConfig {
  const prev = getQuotaConfig();
  const dailyTokenLimit =
    input.dailyTokenLimit !== undefined ? Number(input.dailyTokenLimit) : prev.dailyTokenLimit;
  const dailyBudgetYuan =
    input.dailyBudgetYuan !== undefined ? Number(input.dailyBudgetYuan) : prev.dailyBudgetYuan;
  const exemptAdmins =
    input.exemptAdmins !== undefined ? Boolean(input.exemptAdmins) : prev.exemptAdmins;

  if (
    !Number.isInteger(dailyTokenLimit) ||
    dailyTokenLimit < 0 ||
    dailyTokenLimit > 50000000 ||
    !Number.isFinite(dailyBudgetYuan) ||
    dailyBudgetYuan < 0 ||
    dailyBudgetYuan > 10000
  ) {
    throw new Error("限额参数超出合理范围");
  }

  const overrides: Record<string, number> = { ...prev.overrides };
  if (input.overrides && typeof input.overrides === "object") {
    for (const [k, v] of Object.entries(input.overrides)) {
      if (!/^\d+$/.test(k)) continue;
      if (v === null || v === undefined) {
        delete overrides[k];
      } else {
        const n = Number(v);
        if (!Number.isInteger(n) || n < -1 || n > 50000000) {
          throw new Error("单账号限额无效");
        }
        overrides[k] = n;
      }
    }
  }

  const next: QuotaConfig = {
    dailyTokenLimit,
    dailyBudgetYuan: Math.round(dailyBudgetYuan * 100) / 100,
    exemptAdmins,
    overrides,
  };
  getAuthDb()
    .prepare("INSERT OR REPLACE INTO settings(key,value) VALUES(?,?)")
    .run(QUOTA_KEY, JSON.stringify(next));
  return next;
}

function isModelAdminAccount(accountId: number): boolean {
  const row = getAuthDb()
    .prepare("SELECT username, role FROM users WHERE id=?")
    .get(accountId) as { username?: string; role?: string } | undefined;
  return row?.role === "admin" && row?.username === "sen";
}

export function effectiveTokenLimitForAccount(accountId: number, cfg: QuotaConfig): number | null {
  const override = cfg.overrides[String(accountId)];
  if (override !== undefined) {
    return override === -1 ? null : override;
  }
  if (cfg.exemptAdmins && isModelAdminAccount(accountId)) return null;
  return cfg.dailyTokenLimit > 0 ? cfg.dailyTokenLimit : null;
}

export function checkLlmQuota(accountId: number): { allowed: boolean; reason?: string } {
  const cfg = getQuotaConfig();
  const db = usageLedger();
  const day = liveDay();
  const limit = effectiveTokenLimitForAccount(accountId, cfg);

  if (limit === 0) {
    return { allowed: false, reason: "当前账号的 AI 文字额度已暂停，请联系管理员。" };
  }

  if (limit !== null) {
    const row = db
      .prepare(
        "SELECT COALESCE(SUM(input_units + output_units), 0) AS tokens FROM ai_usage_daily WHERE account=? AND day=? AND service='llm'",
      )
      .get(accountId, day) as { tokens?: number } | undefined;
    const used = Number(row?.tokens ?? 0);
    if (used >= limit) {
      return {
        allowed: false,
        reason: `今日 AI 文字额度（${limit.toLocaleString()} Tokens）已用完，明日 0 点自动恢复。`,
      };
    }
  }

  if (cfg.dailyBudgetYuan > 0 && !(cfg.exemptAdmins && isModelAdminAccount(accountId))) {
    const aiMicro = Number(
      (
        db
          .prepare("SELECT COALESCE(SUM(micro), 0) AS m FROM ai_usage_daily WHERE day=?")
          .get(day) as { m?: number } | undefined
      )?.m ?? 0,
    );
    const liveMicro = Number(
      (
        db.prepare("SELECT COALESCE(SUM(micro), 0) AS m FROM live_usage WHERE day=?").get(day) as
          | { m?: number }
          | undefined
      )?.m ?? 0,
    );
    const asrMicro = Number(
      (
        db.prepare("SELECT COALESCE(SUM(micro), 0) AS m FROM asr_usage WHERE day=?").get(day) as
          | { m?: number }
          | undefined
      )?.m ?? 0,
    );
    if (aiMicro + liveMicro + asrMicro >= cfg.dailyBudgetYuan * 1e6) {
      return {
        allowed: false,
        reason: "全站今日 AI 体验预算已达上限，明日 0 点自动恢复。",
      };
    }
  }

  return { allowed: true };
}

export function recordPlatformLlmUsage(
  accountId: number,
  params: {
    provider: string;
    model: string;
    promptTokens: number;
    completionTokens: number;
    cachedTokens: number;
  },
) {
  try {
    const db = usageLedger();
    const day = liveDay();
    const modelKey = `${params.provider}/${params.model}`;
    const micro = estimateLlmMicro(
      params.model,
      params.promptTokens,
      params.completionTokens,
      params.cachedTokens,
    );
    db.prepare(
      `INSERT INTO ai_usage_daily(account, day, service, model, calls, input_units, output_units, cached_units, micro)
       VALUES(?, ?, 'llm', ?, 1, ?, ?, ?, ?)
       ON CONFLICT(account, day, service, model) DO UPDATE SET
         calls = calls + 1,
         input_units = input_units + excluded.input_units,
         output_units = output_units + excluded.output_units,
         cached_units = cached_units + excluded.cached_units,
         micro = micro + excluded.micro`,
    ).run(
      accountId,
      day,
      modelKey,
      Math.max(0, Math.round(params.promptTokens)),
      Math.max(0, Math.round(params.completionTokens)),
      Math.max(0, Math.round(params.cachedTokens)),
      micro,
    );
  } catch {
    // Never break user request on ledger write failure
  }
}

export function recordPlatformSoeUsage(accountId: number, durationSeconds: number) {
  try {
    const db = usageLedger();
    const day = liveDay();
    const sec = Math.max(1, Math.round(durationSeconds));
    const micro = estimateSoeMicro(sec);
    db.prepare(
      `INSERT INTO ai_usage_daily(account, day, service, model, calls, input_units, output_units, cached_units, micro)
       VALUES(?, ?, 'soe', 'tencent-soe-new', 1, ?, 0, 0, ?)
       ON CONFLICT(account, day, service, model) DO UPDATE SET
         calls = calls + 1,
         input_units = input_units + excluded.input_units,
         micro = micro + excluded.micro`,
    ).run(accountId, day, sec, micro);
  } catch {
    // ignore ledger errors
  }
}

export type UsageRange = "today" | "7d" | "all";

function minDayForRange(range: UsageRange, today: string): string | null {
  if (range === "today") return today;
  if (range === "7d") {
    const [y, m, d] = today.split("-").map(Number);
    const start = new Date(Date.UTC(y, m - 1, d - 6));
    return start.toISOString().slice(0, 10);
  }
  return null;
}

export function getAdminUsageSummary(range: UsageRange = "today") {
  const db = usageLedger();
  const today = liveDay();
  const since = minDayForRange(range, today);
  const cfg = getQuotaConfig();

  const whereDay = since ? "WHERE day >= ?" : "";
  const dayParams = since ? [since] : [];

  const users = db
    .prepare("SELECT id, username, role, created_at FROM users ORDER BY id ASC")
    .all() as { id: number; username: string; role: string; created_at: string }[];

  const aiRows = db
    .prepare(
      `SELECT account, service, model,
              SUM(calls) AS calls,
              SUM(input_units) AS input_units,
              SUM(output_units) AS output_units,
              SUM(cached_units) AS cached_units,
              SUM(micro) AS micro
       FROM ai_usage_daily ${whereDay}
       GROUP BY account, service, model`,
    )
    .all(...dayParams) as {
    account: number;
    service: string;
    model: string;
    calls: number;
    input_units: number;
    output_units: number;
    cached_units: number;
    micro: number;
  }[];

  const liveRows = db
    .prepare(
      `SELECT account, SUM(seconds) AS seconds, SUM(micro) AS micro
       FROM live_usage ${whereDay}
       GROUP BY account`,
    )
    .all(...dayParams) as { account: number; seconds: number; micro: number }[];

  const asrRows = db
    .prepare(
      `SELECT account, SUM(ms) AS ms, SUM(micro) AS micro
       FROM asr_usage ${whereDay}
       GROUP BY account`,
    )
    .all(...dayParams) as { account: number; ms: number; micro: number }[];

  const todayLlmRows = db
    .prepare(
      `SELECT account, SUM(input_units + output_units) AS tokens
       FROM ai_usage_daily WHERE day = ? AND service = 'llm'
       GROUP BY account`,
    )
    .all(today) as { account: number; tokens: number }[];
  const todayTokensMap = new Map(todayLlmRows.map((r) => [Number(r.account), Number(r.tokens ?? 0)]));

  type AccountSummary = {
    id: number;
    username: string;
    role: string;
    llmTokens: number;
    promptTokens: number;
    completionTokens: number;
    cachedTokens: number;
    llmCalls: number;
    liveSeconds: number;
    asrMs: number;
    soeCalls: number;
    micro: number;
    todayTokens: number;
    tokenLimit: number | null;
    override: number | null;
  };

  const accountMap = new Map<number, AccountSummary>();
  for (const u of users) {
    const ov = cfg.overrides[String(u.id)];
    accountMap.set(u.id, {
      id: u.id,
      username: u.username,
      role: u.role,
      llmTokens: 0,
      promptTokens: 0,
      completionTokens: 0,
      cachedTokens: 0,
      llmCalls: 0,
      liveSeconds: 0,
      asrMs: 0,
      soeCalls: 0,
      micro: 0,
      todayTokens: todayTokensMap.get(u.id) ?? 0,
      tokenLimit: effectiveTokenLimitForAccount(u.id, cfg),
      override: ov !== undefined ? ov : null,
    });
  }

  const ensureAccount = (id: number) => {
    if (!accountMap.has(id)) {
      const ov = cfg.overrides[String(id)];
      accountMap.set(id, {
        id,
        username: `用户 #${id}`,
        role: "user",
        llmTokens: 0,
        promptTokens: 0,
        completionTokens: 0,
        cachedTokens: 0,
        llmCalls: 0,
        liveSeconds: 0,
        asrMs: 0,
        soeCalls: 0,
        micro: 0,
        todayTokens: todayTokensMap.get(id) ?? 0,
        tokenLimit: effectiveTokenLimitForAccount(id, cfg),
        override: ov !== undefined ? ov : null,
      });
    }
    return accountMap.get(id)!;
  };

  type ServiceSummary = {
    key: string;
    service: "llm" | "live" | "asr" | "soe";
    label: string;
    calls: number;
    units: number;
    unitLabel: string;
    micro: number;
  };
  const serviceMap = new Map<string, ServiceSummary>();
  const addService = (
    key: string,
    service: ServiceSummary["service"],
    label: string,
    calls: number,
    units: number,
    unitLabel: string,
    micro: number,
  ) => {
    const cur = serviceMap.get(key) ?? { key, service, label, calls: 0, units: 0, unitLabel, micro: 0 };
    cur.calls += calls;
    cur.units += units;
    cur.micro += micro;
    serviceMap.set(key, cur);
  };

  const totals = {
    micro: 0,
    llmTokens: 0,
    promptTokens: 0,
    completionTokens: 0,
    cachedTokens: 0,
    llmCalls: 0,
    liveSeconds: 0,
    asrMs: 0,
    soeCalls: 0,
    activeAccounts: 0,
    limitedAccounts: 0,
  };

  for (const r of aiRows) {
    const acc = ensureAccount(Number(r.account));
    const calls = Number(r.calls ?? 0);
    const input = Number(r.input_units ?? 0);
    const output = Number(r.output_units ?? 0);
    const cached = Number(r.cached_units ?? 0);
    const micro = Number(r.micro ?? 0);
    acc.micro += micro;
    totals.micro += micro;
    if (r.service === "llm") {
      const tokens = input + output;
      acc.llmTokens += tokens;
      acc.promptTokens += input;
      acc.completionTokens += output;
      acc.cachedTokens += cached;
      acc.llmCalls += calls;
      totals.llmTokens += tokens;
      totals.promptTokens += input;
      totals.completionTokens += output;
      totals.cachedTokens += cached;
      totals.llmCalls += calls;
      addService(`llm:${r.model}`, "llm", r.model, calls, tokens, "Tokens", micro);
    } else if (r.service === "soe") {
      acc.soeCalls += calls;
      totals.soeCalls += calls;
      addService("soe:tencent", "soe", "腾讯云声学口语评测", calls, calls, "次", micro);
    }
  }

  for (const r of liveRows) {
    const acc = ensureAccount(Number(r.account));
    const seconds = Number(r.seconds ?? 0);
    const micro = Number(r.micro ?? 0);
    acc.liveSeconds += seconds;
    acc.micro += micro;
    totals.liveSeconds += seconds;
    totals.micro += micro;
    if (seconds > 0 || micro > 0) {
      addService("live:omni", "live", "百炼 Live 实时通话", 0, Math.ceil(seconds / 60), "分钟", micro);
    }
  }

  for (const r of asrRows) {
    const acc = ensureAccount(Number(r.account));
    const ms = Number(r.ms ?? 0);
    const micro = Number(r.micro ?? 0);
    acc.asrMs += ms;
    acc.micro += micro;
    totals.asrMs += ms;
    totals.micro += micro;
    if (ms > 0 || micro > 0) {
      addService("asr:qwen", "asr", "百炼英文语音识别", 0, Math.ceil(ms / 1000), "秒", micro);
    }
  }

  const accounts = [...accountMap.values()].sort(
    (a, b) => b.micro - a.micro || b.llmTokens - a.llmTokens || a.id - b.id,
  );
  for (const a of accounts) {
    if (a.llmTokens > 0 || a.liveSeconds > 0 || a.asrMs > 0 || a.soeCalls > 0) {
      totals.activeAccounts++;
    }
    if (a.tokenLimit !== null && (a.tokenLimit === 0 || a.todayTokens >= a.tokenLimit)) {
      totals.limitedAccounts++;
    }
  }

  const byService = [...serviceMap.values()].sort((a, b) => b.micro - a.micro || b.units - a.units);

  return {
    range,
    day: today,
    config: cfg,
    totals,
    byService,
    accounts,
  };
}
