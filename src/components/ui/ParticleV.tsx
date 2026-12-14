"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

const width = 280;
const height = 200;
const letters = "aebəʃθæɪ";
const clamp = (value: number) => Math.max(0, Math.min(1, value));

// Each strand starts at the fold and fans out toward one of the two tips.
function makeStrands() {
  let seed = 1847;
  function random() {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  }
  return Array.from({ length: 40 }, (_, index) => {
    const right = index >= 20;
    const u = (index % 20) / 19 * 2 - 1;
    const phase = random() * Math.PI * 2;
    const color = right
      ? ["#006d50", "#009e69", "#17c685", "#68e6b3"]
      : ["#093d35", "#08604b", "#15856a", "#46c99d"];
    return Array.from({ length: 49 }, (_, j) => {
      const t = (j + random()) / 49;
      const twist = Math.sin(Math.PI * t);
      const offset = u * (6 + 9 * twist + 5 * t) * Math.cos(3.5 * t + (right ? .15 : -.55));
      const dust = random() < (right && t > .82 ? .35 : .075);
      const drift = dust ? random() ** 2 * 22 : 0;
      const angle = random() * Math.PI * 2;
      const homeX = 138 + (right ? 66 * t - 10 * twist : -52 * t + 5 * twist)
        + offset + Math.cos(angle) * drift + random() - .5;
      const homeY = 155 - (right ? 116 : 94) * t + (right ? -1 : 1) * offset * (.3 + t * .36)
        + Math.sin(angle) * drift + Math.sin(phase + t * 5) * twist * 2;
      const tone = clamp(.42 + u * .31 + Math.sin(t * 6 + phase) * .15 + random() * .19);
      return {
        homeX, homeY, x: homeX, y: homeY, vx: 0, vy: 0,
        t, along: right ? 1 + t : 1 - t, dust,
        phase: phase + j * .13, delay: random() * .22,
        color: color[Math.floor(tone * 3.99)],
        size: .48 + random() * (dust ? .76 : 1.06),
        glyph: random() < .065 ? letters[Math.floor(random() * letters.length)] : "",
      };
    });
  });
}

