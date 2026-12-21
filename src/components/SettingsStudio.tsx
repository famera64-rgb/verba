"use client";
import { narrationVoice } from "@/lib/speaking-presets";
import "../app/admin.css";
import { LexiconAdmin } from "./LexiconAdmin";
import { VocabLicenses } from "./VocabLicenses";
import { UsageAdmin } from "./UsageAdmin";
import { LiveAdmin } from "./LiveAdmin";
import { SpeechAdmin } from "./SpeechAdmin";
import { VerbaToggle } from "./ui/VerbaToggle";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import protectionStyles from "./AccountProtection.module.css";
import { Eye, EyeOff, Check, Download, KeyRound, Loader2, PlugZap, Plus, Save, Upload, Volume2, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { speakEnglish } from "@/lib/speech";
import type { PersonalSettings, ModelSettings, ProviderId } from "@/lib/types";
import { ActionError } from "./ui/VerbaConfirm";
import { useToast } from "./ToastProvider";
import { VerbaNumberStepper, readQuantity } from "./ui/VerbaNumberStepper";
import { VerbaSegmented } from "./ui/VerbaMotion";
import { goals, levelOptions, type Goal, type Level } from "@/lib/learning-profile";
import { VerbaSelect } from "./ui/VerbaSelect";
import { VerbaSlider } from "./ui/VerbaSlider";

import type { AuthUserInfo } from "./AuthGate";
import { loadHistory, historyKeyFor } from "./GlobalDictBadge";

const ADMIN_TABS = [
  { value: "usage", label: "费用与额度" },
  { value: "users", label: "用户管理" },
  { value: "invites", label: "内测管理" },
  { value: "models", label: "AI 模型设置" },
  { value: "live", label: "Live 设置" },
  { value: "speech", label: "固定语音库" },
  { value: "lexicon", label: "词库管理" },
] as const;

function Models({ refresh }: { refresh: () => void }) {
  const { pushToast, startToast } = useToast();
  const [draft, setDraft] = useState<ModelSettings | null>(null);
  const [failed, setFailed] = useState(false);
  const [editingProvider, setEditingProvider] = useState<ProviderId>("deepseek");
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [mutating, setMutating] = useState(false);
  useEffect(() => {
    let mounted = true;
    void apiFetch("/api/admin/models")
      .then(async (r) => {
        if (!r.ok) throw Error();
        const data = (await r.json()) as ModelSettings;
        if (mounted) {
          setDraft(data);
          setEditingProvider(data.activeProvider);
        }
      })
      .catch(() => {
        if (mounted) setFailed(true);
      });
    return () => {
      mounted = false;
    };
  }, []);
  const [keyInputs, setKeyInputs] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
    latencyMs?: number;
  } | null>(null);

  if (failed) {
    return (
      <section className="adm-card">
        <p role="alert" style={{ margin: 0, color: "var(--ink-secondary)" }}>
          无法读取平台配置，请核对管理员身份。
        </p>
      </section>
    );
  }
  if (!draft) {
    return <div className="shimmer" style={{ height: 380, borderRadius: 18 }} />;
  }

  const visibleList: ProviderId[] =
    draft.visibleProviders && draft.visibleProviders.length
      ? draft.visibleProviders
      : (["deepseek"] as ProviderId[]);
  const catalog = draft.catalog ?? [];
  const addable = catalog.filter((c) => !visibleList.includes(c.id));
  const currentProvider = draft.providers[editingProvider] ?? draft.providers.deepseek;
  const currentHint =
    catalog.find((c) => c.id === currentProvider.id)?.hint ||
    "兼容 OpenAI 接口协议，保存后对全站生效。";

  const updateProviderField = (field: "baseUrl" | "model" | "name", val: string) => {
    setDraft((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        providers: {
          ...prev.providers,
          [currentProvider.id]: {
            ...prev.providers[currentProvider.id],
            [field]: val,
          },
        },
      };
    });
  };

  const handleAddProvider = async (providerId: ProviderId) => {
    setMutating(true);
    try {
      const res = await apiFetch("/api/admin/models", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ providerId }),
      });
      const next = await res.json();
      if (!res.ok) {
        pushToast(next.error || "添加失败", "error");
        return;
      }
      setDraft(next);
      setEditingProvider(providerId);
      setTestResult(null);
      setCatalogOpen(false);
      pushToast(`已添加 ${next.providers[providerId]?.name || providerId}`, "success");
    } catch {
      pushToast("添加失败，请重试", "error");
    } finally {
      setMutating(false);
    }
  };

  const handleRemoveProvider = async (providerId: ProviderId) => {
    setMutating(true);
    try {
      const res = await apiFetch("/api/admin/models", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ providerId }),
      });
      const next = await res.json();
      if (!res.ok) {
        pushToast(next.error || "移除失败", "error");
        return;
      }
      setDraft(next);
      if (editingProvider === providerId) {
        setEditingProvider(next.activeProvider || "deepseek");
        setTestResult(null);
      }
      pushToast("已移除该模型服务", "info");
    } catch {
      pushToast("移除失败，请重试", "error");
    } finally {
      setMutating(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await apiFetch("/api/admin/models", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          providerId: currentProvider.id,
          baseUrl: currentProvider.baseUrl,
          model: currentProvider.model,
          apiKey: keyInputs[currentProvider.id] || undefined,
        }),
      });
      const saved = await res.json();
      if (!res.ok) {
        pushToast(saved.error || "保存失败", "error");
        return;
      }
      setDraft(saved);
      setKeyInputs({});
      refresh();
      pushToast("已更新全平台 AI 服务", "success");
    } catch {
      pushToast("未确认保存结果，请重新打开核对", "error");
    } finally {
      setSaving(false);
    }
  };
  const handleTestConnection = async () => {
    setTesting(true);
    const done = startToast("正在测试模型连接…");
    setTestResult(null);
    try {
      const res = await apiFetch("/api/settings/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          providerId: currentProvider.id,
          baseUrl: currentProvider.baseUrl,
          model: currentProvider.model,
          apiKey: keyInputs[currentProvider.id] || undefined,
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        latencyMs?: number;
        model?: string;
        error?: string;
      };
      if (res.ok && data.ok) {
        setTestResult({
          ok: true,
          message: `连接成功 (${data.model})`,
          latencyMs: data.latencyMs,
        });
        done(`连接成功！响应耗时 ${data.latencyMs}ms`, "success");
      } else {
        setTestResult({ ok: false, message: data.error ?? "连接失败" });
        done(data.error ?? "连接测试失败", "error");
      }
    } catch {
      setTestResult({ ok: false, message: "连接测试失败，请检查网络。" });
      done("连接测试失败，请检查网络。", "error");
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="adm-section">
      <section className="adm-card">
        <div className="adm-card-head">
          <div>
            <h2>文字大模型服务</h2>
            <p>默认保留 DeepSeek，可按需从主流模型列表添加其他服务。保存并启用后对全站生效。</p>
          </div>
          <span className="tag tag-accent">
            当前启用：{draft.providers[draft.activeProvider]?.name || draft.activeProvider}
          </span>
        </div>

        <div className="provider-grid">
          {visibleList.map((pid) => {
            const p = draft.providers[pid];
            if (!p) return null;
            const isSelected = currentProvider.id === pid;
            const isActive = draft.activeProvider === pid;
            const canRemove = pid !== "deepseek" && !isActive;
            return (
              <div key={pid} className="adm-provider-wrap">
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  className={`provider-tile ${isSelected ? "active" : ""}`}
                  style={{ width: "100%", height: "100%" }}
                  onClick={() => {
                    setEditingProvider(pid);
                    setTestResult(null);
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      width: "100%",
                      paddingRight: canRemove ? 22 : 0,
                    }}
                  >
                    <strong style={{ fontSize: 15 }}>{p.name}</strong>
                    {isActive && (
                      <span className="tag tag-solid-accent" style={{ fontSize: 10.5 }}>
                        <Check size={10} /> 启用中
                      </span>
                    )}
                  </div>
                  <div className="mono" style={{ fontSize: 11.5, color: "var(--ink-muted)" }}>
                    {p.model}
                  </div>
                  <div
                    style={{
                      fontSize: 11.5,
                      color: p.hasKey ? "var(--accent-text)" : "var(--ink-muted)",
                      marginTop: "auto",
                    }}
                  >
                    {p.hasKey ? `已配置 Key (${p.maskedKey})` : "未填写 Key"}
                  </div>
                </motion.button>
                {canRemove && (
                  <button
                    type="button"
                    className="adm-provider-remove"
                    aria-label={`移除 ${p.name}`}
                    data-tip={`移除 ${p.name}`}
                    disabled={mutating}
                    onClick={() => void handleRemoveProvider(pid)}
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
            );
          })}

          {addable.length > 0 && (
            <button
              type="button"
              className="adm-add-tile"
              disabled={mutating}
              onClick={() => setCatalogOpen((o) => !o)}
            >
              <Plus size={18} />
              <span>{catalogOpen ? "收起模型列表" : "添加主流模型"}</span>
            </button>
          )}
        </div>

        {catalogOpen && addable.length > 0 && (
          <div className="adm-catalog-panel">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <strong style={{ fontSize: 13.5 }}>选择要添加的主流大模型</strong>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setCatalogOpen(false)}
              >
                收起
              </button>
            </div>
            <div className="adm-catalog-grid">
              {addable.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="adm-catalog-item"
                  disabled={mutating}
                  onClick={() => void handleAddProvider(item.id)}
                >
                  <strong>{item.name}</strong>
                  <span className="mono">{item.model}</span>
                  <span>{item.hint}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Active Provider Form */}
        <div
          style={{
            padding: 20,
            borderRadius: 16,
            background: "var(--bg-subtle)",
            border: "1px solid var(--border-subtle)",
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          <div style={{ fontSize: 13, color: "var(--ink-secondary)" }}>{currentHint}</div>

          <div className="adm-form-grid">
            <div className="adm-field">
              <label htmlFor="adm-base-url">API Base URL</label>
              <input
                id="adm-base-url"
                className="input"
                value={currentProvider.baseUrl}
                onChange={(e) => updateProviderField("baseUrl", e.target.value)}
              />
            </div>

            <div className="adm-field">
              <label htmlFor="adm-model-id">模型名称 (Model ID)</label>
              <input
                id="adm-model-id"
                className="input mono"
                value={currentProvider.model}
                onChange={(e) => updateProviderField("model", e.target.value)}
              />
              <div className="adm-presets">
                {currentProvider.availableModels.map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`filter-pill mono ${currentProvider.model === m ? "active" : ""}`}
                    style={{ fontSize: 11, padding: "3px 8px" }}
                    onClick={() => updateProviderField("model", m)}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="adm-field">
            <label htmlFor="adm-api-key">
              <KeyRound size={12} style={{ display: "inline", verticalAlign: "-1px", marginRight: 5 }} />
              API Key{" "}
              {currentProvider.hasKey ? `（已保存：${currentProvider.maskedKey}，留空则保持不变）` : ""}
            </label>
            <input
              id="adm-api-key"
              type="password"
              className="input mono"
              placeholder={
                currentProvider.hasKey
                  ? "输入新 Key 以覆盖，或留空保持当前 Key"
                  : `粘贴你的 ${currentProvider.name} API Key (sk-...)`
              }
              value={keyInputs[currentProvider.id] ?? ""}
              onChange={(e) =>
                setKeyInputs((prev) => ({
                  ...prev,
                  [currentProvider.id]: e.target.value,
                }))
              }
            />
          </div>

          <div className="adm-actions-foot">
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <button
                type="button"
                disabled={testing}
                className="btn btn-secondary"
                onClick={() => void handleTestConnection()}
              >
                {testing ? <Loader2 size={15} className="spin" /> : <PlugZap size={15} />}
                测试连接
              </button>
              {testResult && (
                <span
                  className={`tag ${testResult.ok ? "tag-accent" : "tag-danger"}`}
                  style={{ maxWidth: 320, overflow: "hidden", textOverflow: "ellipsis" }}
                >
                  {testResult.message}
                  {testResult.latencyMs ? ` · ${testResult.latencyMs}ms` : ""}
                </span>
              )}
            </div>

            <button
              type="button"
              id="btn-save-settings"
              disabled={
                saving || testing || !currentProvider.model.trim() || !currentProvider.baseUrl.trim()
              }
              className="btn btn-accent"
              onClick={() => void handleSave()}
            >
              {saving ? <Loader2 size={15} className="spin" /> : <Save size={15} />}
              保存并启用 {currentProvider.name}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

type PrefProps = { settings: PersonalSettings; onSettingsUpdated: (p: PersonalSettings) => void };
export function Preferences({
  settings,
  onSettingsUpdated,
  voice = false,
}: PrefProps & { voice?: boolean }) {
  const [draft, setDraft] = useState(settings);
  const [saving, setSaving] = useState(false);
  const [invalidSlider, setInvalidSlider] = useState(false);
  const [limit, setLimit] = useState(String(settings.reviewLimit || 50));
  const { pushToast } = useToast();
  const [error, setError] = useState("");
  async function save() {
    setSaving(true);
    setError("");
    const { speechAccent, speechRate, autoSpeak, dailyWordGoal, reviewLimit, reviewMode, repeats, gap } =
      draft;
    try {
      const response = await apiFetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          voice
            ? { speechAccent, speechRate, autoSpeak }
            : { dailyWordGoal, reviewLimit, reviewMode, repeats, gap, spelling: draft.spelling, englishLevel: draft.englishLevel, learningGoal: draft.learningGoal },
        ),
      });
      if (!response.ok) throw Error();
      onSettingsUpdated(await response.json());
      pushToast(voice ? "语音偏好已保存" : "学习偏好已保存，已开始的今日目标保持不变", "success");
    } catch {
      setError("未能保存，请稍后重试。");
    } finally {
      setSaving(false);
    }
  }
  return (
    <section
      className="surface-card"
      style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}
    >
      <h2 style={{ fontSize: 17, fontWeight: 750 }}>{voice ? "语音偏好" : "学习计划"}</h2>
      {!voice && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
            <div className="vb-pref-select">
              当前英语水平
              <VerbaSelect ariaLabel="当前英语水平" disabled={saving} width="100%"
                value={draft.englishLevel ?? ""} options={levelOptions}
                onChange={v => setDraft({ ...draft, englishLevel: (v || null) as Level | null })} />
            </div>
            <div className="vb-pref-select">
              学习方向
              <VerbaSelect ariaLabel="学习方向" disabled={saving} width="100%"
                value={draft.learningGoal ?? ""}
                options={[{ value: "", label: "跟随当前词书" }, ...goals.map(value => ({ value, label: value }))]}
                onChange={v => setDraft({ ...draft, learningGoal: (v || null) as Goal | null })} />
            </div>
          </div>
          <small>用于调整新生成的例句。考试阶段仅供自评参考，未设置水平时参考词书建议。</small>
          <small>开始今日任务后，调整新词目标和复习上限将于明日生效。</small>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 16,
            }}
          >
            <div>
              <VerbaSlider
                kind="words"
                disabled={saving}
                onInvalidChange={setInvalidSlider}
                value={draft.dailyWordGoal}
                onChange={(v) => setDraft({ ...draft, dailyWordGoal: v })}
              />
            </div>
          </div>
          <div className="study-tools vb-review-options">
            <div className="vb-limit vb-review-limit">
              <strong>每日复习上限</strong>
              <VerbaSegmented
                label="每日复习上限"
                disabled={saving}
                options={[
                  { value: "limited", label: "限定数量" },
                  { value: "all", label: "不限" },
                ]}
                value={draft.reviewLimit ? "limited" : "all"}
                onChange={(v) => {
                  const n = readQuantity(limit, 10000) ?? (draft.reviewLimit || 50);
                  setLimit(String(n));
                  setDraft({ ...draft, reviewLimit: v === "all" ? 0 : n });
                }}
              />
              <div className="vb-limit-quantity" inert={!draft.reviewLimit}>
                <VerbaNumberStepper
                  label="复习上限"
                  disabled={saving || !draft.reviewLimit}
                  raw={limit}
                  max={10000}
                  change={(v) => {
                    setLimit(v);
                    const n = readQuantity(v, 10000);
                    if (n) setDraft({ ...draft, reviewLimit: n });
                  }}
                />
              </div>
            </div>
            <div className="vb-limit">
              <strong>复习方式</strong>
              <VerbaSegmented
                label="默认复习方式"
                value={draft.reviewMode}
                onChange={(v) => setDraft({ ...draft, reviewMode: v })}
                options={[
                  { value: "cards", label: "卡片" },
                  { value: "dictation", label: "听写" },
                  { value: "spelling", label: "拼写" },
                ]}
              />
            </div>
            <label className="vb-pref-select">
              听写遍数
              <VerbaSelect
                ariaLabel="听写遍数"
                value={String(draft.repeats)}
                onChange={(v) => setDraft({ ...draft, repeats: +v })}
                options={[1, 2, 3].map((v) => ({ value: String(v), label: v + " 遍" }))}
              />
            </label>
            <label className="vb-pref-select">
              朗读间隔
              <VerbaSelect
                ariaLabel="朗读间隔"
                value={String(draft.gap)}
                onChange={(v) => setDraft({ ...draft, gap: +v })}
                options={[1, 1.5, 2, 3].map((v) => ({ value: String(v), label: v + " 秒" }))}
              />
            </label>
          </div>
          <div className="vb-spell-prefs">
            <strong>拼写反馈</strong>
            <label className="vb-pref-select">复习拼对后
              <VerbaSelect ariaLabel="复习拼对后" disabled={saving}
                value={String(draft.spelling.pause)}
                onChange={v=>setDraft({...draft,spelling:{...draft.spelling,
                  pause:v==="manual" ? v : Number(v) as 0|1|2|3}})}
                options={[{value:"0",label:"立即切题"},...[1,2,3].map(n=>({value:String(n),label:"停留 "+n+" 秒"})),
                  {value:"manual",label:"手动继续"}]} />
            </label>
            {([["prompt","拼写前显示中文"],["meaning","拼对后显示中文"],["pronounce","拼对后自动发音"]] as const).map(([key,label])=>
              <label key={key} className="vb-inline">
                <VerbaToggle variant="switch" checked={draft.spelling[key]}
                  onChange={e=>setDraft({...draft,spelling:{...draft.spelling,[key]:e.target.checked}})} />
                {label}
              </label>)}
            <small>听写保留原有提示规则。{draft.spelling.pause===0 ? "立即切题时，完成反馈仅用于卡片拼写。" : "复习时按空格可提前继续，卡片仍由你评分。"}</small>
          </div>
        </>
      )}
      {voice && (
        <div className="vb-voice-grid">
          <div>
            <label>朗读口音</label>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                className={`btn btn-sm ${draft.speechAccent === "en-GB" ? "btn-soft-accent" : "btn-secondary"}`}
                onClick={() => {
                  setDraft({ ...draft, speechAccent: "en-GB" });
                  speakEnglish("Sustainable progress requires pragmatic habits.", {
                    accent: "en-GB", voice: narrationVoice("en-GB"),
                    rate: draft.speechRate,
                  });
                }}
              >
                <Volume2 size={13} /> 英音 UK
              </button>
              <button
                type="button"
                className={`btn btn-sm ${draft.speechAccent === "en-US" ? "btn-soft-accent" : "btn-secondary"}`}
                onClick={() => {
                  setDraft({ ...draft, speechAccent: "en-US" });
                  speakEnglish("Sustainable progress requires pragmatic habits.", {
                    accent: "en-US", voice: narrationVoice("en-US"),
                    rate: draft.speechRate,
                  });
                }}
              >
                <Volume2 size={13} /> 美音 US
              </button>
            </div>
          </div>

          <div>
            <VerbaSlider
              kind="speed"
              disabled={saving}
              onInvalidChange={setInvalidSlider}
              value={draft.speechRate}
              onChange={(v) => setDraft({ ...draft, speechRate: v })}
            />
          </div>
          <label className="vb-inline">
            <VerbaToggle variant="switch"
              checked={draft.autoSpeak}
              onChange={(e) => setDraft({ ...draft, autoSpeak: e.target.checked })}
            />
            学习时自动朗读
          </label>
        </div>
      )}

      {error && <p role="alert">{error}</p>}
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button
          type="button"
          disabled={saving || invalidSlider || (!!draft.reviewLimit && !readQuantity(limit, 10000))}
          className="btn btn-accent"
          onClick={() => void save()}
        >
          {saving ? "正在保存…" : "保存偏好"}
        </button>
      </div>
    </section>
  );
}
function Backups() {
  const { pushToast, confirmAction } = useToast();
  const [backupBusy, setBackupBusy] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const exportBackup = async (format: "zip" | "json") => {
    setBackupBusy(format);
    try {
      const url = "/api/backup?format=" + format;
      const response = await apiFetch(url + "&estimate=1");
      const info = await response.json();
      if (!response.ok) throw new ActionError(info.error);
      const size =
        info.size < 1048576
          ? Math.ceil(info.size / 1024) + " KiB"
          : (info.size / 1048576).toFixed(1) + " MiB";
      confirmAction({
        tone: "normal",
        title: "导出个人备份？",
        subject: (format === "zip" ? "含录音的 ZIP" : "不含录音的 JSON") + " · 约 " + size,
        detail: "文件未加密，请保存在私人设备上。可在浏览器的下载列表中查看进度。",
        action: "开始下载",
        run: async () => {
          const link = document.createElement("a");
          link.href = url + "&owner=" + info.owner;
          link.download = "";
          link.click();
          return "已请求下载，请在浏览器中确认结果。";
        },
      });
    } catch (error) {
      pushToast(error instanceof ActionError ? error.message : "备份下载失败，请重试。", "error");
    } finally {
      setBackupBusy("");
    }
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";

    const zip = file.name.toLowerCase().endsWith(".zip");
    const submit = async (preview: boolean, progress: (label: string) => void) => {
      const response = await apiFetch(
        "/api/backup" + (preview ? "?preview=1" : ""),
        {
          method: "POST",
          headers: {
            "Content-Type": zip ? "application/zip" : "application/json",
            ...(!preview ? { "X-Restore": "replace" } : {}),
          },
          body: file,
        },
        progress,
      );
      if (response.status === 413)
        throw new ActionError("文件超过服务器上传限制，请检查备份大小或联系管理员。");
      const data = await response.json();
      if (!response.ok || !data.ok) throw new ActionError(data.error ?? "请检查备份后重试。");
      return data;
    };
    setBackupBusy("preview");
    let backup;
    try {
      const limits = await (await apiFetch("/api/backup?limits=1")).json();
      const max = zip ? limits.zipLimit : limits.jsonLimit;
      if (file.size > max) throw new ActionError("此格式的备份上限为 " + max / 1048576 + " MiB。");
      backup = await submit(true, setBackupBusy);
    } catch (error) {
      pushToast(error instanceof ActionError ? error.message : "备份校验失败，请重试。", "error");
      return;
    } finally {
      setBackupBusy("");
    }
    const replace = backup.version === 2;
    confirmAction({
      tone: replace ? "danger" : "warning",
      title: replace ? "用备份替换当前数据？" : "合并旧版词库备份？",
      subject: file.name,
      detail: replace
        ? "将替换当前学习数据，包括 " +
          backup.importedWords +
          " 条词库记录。" +
          (backup.noteCount == null ? "旧备份未包含单词笔记，现有笔记保留。" : "单词笔记将替换为备份中的 " + backup.noteCount + " 条。") +
          (zip
            ? "将恢复 " + backup.recordings + " 条录音，未备份的原录音会删除。"
            : "JSON 不含音频，仅保留仍匹配的原录音，其余录音将删除。")
        : "旧版备份会合并词库，并覆盖同名单词的学习进度。建议先导出当前备份。",
      action: replace ? "替换并恢复" : "合并进度",
      reload: true,
      run: async (progress) => {
        const data = await submit(false, progress);
        return (
          "备份恢复成功，已同步 " +
          data.importedWords +
          " 条词库进度" +
          (data.missingAudio ? "，" + data.missingAudio + " 条录音缺少原文件，仅恢复文字" : "")
        );
      },
    });
  };

  return (
    <section
      className="surface-card"
      style={{
        padding: 22,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 14,
        flexWrap: "wrap",
      }}
    >
      <div>
        <h2 style={{ fontSize: 16, fontWeight: 750 }}>本地数据备份与迁移</h2>
        <p style={{ fontSize: 13, color: "var(--ink-secondary)", marginTop: 2 }}>
          ZIP 含录音，JSON 不含音频。文件未加密，请妥善保管。
          <br />
          ZIP 最多包含 4096 条录音，学习数据上限 64 MiB。
        </p>
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {(["zip", "json"] as const).map((format) => (
          <button
            key={format}
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={!!backupBusy}
            onClick={() => void exportBackup(format)}
          >
            <Download size={14} />
            {backupBusy === format ? "估算中…" : format === "zip" ? "完整 ZIP" : "轻量 JSON"}
          </button>
        ))}
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={!!backupBusy}
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload size={14} />{" "}
          {backupBusy && !["zip", "json"].includes(backupBusy)
            ? backupBusy === "preview"
              ? "检查中…"
              : backupBusy
            : "导入恢复"}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,.zip,application/json,application/zip"
          style={{ display: "none" }}
          onChange={(e) => void handleImportBackup(e)}
        />
      </div>
    </section>
  );
}

