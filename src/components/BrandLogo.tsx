"use client";

import { useState } from "react";
import styles from "./BrandLogo.module.css";

// Original straight-cut wordmark coordinates. Only the V is scaled.
const letters = [
  { x: 88, d: "M69 12 L61 27.5 H37 Q21 27.5 18 43 H56 L48.5 57.5 H18 Q21 73.5 38 73.5 H69 L61 89 H37 C-12 89 -12 12 37 12 Z" },
  { x: 164, d: "M0 12 H39 C72 12 76 52 50 62 H29 L36.5 47 H39 C54 47 54 27.5 39 27.5 H17 V89 H0 Z M29 67 H49 L65 89 H45 Z" },
  { x: 237, d: "M0 12 H37 C65 12 69 37 55 48 C75 58 65 89 40 89 H0 Z M17 27 V74 H38 C53 74 53 57 38 57 H22 L29.5 42.5 H36 C50 42.5 50 27 36 27 Z" },
  { x: 302, d: "M0 89 L29.5 21 Q33.5 12 42 12 Q50.5 12 54.5 21 L84 89 H64 L42 36 L20 89 Z M37.5 60 H46.5 L52 73 H32 Z" },
];

export default function BrandLogo({ compact = false }: { compact?: boolean }) {
  const [entering, setEntering] = useState(true);

  return (
    <span className={styles.logo} data-entering={entering}>
      <svg
        role="img"
        aria-label="Verba"
        width={compact ? 111 : 140}
        viewBox="0 0 406 100"
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget) setEntering(false);
        }}
      >
        <g transform="translate(0 -6) scale(1.12)">
          <path className={styles.trace} pathLength="1" d="M3 12 C15 12 25 15 33 21 L58 89 H45 Z M47.470588 40 C59 25 74 15 93 12 L60.705882 76 Z" />
          <image className={styles.glass} href="/brand/glass-v.svg" width="96" height="100" />
        </g>
        <g transform="translate(17 0)" className={styles.letters} fillRule="evenodd">
          {letters.map(({ x, d }) => (
            <path key={x} transform={`translate(${x} 0)`} d={d} pathLength="1" />
          ))}
        </g>
      </svg>
    </span>
  );
}
