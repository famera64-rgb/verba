"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";

export interface VerbaSelectOption {
  value: string;
  label: string;
  sublabel?: string;
}

interface VerbaSelectProps {
  disabled?: boolean;
  value: string;
  options: VerbaSelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  width?: number | string;
  minWidth?: number | string;
  align?: "left" | "right";
  size?: "sm" | "md";
}

export function VerbaSelect({
  disabled = false,
  value,
  options,
  onChange,
  placeholder = "请选择",
  ariaLabel,
  width,
  minWidth = 128,
  align = "left",
  size = "md",
}: VerbaSelectProps) {
  const [open, setOpen] = useState(false);
  const [hoveredValue, setHoveredValue] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const onMouseDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const padding = size === "sm" ? "6px 10px" : "8px 12px";
  const fontSize = size === "sm" ? 13 : 13.5;

  return (
    <div
      ref={containerRef}
      style={{
        position: "relative",
        display: "inline-block",
        width: width ?? "auto",
        minWidth,
      }}
    >
      <motion.button
        whileTap={{ scale: 0.985 }}
        type="button"
        aria-label={ariaLabel}
        disabled={disabled}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        style={{
          width: "100%",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          padding,
          borderRadius: 10,
          background: "var(--bg-surface)",
          border: open
            ? "1px solid var(--accent)"
            : "1px solid var(--border-default)",
          boxShadow: open ? "0 0 0 3px var(--accent-soft)" : "var(--shadow-xs)",
          fontSize,
          fontWeight: 600,
          color: selected ? "var(--ink-primary)" : "var(--ink-muted)",
          transition: "border-color 0.16s, box-shadow 0.16s",
        }}
      >
        <span
          style={{
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          size={14}
          style={{
            flexShrink: 0,
            color: "var(--ink-muted)",
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            onMouseLeave={() => setHoveredValue(null)}
            style={{
              position: "absolute",
              top: "calc(100% + 6px)",
              [align]: 0,
              minWidth: "100%",
              maxWidth: 320,
              maxHeight: 280,
              overflowY: "auto",
              padding: 5,
              borderRadius: 13,
              background: "rgba(255, 255, 255, 0.97)",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
              border: "1px solid var(--border-default)",
              boxShadow: "var(--shadow-lg)",
              zIndex: 90,
            }}
          >
            {options.map((opt, idx) => {
              const isSelected = opt.value === value;
              const isHovered = hoveredValue === opt.value;
              return (
                <motion.button
                  key={opt.value}
                  disabled={disabled}
                  type="button"
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.16,
                    delay: Math.min(idx * 0.022, 0.16),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  onMouseEnter={() => setHoveredValue(opt.value)}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  style={{
                    position: "relative",
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                    padding: "8px 10px",
                    borderRadius: 9,
                    textAlign: "left",
                    fontSize: 13,
                    fontWeight: isSelected ? 700 : 550,
                    color: isSelected || isHovered ? "var(--ink-primary)" : "var(--ink-secondary)",
                    background: isSelected ? "var(--accent-soft)" : "transparent",
                    transition: "color 0.14s ease",
                  }}
                >
                  {isHovered && !isSelected && (
                    <motion.span
                      layoutId="verba-select-hover-pill"
                      transition={{ type: "spring", stiffness: 520, damping: 36 }}
                      style={{
                        position: "absolute",
                        inset: 0,
                        borderRadius: 9,
                        background: "rgba(15, 23, 42, 0.06)",
                        zIndex: 0,
                      }}
                    />
                  )}
                  <div style={{ minWidth: 0, flex: 1, position: "relative", zIndex: 1 }}>
                    <div
                      style={{
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {opt.label}
                    </div>
                    {opt.sublabel && (
                      <div style={{ fontSize: 11, color: "var(--ink-muted)", marginTop: 1 }}>
                        {opt.sublabel}
                      </div>
                    )}
                  </div>
                  {isSelected && (
                    <Check size={14} style={{ color: "var(--accent-text)", flexShrink: 0, position: "relative", zIndex: 1 }} />
                  )}
                </motion.button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