function ChangePassword({user, close, saved}: {user:AuthUserInfo; close:()=>void; saved:()=>void}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [shown,setShown] = useState("");
  const {pushToast} = useToast();
  const reduced = useReducedMotion();
  useEffect(()=>{
    const node=dialog.current!;
    node.showModal();
    return ()=>node.close();
  },[]);
  async function submit(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if(busy)return;
    const form=e.currentTarget;
    const {password,newPassword,confirm}=Object.fromEntries(new FormData(form));
    if(newPassword!==confirm){
      setError("两次输入的新密码不一致");
      form.querySelector<HTMLInputElement>('[name="confirm"]')?.focus();
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response=await apiFetch("/api/auth/profile",{
        method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({password,newPassword})
      });
      const data=await response.json();
      if(!response.ok||!data.ok){setError(data.error || "密码修改失败，请重试");return}
      form.reset();
      saved();
      close();
      pushToast("密码已修改，其他设备需重新登录","success");
    } catch {
      setError("连接中断，暂时无法确认修改结果。请重新登录核对。");
    } finally {setBusy(false)}
  }
  return <motion.dialog ref={dialog} className={protectionStyles.panel} aria-labelledby="change-password-title"
    initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:5}}
    transition={{duration:reduced?0:0.18}} onCancel={e=>{e.preventDefault();if(!busy)close()}}>
    <h2 id="change-password-title">修改密码</h2>
    <p>修改后，其他设备需重新登录。{user.firstUse?.hasRecovery?"原恢复码将失效，请重新生成。":""}</p>
    <form onSubmit={submit} onChange={()=>setError("")}>
      <input hidden readOnly autoComplete="username" value={user.username}/>
      {([["password","当前密码"],["newPassword","新密码"],["confirm","确认新密码"]] as const).map(([name,label])=>
        <fieldset key={name}>
          <label htmlFor={"change-"+name}>{label}</label>
          <span className={protectionStyles.secret}>
            <input id={"change-"+name} className="input" name={name} required disabled={busy}
              type={shown===name?"text":"password"} autoComplete={name==="password"?"current-password":"new-password"}
              minLength={name==="password"?1:8} maxLength={name==="password"?256:128}
              placeholder={name==="newPassword"?"8–128 位":undefined}/>
            <button type="button" className="btn btn-ghost btn-icon" disabled={busy}
              aria-label={(shown===name?"隐藏":"显示")+label} onClick={()=>setShown(shown===name?"":name)}>
              {shown===name?<EyeOff size={16}/>:<Eye size={16}/>}
            </button>
          </span>
        </fieldset>)}
      {error&&<p role="alert">{error}</p>}
      <div className={protectionStyles.actions}>
        <button type="button" className="btn btn-secondary" disabled={busy} onClick={close}>取消</button>
        <button className="btn btn-accent" disabled={busy}>{busy?"正在修改…":"确认修改"}</button>
      </div>
    </form>
  </motion.dialog>
}

