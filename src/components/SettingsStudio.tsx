"use client";
import {VerbaToggle} from "./ui/VerbaToggle";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, Download, KeyRound, Loader2, PlugZap, Save, Upload, Volume2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { speakEnglish } from "@/lib/speech";
import type { PersonalSettings, ModelSettings, ProviderId } from "@/lib/types";
import { ActionError } from "./ui/VerbaConfirm";
import { useToast } from "./ToastProvider";
import { VerbaNumberStepper, readQuantity } from "./ui/VerbaNumberStepper";
import { VerbaSegmented } from "./ui/VerbaMotion";
import { VerbaSelect } from "./ui/VerbaSelect";
import { VerbaSlider } from "./ui/VerbaSlider";

import type { AuthUserInfo } from "./AuthGate";
import { loadHistory, historyKeyFor } from "./GlobalDictBadge";
const PROVIDER_ORDER: ProviderId[] = ["deepseek", "kimi", "openai", "custom"];

const PROVIDER_HINTS: Record<ProviderId, string> = {
  deepseek: "推荐日常使用，性价比极高，语法解析与雅思写作表现稳健",
  kimi: "长上下文强，适合粘贴长篇外刊文章精读与多轮追问",
  openai: "GPT-4o / 4o-mini，口语地道程度和结构化输出极佳",
  custom: "兼容 OpenRouter、硅基流动、OneAPI 或本地 Ollama 接口",
};

function Models({ refresh }: { refresh: () => void }) {
  const { pushToast, startToast } = useToast();
  const [draft, setDraft] = useState<ModelSettings | null>(null);
  const [failed, setFailed] = useState(false);
  const [editingProvider, setEditingProvider] = useState<ProviderId>("deepseek");
  useEffect(() => {
    let mounted = true;
    void apiFetch("/api/admin/models")
      .then(async (r) => {
        if (!r.ok) throw Error();
        const data = await r.json();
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
  const [keyInputs, setKeyInputs] = useState<Record<ProviderId, string>>({
    deepseek: "",
    kimi: "",
    openai: "",
    custom: "",
  });
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
    latencyMs?: number;
  } | null>(null);

  if (failed) return <p role="alert">无法读取平台配置，请核对管理员身份。</p>;
  if (!draft) {
    return <div className="shimmer" style={{ height: 380, borderRadius: 20 }} />;
  }

  const currentProvider = draft.providers[editingProvider];

  const updateProviderField = (field: "baseUrl" | "model" | "name", val: string) => {
    setDraft((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        providers: {
          ...prev.providers,
          [editingProvider]: {
            ...prev.providers[editingProvider],
            [field]: val,
          },
        },
      };
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await apiFetch("/api/admin/models", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          providerId: editingProvider,
          baseUrl: currentProvider.baseUrl,
          model: currentProvider.model,
          apiKey: keyInputs[editingProvider] || undefined,
        }),
      });
      const saved = await res.json();
      if (!res.ok) {
        pushToast(saved.error || "保存失败", "error");
        return;
      }
      setDraft(saved);
      setKeyInputs({ deepseek: "", kimi: "", openai: "", custom: "" });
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
          providerId: editingProvider,
          baseUrl: currentProvider.baseUrl,
          model: currentProvider.model,
          apiKey: keyInputs[editingProvider] || undefined,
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
    <section
      className="surface-card"
      style={{ padding: 24, display: "flex", flexDirection: "column", gap: 18 }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 8,
        }}
      >
        <div>
          <h2 style={{ fontSize: 17, fontWeight: 750 }}>选择并配置大模型</h2>
          <p style={{ fontSize: 13, color: "var(--ink-secondary)", marginTop: 2 }}>
            保存并启用后对所有账号生效。修改服务地址须重新填写密钥。
          </p>
        </div>
        <span className="tag tag-accent">当前启用：{draft.providers[draft.activeProvider].name}</span>
      </div>

      <div className="provider-grid">
        {PROVIDER_ORDER.map((pid) => {
          const p = draft.providers[pid];
          const isSelected = editingProvider === pid;
          const isActive = draft.activeProvider === pid;
          return (
            <motion.button
              key={pid}
              whileTap={{ scale: 0.97 }}
              type="button"
              className={`provider-tile ${isSelected ? "active" : ""}`}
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
          );
        })}
      </div>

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
        <div style={{ fontSize: 13, color: "var(--ink-secondary)" }}>
          💡 {PROVIDER_HINTS[editingProvider]}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <div>
            <label style={{ fontSize: 12.5, fontWeight: 700, display: "block", marginBottom: 6 }}>
              API Base URL
            </label>
            <input
              className="input"
              value={currentProvider.baseUrl}
              onChange={(e) => updateProviderField("baseUrl", e.target.value)}
            />
          </div>

          <div>
            <label style={{ fontSize: 12.5, fontWeight: 700, display: "block", marginBottom: 6 }}>
              模型名称 (Model ID)
            </label>
            <input
              className="input mono"
              value={currentProvider.model}
              onChange={(e) => updateProviderField("model", e.target.value)}
            />
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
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

        <div>
          <label style={{ fontSize: 12.5, fontWeight: 700, display: "block", marginBottom: 6 }}>
            <KeyRound size={13} style={{ display: "inline", verticalAlign: "-2px", marginRight: 5 }} />
            API Key{" "}
            {currentProvider.hasKey ? `（已保存：${currentProvider.maskedKey}，留空则保持不变）` : ""}
          </label>
          <input
            type="password"
            className="input mono"
            placeholder={
              currentProvider.hasKey
                ? "输入新 Key 以覆盖，或留空保持当前 Key"
                : `粘贴你的 ${currentProvider.name} API Key (sk-...)`
            }
            value={keyInputs[editingProvider]}
            onChange={(e) =>
              setKeyInputs((prev) => ({
                ...prev,
                [editingProvider]: e.target.value,
              }))
            }
          />
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap",
            marginTop: 4,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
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
            : { dailyWordGoal, reviewLimit, reviewMode, repeats, gap },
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
          <small>开始今日任务后，调整新词目标和复习上限将于明日生效。</small>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 16,
            }}
          >
            <div>
              <label style={{ fontSize: 12.5, fontWeight: 700, display: "block", marginBottom: 6 }}>
                每日新词目标：<span className="mono">{draft.dailyWordGoal}</span> 个
              </label>
              <VerbaSlider
                min={3}
                max={50}
                step={1}
                value={draft.dailyWordGoal}
                ariaLabel="每日新词目标"
                onChange={(v) => setDraft({ ...draft, dailyWordGoal: v })}
              />
            </div>
          </div>
          <div className="study-tools">
            <div className="vb-limit">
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
              {!!draft.reviewLimit && (
                <VerbaNumberStepper
                  label="复习上限"
                  disabled={saving}
                  raw={limit}
                  max={10000}
                  change={(v) => {
                    setLimit(v);
                    const n = readQuantity(v, 10000);
                    if (n) setDraft({ ...draft, reviewLimit: n });
                  }}
                />
              )}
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
                    accent: "en-GB",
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
                    accent: "en-US",
                    rate: draft.speechRate,
                  });
                }}
              >
                <Volume2 size={13} /> 美音 US
              </button>
            </div>
          </div>

          <div>
            <label style={{ fontSize: 12.5, fontWeight: 700, display: "block", marginBottom: 6 }}>
              朗读语速：<span className="mono">{draft.speechRate.toFixed(2)}x</span>
            </label>
            <VerbaSlider
              min={0.75}
              max={1.25}
              step={0.05}
              value={draft.speechRate}
              ariaLabel="朗读语速"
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
          disabled={saving || (!!draft.reviewLimit && !readQuantity(limit, 10000))}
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

