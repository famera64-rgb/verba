"use client";

import React, { useId } from "react";

export interface VerbaLogoProps {
  /** Rendered width/height in pixels */
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * VerbaCube Sculpted Isometric V-Cube Brand Mark
 * Pure architectural geometry: no pasted-on strokes — the sculpted isometric
 * facets themselves form a bold, unmistakable V with true 3D cube depth.
 * - Left facets: deep forest emerald
 * - Right facets: luminous jade emerald
 * - Top facets: crisp frosted mint bevels catching overhead light
 */
export function VerbaLogo({ size = 32, className, style }: VerbaLogoProps) {
  const uid = useId().replace(/:/g, "");
  const leftOuterId = `vc-lo-${uid}`;
  const leftInnerId = `vc-li-${uid}`;
  const rightOuterId = `vc-ro-${uid}`;
  const rightInnerId = `vc-ri-${uid}`;
  const topLeftId = `vc-tl-${uid}`;
  const topRightId = `vc-tr-${uid}`;
  const ridgeId = `vc-rg-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: "block", flexShrink: 0, ...style }}
      aria-label="VerbaCube"
    >
      <defs>
        {/* Left outer wing: deepest forest emerald */}
        <linearGradient id={leftOuterId} x1="6" y1="16" x2="32" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#073328" />
          <stop offset="55%" stopColor="#0d4d3b" />
          <stop offset="100%" stopColor="#13634c" />
        </linearGradient>

        {/* Left inner valley face: slightly lighter forest plane for 3D depth */}
        <linearGradient id={leftInnerId} x1="18" y1="16" x2="32" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#115c46" />
          <stop offset="100%" stopColor="#1a7d5e" />
        </linearGradient>

        {/* Right outer wing: luminous jade emerald */}
        <linearGradient id={rightOuterId} x1="58" y1="16" x2="32" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3ad39b" />
          <stop offset="48%" stopColor="#1aa06f" />
          <stop offset="100%" stopColor="#127553" />
        </linearGradient>

        {/* Right inner valley face: bright translucent emerald plane */}
        <linearGradient id={rightInnerId} x1="46" y1="16" x2="32" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#65e3b4" />
          <stop offset="55%" stopColor="#26b37f" />
          <stop offset="100%" stopColor="#17855e" />
        </linearGradient>

        {/* Top-left isometric bevel */}
        <linearGradient id={topLeftId} x1="6" y1="10" x2="25" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9ce0c1" />
          <stop offset="100%" stopColor="#4eb88e" />
        </linearGradient>

        {/* Top-right isometric bevel (brightest catch-light) */}
        <linearGradient id={topRightId} x1="58" y1="10" x2="39" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#dffaf0" />
          <stop offset="100%" stopColor="#8ce4be" />
        </linearGradient>

        {/* Crisp specular fold highlight */}
        <linearGradient id={ridgeId} x1="32" y1="35" x2="32" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.1" />
        </linearGradient>
      </defs>

      {/* Left Wing: Outer Deep-Emerald Facet */}
      <path
        d="M6 16 L14 20.6 L32 56.5 L24 51.9 Z"
        fill={`url(#${leftOuterId})`}
      />
      {/* Left Wing: Inner Facet */}
      <path
        d="M14 20.6 L24.5 14.6 L32 35.5 L32 56.5 Z"
        fill={`url(#${leftInnerId})`}
      />
      {/* Left Wing: Top Isometric Bevel */}
      <path
        d="M6 16 L16.5 10 L24.5 14.6 L14 20.6 Z"
        fill={`url(#${topLeftId})`}
      />

      {/* Right Wing: Outer Bright-Jade Facet */}
      <path
        d="M58 16 L50 20.6 L32 56.5 L40 51.9 Z"
        fill={`url(#${rightOuterId})`}
      />
      {/* Right Wing: Inner Luminous Facet */}
      <path
        d="M50 20.6 L39.5 14.6 L32 35.5 L32 56.5 Z"
        fill={`url(#${rightInnerId})`}
      />
      {/* Right Wing: Top Isometric Catch-Light Bevel */}
      <path
        d="M58 16 L47.5 10 L39.5 14.6 L50 20.6 Z"
        fill={`url(#${topRightId})`}
      />

      {/* Crisp Central Spatial Fold Highlight */}
      <path
        d="M32 35.5 L32 56.2"
        stroke={`url(#${ridgeId})`}
        strokeWidth="0.9"
        strokeLinecap="round"
      />
    </svg>
  );
}
