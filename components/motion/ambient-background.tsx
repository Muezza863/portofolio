"use client";

import { useEffect, useRef } from "react";

interface StarConfig {
  top: string;
  left: string;
  sizePx: number;
  glowPx: number;
  color: string;
  duration: string;
  delay: string;
  depth: number;
  hasFlare?: boolean;
}

// 16 glowing stars with varied colors, sizes, and dynamic pulsing rhythms (Dark Mode)
const DARK_STARS: StarConfig[] = [
  { top: "8%", left: "9%", sizePx: 4, glowPx: 22, color: "#E2C799", duration: "3.2s", delay: "-0.4s", depth: 18, hasFlare: true },
  { top: "14%", left: "27%", sizePx: 2.5, glowPx: 14, color: "#FFFDF7", duration: "4.6s", delay: "-2.1s", depth: 10 },
  { top: "11%", left: "58%", sizePx: 3.5, glowPx: 20, color: "#BAE6FD", duration: "3.8s", delay: "-1.2s", depth: 14 },
  { top: "17%", left: "86%", sizePx: 4.5, glowPx: 28, color: "#F5D08A", duration: "2.9s", delay: "-0.8s", depth: 20, hasFlare: true },
  { top: "28%", left: "16%", sizePx: 3, glowPx: 16, color: "#FDE68A", duration: "5.1s", delay: "-3.4s", depth: 12 },
  { top: "32%", left: "73%", sizePx: 2.5, glowPx: 14, color: "#FFFFFF", duration: "3.5s", delay: "-1.7s", depth: 11 },
  { top: "41%", left: "92%", sizePx: 4, glowPx: 24, color: "#E2C799", duration: "4.2s", delay: "-2.6s", depth: 17, hasFlare: true },
  { top: "46%", left: "6%", sizePx: 3, glowPx: 18, color: "#BAE6FD", duration: "4.9s", delay: "-4.1s", depth: 13 },
  { top: "53%", left: "39%", sizePx: 2.5, glowPx: 14, color: "#FFFDF7", duration: "5.4s", delay: "-0.9s", depth: 9 },
  { top: "59%", left: "81%", sizePx: 3.5, glowPx: 22, color: "#F5D08A", duration: "3.1s", delay: "-2.3s", depth: 16 },
  { top: "67%", left: "19%", sizePx: 4, glowPx: 26, color: "#E2C799", duration: "3.7s", delay: "-1.5s", depth: 19, hasFlare: true },
  { top: "72%", left: "62%", sizePx: 2.5, glowPx: 15, color: "#BAE6FD", duration: "4.4s", delay: "-3.8s", depth: 12 },
  { top: "79%", left: "91%", sizePx: 3, glowPx: 18, color: "#FFFDF7", duration: "2.8s", delay: "-0.6s", depth: 15 },
  { top: "84%", left: "8%", sizePx: 3.5, glowPx: 20, color: "#FDE68A", duration: "4.7s", delay: "-2.9s", depth: 14 },
  { top: "88%", left: "44%", sizePx: 4, glowPx: 24, color: "#E2C799", duration: "3.6s", delay: "-1.1s", depth: 16, hasFlare: true },
  { top: "91%", left: "74%", sizePx: 3, glowPx: 16, color: "#FFFFFF", duration: "5.2s", delay: "-4.4s", depth: 11 },
];

const BEE_COUNT = 20;

interface BeeState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  speed: number;
  scale: number;
}

const INITIAL_BEES: Array<{ xPct: number; yPct: number; phase: number; speed: number; scale: number }> =
  Array.from({ length: BEE_COUNT }, (_, i) => ({
    xPct: ((i * 37 + 13) % 90) + 5,
    yPct: ((i * 53 + 11) % 86) + 7,
    phase: i * 0.75,
    speed: 0.75 + (i % 5) * 0.16,
    scale: 0.85 + (i % 3) * 0.15,
  }));