function light(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, "rgba(64,232,164,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

export function ParticleV({ active, intro, typing }: { active: boolean; intro: boolean; typing: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();
  const played = useRef(false);
  const opening = useRef(intro);

  useEffect(() => {
    const node = canvas.current;
    if (!active || !node) return;
    const ctx = node.getContext("2d");
    if (!ctx) return;
    const ratio = Math.min(devicePixelRatio, 2);
    node.width = width * ratio;
    node.height = height * ratio;
    ctx.scale(ratio, ratio);
    ctx.font = "11px Charis, sans-serif";
    ctx.textAlign = "center";
    ctx.lineCap = "round";
    const strands = makeStrands();
    const still = reduce || typing;
    const duration = played.current || still ? 0 : opening.current ? 1400 : 460;
    const start = performance.now();
    let last = start;
    let frame = 0;
    let px = -500, py = -500, dx = 0, dy = 0;
    let pulse = -Infinity, pulseX = 0, pulseY = 0;
    function move(event: PointerEvent) {
      const rect = (event.currentTarget as HTMLCanvasElement).getBoundingClientRect();
      const x = (event.clientX - rect.left) * width / rect.width;
      const y = (event.clientY - rect.top) * height / rect.height;
      dx = px < 0 ? 0 : x - px;
      dy = py < 0 ? 0 : y - py;
      px = x;
      py = y;
    }
    function burst(event: PointerEvent) {
      move(event);
      pulse = performance.now();
      pulseX = px;
      pulseY = py;
    }
    function leave() { px = py = -500; }

    function draw(now: number) {
      if (!ctx) return;
      const dt = Math.max(.1, Math.min(2, (now - last) / 16.67));
      last = now;
      const elapsed = now - start;
      const progress = duration ? clamp(elapsed / duration) : 1;
      played.current = true;
      const time = still ? 0 : elapsed / 1000;
      const wave = Math.max(0, now - pulse) / 650;
      const sweep = still ? -1 : duration && elapsed < duration + 600
        ? (elapsed - duration * .76) / 340 : (time * .65) % 4 - 1;
      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = progress;
      light(ctx, 154, 98, 98, "#34e89a24");
      light(ctx, 188, 62, 56, "#68efb628");
      if (px > 0) light(ctx, px, py, 42, "#39ecab44");
      if (wave < 1) {
        ctx.strokeStyle = "rgba(18,179,117," + .32 * (1 - wave) + ")";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(pulseX, pulseY, 110 * wave, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (progress < .65) {
        ctx.globalAlpha = 1 - progress / .65;
        light(ctx, 138, 155, 24, "#05d68bcc");
        ctx.fillStyle = "#009969";
        ctx.beginPath();
        ctx.arc(138, 155, 3 + 2 * Math.sin(progress * 9), 0, Math.PI * 2);
        ctx.fill();
      }

      for (const strand of strands) {
        let previousX = 0, previousY = 0;
        for (const p of strand) {
          const phase = clamp((progress - .09 - p.t * .49 - p.delay) / .2);
          if (!phase) continue;
          const spread = (1 - phase) ** 2;
          const ox = p.x - px, oy = p.y - py;
          const distance = Math.max(1, Math.sqrt(ox * ox + oy * oy));
          const near = clamp(1 - distance / 40);
          const force = near * near;
          const rx = p.homeX - pulseX, ry = p.homeY - pulseY;
          const radius = wave < 1 ? Math.max(1, Math.sqrt(rx * rx + ry * ry)) : 1;
          const kick = wave < 1 ? clamp(1 - Math.abs(radius - wave * 150) / 24) * (1 - wave) * 6 : 0;
          const sway = still ? 0 : Math.sin(time * 1.35 + p.phase) * (p.dust ? 2 : .65);
          const ax = (p.homeX - p.x) * .055 + force * (ox / distance * 6 + dx * .16) + kick * rx / radius;
          const ay = (p.homeY - p.y) * .055 + force * (oy / distance * 6 + dy * .16) + kick * ry / radius;
          p.vx = (p.vx + ax * dt) * .79 ** dt;
          p.vy = (p.vy + ay * dt) * .79 ** dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          const x = p.x + (138 - p.homeX) * spread + sway + Math.sin(p.phase) * 28 * spread;
          const y = p.y + (155 - p.homeY) * spread + Math.cos(p.phase) * 25 * spread;
          const shine = Math.max(near, clamp(1 - Math.abs(sweep - p.along) / .17));
          const speed = Math.abs(p.vx) + Math.abs(p.vy);
          ctx.strokeStyle = p.color;
          if (previousX && !p.dust && Math.abs(x - previousX) + Math.abs(y - previousY) < 9) {
            ctx.globalAlpha = .28 * phase;
            ctx.lineWidth = .8;
            ctx.beginPath();
            ctx.moveTo(previousX, previousY);
            ctx.lineTo(x, y);
            ctx.stroke();
          }
          previousX = x;
          previousY = y;
          if (speed > 1.6) {
            ctx.globalAlpha = .32;
            ctx.lineWidth = p.size;
            ctx.beginPath();
            ctx.moveTo(x - p.vx * 2.2, y - p.vy * 2.2);
            ctx.lineTo(x, y);
            ctx.stroke();
          }
          ctx.globalAlpha = phase * (p.dust ? .52 : .94);
          ctx.fillStyle = p.color;
          if (p.glyph && (spread > .08 || Math.abs(p.x - p.homeX) + Math.abs(p.y - p.homeY) > 10)) {
            ctx.fillText(p.glyph, x, y);
          } else {
            ctx.beginPath();
            ctx.arc(x, y, p.size, 0, Math.PI * 2);
            ctx.fill();
            if (shine > .05 && p.size > 1) {
              ctx.globalAlpha = shine * .86 * phase;
              ctx.fillStyle = "#dcfff4";
              ctx.fill();
              if (p.size > 1.46) light(ctx, x, y, 7, "#91ffceaa");
            }
          }
        }
      }
      if (!still) frame = requestAnimationFrame(draw);
    }

    if (!still) {
      node.addEventListener("pointermove", move);
      node.addEventListener("pointerdown", burst);
      node.addEventListener("pointerleave", leave);
      node.addEventListener("pointercancel", leave);
    }
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerdown", burst);
      node.removeEventListener("pointerleave", leave);
      node.removeEventListener("pointercancel", leave);
    };
  }, [active, reduce, typing]);

  return <canvas className="qa-particles" ref={canvas} aria-hidden="true" />;
}
