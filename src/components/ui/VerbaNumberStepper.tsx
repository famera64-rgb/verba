"use client";
import { useEffect, useId, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { Minus, Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { VerbaAnimatedNumber } from "./VerbaMotion";

export function readQuantity(raw: string, max: number) {
  if (!/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  return n >= 1 && n <= max ? n : null;
}

export function VerbaNumberStepper({
  label,
  raw,
  max,
  change,
  disabled = false,
  step = 5,
}: {
  label: string;
  raw: string;
  max: number;
  change: (s: string) => void;
  disabled?: boolean;
  step?: number;
}) {
  const id = useId(),
    reduced = useReducedMotion();
  const [editing, edit] = useState(false);
  const before = useRef(raw),
    hold = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [direction, setDirection] = useState(0);
  const pointer = useRef<{ x: number; lastX: number; y: number; start: number; drag: boolean } | null>(
    null,
  );
  const pull = useMotionValue(0),
    x = useSpring(pull, { stiffness: 560, damping: 30 });
  function release() {
    pointer.current = null;
    pull.set(0);
    setDirection(0);
  }
  const value = readQuantity(raw, max);
  const clamp = (n: number) => Math.max(1, Math.min(max, n));
  const current = clamp(Number(raw) || 1);
  const error =
    value !== null || (!raw && editing)
      ? ""
      : !raw
        ? "请输入词数"
        : !/^\d+$/.test(raw)
          ? "请输入整数"
          : Number(raw) < 1
            ? "最少 1 词"
            : "最多 " + max + " 词";
  function stop() {
    clearTimeout(hold.current);
    hold.current = undefined;
  }
  useEffect(() => {
    if (disabled) stop();
    const cancel = () => {
      stop();
      pointer.current = null;
      pull.set(0);
      setDirection(0);
    };
    window.addEventListener("blur", cancel);
    return () => {
      stop();
      window.removeEventListener("blur", cancel);
    };
  }, [disabled, max, pull]);
  function button(sign: number) {
    const bound = value === (sign > 0 ? max : 1);
    return (
      <button
        type="button"
        aria-label={(sign > 0 ? "增加" : "减少") + label}
        disabled={bound || disabled}
        onPointerDown={(e) => {
          if (e.button !== 0 || !e.isPrimary) return;
          e.preventDefault();
          if (document.activeElement instanceof HTMLInputElement) document.activeElement.blur();
          e.currentTarget.setPointerCapture(e.pointerId);
          let n = value ?? current - sign * step;
          const advance = (delay = 90) => {
            n = clamp(n + sign * step);
            change(String(n));
            if (n !== 1 && n !== max) hold.current = setTimeout(() => advance(), delay);
          };
          stop();
          advance(420);
        }}
        onPointerUp={stop}
        onPointerCancel={stop}
        onLostPointerCapture={stop}
        onClick={(e) => {
          if (e.detail === 0) change(String(clamp(current + sign * step)));
        }}
      >
        {sign > 0 ? <Plus size={16} /> : <Minus size={16} />}
      </button>
    );
  }
  return (
    <div className="vb-quantity">
      <div className="vb-stepper" data-error={!!error} data-editing={editing}>
        {button(-1)}
        <div className="vb-center" data-direction={direction}>
          {!editing && (
            <motion.span className="vb-value" aria-hidden style={{ x: reduced ? 0 : x }}>
              {value === null ? raw || "—" : <VerbaAnimatedNumber value={value} />}
            </motion.span>
          )}
          <input
            type="text"
            role="spinbutton"
            aria-label={label}
            aria-valuemin={1}
            aria-valuemax={max}
            aria-valuenow={value ?? undefined}
            aria-invalid={!!error}
            aria-describedby={id}
            inputMode="numeric"
            autoComplete="off"
            disabled={disabled}
            value={raw}
            onFocus={(e) => {
              before.current = raw;
              edit(true);
              e.currentTarget.select();
            }}
            onBlur={() => {
              edit(false);
              if (value !== null && String(value) !== raw && !hold.current) change(String(value));
            }}
            onChange={(e) => {
              const v = e.target.value.trim();
              change(v);
            }}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === "Escape") {
                e.preventDefault();
                e.currentTarget.blur();
                change(before.current);
              }
              if (e.key === "Enter") {
                e.preventDefault();
                if (value !== null) e.currentTarget.blur();
              }
              if (["ArrowUp", "ArrowDown"].includes(e.key)) {
                e.preventDefault();
                change(
                  String(clamp(current + (e.key === "ArrowUp" ? 1 : -1) * (e.shiftKey ? step : 1))),
                );
              }
            }}
            onPointerDown={(e) => {
              if (editing || e.button !== 0 || !e.isPrimary) return;
              e.preventDefault();
              e.currentTarget.setPointerCapture(e.pointerId);
              pointer.current = {
                x: e.clientX,
                lastX: e.clientX,
                y: e.clientY,
                start: current,
                drag: false,
              };
            }}
            onPointerMove={(e) => {
              const p = pointer.current;
              if (!p || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
              const dx = e.clientX - p.x;
              if (!p.drag) {
                if (Math.abs(dx) < 5 || Math.abs(dx) < Math.abs(e.clientY - p.y)) return;
                p.drag = true;
              }
              const delta = e.clientX - p.lastX;
              if (!delta) return;
              p.lastX = e.clientX;
              const dir = Math.sign(delta);
              setDirection(dir);
              const next = p.start + Math.sign(dx) * Math.round(Math.abs(dx) / 8);
              const edge = Math.max(0, dir * (next - clamp(next)));
              pull.set(dir * (Math.min(4, 2 + Math.abs(delta) * 0.2) + 2 * Math.tanh(edge / 4)));
              change(String(clamp(next)));
            }}
            onPointerUp={(e) => {
              const p = pointer.current;
              release();
              if (p && !p.drag) {
                e.currentTarget.focus();
                e.currentTarget.select();
              }
            }}
            onLostPointerCapture={release}
            onPointerCancel={release}
          />
          {!editing && !disabled && (
            <>
              <ChevronLeft aria-hidden className="vb-hint vb-left" size={12} />
              <ChevronRight aria-hidden className="vb-hint vb-right" size={12} />
            </>
          )}
        </div>
        {button(1)}
      </div>
      <span id={id} className="vb-field-note" aria-live="polite">
        {error || "点击输入，左右拖动调整"}
      </span>
    </div>
  );
}
