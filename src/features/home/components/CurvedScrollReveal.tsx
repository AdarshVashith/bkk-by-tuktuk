"use client";

import type { ReactNode } from "react";
import { useEffect, useRef } from "react";

interface CurvedScrollRevealProps {
  children: ReactNode;
  bgColor?: string;
}

export function CurvedScrollReveal({
  children,
  bgColor = "#fbf8f1",
}: CurvedScrollRevealProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion) {
      el.style.setProperty("--curve-progress", "1");
      return;
    }

    const computeTarget = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      // Reveal the full curve quickly as soon as the heading enters view (~240px of scroll)
      const revealDistance = Math.min(240, vh * 0.28);
      const raw = (vh - rect.top) / revealDistance;
      return Math.max(0, Math.min(1, raw));
    };

    let rafId = 0;
    let current = computeTarget();
    let target = current;
    el.style.setProperty("--curve-progress", current.toFixed(4));

    const tick = () => {
      const diff = target - current;
      if (Math.abs(diff) < 0.0008) {
        current = target;
        el.style.setProperty("--curve-progress", current.toFixed(4));
        rafId = 0;
        return;
      }

      // Exponential smoothing for liquid 120fps motion
      current += diff * 0.16;
      el.style.setProperty("--curve-progress", current.toFixed(4));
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
      style={
        {
          "--curve-progress": 0,
          backgroundColor: bgColor,
        } as React.CSSProperties
      }
      className="relative z-40 -mt-10 pb-16 pt-12 text-slate-900 md:-mt-16 md:pb-24 md:pt-16"
    >
      {/* Seamless Curved Top Arch: blooms smoothly as you scroll */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-[76px] h-20 w-full origin-bottom overflow-hidden will-change-[transform,opacity] md:-top-[108px] md:h-28"
        style={{
          opacity: "var(--curve-progress)",
          transform:
            "translate3d(0, calc((1 - var(--curve-progress)) * 20px), 0) scaleY(calc(0.2 + var(--curve-progress) * 0.8))",
        }}
      >
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="block h-full w-full"
          style={{ fill: bgColor }}
        >
          <path d="M0,118 Q720,-8 1440,118 L1440,122 L0,122 Z" />
        </svg>
      </div>

      {/* Section Content glides smoothly up with the curve */}
      <div
        className="relative z-10 will-change-[transform,opacity]"
        style={{
          opacity: "calc(0.25 + var(--curve-progress) * 0.75)",
          transform:
            "translate3d(0, calc((1 - var(--curve-progress)) * 28px), 0)",
        }}
      >
        {children}
      </div>
    </section>
  );
}
