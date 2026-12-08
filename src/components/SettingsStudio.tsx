"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Check,
  Download,
  KeyRound,
  Loader2,
  PlugZap,
  Save,
  Upload,
  Volume2,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { speakEnglish } from "@/lib/speech";
import type { AppSettings, ProviderId } from "@/lib/types";
import { useToast } from "./ToastProvider";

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

export function SettingsStudio({
  settings,
  onSettingsUpdated,
}: SettingsStudioProps) {
  const { pushToast } = useToast();
  const [draft, setDraft] = useState<AppSettings | null>(settings);
  const [editingProvider, setEditingProvider] = useState<ProviderId>(
    settings?.activeProvider ?? "deepseek"
  );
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

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (settings) {
      setDraft(settings);
      setEditingProvider(settings.activeProvider);
    }
  }, [settings]);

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
        activeProvider: activateEditingProvider
          ? editingProvider
          : draft.activeProvider,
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
          `设置已保存 · 当前激活模型：${saved.providers[saved.activeProvider].name} (${saved.providers[saved.activeProvider].model})`,
          "success"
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
      if (data.ok) {
        setTestResult({
          ok: true,
          message: `连接成功 (${data.model})`,
          latencyMs: data.latencyMs,
        });
        pushToast(`连接成功！响应耗时 ${data.latencyMs}ms`, "success");
      } else {
        setTestResult({ ok: false, message: data.error ?? "连接失败" });
        pushToast(data.error ?? "连接测试失败", "error");
      }
    } finally {
      setTesting(false);
    }
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      const res = await apiFetch("/api/backup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(json),
      });
      const data = (await res.json()) as { ok?: boolean; importedWords?: number };
      if (data.ok) {
        pushToast(`备份恢复成功，已同步 ${data.importedWords ?? 0} 条词库进度`, "success");
      } else {
        pushToast("导入备份失败", "error");
      }
    } catch {
      pushToast("JSON 备份文件格式无效", "error");
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div style={{ maxWidth: 920 }}>
      <header className="page-header">
        <div>
          <div className="page-eyebrow">MODEL & PREFERENCES</div>
          <h1 className="page-title">大模型 API 与学习设置</h1>
          <p className="page-desc">
            支持 DeepSeek、Kimi (Moonshot)、OpenAI 及任意 OpenAI 兼容端点，密钥仅保存在你本地 SQLite 数据库中。
          </p>
        </div>
      </header>

      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {/* Provider Cards */}
        <section className="surface-card" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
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
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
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
                  <div style={{ fontSize: 11.5, color: p.hasKey ? "var(--accent-text)" : "var(--ink-muted)", marginTop: "auto" }}>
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
                API Key {currentProvider.hasKey ? `（已保存：${currentProvider.maskedKey}，留空则保持不变）` : ""}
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
                  {testing ? (
                    <Loader2 size={15} className="spin" />
                  ) : (
                    <PlugZap size={15} />
                  )}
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
                disabled={saving}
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
        <section className="surface-card" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
          <h2 style={{ fontSize: 17, fontWeight: 750 }}>学习目标与语音偏好</h2>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
            <div>
              <label style={{ fontSize: 12.5, fontWeight: 700, display: "block", marginBottom: 6 }}>
                每日背词目标：<span className="mono">{draft.dailyWordGoal}</span> 个
              </label>
              <input
                type="range"
                min={5}
                max={30}
                value={draft.dailyWordGoal}
                style={{ width: "100%", accentColor: "var(--accent)" }}
                onChange={(e) =>
                  setDraft({ ...draft, dailyWordGoal: Number(e.target.value) })
                }
              />
            </div>

            <div>
              <label style={{ fontSize: 12.5, fontWeight: 700, display: "block", marginBottom: 6 }}>
                目标雅思水平
              </label>
              <select
                className="select"
                value={draft.targetBand}
                onChange={(e) => setDraft({ ...draft, targetBand: e.target.value })}
              >
                <option value="Band 6.5">Band 6.5</option>
                <option value="Band 7.0">Band 7.0</option>
                <option value="Band 7.5">Band 7.5</option>
                <option value="Band 8.0">Band 8.0+</option>
              </select>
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
              <input
                type="range"
                min={0.75}
                max={1.25}
                step={0.05}
                value={draft.speechRate}
                style={{ width: "100%", accentColor: "var(--accent)" }}
                onChange={(e) =>
                  setDraft({ ...draft, speechRate: Number(e.target.value) })
                }
              />
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button
              type="button"
              disabled={saving}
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
              导出你的词库进度、自定义文章、难句本与口语记录为 JSON 文件，随时备份。
            </p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <a href="/api/backup" className="btn btn-secondary btn-sm">
              <Download size={14} /> 导出 JSON 备份
            </a>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={14} /> 导入恢复
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              style={{ display: "none" }}
              onChange={(e) => void handleImportBackup(e)}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
