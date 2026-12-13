"use client";

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, Download, KeyRound, Loader2, PlugZap, Save, Upload, Volume2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { speakEnglish } from "@/lib/speech";
import type { AppSettings, ProviderId } from "@/lib/types";
import { ActionError } from "./ui/VerbaConfirm";
import { useToast } from "./ToastProvider";
import { VerbaNumberStepper, readQuantity } from "./ui/VerbaNumberStepper";
import { VerbaSegmented } from "./ui/VerbaMotion";
import { VerbaSelect } from "./ui/VerbaSelect";
import { VerbaSlider } from "./ui/VerbaSlider";

interface SettingsStudioProps {
  settings: AppSettings | null;
  onSettingsUpdated: (next: AppSettings) => void;
}

const PROVIDER_ORDER: ProviderId[] = ["deepseek", "kimi", "openai", "custom"];

const PROVIDER_HINTS: Record<ProviderId, string> = {
  deepseek: "推荐日常使用，性价比极高，语法解析与雅思写作表现稳健",
  kimi: "长上下文强，适合粘贴长篇外刊文章精读与多轮追问",
  openai: "GPT-4o / 4o-mini，口语地道程度和结构化输出极佳",
  custom: "兼容 OpenRouter、硅基流动、OneAPI 或本地 Ollama 接口",
};

