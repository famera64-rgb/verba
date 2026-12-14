"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLayoutEffect, useRef, type ComponentPropsWithoutRef } from "react";
import { Search, X } from "lucide-react";

export function VerbaSearch({ placeholder, value, onChange }: {
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const reduce = useReducedMotion();
  const field = useRef<HTMLInputElement>(null);
  return (
    <div className="vb-search">
      <Search size={15} aria-hidden />
      <input
        ref={field}
        className="input"
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      <AnimatePresence initial={false}>
      {value && (
        <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.15 }} type="button" aria-label="清空搜索" data-tip="" onClick={() => {
          onChange("");
          field.current?.focus();
        }}>
          <X size={15} />
        </motion.button>
      )}
      </AnimatePresence>
    </div>
  );
}

export function WelcomeText({ text }: { text: string }) {
  const parts = text.match(/[A-Za-z]+\s*|./gu) ?? [];
  return (
    <span key={text} className="vb-welcome">
      {parts.map((part, index) => (
        <span key={index} style={{ animationDelay: index * 18 + "ms" }}>{part}</span>
      ))}
    </span>
  );
}

export function MessageField(props: ComponentPropsWithoutRef<"textarea">) {
  const field = useRef<HTMLTextAreaElement>(null);
  const last = useRef(0);
  const animation = useRef<Animation | null>(null);
  const reduce = useReducedMotion();

  useLayoutEffect(() => {
    const element = field.current!;
    const previous = animation.current?.playState === "running" ? element.offsetHeight : last.current;
    animation.current?.cancel();
    const height = element.offsetHeight;
    last.current = height;
    if (reduce || !previous || !height || previous === height) return;
    animation.current = element.animate(
      [{ height: previous + "px" }, { height: height + "px" }],
      { duration: 150, easing: "ease-out" },
    );
  }, [props.value, reduce]);

  return <textarea {...props} ref={field} />;
}
