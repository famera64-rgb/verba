"use client";

import { useRef, type ComponentPropsWithoutRef, type PointerEvent } from "react";

type ToggleProps = Omit<ComponentPropsWithoutRef<"input">, "type" | "role"> & {
  variant?: "check" | "switch";
};

export function VerbaToggle({ variant = "check", className = "", ...props }: ToggleProps) {
  const start = useRef<number | null>(null);
  const skipClick = useRef(false);
  if (variant === "check") {
    return <input type="checkbox" className={"vb-toggle vb-toggle-check " + className} {...props} />;
  }

  function drag(event: PointerEvent<HTMLInputElement>) {
    const field = event.currentTarget;
    if (start.current === null || !field.hasPointerCapture(event.pointerId)) return;
    const delta = event.clientX - start.current;
    if (Math.abs(delta) < 4 && !field.hasAttribute("data-dragging")) return;
    const x = Math.min(16, Math.max(0, (field.checked ? 16 : 0) + delta));
    field.dataset.dragging = String(x);
    field.style.setProperty("--travel", x + "px");
  }

  function release(field: HTMLInputElement) {
    start.current = null;
    delete field.dataset.dragging;
    field.style.removeProperty("--travel");
  }

  return (
    <input
      {...props}
      type="checkbox"
      role="switch"
      className={"vb-toggle vb-toggle-switch " + className}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0 || e.currentTarget.disabled) return;
        skipClick.current = false;
        start.current = e.clientX;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={drag}
      onPointerUp={(e) => {
        if (!e.isPrimary) return;
        const field = e.currentTarget;
        const position = field.dataset.dragging;
        release(field);
        if (position === undefined) return;
        if ((Number(position) >= 8) !== field.checked) field.click();
        skipClick.current = true;
      }}
      onLostPointerCapture={(e) => release(e.currentTarget)}
      onClickCapture={(e) => {
        if (skipClick.current && e.detail > 0) {
          e.preventDefault();
          e.stopPropagation();
        }
        skipClick.current = false;
      }}
    />
  );
}