export function SettingsStudio({ settings, onSettingsUpdated }: SettingsStudioProps) {
  const { pushToast, confirmAction, startToast } = useToast();
  const [draft, setDraft] = useState<AppSettings | null>(settings);
  const [editingProvider, setEditingProvider] = useState<ProviderId>(
    settings?.activeProvider ?? "deepseek",
  );
  const [keyInputs, setKeyInputs] = useState<Record<ProviderId, string>>({
    deepseek: "",
    kimi: "",
    openai: "",
    custom: "",
  });
  const [limit, setLimit] = useState(String(settings?.reviewLimit || 50));
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
    latencyMs?: number;
  } | null>(null);

  const [backupBusy,setBackupBusy]=useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

  const handleSave = async (activateEditingProvider = true) => {
    setSaving(true);
    try {
      const payload: AppSettings = {
        ...draft,
        activeProvider: activateEditingProvider ? editingProvider : draft.activeProvider,
        providers: {
          deepseek: {
            ...draft.providers.deepseek,
            apiKey: keyInputs.deepseek || undefined,
          },
          kimi: {
            ...draft.providers.kimi,
            apiKey: keyInputs.kimi || undefined,
          },
          openai: {
            ...draft.providers.openai,
            apiKey: keyInputs.openai || undefined,
          },
          custom: {
            ...draft.providers.custom,
            apiKey: keyInputs.custom || undefined,
          },
        },
      };

      const res = await apiFetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const saved = (await res.json()) as AppSettings;
      if (res.ok) {
        setDraft(saved);
        setKeyInputs({ deepseek: "", kimi: "", openai: "", custom: "" });
        onSettingsUpdated(saved);
        pushToast(
          !activateEditingProvider
            ? "学习偏好已保存，今日已开始的计划从明天起调整"
            : `设置已保存 · 当前激活模型：${saved.providers[saved.activeProvider].name} (${saved.providers[saved.activeProvider].model})`,
          "success",
        );
      } else {
        pushToast("保存设置失败", "error");
      }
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

  const exportBackup = async (format: "zip" | "json") => {
    setBackupBusy(format);
    try {
      const response = await apiFetch("/api/backup?format=" + format);
      if (!response.ok) throw new ActionError((await response.json()).error);
      const link = document.createElement("a");
      link.href = URL.createObjectURL(await response.blob());
      link.download = "verba-backup-" + new Date().toISOString().slice(0, 10) + "." + format;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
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
    if (file.size > 64 * 1024 * 1024) return pushToast("请选择不超过 64 MiB 的备份。", "error");
    const zip = file.name.toLowerCase().endsWith(".zip");
    const submit = async (preview: boolean) => {
      const response = await apiFetch("/api/backup" + (preview ? "?preview=1" : ""), {
        method: "POST",
        headers: {
          "Content-Type": zip ? "application/zip" : "application/json",
          ...(!preview ? { "X-Restore": "replace" } : {}),
        },
        body: file,
      });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new ActionError(data.error ?? "请检查备份后重试。");
      return data;
    };
    setBackupBusy("preview");
    let backup;
    try {
      backup = await submit(true);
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
        ? "将替换当前学习数据，包括 " + backup.importedWords + " 条词库记录。" +
          (zip ? "将恢复 " + backup.recordings + " 条录音，未备份的原录音会删除。"
            : "JSON 不含音频，仅保留仍匹配的原录音，其余录音将删除。")
        : "旧版备份会合并词库，并覆盖同名单词的学习进度。建议先导出当前备份。",
      action: replace ? "替换并恢复" : "合并进度",
      reload: true,
      run: async () => {
        const data = await submit(false);
        return "备份恢复成功，已同步 " + data.importedWords + " 条词库进度" + (data.missingAudio ? "，" + data.missingAudio + " 条录音缺少原文件，仅恢复文字" : "");
      },
    });
  };

  return (
    <div style={{ maxWidth: 920 }}>
      <header className="page-header">
        <div>
          <div className="page-eyebrow">MODEL & PREFERENCES</div>
          <h1 className="page-title">大模型 API 与学习设置</h1>
          <p className="page-desc">
            支持 DeepSeek、Kimi (Moonshot)、OpenAI 及任意 OpenAI 兼容端点，密钥仅保存在你本地 SQLite
            数据库中。
          </p>
        </div>
      </header>

      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {/* Provider Cards */}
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
                点击卡片切换配置，保存后即可作为全局 AI 引擎（文章生成、句法解析、口语教练）。
              </p>
            </div>
            <span className="tag tag-accent">
              当前启用：{draft.providers[draft.activeProvider].name}
            </span>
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
                <KeyRound
                  size={13}
                  style={{ display: "inline", verticalAlign: "-2px", marginRight: 5 }}
                />
                API Key{" "}
                {currentProvider.hasKey
                  ? `（已保存：${currentProvider.maskedKey}，留空则保持不变）`
                  : ""}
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
                disabled={saving || (!!draft.reviewLimit && !readQuantity(limit, 10000))}
                className="btn btn-accent"
                onClick={() => void handleSave(true)}
              >
                {saving ? <Loader2 size={15} className="spin" /> : <Save size={15} />}
                保存并启用 {currentProvider.name}
              </button>
            </div>
          </div>
        </section>

        {/* Learning & Voice Preferences */}
        <section
          className="surface-card"
          style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}
        >
          <h2 style={{ fontSize: 17, fontWeight: 750 }}>学习与语音偏好</h2>
          <small>开始今日任务后，调整新词目标和复习上限将于明日生效。</small>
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
            <label>
              听写遍数
              <VerbaSelect
                ariaLabel="听写遍数"
                value={String(draft.repeats)}
                onChange={(v) => setDraft({ ...draft, repeats: +v })}
                options={[1, 2, 3].map((v) => ({ value: String(v), label: v + " 遍" }))}
              />
            </label>
            <label>
              朗读间隔
              <VerbaSelect
                ariaLabel="朗读间隔"
                value={String(draft.gap)}
                onChange={(v) => setDraft({ ...draft, gap: +v })}
                options={[1, 1.5, 2, 3].map((v) => ({ value: String(v), label: v + " 秒" }))}
              />
            </label>
          </div>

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

            <div>
              <label style={{ fontSize: 12.5, fontWeight: 700, display: "block", marginBottom: 6 }}>
                朗读口音（Web Speech TTS）
              </label>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  className={`btn btn-sm ${draft.speechAccent === "en-GB" ? "btn-dark" : "btn-secondary"}`}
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
                  className={`btn btn-sm ${draft.speechAccent === "en-US" ? "btn-dark" : "btn-secondary"}`}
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
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button
              type="button"
              disabled={saving || (!!draft.reviewLimit && !readQuantity(limit, 10000))}
              className="btn btn-dark btn-sm"
              onClick={() => void handleSave(false)}
            >
              保存学习偏好
            </button>
          </div>
        </section>

        {/* Local Data Backup */}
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
              ZIP 含录音，JSON 不含音频。文件未加密，请妥善保管。<br />上限 64 MiB，ZIP 最多包含 4096 条录音。
            </p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {(["zip", "json"] as const).map((format) => (
              <button key={format} type="button" className="btn btn-secondary btn-sm"
                disabled={!!backupBusy} onClick={() => void exportBackup(format)}>
                <Download size={14} />
                {backupBusy === format ? "正在打包…" : format === "zip" ? "完整 ZIP" : "轻量 JSON"}
              </button>
            ))}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={!!backupBusy}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={14} /> {backupBusy === "preview" ? "正在校验…" : "导入恢复"}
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
      </div>
    </div>
  );
}
