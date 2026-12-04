"use client";

import * as React from "react";
import { cn } from "cn";

export interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /**
   * Optional stagger index (0..6) multiplied by --motion-stagger-step (40ms).
   */
  staggerIndex?: number;
  /**
   * Disable animation explicitly (recommended for above-the-fold / LCP elements).
   */
  disabled?: boolean;
}

/**
 * Progressive-Enhancement Scroll Reveal Island [Ticket T-23]
 * - Renders visible ("data-reveal=visible") on SSR so content displays without JS and never blocks LCP
 * - Only hides & animates elements initially below the viewport when JS is active
 * - One-shot IntersectionObserver (disconnects immediately on first intersection)
 * - Animates transform + opacity only; disabled under prefers-reduced-motion: reduce
 * - Keeps parent Server Components static/ISR by acting as a leaf client wrapper
 */
export function Reveal({
  children,
  className,
  staggerIndex = 0,
  disabled = false,
}: RevealProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el || disabled) {
      if (el) el.setAttribute("data-reveal", "visible");
      return;
    }

    // Respect user reduced-motion preference
    if (
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      el.setAttribute("data-reveal", "visible");
      return;
    }

    // Never hide elements already in or above the viewport (prevents LCP delay / above-fold flicker)
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95) {
      el.setAttribute("data-reveal", "visible");
      return;
    }

    el.setAttribute("data-reveal", "hidden");

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.setAttribute("data-reveal", "visible");
            observer.disconnect();
            break;
          }
        }
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -24px 0px",
      }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, [disabled]);

  const clampedIndex = Math.max(0, Math.min(staggerIndex, 6));
  const style =
    clampedIndex > 0
      ? ({
          "--reveal-delay": `calc(var(--motion-stagger-step) * ${clampedIndex})`,
        } as React.CSSProperties)
      : undefined;

  return (
    <div
      ref={containerRef}
      data-reveal="visible"
      style={style}
      className={cn(className)}
    >
      {children}
    </div>
  );
}
