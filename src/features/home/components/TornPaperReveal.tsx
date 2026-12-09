"use client";

import type { ReactNode } from "react";
import { useEffect, useRef } from "react";

interface TornPaperRevealProps {
  children: ReactNode;
  background: ReactNode;
}

const TORN_TOP_CLIP_PATH =
  "polygon(0% 48px, 3% 24px, 6% 44px, 9% 16px, 13% 38px, 17% 10px, 21% 34px, 25% 18px, 29% 46px, 33% 22px, 37% 50px, 41% 18px, 45% 42px, 49% 12px, 53% 40px, 57% 20px, 61% 48px, 65% 14px, 69% 38px, 73% 10px, 77% 36px, 81% 18px, 85% 44px, 89% 14px, 93% 38px, 97% 18px, 100% 34px, 100% 100%, 0% 100%)";

export function TornPaperReveal({ children, background }: TornPaperRevealProps) {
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
      style={
        {
          "--tear-progress": 0,
          clipPath: TORN_TOP_CLIP_PATH,
        } as React.CSSProperties
      }
      className="relative z-30 -mt-14 overflow-hidden bg-stone-950 pb-16 pt-28 md:-mt-20 md:pb-24 md:pt-36"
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

      <div className="relative z-20">{children}</div>
    </section>
  );
}
