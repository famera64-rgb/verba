"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AlertTriangle, Info, LoaderCircle, Trash2 } from "lucide-react";

export interface Confirmation {
  tone: "normal" | "warning" | "danger";
  title: string;
  subject: string;
  detail: string;
  action: string;
  run: (progress: (label: string) => void) => Promise<string>;
  reload?: boolean;
}

// Only deliberately written messages should reach the dialog.
export class ActionError extends Error {}

export function VerbaConfirm({ request, finish }: {
  request: Confirmation;
  finish: (message?: string) => void;
}) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const locked = useRef(false);
  const [progress, setProgress] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const Icon = request.tone === "normal" ? Info : request.tone === "warning" || request.reload ? AlertTriangle : Trash2;

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  function close(message?: string) {
    dialog.current?.close();
    finish(message);
  }

  async function submit() {
    if (locked.current) return;
    locked.current = true;
    setBusy(true);
    setError("");
    try {
      setProgress("");
      const message = await request.run(setProgress);
      close(message);
    } catch (err) {
      locked.current = false;
      setBusy(false);
      setError(err instanceof ActionError ? err.message : "未能确认操作结果，请检查网络并核对数据后重试。");
    }
  }

  return (
    <dialog ref={dialog} className="vb-dialog" data-tone={request.tone}
      aria-labelledby={id} aria-describedby={id + "-detail"}
      onKeyDown={e => e.stopPropagation()}
      onCancel={e => {
        e.preventDefault();
        if (!locked.current) close();
      }}>
      <div className="vb-dialog-icon"><Icon size={22} strokeWidth={1.8} /></div>
      <h2 id={id}>{request.title}</h2>
      <div id={id + "-detail"}>
        <strong>{request.subject}</strong>
        <p>{request.detail}</p>
      </div>
      {error && <p role="alert">{error}</p>}
      <footer aria-busy={busy}>
        <button type="button" disabled={busy} onClick={() => close()}>取消</button>
        <button type="button" disabled={busy} onClick={submit}>
          {busy && <LoaderCircle size={16} className="vb-wait" />}
          {busy ? progress || "处理中…" : error ? "重试" : request.action}
        </button>
      </footer>
    </dialog>
  );
}
