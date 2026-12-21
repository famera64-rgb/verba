"use client";
import { useState, useEffect, type FormEvent } from "react";
import { apiFetch } from "@/lib/api";
import { features, modules, type Limits } from "@/lib/modules";
import { useToast } from "./ToastProvider";
import { ActionError } from "./ui/VerbaConfirm";
import { VerbaSelect } from "./ui/VerbaSelect";
import { VerbaSearch } from "./ui/VerbaFields";
import { VerbaToggle } from "./ui/VerbaToggle";
import { VerbaSegmented } from "./ui/VerbaMotion";

type Batch = {
  id: number;
  name: string;
  note: string;
  expires: number | null;
  closed: number;
};
type Code = {
  id: number;
  code: string;
  batch: number;
  status: string;
  name: string;
  account: number;
  used: number;
};
type Cost = { month: number; today: number };
type User = Cost & {
  id: number;
  username: string;
  name: string;
  role: string;
  seen: number;
  source: string | null;
  batch: number;
  limits: Partial<Limits>;
  used: Partial<Limits>;
  state: string;
};
type Fees = Cost & {
  limits: Limits;
  dailyBudgetYuan: number;
  textEnabled: boolean;
  exemptBudget: boolean;
  soeDaily: number;
  avatarDaily: number;
  services: (Cost & { label: string })[];
};
type Invites = { mode: string; batches: Batch[]; codes: Code[] };
type Members = { limits: Limits; batches: Batch[]; users: User[] };
type Section = "users" | "usage" | "invites";
type Save = (
  body: object,
  success: string,
  confirmation?: [string, string, string],
  onSaved?:(data:Invites)=>void,
) => void;
const time = (ms: number) =>
  ms
    ? new Date(ms).toLocaleString("zh-CN", {
        timeZone: "Asia/Shanghai",
        dateStyle: "short",
        timeStyle: "short",
      })
    : "暂无记录";
const money = (micro: number) =>
  "¥" + (micro / 1e6).toFixed(micro > 0 && micro < 10000 ? 4 : 2);
const choices = (items: Record<string, string>) =>
  Object.entries(items).map(([value, label]) => ({ value, label }));

export function UsageAdmin({ section }: { section: Section }) {
  const { pushToast, confirmAction } = useToast();
  const [data, setData] = useState<Fees | Invites | Members>();
  const [failed, fail] = useState(false),
    [busy, lock] = useState(false),
    [reload, refresh] = useState(0);
  const url = "/api/admin/beta?section=" + section;
  useEffect(() => {
    let active = true;
    apiFetch(url)
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((d) => {
        if (active) setData(d);
      })
      .catch(() => {
        if (active) fail(true);
      });
    return () => {
      active = false;
    };
  }, [url, reload]);
  const save: Save = (body, success, confirmation,onSaved) => {
    const run = async () => {
      lock(true);
      try {
        const res = await apiFetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const next = await res.json();
        if (!res.ok) throw new ActionError(next.error || "保存失败，请重试");
        setData(next);
        if(next.codes)onSaved?.(next);
        return success;
      } catch (e) {
        throw e instanceof ActionError
          ? e
          : new ActionError("未收到确认，请刷新核对");
      } finally {
        lock(false);
      }
    };
    if (confirmation) {
      const [action, subject, detail] = confirmation;
      confirmAction({
        tone: "warning",
        title: action + "？",
        subject,
        detail,
        action,
        run,
      });
    } else
      void run()
        .then((msg) => pushToast(msg, "success"))
        .catch((e) => pushToast(e.message, "error"));
  };
  if (!data)
    return (
      <div className="adm-card">
        {failed ? (
          <button
            className="btn btn-secondary"
            onClick={() => {
              fail(false);
              refresh((v) => v + 1);
            }}
          >
            读取失败，重试
          </button>
        ) : (
          "正在读取…"
        )}
      </div>
    );
  return (
    <div className="adm-section beta" aria-busy={busy} inert={busy}>
      {"codes" in data ? (
        <Invitations data={data} save={save} />
      ) : "users" in data ? (
        <Users data={data} save={save} />
      ) : (
        <Budget data={data} save={save} />
      )}
    </div>
  );
}

