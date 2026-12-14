"use client";
import { useRef, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { SentenceNote } from "@/lib/types";

export type PendingQuestion = {
  question: string;
  answer: string;
  error?: string;
  demo?: boolean;
  uncertain?: boolean;
};
type Result = { note?: SentenceNote; error?: string; code?: string };
export const threadKey = (id: number | null, sentence: string | null) => JSON.stringify([id, sentence]);

async function receive(res: Response, update: (text: string) => void): Promise<Result> {
  if (!res.body || !res.headers.get("content-type")?.includes("application/x-ndjson")) return res.json();
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "",
    text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) throw Error("missing final result");
    buffer += value;
    const lines = buffer.split("\n");
    buffer = lines.pop()!;
    for (const line of lines) {
      const event = JSON.parse(line);
      if (event.result) return event.result;
      if (event.delta) {
        text += event.delta;
        update(text);
      }
    }
  }
}
export function useReadingQuestions(key: string, onComplete: (key: string, note: SentenceNote) => void) {
  const [turns, setTurns] = useState<Record<string, PendingQuestion>>({});
  const busy = useRef(new Set<string>());
  async function send(
    articleId: number,
    sentence: string | null,
    question: string,
    resolve: () => Promise<SentenceNote | null>,
    demo = false,
  ) {
    const target = threadKey(articleId, sentence);
    if (!question || busy.current.has(target)) return;
    busy.current.add(target);
    let current: PendingQuestion = { question, answer: "" };
    let timer = 0;
    const show = () => {
      const snapshot = current;
      setTurns((prev) => ({ ...prev, [target]: snapshot }));
    };
    show();
    try {
      const note = await resolve();
      if (!note && sentence) {
        current = { ...current, error: "请先完成原句解析，再重试提问。" };
        show();
        return;
      }
      const res = await apiFetch("/api/grammar/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/x-ndjson" },
        body: JSON.stringify({ articleId, noteId: note?.id, question, demoMode: demo }),
      });
      const result = await receive(res, (answer) => {
        current = { ...current, answer };
        if (!timer)
          timer = window.setTimeout(() => {
            timer = 0;
            show();
          }, 65);
      });
      if (result.note) {
        onComplete(target, result.note);
        setTurns((prev) => {
          const next = { ...prev };
          delete next[target];
          return next;
        });
      } else {
        current = {
          ...current,
          error: result.error || "回答未完成",
          demo: result.code === "NO_API_KEY",
          uncertain: ["TASK_UNKNOWN", "TASK_EXISTS"].includes(result.code ?? ""),
        };
        show();
      }
    } catch {
      current = { ...current, error: "连接中断，请先查看历史记录确认结果。", uncertain: true };
      show();
    } finally {
      clearTimeout(timer);
      busy.current.delete(target);
    }
  }
  return { pending: turns[key], send };
}
