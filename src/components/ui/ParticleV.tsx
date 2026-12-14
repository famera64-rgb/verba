"use client";

import { VerbaLogo } from "./VerbaLogo";

/**
 * Static V-Cube Brand Mark preview on AI Q&A welcome canvas.
 * (Animation will be layered on once the static geometry is approved.)
 */
export function ParticleV({ active }: { active: boolean; intro: boolean; typing: boolean }) {
  if (!active) return null;

  return (
    <div
      className="qa-particles"
      aria-hidden="true"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <VerbaLogo size={88} />
    </div>
  );
}
