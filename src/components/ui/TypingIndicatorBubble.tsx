"use client";

import React from "react";
import { motion } from "framer-motion";

export interface TypingIndicatorBubbleProps {
  /** Persona display name, e.g. "Anna" */
  name?: string;
  /** Persona avatar URL — anchors visually with the incoming assistant bubble */
  avatarUrl?: string;
  /** Optional status caption next to the fluid dots */
  caption?: string;
}

/**
 * Flagship Verba "AI is typing..." bubble:
 * Frosted glass surface + subtle ambient Electric Vivid Green shimmer +
 * fluid-wave breathing dots + anchored persona header for seamless handoff.
 */
export function TypingIndicatorBubble({
  name,
  avatarUrl,
  caption,
}: TypingIndicatorBubbleProps) {
  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 12, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{
        opacity: 0,
        transition: { duration: 0.08, ease: "easeOut" },
      }}
      transition={{ type: "spring", stiffness: 460, damping: 30 }}
      style={{
        alignSelf: "flex-start",
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        gap: 5,
      }}
    >
      {/* Anchored persona header — matches assistant message header geometry */}
      {(avatarUrl || name) && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          {avatarUrl && (
            <div style={{ position: "relative", width: 26, height: 26 }}>
              <motion.span
                aria-hidden="true"
                animate={{ scale: [1, 1.28, 1], opacity: [0.55, 0, 0.55] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                style={{
                  position: "absolute",
                  inset: -2,
                  borderRadius: 999,
                  border: "1.5px solid var(--accent)",
                  pointerEvents: "none",
                }}
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={avatarUrl}
                alt={name ?? "AI"}
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 999,
                  objectFit: "cover",
                  objectPosition: "center 20%",
                  border: "1px solid var(--border-subtle)",
                  display: "block",
                }}
              />
            </div>
          )}
          {name && (
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: "var(--ink-secondary)",
              }}
            >
              {name}
            </span>
          )}
        </div>
      )}

      {/* Frosted glass typing pill with subtle Electric Vivid Green sheen */}
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          padding: "11px 16px",
          borderRadius: "18px 18px 18px 6px",
          background: "rgba(255, 255, 255, 0.84)",
          backdropFilter: "blur(18px)",
          WebkitBackdropFilter: "blur(18px)",
          border: "1px solid rgba(16, 18, 20, 0.08)",
          boxShadow:
            "0 4px 16px -4px rgba(16, 18, 20, 0.07), inset 0 1px 0 rgba(255, 255, 255, 0.9)",
          color: "var(--ink-secondary)",
          fontSize: 12.5,
          fontWeight: 550,
        }}
      >
        {/* Soft horizontal ambient sheen */}
        <motion.span
          aria-hidden="true"
          animate={{ x: ["-120%", "240%"] }}
          transition={{
            duration: 2.1,
            repeat: Infinity,
            ease: [0.22, 1, 0.36, 1],
            repeatDelay: 0.4,
          }}
          style={{
            position: "absolute",
            inset: 0,
            width: "48%",
            background:
              "linear-gradient(105deg, transparent 0%, rgba(0, 224, 101, 0.14) 50%, transparent 100%)",
            pointerEvents: "none",
          }}
        />

        {/* Three fluid-wave breathing dots */}
        <span
          aria-hidden="true"
          style={{
            position: "relative",
            zIndex: 1,
            display: "inline-flex",
            alignItems: "center",
            gap: 4.5,
            height: 14,
          }}
        >
          {[0, 1, 2].map((idx) => (
            <motion.span
              key={idx}
              animate={{
                y: [0, -4.5, 0],
                opacity: [0.35, 1, 0.35],
                scale: [0.85, 1.15, 0.85],
              }}
              transition={{
                duration: 0.96,
                repeat: Infinity,
                delay: idx * 0.16,
                ease: "easeInOut",
              }}
              style={{
                width: 6,
                height: 6,
                borderRadius: 999,
                background: idx === 1 ? "var(--accent)" : "var(--ink-primary)",
                boxShadow:
                  idx === 1 ? "0 0 8px rgba(0, 224, 101, 0.65)" : "none",
              }}
            />
          ))}
        </span>

        <span style={{ position: "relative", zIndex: 1 }}>
          {caption ?? "正在输入…"}
        </span>
      </div>
    </motion.div>
  );
}
