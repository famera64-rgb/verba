"use client";
import { useRef, useEffect, useState } from "react";
import { Coins, Cpu, Mic, RefreshCw, ShieldCheck, Users } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useToast } from "./ToastProvider";
import { VerbaSegmented } from "./ui/VerbaMotion";
import { VerbaToggle } from "./ui/VerbaToggle";
import { VerbaSelect } from "./ui/VerbaSelect";
import { VerbaSearch } from "./ui/VerbaFields";

type Range = "today" | "7d" | "all";
type UsageData = {
  range: Range;
  day: string;
  config: {
    textEnabled:boolean;
    dailyTokenLimit: number;
    dailyBudgetYuan: number;
    exemptAdmins: boolean;
    exemptBudget:boolean;
    soeDaily:number;
    avatarDaily:number;
    overrides: Record<string, number>;
  };
  totals: {
    micro: number;
    llmTokens: number;
    promptTokens: number;
    completionTokens: number;
    cachedTokens: number;
    llmCalls: number;
    liveSeconds: number;
    asrMs: number;
    soeCalls: number;
    activeAccounts: number;
    limitedAccounts: number;
  };
  byService: {
    key: string;
    service: "llm" | "live" | "asr" | "soe" | "avatar";
    label: string;
    calls: number;
    units: number;
    unitLabel: string;
    micro: number;
  }[];
  accounts: {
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
  }[];
};

const RANGES = [
  { value: "today", label: "今日" },
  { value: "7d", label: "近 7 天" },
  { value: "all", label: "累计" },
] as const;

const TOKEN_PRESETS = [
  { label: "5 万", value: 50000 },
  { label: "15 万", value: 150000 },
  { label: "30 万", value: 300000 },
  { label: "不限", value: 0 },
];

const OVERRIDE_OPTIONS = [
  { value: "default", label: "沿用默认限额" },
  { value: "50000", label: "5 万 / 天" },
  { value: "150000", label: "15 万 / 天" },
  { value: "500000", label: "50 万 / 天" },
  { value: "-1", label: "不限额度" },
  { value: "0", label: "暂停文字 AI" },
];

function fmtTokens(n: number) {
  if (n >= 1000000) return `${(n / 1000000).toFixed(2)}M`;
  if (n >= 10000) return `${(n / 1000).toFixed(1)}k`;
  return n.toLocaleString();
}

function fmtYuan(micro: number) {
  return `¥${(micro / 1e6).toFixed(4)}`;
}

