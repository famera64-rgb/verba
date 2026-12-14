"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

// Measure the natural rows, so a reversal can continue from the current animated height.
export function WordList({ id, children }: { id?: string; children: ReactNode }) {
  const inner = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const content = inner.current!;
    const box = content.parentElement!;
    const resize = () => {
      if (content.offsetWidth) box.style.height = content.offsetHeight + "px";
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="vb-word-height" id={id}>
      <div className="vb-word-list" ref={inner}>{children}</div>
    </div>
  );
}