// 6 ascending circles following the cursor: smallest (8px, star-glowing in dark mode) -> largest (38px, unlit)
const CURSOR_CIRCLES = [
  { sizePx: 8, opacity: 0.95, gradientVar: "var(--cursor-g1)", ease: 0.45 },
  { sizePx: 14, opacity: 0.68, gradientVar: "var(--cursor-g2)", ease: 0.34 },
  { sizePx: 20, opacity: 0.54, gradientVar: "var(--cursor-g3)", ease: 0.27 },
  { sizePx: 26, opacity: 0.42, gradientVar: "var(--cursor-g4)", ease: 0.21 },
  { sizePx: 32, opacity: 0.30, gradientVar: "var(--cursor-g5)", ease: 0.16 },
  { sizePx: 38, opacity: 0.20, gradientVar: "var(--cursor-g6)", ease: 0.12 },
];

/**
 * Ambient Theme-Aware Background & Multi-Circle Gradient Cursor Tracker
 * - Dark Mode: 16 bright glowing stars (2x bloom) with varied colors & dynamic breathing light
 * - Light Mode: 20 flying bees that actively dodge and flee when the cursor approaches
 * - Cursor Tracker: pointer spotlight + 8 theme-aware gradient circles trailing smoothly
 * - Strictly honors prefers-reduced-motion: reduce and never blocks pointer/keyboard interaction
 */