function Overview({ values }: { values: Record<string, string | number> }) {
  return (
    <div className="beta-overview">
      {Object.entries(values).map(([label, value]) => (
        <div className="adm-kpi" key={label}>
          <span className="adm-kpi-label">{label}</span>
          <strong className="adm-kpi-value">{value}</strong>
        </div>
      ))}
    </div>
  );
}
function Limit({
  name,
  label,
  value,
  base,
  unit = "次",
}: {
  name: string;
  label: string;
  value?: number;
  base?: number;
  unit?: string;
}) {
  const [mode, setMode] = useState(
    value === undefined
      ? "inherit"
      : value === 0
        ? "off"
        : value < 0
          ? "unlimited"
          : "limit",
  );
  return (
    <div className="beta-limit">
      <span>{label}</span>
      <VerbaSelect
        ariaLabel={label + "策略"}
        size="sm"
        value={mode}
        onChange={setMode}
        options={[
          ...(base === undefined
            ? []
            : [
                {
                  value: "inherit",
                  label:
                    "默认 · " +
                    (base < 0 ? "不限" : base === 0 ? "暂停" : base + unit),
                },
              ]),
          ...choices({ limit: "限量", off: "暂停", unlimited: "不限" }),
        ]}
      />
      {mode === "limit" ? (
        <label>
          <input
            className="input"
            type="number"
            name={name}
            aria-label={label}
            min="1"
            max={name === "live" ? 1440 : 100000}
            required
            defaultValue={
              value && value > 0 ? value : base && base > 0 ? base : 1
            }
          />
          <span className="beta-unit">{unit}</span>
        </label>
      ) : (
        <input
          type="hidden"
          name={name}
          value={mode === "inherit" ? "" : mode === "off" ? 0 : -1}
        />
      )}
    </div>
  );
}
function readLimits(form: FormData) {
  return Object.fromEntries(
    features
      .filter((k) => form.get(k) !== "")
      .map((k) => [k, Number(form.get(k))]),
  );
}
function Budget({ data, save }: { data: Fees; save: Save }) {
  const [textEnabled, text] = useState(data.textEnabled),
    [exemptBudget, exempt] = useState(data.exemptBudget);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget),
      dailyBudgetYuan = Number(form.get("budget"));
    save(
      {
        action: "limits",
        limits: readLimits(form),
        dailyBudgetYuan,
        textEnabled,
        exemptBudget,
        soeDaily: Number(form.get("soe")),
        avatarDaily: Number(form.get("avatar")),
        confirmUnlimited: dailyBudgetYuan === 0,
      },
      "额度已更新",
      dailyBudgetYuan === 0 && data.dailyBudgetYuan > 0
        ? ["解除预算限制", "全站 AI 服务", "付费调用将不再受全站每日预算保护。"]
        : undefined,
    );
  }
  return (
    <>
      <Overview
        values={{
          今日预估: money(data.today),
          本月预估: money(data.month),
          每日预算: data.dailyBudgetYuan ? "¥" + data.dailyBudgetYuan : "不限",
        }}
      />
      <form className="adm-card" onSubmit={submit}>
        <div className="adm-card-head">
          <h2>每人每日额度</h2>
          <small>北京时间 0 点重置</small>
        </div>
        {features.map((k) => (
          <Limit
            key={k}
            name={k}
            label={modules[k][0]}
            unit={modules[k][1]}
            value={data.limits[k]}
          />
        ))}
        <small>
          文章语音按篇和口音计次。同一版本续听不重复扣次，固定音频和缓存播放免费。
        </small>
        <details>
          <summary>更多服务与预算设置</summary>
          <Limit name="soe" label="发音评测" value={data.soeDaily} />
          <Limit name="avatar" label="数字人凭证" value={data.avatarDaily} />
          <label className="beta-row">
            启用文字 AI
            <VerbaToggle
              variant="switch"
              checked={textEnabled}
              onChange={(e) => text(e.target.checked)}
            />
          </label>
          <label className="beta-row">
            管理员不受全站预算限制
            <VerbaToggle
              variant="switch"
              checked={exemptBudget}
              onChange={(e) => exempt(e.target.checked)}
            />
          </label>
        </details>
        <div className="beta-row">
          <label>
            全站每天{" "}
            <input
              name="budget"
              className="input"
              type="number"
              min="0"
              max="10000"
              step=".01"
              required
              defaultValue={data.dailyBudgetYuan}
            />{" "}
            元
          </label>
          <button className="btn btn-primary">保存额度</button>
        </div>
        <small>
          填 0 解除预算限制。余额不足时暂停新的付费请求，已有内容仍可使用。
        </small>
      </form>
      <section className="adm-card">
        <div className="adm-card-head">
          <h2>费用明细</h2>
          <small>今日 / 本月</small>
        </div>
        {data.services.map((r) => (
          <div className="beta-row" key={r.label}>
            {r.label}
            <span>
              {money(r.today)} / {money(r.month)}
            </span>
          </div>
        ))}
        <small>
          {!data.services.length && "本月暂无调用。"}
          费用为估算值，数字人费用未计入，以服务商账单为准。
        </small>
      </section>
    </>
  );
}
function Filter({
  batches,
  value,
  change,
  users = false,
}: {
  batches: Batch[];
  value: string;
  change: (v: string) => void;
  users?: boolean;
}) {
  return (
    <VerbaSelect
      ariaLabel="筛选批次"
      value={value}
      onChange={change}
      options={[
        { value: "", label: "全部批次" },
        ...(users ? [{ value: "none", label: "未分批次" }] : []),
        ...batches.map((b) => ({
          value: String(b.id),
          label: b.name + " · #" + b.id,
        })),
      ]}
    />
  );
}
function Users({ data, save }: { data: Members; save: Save }) {
  const [batch, filter] = useState(""),
    [query, search] = useState(""),
    [active, open] = useState(0);
  const states: Record<string, string> = {
    active: "正常",
    paused: "暂停 AI",
    blocked: "暂停账号",
  };
  const list = data.users.filter(
    (u) =>
      (!batch || String(u.batch ?? "none") === batch) &&
      [u.name, u.username, u.id]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <section className="adm-card">
      <div className="adm-card-head">
        <h2>用户管理 · {list.length}</h2>
        <small>预估费用为今日 / 本月</small>
      </div>
      <div className="beta-row">
        <Filter batches={data.batches} value={batch} change={filter} users />
        <VerbaSearch
          value={query}
          onChange={search}
          placeholder="姓名、账号或编号"
        />
      </div>
      {list.map((u) => (
        <div key={u.id}>
          <button
            className="beta-row beta-user"
            aria-expanded={active === u.id}
            onClick={() => open(active === u.id ? 0 : u.id)}
          >
            <span>
              {u.name || u.username} · #{u.id}
              <small>
                {data.batches.find((b) => b.id === u.batch)?.name ?? (u.source==="open"?"开放注册":"原有账号 · 未分批次")}{" "}
                · {states[u.state]}
              </small>
            </span>
            <span>
              {money(u.today)} / {money(u.month)}
              <small>最近活跃 · {time(u.seen)}</small>
            </span>
            <span>{active === u.id ? "收起" : "详情"}</span>
          </button>
          {active === u.id && (
            <UserForm
              key={JSON.stringify(u)}
              user={u}
              limits={data.limits}
              save={save}
            />
          )}
        </div>
      ))}
      {!list.length && <small>暂无匹配账号</small>}
    </section>
  );
}
function UserForm({
  user: u,
  limits,
  save,
}: {
  user: User;
  limits: Limits;
  save: Save;
}) {
  const [state, change] = useState(u.state);
  const admin = u.role === "admin" || u.username === "sen";
  return (
    <form
      className="beta-edit"
      onSubmit={(e) => {
        e.preventDefault();
        save(
          {
            action: "user",
            state,
            id: u.id,
            limits: readLimits(new FormData(e.currentTarget)),
          },
          "账号策略已更新",
          state !== u.state && state !== "active"
            ? [
                state === "blocked" ? "暂停账号" : "暂停 AI",
                u.username,
                state === "blocked"
                  ? "所有设备将退出登录，学习数据保留。"
                  : "暂停新的付费调用，不影响已有学习内容。",
              ]
            : undefined,
        );
      }}
    >
      <strong>{u.username} · 今日已用</strong>
      <small>
        {features
          .map((k) => modules[k][0] + " " + (u.used[k] ?? 0) + modules[k][1])
          .join("　")}
      </small>
      {admin ? (
        <small>管理员账号受保护</small>
      ) : (
        <>
          <VerbaSegmented
            label="账号状态"
            value={state}
            options={choices({
              active: "正常",
              paused: "暂停 AI",
              blocked: "暂停账号",
            })}
            onChange={change}
          />
          {features.map((k) => (
            <Limit
              key={k}
              name={k}
              label={modules[k][0]}
              unit={modules[k][1]}
              value={u.limits[k]}
              base={limits[k]}
            />
          ))}
          <button className="btn btn-primary">保存个人设置</button>
        </>
      )}
    </form>
  );
}

