"use client";
import { useState } from "react";
import { apiFetch } from "@/lib/api";
import type { SpeakingSession, SpeakingMessage } from "@/lib/types";
type Report = {
  summary: string;
  tips: { original: string; better: string; why: string }[];
  used: string[];
};
function parse(raw?: string | null): Report | null {
  try {
    const d = JSON.parse(raw || "null");
    if (
      typeof d?.summary === "string" &&
      Array.isArray(d.used) &&
      Array.isArray(d.tips) &&
      d.tips.every((t: Report["tips"][number]) =>
        [t.original, t.better, t.why].every((x) => typeof x === "string"),
      )
    )
      return d;
  } catch {}
  return null;
}
export function SpeakingReview({
  session,
  messages,
  back,
  exit,
}: {
  session: SpeakingSession;
  messages: SpeakingMessage[];
  back: () => void;
  exit: () => void;
}) {
  const [report, set] = useState(() => parse(session.review));
  const [busy, lock] = useState(false);
  const [error, note] = useState("");
  const mine = messages.filter((m) => m.role === "user");
  async function generate() {
    lock(true);
    try {
      const r = await apiFetch("/api/speaking/review", {
        method: "POST",
        body: JSON.stringify({ id: session.id }),
      });
      const d = await r.json();
      if (!r.ok) return note(d.error);
      set(parse(d.review));
      note("");
    } catch {
      note("网络异常，请重试");
    } finally {
      lock(false);
    }
  }
  return (
    <div className="live-review">
      <main>
        <button className="btn btn-ghost" onClick={back}>
          ← 返回对话
        </button>
        <h1>练习复盘</h1>
        <p>{session.title}</p>
        <h2>
          {mine.length} 次表达　·　
          {mine.reduce((n, m) => n + (m.content.match(/[a-z]+(?:'[a-z]+)?/gi)?.length || 0), 0)} 个英文词
        </h2>
        {report ? (
          <>
            <p>{report.summary}</p>
            {report.tips.length > 0 && <h3>语法与地道表达</h3>}
            {report.tips.map((t, i) => (
              <section key={i}>
                <div>{t.original}</div>
                <strong>{t.better}</strong>
                <p>{t.why}</p>
              </section>
            ))}
          </>
        ) : (
          <button className="btn btn-dark" disabled={!mine.length || busy} onClick={generate}>
            {busy ? "正在分析…" : "生成学习建议 · 使用文字模型"}
          </button>
        )}
        <p role="status">{error}</p>
        {!!session.targetWords.length && (
          <>
            <h3>词汇激活</h3>
            {session.targetWords.map((w) => (
              <div key={w}>
                {w}　{!report ? "待分析" : report.used.includes(w) ? "已正确使用" : "待练习"}
              </div>
            ))}
          </>
        )}
        <h3>完整对话</h3>
        {messages.map((m) => (
          <section key={m.id}>
            <small>{m.role === "user" ? "我" : "外教"}</small>
            <div>{m.content}</div>
            {m.replyZh && <p>{m.replyZh}</p>}
          </section>
        ))}
        <button className="btn btn-dark" onClick={exit}>
          新建练习
        </button>
      </main>
    </div>
  );
}
