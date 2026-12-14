"use client";

import { useState } from "react";
import { VerbaAnimatedNumber } from "./VerbaMotion";

type SliderProps = {
  value: number;
  kind: "words" | "speed";
  disabled: boolean;
  onChange: (value: number) => void;
  onInvalidChange: (invalid: boolean) => void;
};

export function VerbaSlider({ value, kind, disabled, onChange, onInvalidChange }: SliderProps) {
  const speed = kind === "speed";
  const label = speed ? "朗读语速" : "每日新词目标";
  const unit = speed ? "×" : "个";
  const [min, max, step] = speed ? [0.75, 1.25, 0.05] : [3, 50, 1];
  const marks = speed ? [0.75, 1, 1.25] : [3, 10, 20, 30, 40, 50];
  const [draft, setDraft] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const format = (n: number) => speed ? n.toFixed(2) : String(n);
  const position = (n: number) => Math.max(0, Math.min(1, (n - min) / (max - min))) * 100 + "%";
  const percent = position(value);
  const valid = (text: string) => {
    const number = Number(text);
    return (speed ? /^\d*\.?\d{1,2}$/ : /^\d+$/).test(text)
      && number >= min && number <= max;
  };
  const invalid = draft !== null && !valid(draft);

  function finish(next: number) {
    setDraft(null);
    onInvalidChange(false);
    if (next !== value) onChange(next);
  }

  return (
    <div className="vb-scale" data-dragging={dragging}>
      <div className="vb-scale-head">
        <strong>{label}</strong>
        {draft === null ? (
          <button type="button" aria-label={"编辑" + label + "，当前 " + format(value) + unit}
            disabled={disabled} onClick={() => setDraft(format(value))}>
            {speed ? format(value) : <VerbaAnimatedNumber value={value} />} {unit}
          </button>
        ) : (
          <input autoFocus aria-label={"输入" + label} aria-invalid={invalid}
            inputMode={speed ? "decimal" : "numeric"} value={draft}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => {
              setDraft(e.target.value);
              onInvalidChange(!valid(e.target.value));
            }}
            onBlur={() => { if (!invalid) finish(Number(draft)); }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              if (e.key === "Escape" || e.key === "Enter") {
                e.preventDefault();
                e.stopPropagation();
                if (e.key === "Escape") finish(value);
                else if (!invalid) finish(Number(draft));
              }
            }}
          />
        )}
      </div>
      <div className="vb-scale-control">
        <input type="range" min={min} max={max} step={speed ? 0.01 : step} value={value}
          aria-label={label} aria-valuetext={format(value) + unit} disabled={disabled}
          onPointerDown={(e) => {
            if (e.button === 0) {
              setDragging(true);
              e.currentTarget.setPointerCapture(e.pointerId);
            }
          }}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          onLostPointerCapture={() => setDragging(false)}
          onBlur={() => setDragging(false)}
          onChange={(e) => {
            const raw = e.target.valueAsNumber;
            const next = speed && dragging ? Math.round(raw * 20) / 20 : raw;
            finish(next);
          }}
        />
        <div className="vb-scale-track" aria-hidden>
          <div className="vb-scale-fill" style={{ width: percent }} />
          {Array.from({ length: Math.round((max - min) / step) + 1 }, (_, i) => {
            const n = Number((min + i * step).toFixed(2));
            return (
              <span key={n} className="vb-scale-notch" style={{ left: position(n) }}
                data-passed={n <= value} data-major={marks.includes(n)}>
                {marks.includes(n) && <span>{format(n)}{speed && "×"}</span>}
              </span>
            );
          })}
          <div className="vb-scale-thumb" style={{ left: percent }}>
            <span>{format(value)}{speed && "×"}</span>
          </div>
        </div>
      </div>
      {invalid && <small role="alert">{speed ? "请输入 0.75 至 1.25，最多两位小数" : "请输入 3 至 50 的整数"}</small>}
    </div>
  );
}