function Account({ user, logout }: { user: AuthUserInfo; logout: () => void }) {
  const { pushToast } = useToast();
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="surface-card vb-settings-card"
      onSubmit={async (e) => {
        e.preventDefault();
        const values = Object.fromEntries(new FormData(e.currentTarget));
        setBusy(true);
        try {
          const response = await apiFetch("/api/auth/profile", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(values),
          });
          const data = await response.json();
          if (!response.ok) {
            pushToast(data.error || "保存失败", "error");
            return;
          }
          window.location.reload();
        } catch {
          pushToast("保存结果未确认，请刷新核对", "error");
        } finally {
          setBusy(false);
        }
      }}
    >
      <h2>个人资料</h2>
      <span>登录账号 · {user.username}</span>
      <label>
        {user.firstUse?"英文用户名 · 可以重名":"昵称"}
        <input
          name="displayName"
          className="input"
          defaultValue={user.displayName || user.username}
          required
          maxLength={user.firstUse?20:40}
          pattern={user.firstUse?"[A-Za-z][A-Za-z0-9_]{0,19}":undefined}
        />
      </label>
      <div className="vb-between">
        <button type="button" className="btn btn-secondary" onClick={logout}>
          退出登录
        </button>
        <button className="btn btn-accent" disabled={busy}>
          保存资料
        </button>
      </div>
    </form>
  );
}

