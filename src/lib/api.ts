"use client";

import { taskKind } from "./tasks";

export async function apiFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const headers = new Headers(init?.headers);
  headers.set("X-Study-Zone", Intl.DateTimeFormat().resolvedOptions().timeZone);
  const method = init?.method?.toUpperCase() ?? (input instanceof Request ? input.method : "GET");
  const path = String(input);
  if (method === "POST" && typeof init?.body === "string" && path.startsWith("/api/")) {
    const kind = taskKind(
      path,
      path === "/api/qa/history" || path === "/api/wordbooks/ai-test"
        ? (JSON.parse(init.body) ?? {})
        : {},
    );
    if (kind) {
      const id =
        crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
      headers.set("X-Task-Id", id);
      const signal = (phase: string) =>
        window.dispatchEvent(new CustomEvent("verba:task", { detail: { id, kind, phase } }));
      signal("start");
      try {
        return await fetch(input, { ...init, headers });
      } catch (err) {
        if (init.signal?.aborted) throw err;
        return Response.json(
          {
            error: "连接中断，请先核对任务状态和历史记录。",
            code: "TASK_UNKNOWN",
          },
          { status: 503 },
        );
      } finally {
        signal("check");
      }
    }
  }
  try {
    return await fetch(input, { ...init, headers });
  } catch (err) {
    // Study actions carry their own durable token. Other writes cannot be replayed safely.
    if (init?.signal?.aborted || !(method === "GET" || method === "HEAD" || path === "/api/study"))
      throw err;
    await new Promise((resolve) => setTimeout(resolve, 120));
    return fetch(input, { ...init, headers });
  }
}
