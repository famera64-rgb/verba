"use client";
import { useId, useState, useRef, useEffect, type ReactNode } from "react";
import {
  motion,
  useReducedMotion,
  AnimatePresence,
  useMotionValue,
  useMotionTemplate,
} from "framer-motion";

export function VerbaAnimatedNumber({ value }: { value: number }) {
  const reduced = useReducedMotion();
  const [prev, setPrev] = useState(value);
  const [dir, setDir] = useState(1);
  if (prev !== value) {
    setPrev(value);
    setDir(Math.sign(value - prev));
  }
  if (reduced) return <span>{value}</span>;
  const digits = String(value).split("");
  return (
    <span className="vb-digits" role="img" aria-label={String(value)}>
      {digits.map((n, i) => (
        <span key={digits.length - i} aria-hidden>
          <AnimatePresence custom={dir} initial={false} mode="popLayout">
            <motion.span
              key={n}
              initial={{ y: dir * 7, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              variants={{ leave: (direction: number) => ({ y: -direction * 7, opacity: 0 }) }}
              exit="leave"
              transition={{ duration: 0.16, ease: "easeOut" }}
            >
              {n}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}

export const segmentSpring = { type: "spring", stiffness: 540, damping: 34, mass: 0.65 } as const;

export function VerbaSegmented<T extends string>({
  label,
  options,
  value,
  onChange,
  disabled = false,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
}) {
  const uid = useId(),
    reduce = useReducedMotion();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  return (
    <div role="radiogroup" aria-label={label} className="vb-segment">
      {options.map((o, i) => (
        <button
          type="button"
          key={o.value}
          role="radio"
          ref={(el) => {
            refs.current[i] = el;
          }}
          aria-checked={value === o.value}
          tabIndex={value === o.value ? 0 : -1}
          disabled={disabled}
          onClick={() => {
            if (o.value !== value) onChange(o.value);
          }}
          onKeyDown={(e) => {
            if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "Home", "End"].includes(e.key))
              return;
            e.preventDefault();
            e.stopPropagation();
            const n = options.length,
              j =
                e.key === "Home"
                  ? 0
                  : e.key === "End"
                    ? n - 1
                    : (i + (/Right|Down/.test(e.key) ? 1 : -1) + n) % n;
            refs.current[j]?.focus();
            if (j !== i) onChange(options[j].value);
          }}
        >
          {value === o.value && (
            <motion.span
              className="vb-segment-thumb"
              layoutId={reduce ? undefined : uid}
              initial={false}
              transition={segmentSpring}
            >
              <span />
            </motion.span>
          )}
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function VerbaActionRegion({
  children,
  disabled,
  onClick,
}: {
  children: ReactNode;
  disabled: boolean;
  onClick: () => void;
}) {
  const x = useMotionValue(0),
    y = useMotionValue(0),
    reduce = useReducedMotion();
  const background = useMotionTemplate`radial-gradient(210px circle at ${x}px ${y}px,rgba(0,224,101,.045),transparent)`;
  return (
    <motion.button
      type="button"
      className="vb-region"
      disabled={disabled}
      onClick={onClick}
      whileTap={reduce || disabled ? undefined : { scale: 0.992 }}
      transition={{ type: "spring", stiffness: 560, damping: 32 }}
      onPointerMove={(e) => {
        if (disabled || reduce || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set(e.clientX - r.left);
        y.set(e.clientY - r.top);
      }}
    >
      {!reduce && <motion.span className="vb-light" aria-hidden style={{ background }} />}
      {children}
    </motion.button>
  );
}

export function VerbaStatusMark({ state }: { state: "ready" | "busy" | "success" | "error" }) {
  const [visible, set] = useState(false);
  useEffect(() => {
    if (state !== "busy") return;
    const timer = setTimeout(() => set(true), 200);
    return () => clearTimeout(timer);
  }, [state]);
  const loading = state === "busy" && visible;
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      width="18"
      height="18"
      stroke="currentColor"
      strokeWidth={2}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <motion.circle
        cx="12"
        cy="12"
        r="9"
        className={loading ? "vb-spin" : ""}
        animate={{ pathLength: loading ? 0.7 : 1, opacity: state === "success" ? 0 : 1 }}
        transition={{ duration: 0.17 }}
      />
      <motion.path
        initial={state === "success" ? { pathLength: 0 } : false}
        animate={{
          pathLength: 1,
          d:
            state === "success"
              ? "M4 12 L10 18 L20 6"
              : state === "error"
                ? "M12 8 L12 12 L12 15"
                : "M10 8 L15 12 L10 16",
          opacity: loading ? 0 : 1,
        }}
        transition={{ duration: 0.18 }}
      />
    </svg>
  );
}
