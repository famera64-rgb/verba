"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { VerbaStatusMark } from "./VerbaMotion";
import { Loader2 } from "lucide-react";

export interface VerbaActionButtonProps {
  /** Primary button label */
  label: string;
  variant?: "obsidian" | "study";
  status?: "ready" | "busy" | "success" | "error";
  /** Key to trigger smooth vertical label transition when mode/context changes */
  labelKey?: string;
  /** Label shown while loading */
  loadingLabel?: string;
  /** Whether the button is in a loading/pending state */
  loading?: boolean;
  /** Whether the button is disabled */
  disabled?: boolean;
  /** Click handler */
  onClick?: () => void;
  /** Button type attribute */
  type?: "button" | "submit" | "reset";
  /** Optional extra styles on the button element */
  style?: React.CSSProperties;
  /** Optional className */
  className?: string;
  /** Enable framer-motion layout position gliding when sibling height changes */
  layoutPosition?: boolean;
  /** Initial entrance animation delay in seconds */
  entranceDelay?: number;
}

const SPRING_TACTILE = {
  type: "spring" as const,
  stiffness: 520,
  damping: 30,
  mass: 0.8,
};

const SPRING_LAYOUT = {
  type: "spring" as const,
  stiffness: 420,
  damping: 32,
};

/**
 * Verba Flagship Primary CTA Button
 * Obsidian (#101214) pill + Electric Vivid Green (#00e065) ambient glow,
 * diagonal glass shimmer on hover, tactile spring press + ripple on tap,
 * and strict interaction isolation when disabled/loading.
 */