export function AmbientBackground() {
  const starFieldRef = useRef<HTMLDivElement>(null);
  const beeRefs = useRef<Array<HTMLDivElement | null>>([]);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const circleRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) {
      return;
    }

    const finePointer = window.matchMedia("(pointer: fine)");
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let pointerActive = false;
    let isVisible = false;
    let isInteractive = false;
    let rafId = 0;

    // Initialize 8 cursor circle positions
    const trail = CURSOR_CIRCLES.map(() => ({ x: targetX, y: targetY }));

    // Initialize 20 bees physics state inside viewport
    const width = window.innerWidth;
    const height = window.innerHeight;
    const bees: BeeState[] = INITIAL_BEES.map((cfg) => ({
      x: (cfg.xPct / 100) * width,
      y: (cfg.yPct / 100) * height,
      vx: Math.cos(cfg.phase) * cfg.speed,
      vy: Math.sin(cfg.phase) * cfg.speed,
      phase: cfg.phase,
      speed: cfg.speed,
      scale: cfg.scale,
    }));

    function setTrackerVisibility(visible: boolean) {
      isVisible = visible;
      if (spotlightRef.current) {
        spotlightRef.current.style.opacity = visible ? "1" : "0";
      }
      for (let i = 0; i < CURSOR_CIRCLES.length; i++) {
        const el = circleRefs.current[i];
        if (el) {
          el.style.opacity = visible ? String(CURSOR_CIRCLES[i].opacity) : "0";
        }
      }
    }

    function setInteractiveState(active: boolean) {
      if (isInteractive === active) return;
      isInteractive = active;
      for (let i = 0; i < CURSOR_CIRCLES.length; i++) {
        const el = circleRefs.current[i];
        if (!el) continue;
        if (active) {
          el.dataset.active = "true";
        } else {
          delete el.dataset.active;
        }
      }
    }

    function onPointerMove(e: PointerEvent) {
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") {
        return;
      }

      targetX = e.clientX;
      targetY = e.clientY;
      pointerActive = true;

      if (finePointer.matches && !isVisible) {
        for (let i = 0; i < trail.length; i++) {
          trail[i].x = targetX;
          trail[i].y = targetY;
        }
        setTrackerVisibility(true);
      }

      if (spotlightRef.current) {
        spotlightRef.current.style.setProperty("--cursor-x", `${targetX}px`);
        spotlightRef.current.style.setProperty("--cursor-y", `${targetY}px`);
      }

      if (starFieldRef.current) {
        const nx = targetX / window.innerWidth - 0.5;
        const ny = targetY / window.innerHeight - 0.5;
        starFieldRef.current.style.setProperty("--px", nx.toFixed(4));
        starFieldRef.current.style.setProperty("--py", ny.toFixed(4));
      }

      const target = e.target as Element | null;
      const interactiveEl = target?.closest(
        'a, button, [role="button"], input, textarea, select'
      );
      setInteractiveState(Boolean(interactiveEl));
    }

    function onPointerLeave() {
      pointerActive = false;
      setTrackerVisibility(false);
    }

    function tick() {
      // 1. Update Cascading Gradient Circles Cursor Trail
      if (finePointer.matches) {
        const hoverScale = isInteractive ? 1.35 : 1;
        for (let i = 0; i < trail.length; i++) {
          const leader = i === 0 ? { x: targetX, y: targetY } : trail[i - 1];
          const ease = CURSOR_CIRCLES[i].ease;
          trail[i].x += (leader.x - trail[i].x) * ease;
          trail[i].y += (leader.y - trail[i].y) * ease;

          const el = circleRefs.current[i];
          if (el) {
            el.style.transform = `translate3d(${trail[i].x.toFixed(1)}px, ${trail[i].y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${hoverScale})`;
          }
        }
      }

      // 2. Update 20 Flying Bees when Light Mode is active
      if (!document.documentElement.classList.contains("dark")) {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const fleeRadius = 155;

        for (let i = 0; i < bees.length; i++) {
          const b = bees[i];
          b.phase += 0.025 * b.speed;

          b.vx += Math.cos(b.phase) * 0.045;
          b.vy += Math.sin(b.phase * 1.3) * 0.045;

          if (pointerActive) {
            const dx = b.x - targetX;
            const dy = b.y - targetY;
            const distSq = dx * dx + dy * dy;
            if (distSq < fleeRadius * fleeRadius && distSq > 0.01) {
              const dist = Math.sqrt(distSq);
              const strength = ((fleeRadius - dist) / fleeRadius) * 1.65;
              b.vx += (dx / dist) * strength;
              b.vy += (dy / dist) * strength;
            }
          }

          b.vx *= 0.965;
          b.vy *= 0.965;
          const spd = Math.hypot(b.vx, b.vy);
          const maxSpd = 6.2;
          if (spd > maxSpd) {
            b.vx = (b.vx / spd) * maxSpd;
            b.vy = (b.vy / spd) * maxSpd;
          } else if (spd < 0.45) {
            b.vx += Math.cos(b.phase) * 0.2;
            b.vy += Math.sin(b.phase) * 0.2;
          }

          b.x += b.vx;
          b.y += b.vy;

          const pad = 32;
          if (b.x < -pad) b.x = vw + pad;
          else if (b.x > vw + pad) b.x = -pad;
          if (b.y < -pad) b.y = vh + pad;
          else if (b.y > vh + pad) b.y = -pad;

          const el = beeRefs.current[i];
          if (el) {
            const angleDeg = (Math.atan2(b.vy, b.vx) * 180) / Math.PI + 90;
            el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${angleDeg.toFixed(1)}deg) scale(${b.scale})`;
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      {/* 1. Ambient Background Layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      >
        {/* Theme-Aware Pointer Spotlight Glow */}
        <div
          ref={spotlightRef}
          className="cursor-tracker-layer absolute inset-0 opacity-0 transition-opacity duration-300"
          style={{
            background:
              "radial-gradient(560px circle at var(--cursor-x, 50%) var(--cursor-y, 50%), color-mix(in srgb, var(--accent) 20%, transparent), transparent 72%)",
          }}
        />

        {/* DARK MODE: 16 Dynamic Glowing Stars */}
        <div
          ref={starFieldRef}
          className="absolute inset-0 hidden dark:block"
          style={
            {
              "--px": 0,
              "--py": 0,
            } as React.CSSProperties
          }
        >
          {DARK_STARS.map((star, idx) => (
            <div
              key={idx}
              className="absolute transition-transform duration-300 ease-out"
              style={{
                top: star.top,
                left: star.left,
                transform: `translate3d(calc(var(--px) * ${star.depth}px), calc(var(--py) * ${star.depth}px), 0)`,
              }}
            >
              <div
                className="animate-star-twinkle relative flex items-center justify-center rounded-full"
                style={
                  {
                    width: `${star.sizePx}px`,
                    height: `${star.sizePx}px`,
                    backgroundColor: star.color,
                    boxShadow: `0 0 ${star.glowPx * 0.9}px ${star.sizePx}px ${star.color}, 0 0 ${star.glowPx * 2}px ${star.sizePx * 2}px ${star.color}AA, 0 0 ${star.glowPx * 3}px ${star.sizePx * 3}px ${star.color}55`,
                    "--star-duration": star.duration,
                    "--star-delay": star.delay,
                  } as React.CSSProperties
                }
              >
                {star.hasFlare && (
                  <>
                    <span
                      className="absolute h-px w-8 opacity-95"
                      style={{
                        background: `linear-gradient(90deg, transparent, ${star.color}, transparent)`,
                      }}
                    />
                    <span
                      className="absolute h-8 w-px opacity-95"
                      style={{
                        background: `linear-gradient(180deg, transparent, ${star.color}, transparent)`,
                      }}
                    />
                  </>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* LIGHT MODE: 20 Flying Bees that Dodge the Cursor */}
        <div className="absolute inset-0 block dark:hidden">
          {INITIAL_BEES.map((cfg, idx) => (
            <div
              key={idx}
              ref={(el) => {
                beeRefs.current[idx] = el;
              }}
              className="fixed top-0 left-0 will-change-transform"
              style={{
                transform: `translate3d(${cfg.xPct}vw, ${cfg.yPct}vh, 0) translate(-50%, -50%) scale(${cfg.scale})`,
              }}
            >
              <svg
                viewBox="0 0 28 28"
                className="size-6 drop-shadow-[0_1px_1px_rgba(20,18,16,0.2)]"
                fill="none"
              >
                <ellipse
                  cx="9"
                  cy="12"
                  rx="5.5"
                  ry="3.2"
                  transform="rotate(-24 9 12)"
                  fill="#FFFFFF"
                  fillOpacity="0.85"
                  stroke="#575049"
                  strokeWidth="1"
                  className="animate-bee-wing"
                />
                <ellipse
                  cx="19"
                  cy="12"
                  rx="5.5"
                  ry="3.2"
                  transform="rotate(24 19 12)"
                  fill="#FFFFFF"
                  fillOpacity="0.85"
                  stroke="#575049"
                  strokeWidth="1"
                  className="animate-bee-wing"
                />
                <path
                  d="M12.5 7.5L10.5 4.5M15.5 7.5L17.5 4.5"
                  stroke="#141210"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />
                <ellipse cx="14" cy="16" rx="4.6" ry="6.4" fill="#F59E0B" stroke="#141210" strokeWidth="1.3" />
                <path
                  d="M10 14.5H18M9.8 17.5H18.2M11 20.3H17"
                  stroke="#141210"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <circle cx="14" cy="9.5" r="2.6" fill="#141210" />
              </svg>
            </div>
          ))}
        </div>
      </div>

      {/* 2. 6-Circle Theme-Matched Gradient Cursor Tracker (Fine Pointer / Desktop Only) */}
      <div
        aria-hidden="true"
        className="cursor-tracker-layer pointer-events-none fixed inset-0 z-50 hidden overflow-hidden md:block"
      >
        {CURSOR_CIRCLES.map((circle, idx) => (
          <div
            key={idx}
            ref={(el) => {
              circleRefs.current[idx] = el;
            }}
            className="fixed top-0 left-0 rounded-full opacity-0 transition-opacity duration-200 will-change-transform"
            style={{
              width: `${circle.sizePx}px`,
              height: `${circle.sizePx}px`,
              backgroundImage: circle.gradientVar,
              boxShadow: idx === 0 ? "var(--cursor-lead-shadow)" : "none",
              zIndex: CURSOR_CIRCLES.length - idx,
            }}
          />
        ))}
      </div>
    </>
  );
}
