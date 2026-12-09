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
    const updateProgress = () => {
      rafId = 0;
      const y = window.scrollY;
      // Smoothly reveal content between 12px and 160px of scroll
      const raw = (y - 12) / 148;
      const progress = Math.max(0, Math.min(1, raw));
      el.style.setProperty("--hero-progress", progress.toFixed(4));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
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
      className="relative h-[135svh] bg-[#fbf8f1]"
    >
      {/* Sticky 100svh viewport frame for 120fps GPU-composited scrubbing */}
      <div className="sticky top-0 flex h-[100svh] flex-col justify-end overflow-hidden bg-[#fbf8f1]">
        {/* Full-width edge-to-edge editorial illustration with subtle GPU parallax */}
        <div
          className="pointer-events-none absolute inset-0 will-change-transform"
          style={{
            transform:
              "translate3d(0, calc(var(--hero-progress) * -14px), 0) scale(calc(1 + var(--hero-progress) * 0.03))",
          }}
        >
          <Image
            src="/images/hero/bangkok-banner.jpg"
            alt="Bangkok Old Town, Wat Arun, and TukTuk full-width editorial illustration"
            fill
            priority
            unoptimized
            quality={100}
            sizes="100vw"
            className="object-cover object-top md:object-center"
          />
          {/* Bottom cream wash fades in as user scrolls */}
          <div
            className="absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-[#fbf8f1] via-[#fbf8f1]/90 to-transparent will-change-[opacity]"
            style={{ opacity: "var(--hero-progress)" }}
          />
        </div>

        {/* Subtle scroll cue visible only before scrolling */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-6 z-20 flex justify-center will-change-[opacity]"
          style={{ opacity: "max(0, calc(1 - var(--hero-progress) * 5))" }}
        >
          <div className="flex items-center gap-1.5 rounded-full bg-[#fbf8f1]/90 px-3.5 py-1.5 text-xs font-medium tracking-wide text-stone-700 shadow-sm backdrop-blur-sm">
            <span>Scroll</span>
            <Icon icon="chevronDown" size="xsm" />
          </div>
        </div>

        {/* Center-bottom editorial copy: reveals smoothly on light scroll */}
        <Container className="relative z-10 pb-10 md:pb-14">
          <div
            className="mx-auto flex max-w-3xl flex-col items-center gap-4 text-center will-change-[transform,opacity]"
            style={{
              opacity: "var(--hero-progress)",
              transform:
                "translate3d(0, calc((1 - var(--hero-progress)) * 32px), 0)",
            }}
          >
            <Heading
              level={1}
              type="display-1"
              justify="center"
              textWrap="balance"
              className="!text-[#9a3412] tracking-tight"
            >
              {title}
            </Heading>

            <Text
              as="p"
              type="large"
              justify="center"
              textWrap="pretty"
              className="max-w-2xl !text-stone-700"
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
