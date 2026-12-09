"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { Heading, Icon, Text } from "@/components/astryx";
import { CTAButton } from "@/components/shared/CTAButton";
import { Container } from "@/components/shared/Container";

interface HeroStageProps {
  title: string;
  subtitle: string;
  primaryCta: string;
}

export function HeroStage({ title, subtitle, primaryCta }: HeroStageProps) {
  const stageRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion) {
      el.style.setProperty("--hero-progress", "1");
      return;
    }

    let rafId = 0;
    let current = Math.max(0, Math.min(1, (window.scrollY - 8) / 130));
    let target = current;
    el.style.setProperty("--hero-progress", current.toFixed(4));

    const tick = () => {
      const diff = target - current;
      if (Math.abs(diff) < 0.0008) {
        current = target;
        el.style.setProperty("--hero-progress", current.toFixed(4));
        rafId = 0;
        return;
      }

      // Exponential damping for liquid-smooth 120fps interpolation
      current += diff * 0.18;
      el.style.setProperty("--hero-progress", current.toFixed(4));
      rafId = window.requestAnimationFrame(tick);
    };

    const onScroll = () => {
      target = Math.max(0, Math.min(1, (window.scrollY - 8) / 130));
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
      ref={stageRef}
      style={{ "--hero-progress": 0 } as React.CSSProperties}
      className="relative h-[140svh] bg-[#0b67b8]"
    >
      {/* Sticky 100svh viewport frame for 120fps GPU-composited scrubbing */}
      <div className="sticky top-0 flex h-[100svh] flex-col justify-end overflow-hidden bg-[#0b67b8]">
        {/* Full-width widescreen Bangkok editorial poster banner */}
        <div className="pointer-events-none absolute inset-0">
          <Image
            src="/images/hero/bangkok-poster-banner.jpg"
            alt="BANGKOK — Wat Phra Kaew Yaksha guardian, Grand Palace roof, and TukTuk"
            fill
            priority
            unoptimized
            quality={100}
            sizes="100vw"
            className="object-cover object-center"
          />
          {/* Deep cobalt-navy scrim fades in smoothly as user scrolls */}
          <div
            className="absolute inset-x-0 bottom-0 h-[66%] bg-gradient-to-t from-[#06284a]/95 via-[#073663]/70 to-transparent will-change-[opacity]"
            style={{ opacity: "var(--hero-progress)" }}
          />
        </div>

        {/* Subtle scroll cue visible only before scrolling */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-20 z-20 flex justify-center will-change-[opacity] md:bottom-24"
          style={{ opacity: "max(0, calc(1 - var(--hero-progress) * 5))" }}
        >
          <div className="flex items-center gap-1.5 rounded-full border border-white/25 bg-stone-950/65 px-4 py-1.5 text-xs font-medium tracking-wide text-white shadow-md backdrop-blur-md">
            <span>Scroll</span>
            <Icon icon="chevronDown" size="xsm" />
          </div>
        </div>

        {/* Center-bottom editorial copy with generous clearance above torn-paper edge */}
        <Container className="relative z-10 pb-24 md:pb-32">
          <div
            className="mx-auto flex max-w-3xl flex-col items-center gap-4 text-center will-change-[transform,opacity]"
            style={{
              opacity: "var(--hero-progress)",
              transform:
                "translate3d(0, calc((1 - var(--hero-progress)) * 28px), 0)",
            }}
          >
            <Heading
              level={1}
              type="display-1"
              justify="center"
              textWrap="balance"
              className="!text-amber-200 drop-shadow-sm tracking-tight"
            >
              {title}
            </Heading>

            <Text
              as="p"
              type="large"
              justify="center"
              textWrap="pretty"
              className="max-w-2xl !text-stone-100 drop-shadow-sm"
            >
              {subtitle}
            </Text>

            <div className="pt-2">
              <CTAButton
                label={primaryCta}
                href="/experiences"
                variant="primary"
                size="lg"
                endContent={<Icon icon="chevronRight" size="sm" />}
              />
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
