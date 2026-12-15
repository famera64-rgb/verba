"use client";
import { useEffect, useState, useCallback } from "react";
import { CheckCircle2, RefreshCw, Sparkles } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useToast } from "./ToastProvider";

type Status = {
  ready: number;
  total: number;
  bytes: number;
  teachers: Record<string, { ready: number; total: number }>;
  busy: boolean;
  failed: number;
};

export function SpeechAdmin() {
  const { pushToast } = useToast();
  const [info, setInfo] = useState<Status>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const check = useCallback(
    async (fill = false) => {
      setLoading(true);
      try {
        const res = await apiFetch("/api/admin/speech", { method: fill ? "POST" : "GET" });
        if (!res.ok) throw Error();
        const next = (await res.json()) as Status;
        setInfo(next);
        setError("");
        if (fill) pushToast("已开始后台补齐缺失的固定音频", "info");
      } catch {
        setError("未能确认音频状态，请重新检查。");
      } finally {
        setLoading(false);
      }
    },
    [pushToast],
  );

  useEffect(() => {
    if ((info && !info.busy) || loading || error) return;
    const timer = setTimeout(() => void check(), info ? 5000 : 0);
    return () => clearTimeout(timer);
  }, [info, loading, error, check]);

  const pct = info && info.total > 0 ? Math.round((info.ready / info.total) * 100) : 0;
  const allReady = !!info && info.ready === info.total && info.total > 0;

  return (
    <div className="adm-section">
      <section className="adm-card">
        <div className="adm-card-head">
          <div>
            <h2>固定口语语音库</h2>
            <p>
              预设场景、跟读示范与常用开场白。仅补齐缺失或损坏的音频文件，不包含任何个人录音。
            </p>
          </div>
          {info && (
            <span className={`tag ${allReady ? "tag-accent" : ""}`}>
              {info.busy ? "后台补齐中…" : allReady ? "全部就绪" : "待补齐"}
            </span>
          )}
        </div>

        {!info && !error ? (
          <div className="shimmer" style={{ height: 140, borderRadius: 12 }} />
        ) : info ? (
          <>
            <div className="adm-service-row">
              <div className="adm-service-top">
                <span className="adm-service-name">
                  {allReady && <CheckCircle2 size={15} color="#087644" />}
                  完整度 {pct}%
                </span>
                <span className="adm-service-meta" role="status">
                  {info.ready} / {info.total} 条 · {(info.bytes / 1048576).toFixed(1)} MB
                </span>
              </div>
              <div className="adm-bar">
                <i style={{ width: `${pct}%` }} />
              </div>
            </div>

            <div className="adm-teacher-grid">
              {Object.entries(info.teachers).map(([name, n]) => (
                <div key={name} className="adm-teacher-chip">
                  <strong>{name}</strong>
                  <span>
                    {n.ready} / {n.total}
                  </span>
                </div>
              ))}
            </div>

            {!!info.failed && !info.busy && info.ready < info.total && (
              <p role="status" style={{ margin: 0, fontSize: 13, color: "var(--ink-secondary)" }}>
                部分音频未能生成（{info.failed} 条），请检查微软语音服务网络后点击补齐重试。
              </p>
            )}
          </>
        ) : null}

        {error && (
          <p role="alert" style={{ margin: 0, fontSize: 13, color: "#be3e38" }}>
            {error}
          </p>
        )}

        <div className="adm-actions-foot">
          <span className="adm-field-hint">预生成固定音频可让情景跟读达到毫秒级起播体验。</span>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={loading}
              onClick={() => void check(false)}
            >
              <RefreshCw size={14} />
              检查完整性
            </button>
            <button
              type="button"
              className="btn btn-accent"
              disabled={loading || info?.busy || allReady}
              onClick={() => void check(true)}
            >
              <Sparkles size={14} />
              {info?.busy ? "补齐中…" : "补齐缺失音频"}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
