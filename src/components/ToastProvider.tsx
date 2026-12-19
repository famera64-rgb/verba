"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertCircle, Info, LoaderCircle, X } from "lucide-react";
import { VerbaConfirm, type Confirmation } from "./ui/VerbaConfirm";

export type ToastKind = "success" | "error" | "info";
type Action = { taskId?: string; label: string; onClick: () => void };
type Toast = {
  id: number;
  kind: ToastKind | "loading";
  message: string;
  action?: Action;
  count: number;
};
interface Feedback {
  pushToast: (message: string, kind?: ToastKind, action?: Action) => void;
  startToast: (message: string) => (result: string, kind: ToastKind) => void;
  confirmAction: (request: Confirmation) => void;
}
const ToastContext = createContext<Feedback | null>(null);
export function useToast() {
  const feedback = useContext(ToastContext);
  if (!feedback) throw new Error("ToastProvider missing");
  return feedback;
}

const restoreKey = "verba.restore.success";
function ToastRow({ item, dismiss }: { item: Toast; dismiss: (id: number) => void }) {
  const { id, kind, action, message, count } = item;
  const reduce = useReducedMotion();
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const loading = kind === "loading";
  useEffect(() => {
    if (loading || hover || focus || (kind === "error" && action) || (kind === "success" && action && !action.taskId)) return;
    const timer = window.setTimeout(() => dismiss(id), action || kind === "error" ? 7000 : 3400);
    return () => window.clearTimeout(timer);
  }, [id, loading, kind, hover, focus, count, action, dismiss]);

  return (
    <motion.div layout={!reduce} className="toast-item" data-kind={kind}
      initial={reduce ? false : { opacity: 0, y: -8, x: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
      exit={{ opacity: 0, y: reduce ? 0 : -6, transition: { duration: reduce ? 0 : 0.14 } }}
      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 460, damping: 34 }}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}>
      <span key={kind} aria-hidden="true" className="vb-mark">
        {loading ? <LoaderCircle size={18} className="vb-wait" /> :
          kind === "success" ? <svg width="19" height="19" viewBox="0 0 20 20" fill="none">
            <circle cx="10" cy="10" r="9" fill="currentColor" />
            <motion.path d="m5.8 10 2.8 2.9 5.7-6" stroke="var(--ink-primary)" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: reduce ? 1 : 0 }}
              animate={{ pathLength: 1 }} transition={{ duration: reduce ? 0 : 0.24 }} />
          </svg> : kind === "error" ? <AlertCircle size={18} /> : <Info size={18} />}
      </span>
      <span className="vb-toast-copy">{message}{count > 1 && <small> ×{count}</small>}</span>
      {action && <button type="button" onClick={() => { dismiss(id); action.onClick(); }}>{action.label}</button>}
      {!loading && <button type="button" aria-label="关闭通知" onClick={() => dismiss(id)}><X size={16} /></button>}
    </motion.div>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [request, setRequest] = useState<Confirmation | null>(null);
  const seq = useRef(0);
  const dismiss = useCallback((id: number) => setToasts(prev => prev.filter(t => t.id !== id)), []);
  const pushToast = useCallback<Feedback["pushToast"]>((message, kind = "info", action) => {
    const id = ++seq.current;
    setToasts(prev => {
      const match = prev.find(t => t.kind === kind && t.message === message && t.action?.label === action?.label && t.action?.taskId === action?.taskId);
      return match ? prev.map(t => t === match ? { ...t, count: t.count + 1, action } : t)
        : [...prev, { id, message, kind, action, count: 1 }];
    });
  }, []);
  useEffect(()=>{
    const failed=()=>pushToast("语音暂时无法播放，请再次点击朗读。","error");
    window.addEventListener("verba:speech-failed",failed);
    return ()=>window.removeEventListener("verba:speech-failed",failed);
  },[pushToast]);
  const startToast = useCallback<Feedback["startToast"]>((message) => {
    const id = ++seq.current;
    let shown = false;
    const timer = window.setTimeout(() => {
      shown = true;
      setToasts(prev => [...prev, { id, message, kind: "loading", count: 1 }]);
    }, 200);
    return (result, kind) => {
      window.clearTimeout(timer);
      if (!shown) pushToast(result, kind);
      else setToasts(prev => prev.map(t => t.id === id ? { ...t, message: result, kind } : t));
    };
  }, [pushToast]);
  const confirmAction = useCallback((next: Confirmation) => setRequest(prev => prev ?? next), []);

  useEffect(() => {
    try {
      const message = sessionStorage.getItem(restoreKey);
      sessionStorage.removeItem(restoreKey);
      if (message) pushToast(message, "success");
    } catch { /* Storage may be unavailable in private browsing. */ }
  }, [pushToast]);

  function finish(message?: string) {
    setRequest(null);
    if (!message) return;
    if (request?.reload) {
      try {
        sessionStorage.setItem(restoreKey, message);
      } catch {
        pushToast(message + "，请刷新页面查看。", "success", { label: "刷新", onClick: () => window.location.reload() });
        return;
      }
      window.location.reload();
    } else pushToast(message, "success");
  }

  return (
    <ToastContext.Provider value={{ pushToast, startToast, confirmAction }}>
      {children}
      <div className="toast-stack" aria-live="polite">
        <AnimatePresence initial={false}>
          {toasts.slice(-3).map(t => <ToastRow key={t.id} item={t} dismiss={dismiss} />)}
        </AnimatePresence>
      </div>
      {request && <VerbaConfirm request={request} finish={finish} />}
    </ToastContext.Provider>
  );
}
