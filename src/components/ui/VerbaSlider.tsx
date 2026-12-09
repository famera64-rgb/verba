"use client";

import React, { useRef } from "react";

interface VerbaSliderProps {
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  ariaLabel?: string;
}

export function VerbaSlider({
  value,
  min,
  max,
  step = 1,
  onChange,
  ariaLabel,
}: VerbaSliderProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  const updateFromClientX = (clientX: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const raw = min + ratio * (max - min);
    const snapped = Math.round(raw / step) * step;
    const decimals = step < 1 ? String(step).split(".")[1]?.length ?? 2 : 0;
    const clamped = Number(
      Math.max(min, Math.min(max, snapped)).toFixed(decimals)
    );
    onChange(clamped);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.buttons !== 1) return;
    updateFromClientX(e.clientX);
  };

  return (
    <div
      ref={trackRef}
      role="slider"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowUp") {
          e.preventDefault();
          onChange(Math.min(max, Number((value + step).toFixed(2))));
        } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
          e.preventDefault();
          onChange(Math.max(min, Number((value - step).toFixed(2))));
        }
      }}
      style={{
        position: "relative",
        height: 28,
        display: "flex",
        alignItems: "center",
        cursor: "pointer",
        touchAction: "none",
        userSelect: "none",
      }}
    >
      {/* Track background */}
      <div
        style={{
          width: "100%",
          height: 6,
          borderRadius: 999,
          background: "var(--bg-muted)",
          overflow: "hidden",
          position: "relative",
        }}
      >
        {/* Active fill */}
        <div
          style={{
            width: `${pct}%`,
            height: "100%",
            background: "var(--accent)",
            borderRadius: 999,
          }}
        />
      </div>

      {/* Tactile thumb */}
      <div
        style={{
          position: "absolute",
          left: `${pct}%`,
          transform: "translateX(-50%)",
          width: 18,
          height: 18,
          borderRadius: "50%",
          background: "#ffffff",
          border: "2.5px solid var(--accent)",
          boxShadow: "0 2px 6px rgba(16,18,20,0.16)",
          transition: "transform 0.12s ease",
        }}
      />
    </div>
  );
}
