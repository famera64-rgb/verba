"use client";

import { taskKind } from "./tasks";

let account: number | null = null;
export function accountId(){return account}
export function bindAccount(id: number) {
  account = id;
}

function uploadBackup(path: string, file: File, headers: Headers, progress: (label: string) => void) {
  return new Promise<Response>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", path);
    headers.forEach((value, key) => xhr.setRequestHeader(key, value));
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) progress("上传 " + Math.floor(event.loaded * 100 / event.total) + "%");
    };
    xhr.upload.onload = () => progress(path.includes("preview") ? "校验中…" : "恢复中…");
    xhr.onerror = xhr.onabort = () => reject(new Error("Backup upload interrupted"));
    xhr.onload = () => resolve(new Response(xhr.responseText, {
      status: xhr.status,
      headers: { "X-Verba-Session": xhr.getResponseHeader("X-Verba-Session") ?? "" },
    }));
    xhr.send(file);
  });
}

export async function apiFetch(input: RequestInfo | URL, init?: RequestInit, progress?: (label: string) => void): Promise<Response> {
  const headers = new Headers(init?.headers);
  headers.set("X-Study-Zone", Intl.DateTimeFormat().resolvedOptions().timeZone);
  const method = init?.method?.toUpperCase() ?? (input instanceof Request ? input.method : "GET");
  const path = String(input);
  if (account !== null) headers.set("X-Verba-Account", String(account));
  if (path === "/api/tasks" || path === "/api/dashboard") headers.set("X-Verba-Passive", "1");
  const send = async () => {
    const res = progress && method === "POST" && path.startsWith("/api/backup") && init?.body instanceof File
      ? await uploadBackup(path, init.body, headers, progress)
      : await fetch(input, { ...init, headers });
    if (
      res.status === 401 &&
      account !== null &&
      account !== 0 &&
      res.headers.get("X-Verba-Session") === "changed"
    ) {
      account = null;
      window.location.reload();
    }
    return res;
  };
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
        return await send();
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
    return await send();
  } catch (err) {
    // Study actions carry their own durable token. Other writes cannot be replayed safely.
    if (init?.signal?.aborted || !(method === "GET" || method === "HEAD" || path === "/api/study"))
      throw err;
    await new Promise((resolve) => setTimeout(resolve, 120));
    return send();
  }
}
