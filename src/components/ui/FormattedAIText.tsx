"use client";

import React from "react";

interface FormattedAITextProps {
  text: string;
  className?: string;
  style?: React.CSSProperties;
}

function renderInline(line: string): React.ReactNode[] {
  // Parse **bold** and `code/phrase` inline tokens cleanly
  const tokens = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith("**") && tok.endsWith("**") && tok.length > 4) {
      return (
        <strong key={i} style={{ fontWeight: 750, color: "var(--ink-primary)" }}>
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith("`") && tok.endsWith("`") && tok.length > 2) {
      return (
        <span
          key={i}
          style={{
            padding: "1px 6px",
            borderRadius: 6,
            background: "var(--accent-soft)",
            color: "var(--accent-text)",
            fontWeight: 650,
            fontSize: "0.94em",
          }}
        >
          {tok.slice(1, -1)}
        </span>
      );
    }
    return <React.Fragment key={i}>{tok}</React.Fragment>;
  });
}

export function FormattedAIText({ text, className, style }: FormattedAITextProps) {
  const lines = text.split(/\r?\n/);

  return (
    <div
      className={className}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 6,
        lineHeight: 1.65,
        ...style,
      }}
    >
      {lines.map((rawLine, idx) => {
        const trimmed = rawLine.trim();
        if (!trimmed) return <div key={idx} style={{ height: 4 }} />;

        // Headings (### / ##)
        const headingMatch = trimmed.match(/^#{1,3}\s+(.*)$/);
        if (headingMatch) {
          return (
            <div
              key={idx}
              style={{
                fontWeight: 800,
                fontSize: "1.02em",
                color: "var(--ink-primary)",
                marginTop: idx > 0 ? 4 : 0,
              }}
            >
              {renderInline(headingMatch[1])}
            </div>
          );
        }

        // Unordered list items (- or *)
        const bulletMatch = trimmed.match(/^[-*•]\s+(.*)$/);
        if (bulletMatch) {
          return (
            <div key={idx} style={{ display: "flex", gap: 8, paddingLeft: 4 }}>
              <span style={{ color: "var(--accent-text)", fontWeight: 800, flexShrink: 0 }}>•</span>
              <span style={{ flex: 1 }}>{renderInline(bulletMatch[1])}</span>
            </div>
          );
        }

        // Ordered list items (1. 2. ...)
        const numMatch = trimmed.match(/^(\d+\.)\s+(.*)$/);
        if (numMatch) {
          return (
            <div key={idx} style={{ display: "flex", gap: 7, paddingLeft: 2 }}>
              <span className="mono" style={{ color: "var(--ink-muted)", fontWeight: 700, flexShrink: 0 }}>
                {numMatch[1]}
              </span>
              <span style={{ flex: 1 }}>{renderInline(numMatch[2])}</span>
            </div>
          );
        }

        return <p key={idx} style={{ margin: 0 }}>{renderInline(trimmed)}</p>;
      })}
    </div>
  );
}