export function UsageAdmin() {
  const { pushToast } = useToast();
  const [range, setRange] = useState<Range>("today");
  const [data, setData] = useState<UsageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");
  const [tokenLimit, setTokenLimit] = useState("150000");
  const [budgetYuan, setBudgetYuan] = useState("20");
  const [exemptAdmins, setExemptAdmins] = useState(true);

  const dirty=useRef(false);
  const [textEnabled,setTextEnabled]=useState(true);
  const [reload,refresh]=useState(0);
  const [exemptBudget,setExemptBudget]=useState(false);
  const [soe,setSoe]=useState("-1");
  const [avatar,setAvatar]=useState("-1");
  const [confirmed,confirmUnlimited]=useState(false);

  useEffect(() => {
    let active = true;
    void apiFetch(`/api/admin/usage?range=${range}`)
      .then(async (r) => {
        if (!r.ok) throw Error();
        const next = (await r.json()) as UsageData;
        if (!active) return;
        setData(next);
        if(dirty.current)return;
        setTextEnabled(next.config.textEnabled);
        setExemptBudget(next.config.exemptBudget);
        setSoe(String(next.config.soeDaily));
        setAvatar(String(next.config.avatarDaily));
        setTokenLimit(String(next.config.dailyTokenLimit));
        setBudgetYuan(String(next.config.dailyBudgetYuan));
        setExemptAdmins(next.config.exemptAdmins);
      })
      .catch(() => {
        if (active) pushToast("读取 AI 用量失败，请稍后重试", "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [range, pushToast,reload]);

  async function saveLimits() {
    if(!tokenLimit.trim()||!budgetYuan.trim()||!soe.trim()||!avatar.trim()){
      pushToast("请填写所有限额，空白不会保存","error");return;
    }
    if(Number(budgetYuan)===0 && data?.config.dailyBudgetYuan!==0 && !confirmed){
      confirmUnlimited(true);return;
    }
    const parsedTokens = Number(tokenLimit);
    const parsedBudget = Number(budgetYuan.trim() || "0");
    if (!Number.isInteger(parsedTokens) || parsedTokens < 0) {
      pushToast("单账号每日 Token 上限须为非负整数", "error");
      return;
    }
    if (!Number.isFinite(parsedBudget) || parsedBudget < 0) {
      pushToast("全站每日预算须为非负数字", "error");
      return;
    }
    setSaving(true);
    try {
      const r = await apiFetch("/api/admin/usage", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          range,
          textEnabled,dailyTokenLimit: parsedTokens,confirmUnlimited:confirmed,
          dailyBudgetYuan: parsedBudget,
          exemptAdmins,exemptBudget,soeDaily:Number(soe),avatarDaily:Number(avatar),
        }),
      });
      const resData = await r.json();
      if (!r.ok) {
        pushToast(resData.error || "保存失败", "error");
        return;
      }
      setData(resData);
      setBudgetYuan(String(resData.config.dailyBudgetYuan));
      dirty.current=false;
      confirmUnlimited(false);
      pushToast("已更新 AI 用量限额策略", "success");
    } catch {
      pushToast("网络异常，未能保存限额设置", "error");
    } finally {
      setSaving(false);
    }
  }

  async function updateAccountOverride(accountId: number, raw: string) {
    if(saving||loading)return;
    setSaving(true);
    const val = raw === "default" ? null : Number(raw);
    try {
      const r = await apiFetch("/api/admin/usage", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          range,
          overrides: { [String(accountId)]: val },
        }),
      });
      const resData = await r.json();
      if (!r.ok) {
        pushToast(resData.error || "更新账号限额失败", "error");
        return;
      }
      setData(resData);
      pushToast("已更新该账号的今日 AI 限额", "success");
    } catch {
      pushToast("网络异常，请重试", "error");
    } finally {setSaving(false);}
  }

  if (!data && loading) {
    return <div className="shimmer" style={{ height: 420, borderRadius: 18 }} />;
  }
  if (!data) {
    return (
      <section className="adm-card">
        <p role="alert" style={{ margin: 0, color: "var(--ink-secondary)" }}>
          未能加载 AI 成本监控数据，请检查管理员权限后刷新重试。
        </p>
      </section>
    );
  }

  const cacheHitRate =
    data.totals.promptTokens > 0
      ? Math.round((data.totals.cachedTokens / data.totals.promptTokens) * 100)
      : 0;
  const maxServiceMicro = Math.max(1, ...data.byService.map((s) => s.micro));
  const filteredAccounts = data.accounts.filter((a) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return a.username.toLowerCase().includes(q) || String(a.id).includes(q);
  });

  return (
    <div className="adm-section">
      <div className="adm-toolbar">
        <VerbaSegmented label="统计周期" value={range} options={RANGES} disabled={saving} onChange={v=>{setLoading(true);setRange(v);}} />
        <div className="adm-toolbar-right">
          <span className="adm-disclaimer">
            按北京时间 {data.day} 结算 · 费用为参考估算值，以服务商账单为准
          </span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={loading||saving}
            onClick={() => {setLoading(true);refresh(n=>n+1);}}
          >
            <RefreshCw size={13} />
            刷新
          </button>
        </div>
      </div>

      <div className="adm-kpi-grid">
        <div className="adm-kpi">
          <span className="adm-kpi-label">
            <Coins size={14} /> 估算总费用
          </span>
          <strong className="adm-kpi-value">{fmtYuan(data.totals.micro)}</strong>
          <span className="adm-kpi-sub">
            {data.config.dailyBudgetYuan > 0
              ? `全站日预算 ¥${data.config.dailyBudgetYuan}`
              : "全站日预算不限"}
          </span>
        </div>

        <div className="adm-kpi">
          <span className="adm-kpi-label">
            <Cpu size={14} /> 文字模型 Token
          </span>
          <strong className="adm-kpi-value">{fmtTokens(data.totals.llmTokens)}</strong>
          <span className="adm-kpi-sub">
            {data.totals.llmCalls} 次调用 · 缓存命中 {cacheHitRate}%
          </span>
        </div>

        <div className="adm-kpi">
          <span className="adm-kpi-label">
            <Mic size={14} /> 语音与评测
          </span>
          <strong className="adm-kpi-value">
            {Math.ceil(data.totals.liveSeconds / 60)} 分 · {data.totals.soeCalls} 次
          </strong>
          <span className="adm-kpi-sub">
            Live {Math.ceil(data.totals.liveSeconds / 60)}m · ASR {Math.ceil(data.totals.asrMs / 1000)}s · 评测 {data.totals.soeCalls}
          </span>
        </div>

        <div className="adm-kpi">
          <span className="adm-kpi-label">
            <Users size={14} /> 活跃测试账号
          </span>
          <strong className="adm-kpi-value">
            {data.totals.activeAccounts} / {data.accounts.length}
          </strong>
          <span className="adm-kpi-sub">
            {data.totals.limitedAccounts > 0
              ? `${data.totals.limitedAccounts} 个账号已达今日上限`
              : "所有账号额度充裕"}
          </span>
        </div>
      </div>

      <section className="adm-card" onChangeCapture={()=>{dirty.current=true;}} inert={saving}>
        <div className="adm-card-head">
          <div>
            <h2>每日额度与预算保护</h2>
            <p>
              按预计用量预留额度，完成后结算。预算不足时限制新请求和后续通话，次日北京时间 0 点恢复。
            </p>
          </div>
          <span className="tag tag-accent">
            <ShieldCheck size={12} /> 保存后生效
          </span>
        </div>

        <div className="adm-form-grid">
          <div className="adm-field">
            <div className="adm-switch-row">
              <strong>启用文字 AI</strong>
              <VerbaToggle aria-label="启用文字 AI" variant="switch" checked={textEnabled} onChange={e=>{dirty.current=true;setTextEnabled(e.target.checked);}}/>
            </div>
            <label htmlFor="adm-token-limit">普通账号每日文字 Token 上限（0 表示不限）</label>
            <input
              id="adm-token-limit"
              className="input mono"
              type="number"
              min={0}
              step={10000}
              value={tokenLimit}
              onChange={(e) => setTokenLimit(e.target.value)}
            />
            <div className="adm-presets">
              {TOKEN_PRESETS.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  className={`filter-pill ${Number(tokenLimit) === p.value ? "active" : ""}`}
                  style={{ fontSize: 11.5, padding: "3px 9px" }}
                  onClick={() => {dirty.current=true;setTokenLimit(String(p.value));}}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="adm-field">
            <label htmlFor="adm-daily-budget">全站每日估算费用总上限 · 元（0 表示不限）</label>
            <input
              id="adm-daily-budget"
              className="input mono"
              type="number"
              min={0}
              step={0.01}
              value={budgetYuan}
              onChange={(e) => {confirmUnlimited(false);setBudgetYuan(e.target.value);}}
            />
            <span className="adm-field-hint">
              含文字模型、百炼 Live、百炼 ASR 与腾讯云口语评测的当日汇总估算。
            </span>
          </div>
        </div>

        <div className="adm-switch-row">
          <div>
            <strong>管理员豁免全站预算</strong>
            <span>开启后管理员仍计入费用，超出预算后仍可调用服务。</span>
          </div>
          <VerbaToggle aria-label="管理员豁免全站预算" variant="switch" checked={exemptBudget} onChange={e=>{dirty.current=true;setExemptBudget(e.target.checked);}}/>
        </div>
        <div className="adm-form-grid">
          <div className="adm-field">
            <label htmlFor="soe-limit">发音评测 · 每人每日次数</label>
            <input className="input mono" type="number" min={-1} id="soe-limit" value={soe} onChange={e=>setSoe(e.target.value)}/>
            <span className="adm-field-hint">0 暂停，-1 不限。暂停后仍提供文字核对。</span>
          </div>
          <div className="adm-field">
            <label htmlFor="avatar-limit">数字人 · 每人每日连接凭证数</label>
            <input className="input mono" type="number" min={-1} id="avatar-limit" value={avatar} onChange={e=>setAvatar(e.target.value)}/>
            <span className="adm-field-hint">0 暂停，-1 不限。仅统计签发次数，费用未计入预算。</span>
          </div>
        </div>
        <div className="adm-switch-row">
          <div>
            <strong>管理员豁免个人文字额度</strong>
            <span>开启后管理员（sen）调试与测试不受普通测试账号限额影响</span>
          </div>
          <VerbaToggle
            variant="switch"
            checked={exemptAdmins}
            onChange={(e) => {dirty.current=true;setExemptAdmins(e.target.checked);}}
          />
        </div>

        <div className="adm-actions-foot">
          <span className="adm-field-hint">
            Live 实时通话的分钟上限与单人费用上限请在「沉浸对话 · Live」标签页中单独配置。
          </span>
          <button
            type="button"
            className="btn btn-accent"
            disabled={saving||loading}
            onClick={() => void saveLimits()}
          >
            {saving ? "保存中…" : confirmed?"确认解除全站预算限制":"保存限额设置"}
          </button>
        </div>
      </section>

      <section className="adm-card">
        <div className="adm-card-head">
          <div>
            <h2>分服务与模型消耗分布</h2>
            <p>按服务维度拆解当前周期内的调用量与估算成本。</p>
          </div>
        </div>
        {data.byService.length === 0 ? (
          <div className="adm-empty">当前统计周期内暂无外部 AI 消耗记录。</div>
        ) : (
          <div className="adm-service-list">
            {data.byService.map((s) => {
              const pct = Math.max(4, Math.round((s.micro / maxServiceMicro) * 100));
              return (
                <div key={s.key} className="adm-service-row">
                  <div className="adm-service-top">
                    <span className="adm-service-name">
                      <span className="tag" style={{ fontSize: 11 }}>
                        {{ llm: "文字模型", live: "Live", asr: "语音识别", soe: "口语评测",avatar:"数字人" }[s.service]}
                      </span>
                      <span className={s.service === "llm" ? "mono" : undefined}>{s.label}</span>
                    </span>
                    <span className="adm-service-meta">
                      {s.units.toLocaleString()} {s.unitLabel}
                      {s.calls > 0 && s.service === "llm" ? ` · ${s.calls} 次` : ""} ·{" "}
                      <strong>{s.service==="avatar"?"待核对":fmtYuan(s.micro)}</strong>
                    </span>
                  </div>
                  <div className="adm-bar">
                    <i style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="adm-card">
        <div className="adm-card-head">
          <div>
            <h2>账号用量与专属额度</h2>
            <p>查看每位测试成员的资源消耗，可按账号单独放宽限额或暂停文字 AI。</p>
          </div>
          <div style={{ width: 220 }}>
            <VerbaSearch
              value={query}
              onChange={setQuery}
              placeholder="搜索账号名或编号…"
            />
          </div>
        </div>

        {filteredAccounts.length === 0 ? (
          <div className="adm-empty">没有匹配的账号。</div>
        ) : (
          <div className="adm-account-list">
            {filteredAccounts.map((acc) => {
              const ratio =
                acc.tokenLimit && acc.tokenLimit > 0
                  ? Math.min(100, Math.round((acc.todayTokens / acc.tokenLimit) * 100))
                  : 0;
              const barClass =
                acc.tokenLimit === 0 || ratio >= 100
                  ? "adm-bar is-danger"
                  : ratio >= 80
                    ? "adm-bar is-warn"
                    : "adm-bar";
              const selectValue = acc.override === null ? "default" : String(acc.override);
              return (
                <div key={acc.id} className="adm-account-row">
                  <div className="adm-account-id">
                    <span className="adm-account-name">
                      {acc.username}
                      {acc.role === "admin" && (
                        <span className="tag tag-accent" style={{ fontSize: 10.5 }}>
                          管理员
                        </span>
                      )}
                    </span>
                    <span className="adm-account-sub">账号 #{acc.id}</span>
                  </div>

                  <div className="adm-account-quota">
                    <div className="adm-account-quota-text">
                      <span>今日文字额度</span>
                      <span>
                        {acc.tokenLimit === 0
                          ? "已暂停"
                          : acc.tokenLimit === null
                            ? `${fmtTokens(acc.todayTokens)} / 不限`
                            : `${fmtTokens(acc.todayTokens)} / ${fmtTokens(acc.tokenLimit)}`}
                      </span>
                    </div>
                    <div className={barClass}>
                      <i
                        style={{
                          width:
                            acc.tokenLimit === 0
                              ? "100%"
                              : acc.tokenLimit === null
                                ? `${acc.todayTokens > 0 ? 12 : 0}%`
                                : `${ratio}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="adm-account-metrics">
                    <span>Token {fmtTokens(acc.llmTokens)}</span>
                    <span>Live {Math.ceil(acc.liveSeconds / 60)}m</span>
                    <span>ASR {Math.ceil(acc.asrMs / 1000)}s</span>
                    <span>评测 {acc.soeCalls}次</span>
                    <span className="adm-account-cost">{fmtYuan(acc.micro)}</span>
                  </div>

                  <VerbaSelect
                    ariaLabel={`${acc.username} 的每日 AI 限额`}
                    value={selectValue}
                    options={OVERRIDE_OPTIONS} disabled={saving||loading}
                    onChange={(v) => void updateAccountOverride(acc.id, v)}
                  />
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
