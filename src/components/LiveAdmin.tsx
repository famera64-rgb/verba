"use client";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { defaults, voices } from "@/lib/live-policy";
import { LIVE_PERSONAS } from "@/lib/speaking-presets";
import { VerbaToggle } from "./ui/VerbaToggle";
import { VerbaSelect } from "./ui/VerbaSelect";

type Form = typeof defaults & {
  hasKey: boolean;
  usage: { account: number; seconds: number; micro: number }[];
  asrUsage?: { account: number; ms: number; micro: number }[];
};
export function LiveAdmin() {
  const [form, set] = useState<Form>();
  const [secret, key] = useState("");
  const [notice, note] = useState("");
  const [busy, lock] = useState(false);
  useEffect(() => {
    void apiFetch("/api/admin/live")
      .then(async (r) => {
        if (r.ok) set(await r.json());
        else note("无法读取 Live 设置");
      })
      .catch(() => note("网络异常"));
  }, []);
  if (!form) return <p>{notice || "读取 Live 配置中…"}</p>;
  async function save() {
    lock(true);
    try {
      const r = await apiFetch("/api/admin/live", {
        method: "PUT",
        body: JSON.stringify({ ...form, secret }),
      });
      const d = await r.json();
      if (!r.ok) return note(d.error);
      set(d);
      key("");
      note("已保存，新通话使用最新设置。");
    } catch {
      note("保存失败，请重试");
    } finally {
      lock(false);
    }
  }
  return (
    <section className="live-admin">
      <h2>沉浸对话 · Live</h2>
      <p>
        北京区 Omni 3.8 Flash ·
        每日额度按北京时间重置。费用按每轮返回的用量估算，可能略超限，不包含数字人、翻译与复盘。
      </p>
      <fieldset disabled={busy}>
        {(["enabled", "avatar"] as const).map((k) => (
          <label key={k}>
            {k === "enabled" ? "启用 Live" : "允许数字人"}
            <VerbaToggle
              variant="switch"
              checked={form[k]}
              onChange={(e) => set({ ...form, [k]: e.target.checked })}
            />
          </label>
        ))}
        <label>
          业务空间 ID
          <input
            className="input"
            value={form.space}
            onChange={(e) => set({ ...form, space: e.target.value.trim() })}
          />
        </label>
        <label>
          百炼 API Key
          <input
            className="input"
            type="password"
            autoComplete="new-password"
            placeholder={form.hasKey ? "已设置，留空保留" : "北京区密钥"}
            value={secret}
            onChange={(e) => key(e.target.value)}
          />
        </label>
        {(["idle", "minutes", "daily", "budget"] as const).map((k, i) => (
          <label key={k}>
            {["挂机秒数 · 45–180", "单次分钟 · 1–60", "每日分钟 / 人", "每日估算上限 · 元 / 人"][i]}
            <input
              className="input"
              type="number"
              step={k === "budget" ? 0.01 : 1}
              value={form[k] || ""}
              onChange={(e) => set({ ...form, [k]: Number(e.target.value) })}
            />
          </label>
        ))}
        {LIVE_PERSONAS.map((p) => (
          <div key={p.id}>
            {p.name} · {p.role}
            <VerbaSelect
              ariaLabel={p.name + " 的音色"}
              value={form.voices[p.id]}
              options={voices.map((value) => ({ value, label: value }))}
              onChange={(v) => set({ ...form, voices: { ...form.voices, [p.id]: v } })}
            />
          </div>
        ))}
      </fieldset>
      <button className="btn btn-dark" disabled={busy} onClick={save}>
        {busy ? "正在保存…" : "保存 Live 设置"}
      </button>{" "}
      <span role="status">{notice}</span>
      <h3>今日用量 · 实时通话</h3>
      {form.usage.length ? (
        form.usage.map((u) => (
          <p key={u.account}>
            账号 {u.account}　{Math.ceil(u.seconds / 60)} 分钟　约 ¥{(u.micro / 1e6).toFixed(4)}
          </p>
        ))
      ) : (
        <p>暂无通话</p>
      )}
      <h3>今日用量 · 英文语音识别</h3>
      {form.asrUsage?.length ? (
        form.asrUsage.map((u) => (
          <p key={u.account}>
            账号 {u.account}　{Math.ceil(u.ms / 1000)} 秒　约 ¥{(u.micro / 1e6).toFixed(4)}
          </p>
        ))
      ) : (
        <p>暂无语音识别</p>
      )}
    </section>
  );
}