function Account({ user, logout }: { user: AuthUserInfo; logout: () => void }) {
  const { pushToast } = useToast();
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="surface-card vb-settings-card"
      onSubmit={async (e) => {
        e.preventDefault();
        const values = Object.fromEntries(new FormData(e.currentTarget));
        if (values.newPassword !== values.confirm) {
          pushToast("两次新密码不一致", "error");
          return;
        }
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
        昵称
        <input
          name="displayName"
          className="input"
          defaultValue={user.displayName || user.username}
          required
          maxLength={40}
        />
      </label>
      <details>
        <summary>修改密码</summary>
        <p>修改后其他设备需要重新登录。</p>
        <input
          name="password"
          className="input"
          type="password"
          autoComplete="current-password"
          aria-label="当前密码"
          placeholder="当前密码"
        />
        <input
          name="newPassword"
          className="input"
          type="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={128}
          aria-label="新密码"
          placeholder="新密码，至少 8 位"
        />
        <input
          name="confirm"
          className="input"
          type="password"
          autoComplete="new-password"
          aria-label="确认新密码"
          placeholder="再输入一次新密码"
        />
      </details>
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
  logout,
  manage,
  openManage,
  refresh,
}: PrefProps & {
  user: AuthUserInfo | null;
  logout: () => void;
  manage: boolean;
  openManage: (v: boolean) => void;
  refresh: () => void;
}) {
  const [page, setPage] = useState("学习计划");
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
      <div className="vb-settings">
        <header className="page-header">
          <h1 className="page-title">管理中心</h1>
          <button className="btn btn-secondary" onClick={() => openManage(false)}>
            返回个人设置
          </button>
        </header>
        <Models refresh={refresh} />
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
          {page === "使用偏好" && <LocalPreferences account={user?.id ?? 0} />}
          {page === "个人资料" && user && <Account user={user} logout={logout} />}
          {page === "我的数据" && <Backups />}
          {page === "关于与反馈" && (
            <section className="surface-card vb-settings-card">
              <h2>Verba · 个人测试版</h2>
              <p>如有问题，请向测试负责人提供所在页面、操作步骤和预期结果。截图请遮挡个人信息。</p>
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
