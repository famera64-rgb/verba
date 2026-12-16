"use client";
import { useEffect, useState } from "react";
import { KeyRound, Save } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { defaults, voices } from "@/lib/live-policy";
import { LIVE_PERSONAS } from "@/lib/speaking-presets";
import { useToast } from "./ToastProvider";
import { VerbaToggle } from "./ui/VerbaToggle";
import { VerbaSelect } from "./ui/VerbaSelect";

type Form = typeof defaults & {
  asrEnabled:boolean;
  asrDaily:number;
  hasKey: boolean;
  usage: { account: number; seconds: number; micro: number }[];
  asrUsage?: { account: number; ms: number; micro: number }[];
};

export function LiveAdmin() {
  const { pushToast } = useToast();
  const [form, set] = useState<Form>();
  const [secret, key] = useState("");
  const [failed, setFailed] = useState("");
  const [busy, lock] = useState(false);

  useEffect(() => {
    void apiFetch("/api/admin/live")
      .then(async (r) => {
        if (r.ok) set(await r.json());
        else setFailed("无法读取 Live 设置");
      })
      .catch(() => setFailed("网络异常，无法读取 Live 设置"));
  }, []);

  if (failed) {
    return (
      <section className="adm-card">
        <p role="alert" style={{ margin: 0, color: "var(--ink-secondary)" }}>
          {failed}
        </p>
      </section>
    );
  }
  if (!form) {
    return <div className="shimmer" style={{ height: 360, borderRadius: 18 }} />;
  }

  async function save() {
    if (!form) return;
    lock(true);
    try {
      const r = await apiFetch("/api/admin/live", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, secret }),
      });
      const d = await r.json();
      if (!r.ok) {
        pushToast(d.error || "保存失败", "error");
        return;
      }
      set(d);
      key("");
      pushToast("已保存 Live 设置，新通话立即生效", "success");
    } catch {
      pushToast("保存失败，请重试", "error");
    } finally {
      lock(false);
    }
  }

  return (
    <div className="adm-section">
      <section className="adm-card">
        <div className="adm-card-head">
          <div>
            <h2>沉浸对话与云端语音（北京区百炼）</h2>
            <p>
              驱动实时通话（Omni 3.8 Flash）与普通口语云端英文识别（Qwen3 ASR）。详细消耗与账单估算请在「用量与额度」页查看。
            </p>
          </div>
          <span className={`tag ${form.enabled ? "tag-accent" : ""}`}>
            {form.enabled ? "已启用" : "未启用"}
          </span>
        </div>

        <div className="adm-form-grid">
          <div className="adm-switch-row">
            <div>
              <strong>启用 Live 实时通话</strong>
              <span>与普通口语识别共用凭证，开关和分钟数分别管理</span>
            </div>
            <VerbaToggle
              variant="switch"
              disabled={busy}
              checked={form.enabled}
              onChange={(e) => set({ ...form, enabled: e.target.checked })}
            />
          </div>

          <div className="adm-switch-row">
            <div>
              <strong>普通口语云端英文识别</strong>
              <span>关闭后使用浏览器识别，不影响 Live</span>
            </div>
            <VerbaToggle aria-label="普通口语云端英文识别" variant="switch" disabled={busy} checked={form.asrEnabled}
              onChange={e=>set({...form,asrEnabled:e.target.checked})}/>
          </div>
          <div className="adm-field">
            <label htmlFor="asr-minutes">普通识别每日分钟 / 人</label>
            <input id="asr-minutes" className="input" type="number" min={1} max={1440} value={form.asrDaily||""}
              onChange={e=>set({...form,asrDaily:Number(e.target.value)})}/>
          </div>
          <div className="adm-switch-row">
            <div>
              <strong>允许数字人形象</strong>
              <span>开启后，通话中可切换 Simli 实时视频数字人（需配置 SIMLI_API_KEY）</span>
            </div>
            <VerbaToggle
              variant="switch"
              disabled={busy}
              checked={form.avatar}
              onChange={(e) => set({ ...form, avatar: e.target.checked })}
            />
          </div>
        </div>

        <div className="adm-form-grid">
          <div className="adm-field">
            <label htmlFor="live-space">百炼业务空间 ID</label>
            <input
              id="live-space"
              className="input mono"
              disabled={busy}
              placeholder="例如：llm-xxxxxxxxxxxx"
              value={form.space}
              onChange={(e) => set({ ...form, space: e.target.value.trim() })}
            />
          </div>

          <div className="adm-field">
            <label htmlFor="live-secret">
              <KeyRound size={12} style={{ display: "inline", verticalAlign: "-1px", marginRight: 5 }} />
              百炼 API Key {form.hasKey ? "（已保存，留空保持不变）" : ""}
            </label>
            <input
              id="live-secret"
              className="input mono"
              type="password"
              disabled={busy}
              autoComplete="new-password"
              placeholder={form.hasKey ? "留空保留现有密钥，或粘贴新密钥覆盖" : "粘贴北京区百炼密钥 (sk-...)"}
              value={secret}
              onChange={(e) => key(e.target.value)}
            />
          </div>
        </div>
      </section>

      <section className="adm-card">
        <div className="adm-card-head">
          <div>
            <h2>单场限制与外教音色</h2>
            <p>每日额度按北京时间 0 点重置；费用按每轮回执估算，不包含数字人与复盘。</p>
          </div>
        </div>

        <div className="adm-form-grid">
          {(
            [
              ["idle", "静默挂机秒数（45–180）", 1],
              ["minutes", "单次最长分钟（1–60）", 1],
              ["daily", "单人每日分钟上限", 1],
              ["budget", "单人每日费用上限（元）", 0.01],
            ] as const
          ).map(([k, title, step]) => (
            <div key={k} className="adm-field">
              <label htmlFor={`live-${k}`}>{title}</label>
              <input
                id={`live-${k}`}
                className="input mono"
                type="number"
                disabled={busy}
                step={step}
                value={form[k] || ""}
                onChange={(e) => set({ ...form, [k]: Number(e.target.value) })}
              />
            </div>
          ))}
        </div>

        <div className="adm-form-grid">
          {LIVE_PERSONAS.map((p) => (
            <div key={p.id} className="adm-field">
              <span className="adm-field-label">
                {p.name} · {p.role}
              </span>
              <VerbaSelect
                ariaLabel={`${p.name} 的音色`}
                value={form.voices[p.id]}
                options={voices.map((value) => ({ value, label: value }))}
                onChange={(v) => set({ ...form, voices: { ...form.voices, [p.id]: v } })}
              />
            </div>
          ))}
        </div>

        <div className="adm-actions-foot">
          <span className="adm-field-hint">修改保存后仅影响新发起的通话，不中断当前通话。</span>
          <button type="button" className="btn btn-accent" disabled={busy} onClick={() => void save()}>
            <Save size={15} />
            {busy ? "正在保存…" : "保存 Live 设置"}
          </button>
        </div>
      </section>
    </div>
  );
}