export function VerbaActionButton({
  label,
  variant = "obsidian",
  status = "ready",
  labelKey,
  loadingLabel = "正在准备对话…",
  loading = false,
  disabled = false,
  onClick,
  type = "button",
  style,
  className,
  layoutPosition = true,
  entranceDelay = 0.14,
}: VerbaActionButtonProps) {
  const isInactive = disabled || loading;
  const [rippleKey, setRippleKey] = useState(0);

  const handleClick = () => {
    if (isInactive) return;
    setRippleKey((k) => k + 1);
    onClick?.();
  };

  if (variant === "study")
    return (
      <motion.button
        type={type}
        className={"btn btn-accent vb-submit " + (className ?? "")}
        disabled={isInactive || status === "busy"}
        aria-busy={status === "busy"}
        whileTap={{ scale: 0.98 }}
        onClick={onClick}
      >
        <VerbaStatusMark key={status} state={status} />
        {label}
      </motion.button>
    );
  const activeText = loading ? loadingLabel : label;
  const activeKey = loading ? "__loading__" : (labelKey ?? label);

  return (
    <motion.div
      layout={layoutPosition ? "position" : undefined}
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        opacity: { duration: 0.22, delay: entranceDelay, ease: [0.22, 1, 0.36, 1] },
        y: { duration: 0.24, delay: entranceDelay, ease: [0.22, 1, 0.36, 1] },
        scale: { duration: 0.24, delay: entranceDelay, ease: [0.22, 1, 0.36, 1] },
        layout: SPRING_LAYOUT,
      }}
      style={{
        display: "inline-flex",
        position: "relative",
        marginTop: 6,
      }}
    >
      {/* Click pulse ring — expands outward cleanly on tap */}
      <AnimatePresence>
        {rippleKey > 0 && (
          <motion.span
            key={rippleKey}
            aria-hidden="true"
            initial={{ opacity: 0.55, scale: 0.96 }}
            animate={{ opacity: 0, scale: 1.18 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: "absolute",
              inset: -2,
              borderRadius: 999,
              border: "1.5px solid var(--accent)",
              pointerEvents: "none",
              zIndex: 0,
            }}
          />
        )}
      </AnimatePresence>

      <motion.button
        type={type}
        disabled={isInactive}
        onClick={handleClick}
        className={className}
        initial="rest"
        animate="rest"
        whileHover={isInactive ? undefined : "hover"}
        whileTap={isInactive ? undefined : "tap"}
        variants={{
          rest: {
            y: 0,
            scale: 1,
            boxShadow: isInactive
              ? "0 2px 6px rgba(16, 18, 20, 0.06)"
              : "0 8px 22px -4px rgba(16, 18, 20, 0.26), 0 2px 6px rgba(16, 18, 20, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.14)",
          },
          hover: {
            y: -2,
            scale: 1.018,
            boxShadow:
              "0 14px 30px -6px rgba(0, 224, 101, 0.32), 0 6px 16px -4px rgba(16, 18, 20, 0.28), 0 0 0 1px rgba(0, 224, 101, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.24)",
          },
          tap: {
            y: 1,
            scale: 0.965,
            boxShadow:
              "0 3px 10px -2px rgba(0, 224, 101, 0.22), 0 1px 4px rgba(16, 18, 20, 0.2), inset 0 1px 2px rgba(0, 0, 0, 0.25)",
          },
        }}
        transition={SPRING_TACTILE}
        style={{
          position: "relative",
          zIndex: 1,
          overflow: "hidden",
          height: 46,
          padding: "0 28px 0 24px",
          borderRadius: 999,
          border: "1px solid rgba(255, 255, 255, 0.12)",
          background: "linear-gradient(180deg, #1b1e23 0%, #101214 100%)",
          color: "#ffffff",
          fontSize: 14,
          fontWeight: 650,
          letterSpacing: "0.015em",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          cursor: isInactive ? "not-allowed" : "pointer",
          opacity: disabled && !loading ? 0.42 : loading ? 0.88 : 1,
          userSelect: "none",
          WebkitTapHighlightColor: "transparent",
          ...style,
        }}
      >
        {/* Subtle Electric Vivid Green ambient edge glow on hover */}
        {!isInactive && (
          <motion.span
            aria-hidden="true"
            variants={{
              rest: { opacity: 0 },
              hover: { opacity: 1 },
              tap: { opacity: 0.45 },
            }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(120% 100% at 50% 120%, rgba(0, 224, 101, 0.22) 0%, rgba(0, 224, 101, 0) 68%)",
              pointerEvents: "none",
            }}
          />
        )}

        {/* Diagonal glass shimmer sweep on hover */}
        {!isInactive && (
          <motion.span
            aria-hidden="true"
            variants={{
              rest: { x: "-140%", opacity: 0 },
              hover: {
                x: "240%",
                opacity: [0, 0.5, 0],
                transition: { duration: 0.68, ease: [0.22, 1, 0.36, 1] },
              },
              tap: { x: "240%", opacity: 0 },
            }}
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: 0,
              width: "46%",
              background:
                "linear-gradient(108deg, transparent 0%, rgba(255, 255, 255, 0.28) 46%, rgba(0, 224, 101, 0.22) 56%, transparent 100%)",
              pointerEvents: "none",
            }}
          />
        )}

        {/* Leading indicator: breathing Electric Vivid Green dot or spinner */}
        <span
          aria-hidden="true"
          style={{
            position: "relative",
            zIndex: 1,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: 14,
            height: 14,
          }}
        >
          {loading ? (
            <Loader2
              size={14}
              style={{
                color: "var(--accent)",
                animation: "spin 0.9s linear infinite",
              }}
            />
          ) : (
            <motion.span
              animate={
                isInactive
                  ? { scale: 1, opacity: 0.45 }
                  : {
                      scale: [1, 1.24, 1],
                      opacity: [0.85, 1, 0.85],
                    }
              }
              transition={
                isInactive ? { duration: 0.15 } : { duration: 2.2, repeat: Infinity, ease: "easeInOut" }
              }
              style={{
                width: 7,
                height: 7,
                borderRadius: 999,
                background: isInactive ? "var(--ink-muted)" : "var(--accent)",
                boxShadow: isInactive ? "none" : "0 0 8px rgba(0, 224, 101, 0.85)",
              }}
            />
          )}
        </span>

        {/* Animated label swap when mode/count changes */}
        <span
          style={{
            position: "relative",
            zIndex: 1,
            display: "inline-flex",
            alignItems: "center",
            height: 20,
            overflow: "hidden",
          }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={activeKey}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              style={{ display: "inline-block", whiteSpace: "nowrap" }}
            >
              {activeText}
            </motion.span>
          </AnimatePresence>
        </span>

        {/* Trailing arrow — slides right and illuminates Electric Vivid Green on hover */}
        {!loading && (
          <motion.span
            aria-hidden="true"
            variants={{
              rest: { x: 0, color: "rgba(255, 255, 255, 0.72)" },
              hover: { x: 4, color: "#00e065" },
              tap: { x: 2, color: "#00e065" },
            }}
            transition={SPRING_TACTILE}
            style={{
              position: "relative",
              zIndex: 1,
              display: "inline-flex",
              alignItems: "center",
              fontSize: 15,
              lineHeight: 1,
            }}
          >
            →
          </motion.span>
        )}
      </motion.button>
    </motion.div>
  );
}
