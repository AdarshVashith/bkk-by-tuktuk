"use client";

import type { ReactNode } from "react";
import { useEffect, useRef } from "react";

interface TornPaperRevealProps {
  children: ReactNode;
  background: ReactNode;
  fillColor?: string;
}

export function TornPaperReveal({
  children,
  background,
  fillColor = "#f9ebd2",
}: TornPaperRevealProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion) {
      el.style.setProperty("--tear-progress", "1");
      return;
    }

    const computeTarget = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      // 0 when section top enters bottom of viewport, 1 when it reaches upper third
      const raw = (vh - rect.top) / (vh * 0.72);
      return Math.max(0, Math.min(1, raw));
    };

    let rafId = 0;
    let current = computeTarget();
    let target = current;
    el.style.setProperty("--tear-progress", current.toFixed(4));

    const tick = () => {
      const diff = target - current;
      if (Math.abs(diff) < 0.0008) {
        current = target;
        el.style.setProperty("--tear-progress", current.toFixed(4));
        rafId = 0;
        return;
      }

      current += diff * 0.16;
      el.style.setProperty("--tear-progress", current.toFixed(4));
      rafId = window.requestAnimationFrame(tick);
    };

    const onScroll = () => {
      target = computeTarget();
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      style={{ "--tear-progress": 0 } as React.CSSProperties}
      className="relative overflow-hidden bg-stone-950 pb-16 pt-24 md:pb-24 md:pt-32"
    >
      {/* Background image with subtle 120fps scroll parallax */}
      <div
        className="pointer-events-none absolute inset-0 will-change-transform"
        style={{
          transform:
            "translate3d(0, calc((1 - var(--tear-progress)) * 28px), 0) scale(calc(1.06 - var(--tear-progress) * 0.06))",
        }}
      >
        {background}
      </div>

      {/* Top Torn-Paper Cutout that peels smoothly upward as you scroll down */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-16 w-full overflow-hidden will-change-transform md:h-24"
        style={{
          transform:
            "translate3d(0, calc(var(--tear-progress) * -28px), 0)",
        }}
      >
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="h-full w-full"
          style={{ fill: fillColor }}
        >
          <path d="M0,0 L1440,0 L1440,46 L1392,72 L1344,38 L1292,68 L1242,42 L1190,78 L1140,48 L1088,82 L1038,52 L986,86 L936,44 L886,74 L836,40 L784,78 L732,48 L682,84 L632,50 L580,82 L528,44 L476,74 L424,38 L372,72 L322,42 L270,76 L218,46 L166,80 L114,48 L64,74 L24,52 L0,64 Z" />
        </svg>
      </div>

      <div className="relative z-20">{children}</div>
    </section>
  );
}