function Invitations({ data, save }: { data: Invites; save: Save }) {
  const { pushToast } = useToast();
  const [batch, filter] = useState(""),
    [status, select] = useState(""),
    [query, search] = useState("");
  const current = data.batches.find((b) => String(b.id) === batch);
  const codes = data.codes.filter((c) => !batch || String(c.batch) === batch);
  const visible = codes.filter(
    (c) =>
      (!status || c.status === status) &&
      c.code
        .replaceAll("-", "")
        .includes(query.toUpperCase().replace(/[-\s]/g, "")),
  );
  const ready = visible.filter((c) => c.status === "可使用").map((c) => c.code);
  async function copy(lines: string[]) {
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      pushToast("已复制 " + lines.length + " 枚内测码", "success");
    } catch {
      pushToast("复制失败，请手动选择内测码", "error");
    }
  }
  const modes = { closed: "关闭注册", invite: "邀请注册", open: "开放注册" };
  return (
    <>
      <section className="adm-card">
        <div className="adm-card-head">
          <h2>注册方式</h2>
          <small>仅影响新账号</small>
        </div>
        <VerbaSegmented
          label="注册方式"
          value={data.mode}
          options={choices(modes)}
          onChange={(mode) =>
            save({ action: "mode", mode }, "注册方式已更新", [
              "切换注册方式",
              modes[mode as keyof typeof modes],
              "立即生效，已有账号仍可登录。",
            ])
          }
        />
        <details>
          <summary>生成一批内测码</summary>
          <form
            className="beta-create"
            key={data.batches.length}
            onSubmit={(e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget),
                day = form.get("date");
              save(
                {
                  action: "batch",
                  name: form.get("name"),
                  count: Number(form.get("count")),
                  note: form.get("note"),
                  expires: day ? Date.parse(day + "T23:59:59.999+08:00") : 0,
                },
                "内测码已生成",undefined,next=>{
                  filter(String(next.batches[0].id));
                  search("");
                  select("");
                }
              );
            }}
          >
            <label>
              批次名称
              <input
                name="name"
                className="input"
                placeholder="例如 首轮体验"
                required
                maxLength={40}
              />
            </label>
            <label>
              数量 · 1–200
              <input
                type="number"
                name="count"
                className="input"
                required
                min={1}
                max={200}
                defaultValue={10}
              />
            </label>
            <label>
              有效至 · 留空长期有效
              <input type="date" className="input" name="date" />
            </label>
            <label>
              备注
              <input className="input" name="note" maxLength={150} />
            </label>
            <button className="btn btn-primary">生成内测码</button>
          </form>
        </details>
      </section>
      <div className="beta-row">
        <Filter value={batch} change={filter} batches={data.batches} />
        {current && (
          <>
            <small>
              {current.note} ·{" "}
              {current.closed
                ? "已停用"
                : current.expires
                  ? time(current.expires) + " 到期"
                  : "长期有效"}
            </small>
            {!current.closed && (
              <button
                className="btn btn-secondary"
                onClick={() =>
                  save({ action: "close", id: current.id }, "批次已停用", [
                    "停用批次",
                    current.name,
                    "未使用的码将全部失效，已注册账号保留。",
                  ])
                }
              >
                停用批次
              </button>
            )}
          </>
        )}
      </div>
      <Overview
        values={{
          已生成: codes.length,
          ...Object.fromEntries(
            ["可使用", "已使用", "已过期", "已停用"].map((s) => [
              s,
              codes.filter((c) => c.status === s).length,
            ]),
          ),
        }}
      />
      <section className="adm-card">
        <div className="beta-row">
          <VerbaSelect
            ariaLabel="状态"
            value={status}
            onChange={select}
            options={["", "可使用", "已使用", "已过期", "已停用"].map(
              (value) => ({ value, label: value || "全部状态" }),
            )}
          />
          <VerbaSearch
            value={query}
            onChange={search}
            placeholder="搜索内测码"
          />
          <button
            className="btn btn-secondary"
            disabled={!ready.length}
            onClick={() => copy(ready)}
          >
            复制可用码 · {ready.length}
          </button>
        </div>
        {visible.map((c) => (
          <div className="beta-row" key={c.id}>
            <span>
              <strong>{c.code}</strong>
              <small>
                {data.batches.find((b) => b.id === c.batch)?.name} · {c.status}
              </small>
            </span>
            {c.status === "可使用" ? (
              <div className="beta-tools">
                <button onClick={() => copy([c.code])}>复制</button>
                <button
                  onClick={() =>
                    save(
                      { action: "replace", id: c.id },
                      "新码已生成，旧码已停用",
                      [
                        "补发新码",
                        c.code,
                        "旧码立即失效，在原批次生成一枚新码。",
                      ],
                    )
                  }
                >
                  补发
                </button>
                <button
                  onClick={() =>
                    save({ action: "revoke", id: c.id }, "内测码已停用", [
                      "停用内测码",
                      c.code,
                      "停用后不能再用于注册。",
                    ])
                  }
                >
                  停用
                </button>
              </div>
            ) : c.account ? (
              <small>
                {c.name} · #{c.account} · {time(c.used)}
              </small>
            ) : null}
          </div>
        ))}
        {!visible.length && (
          <small>
            {data.codes.length
              ? "没有匹配的内测码"
              : "从上方生成第一批内测码，每枚仅可注册一个账号。"}
          </small>
        )}
      </section>
    </>
  );
}