function LocalPreferences({ account }: { account: number }) {
  const key = historyKeyFor(account);
  const [history, setHistory] = useState(() => loadHistory(key));
  const { pushToast } = useToast();
  function save(enabled: boolean) {
    const next = { enabled, words: [] };
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setHistory(next);
    } catch {
      pushToast("无法保存浏览器偏好", "error");
    }
  }
  return (
    <section className="surface-card vb-settings-card">
      <h2>最近查词</h2>
      <p>仅在此设备保留最近 6 个词，关闭后会清空。已加入词书的单词不受影响。</p>
      <div className="vb-between">
        <label className="vb-inline">
          <VerbaToggle variant="switch" checked={history.enabled} onChange={(e) => save(e.target.checked)} />
          记录最近查词
        </label>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={!history.words.length}
          onClick={() => save(history.enabled)}
        >
          清空记录
        </button>
      </div>
    </section>
  );
}
export function SettingsStudio({
  settings,
  onSettingsUpdated,
  user,
  logout, protect, passwordChanged, replay, books,
  manage,
  openManage,
  refresh,
}: PrefProps & {
  user: AuthUserInfo | null;
  logout: () => void;
  passwordChanged:()=>void; protect:()=>void; replay:()=>void; books:()=>void;
  manage: boolean;
  openManage: (v: boolean) => void;
  refresh: () => void;
}) {
  const [changing, setChanging] = useState(false);
  const [page, setPage] = useState("学习计划");
  const [adminTab, setAdminTab] = useState<(typeof ADMIN_TABS)[number]["value"]>("usage");
  const admin = user?.canManageModels;
  const pages = [
    "学习计划",
    "语音偏好",
    "使用偏好",
    ...(user ? ["个人资料"] : []),
    "我的数据",
    "关于与反馈",
  ];
  if (manage && admin)
    return (
      <div className="vb-settings adm-shell">
        <header className="page-header">
          <h1 className="page-title">管理中心</h1>
          <button type="button" className="btn btn-secondary" onClick={() => openManage(false)}>
            返回个人设置
          </button>
        </header>
        <div className="adm-layout">
        <nav className="adm-rail" aria-label="管理中心分区">
          {ADMIN_TABS.map(tab=><button key={tab.value} aria-current={adminTab===tab.value?"page":undefined} onClick={()=>setAdminTab(tab.value)}>{tab.label}</button>)}
        </nav>
        <div className="adm-pane" key={adminTab}>
        {(adminTab==="usage"||adminTab==="users"||adminTab==="invites") && <UsageAdmin section={adminTab} />}
        {adminTab === "lexicon" && <LexiconAdmin />}
        {adminTab === "models" && <Models refresh={refresh} />}
        {adminTab === "live" && <LiveAdmin />}
        {adminTab === "speech" && <SpeechAdmin />}
        </div></div>
      </div>
    );
  return (
    <div className="vb-settings">
      <header className="page-header">
        <h1 className="page-title">个人设置</h1>
        {admin && (
          <button type="button" onClick={() => openManage(true)} className="btn btn-secondary">
            管理中心
          </button>
        )}
      </header>
      <div className="vb-settings-body">
        <nav aria-label="个人设置分类">
          {pages.map((name) => (
            <button
              key={name}
              aria-current={page === name ? "page" : undefined}
              onClick={() => setPage(name)}
            >
              {name}
            </button>
          ))}
        </nav>
        <div className="vb-settings-pane">
          {(page === "学习计划" || page === "语音偏好") && (
            <Preferences
              settings={settings}
              key={page + JSON.stringify(settings)}
              voice={page === "语音偏好"}
              onSettingsUpdated={onSettingsUpdated}
            />
          )}
          {page==="学习计划"&&<div className="study-tools">
            <button className="btn btn-secondary" onClick={books}>切换学习词书</button>
            <button className="btn btn-secondary" onClick={replay}>重新体验引导</button>
          </div>}
          {page==="个人资料"&&user&&<section className="surface-card vb-settings-card">
            <h2>账号安全</h2>
            {(!user.firstUse || user.firstUse.passwordSet) && <div className="vb-between">
              <span>登录密码</span>
              <button type="button" className="btn btn-secondary" onClick={()=>setChanging(true)}>修改密码</button>
            </div>}
            {user.firstUse && <div className="vb-between">
              <span>{user.firstUse.passwordSet ? (user.firstUse.hasRecovery?"已生成恢复码":"未生成恢复码") : "尚未设置登录密码，请先保护学习进度"}</span>
              <button type="button" className="btn btn-secondary" onClick={protect}>{user.firstUse.passwordSet?"生成恢复码":"设置密码或保存恢复码"}</button>
            </div>}
            <AnimatePresence>
              {changing && <ChangePassword user={user} close={()=>setChanging(false)} saved={passwordChanged}/>}
            </AnimatePresence>
          </section>}
          {page === "使用偏好" && <LocalPreferences account={user?.id ?? 0} />}
          {page === "个人资料" && user && <Account user={user} logout={logout} />}
          {page === "我的数据" && <Backups />}
          {page === "关于与反馈" && (
            <section className="surface-card vb-settings-card">
              <h2>Verba · 个人测试版</h2>
              <p>如有问题，请向测试负责人提供所在页面、操作步骤和预期结果。截图请遮挡个人信息。</p>
              <VocabLicenses />
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
export function QuickPreferences({
  settings,
  onSettingsUpdated,
  voice,
  close,
}: PrefProps & { voice: boolean; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState(voice ? "voice" : "learn");
  useEffect(() => {
    const node = ref.current!;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog
      className="vb-quick-settings"
      aria-label="快捷偏好"
      ref={ref}
      onKeyDown={(e) => e.stopPropagation()}
      onCancel={close}
    >
      <div className="vb-between">
        <VerbaSegmented
          label="快捷偏好"
          value={tab}
          onChange={setTab}
          options={[
            { value: "learn", label: "学习计划" },
            { value: "voice", label: "语音偏好" },
          ]}
        />
        <button className="btn btn-ghost" onClick={close}>
          关闭
        </button>
      </div>
      <Preferences
        settings={settings}
        key={tab}
        voice={tab === "voice"}
        onSettingsUpdated={(next) => {
          onSettingsUpdated(next);
          close();
        }}
      />
    </dialog>
  );
}
