"use client";
import { useState, useRef, useEffect, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Plus, X, Infinity as Infinite } from "lucide-react";
import type { Kind, StudyPlan } from "@/lib/study";
import { VerbaSegmented } from "./ui/VerbaMotion";
import { VerbaNumberStepper, readQuantity } from "./ui/VerbaNumberStepper";
import { VerbaActionButton } from "./ui/VerbaActionButton";

export type ExtraAction = (
  kind: Kind,
  op: "extra" | "stop" | "free",
  amount: number,
) => Promise<boolean>;
export function ExtraPractice({
  children,
  plan: p,
  extra,
  busy,
  pending,
}: {
  children: ReactNode;
  plan: StudyPlan;
  extra: ExtraAction;
  busy: boolean;
  pending: boolean;
}) {
  const trigger = useRef<HTMLButtonElement>(null),
    reduce = useReducedMotion();
  const panel = useRef<HTMLDivElement>(null),
    [opened, toggle] = useState(false),
    [chosen, choose] = useState<Kind>("learn");
  const [values, setValues] = useState<Partial<Record<Kind, string>>>({});
  const [status, setStatus] = useState<"ready" | "error" | "busy" | "success">(
    "ready",
  );
  const learn = p.learn >= p.base,
    review = p.review >= p.limit && !p.retry.length;
  const canLearn = learn && p.available.learn > 0,
    canReview = review && p.available.review > 0 && p.cap === p.review;
  const kind = chosen;
  const max = p.available[kind],
    raw = values[kind] ?? String(Math.min(10, max)),
    amount = readQuantity(raw, max);
  const activeLearn = learn && (p.free || p.target > p.learn),
    activeReview = p.cap > p.limit && p.cap > p.review;
  const open = opened && (chosen === "learn" ? canLearn : canReview);
  const disabled = busy || status === "busy";
  useEffect(() => {
    if (open) panel.current?.focus({ preventScroll: true });
  }, [open]);
  async function run(k: Kind, op: "extra" | "free" | "stop") {
    if (disabled || (!amount && op === "extra")) return;
    setStatus("busy");
    const ok = await extra(k, op, amount ?? 0).catch(() => false);
    setStatus(ok ? (op === "stop" ? "success" : "ready") : "error");
    if (ok) {
      toggle(false);
      setValues({});
    }
  }
  function close() {
    toggle(false);
    setStatus("ready");
    requestAnimationFrame(() =>
      trigger.current?.focus({ preventScroll: true }),
    );
  }
  const visible =
    canLearn || canReview || activeLearn || activeReview || status === "error";
  return (
    <div className="vb-practice-slot" data-available={visible}>
      <AnimatePresence mode="popLayout" initial={false}>
      {!open ? (
        <motion.div
          key="actions"
          exit={{ opacity: 0, y: reduce ? 0 : -4, pointerEvents: "none" }}
          initial={{ opacity: 0, y: reduce ? 0 : -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.18 }}
        >
          {children}
          {visible && (
            <div className="vb-extra">
              <div className="vb-row">
                {(canLearn || canReview) && (
                  <button
                    type="button"
                    ref={trigger}
                    className={
                      "btn " + (pending ? "btn-secondary" : "btn-accent")
                    }
                    disabled={disabled}
                    onClick={() => {
                      if (!(canLearn && canReview))
                        choose(canLearn ? "learn" : "review");
                      toggle(true);
                      setStatus("ready");
                    }}
                  >
                    <Plus size={16} />
                    继续加练
                  </button>
                )}
                {learn && (activeLearn || p.freshCount > 0) && (
                  <button
                    type="button"
                    className="btn btn-ghost"
                    disabled={disabled}
                    onClick={() => run("learn", activeLearn ? "stop" : "free")}
                  >
                    <Infinite size={16} />
                    {activeLearn
                      ? p.free
                        ? "结束自由学习"
                        : "结束新词加练"
                      : "自由学习"}
                  </button>
                )}
                {activeReview && (
                  <button
                    className="btn btn-ghost"
                    disabled={disabled}
                    onClick={() => run("review", "stop")}
                  >
                    结束复习加练
                  </button>
                )}
              </div>
            </div>
          )}
        </motion.div>
      ) : (
        <motion.div
          key="config"
          exit={{ opacity: 0, y: reduce ? 0 : 4, pointerEvents: "none" }}
          ref={panel}
          tabIndex={-1}
          className="vb-config"
          role="group"
          aria-label="设置加练"
          initial={{ opacity: 0, y: reduce ? 0 : 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.18 }}
          onKeyDown={(e) => {
            if (e.key === "Escape" && !disabled) close();
          }}
        >
          <div className="vb-config-fields">
            <div className="vb-kind">
              {canLearn && canReview ? (
                <VerbaSegmented
                  label="加练类型"
                  options={[
                    { value: "learn", label: "新词加练" },
                    { value: "review", label: "复习加练" },
                  ]}
                  value={kind}
                  disabled={disabled}
                  onChange={(v) => {
                    choose(v);
                    setStatus("ready");
                  }}
                />
              ) : (
                <strong>加练词数</strong>
              )}
            </div>
            <VerbaNumberStepper
              key={kind}
              label="加练词数"
              raw={raw}
              max={max}
              disabled={disabled}
              change={(v) => {
                setValues((prev) => ({ ...prev, [kind]: v }));
                setStatus("ready");
              }}
            />
            <button
              className="vb-close"
              type="button"
              aria-label="收起加练"
              disabled={disabled}
              onClick={close}
            >
              <X size={17} />
            </button>
          </div>
          <div className="vb-confirm">
            <VerbaActionButton
              variant="study"
              disabled={!amount || disabled}
              status={status}
              label={
                status === "error"
                  ? "重新提交"
                  : amount
                    ? "开始加练 " + amount + " 词"
                    : "开始加练"
              }
              onClick={() => run(kind, "extra")}
            />
          </div>
          <span className="vb-cap">
            {!amount && Number(raw) > max ? (
              <button
                type="button"
                onClick={() => setValues({ ...values, [kind]: String(max) })}
              >
                使用 {max} 词
              </button>
            ) : (
              <>
                {kind === "learn" ? "当前词书可追加新词" : "今日可追加复习"} {max}{" "}
                词
              </>
            )}
          </span>
        </motion.div>
      )}

      </AnimatePresence>
      {status === "error" && (
        <p role="alert">未确认保存，请核对最新进度和数量后重试。</p>
      )}
      {status === "success" && <p role="status">已结束，本次学习记录已保留</p>}
    </div>
  );
}
