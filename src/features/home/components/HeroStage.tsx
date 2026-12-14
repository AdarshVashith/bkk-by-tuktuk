"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Button, Heading, Icon, Text, TextInput } from "@/components/astryx";
import { CTAButton } from "@/components/shared/CTAButton";
import { Container } from "@/components/shared/Container";
import { useRouter } from "@/i18n/navigation";

interface HeroStageProps {
  images: string[];
  title: string;
  subtitle: string;
  primaryCta: string;
}

export function HeroStage({
  images,
  title,
  subtitle,
  primaryCta,
}: HeroStageProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [index, setIndex] = useState(0);
  const [reduced, setReduced] = useState(false);
  const slide = index % images.length;
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(preference.matches);
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    if (images.length < 2 || reduced) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % images.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [images.length, reduced, slide]);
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
      className="relative h-[140svh] bg-[#004c9e]"
    >
      {/* Sticky 100svh viewport frame for 120fps GPU-composited scrubbing */}
      <div className="sticky top-0 flex h-[100svh] flex-col justify-end overflow-hidden bg-[#004c9e]">
        {/* Full-width widescreen Bangkok editorial poster banner */}
        <div className="pointer-events-none absolute inset-0">
          {images.map((src, i) => (
            <Image
              key={src}
              src={src}
              alt=""
              fill
              priority={i === 0}
              unoptimized
              sizes="100vw"
              className={`object-cover object-center transition-opacity duration-1000 motion-reduce:transition-none ${i === slide ? "opacity-100" : "opacity-0"}`}
            />
          ))}
          {/* Deep cobalt-navy scrim fades in smoothly as user scrolls */}
          <div
            className="absolute inset-x-0 bottom-0 h-[66%] bg-gradient-to-t from-[#002c5c]/95 via-[#004c9e]/70 to-transparent will-change-[opacity]"
            style={{ opacity: "var(--hero-progress)" }}
          />
        </div>

        {images.length > 1 && (
          <div
            role="tablist"
            aria-label="Hero banner slides"
            className="absolute inset-x-0 bottom-3 z-20 flex items-center justify-center gap-2 md:bottom-4"
          >
            {images.map((_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={i === slide}
                aria-label={`Banner ${i + 1} of ${images.length}`}
                onClick={() => setIndex(i)}
                className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                  i === slide
                    ? "w-6 bg-white shadow-sm"
                    : "w-2 bg-white/50 hover:bg-white/80"
                }`}
              />
            ))}
          </div>
        )}
        {/* Subtle scroll cue visible only before scrolling — positioned cleanly below search bar */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-8 z-20 flex justify-center will-change-[opacity] md:bottom-10"
          style={{ opacity: "max(0, calc(1 - var(--hero-progress) * 5))" }}
        >
          <div className="flex items-center gap-1.5 rounded-full border border-white/25 bg-stone-950/65 px-4 py-1.5 text-xs font-medium tracking-wide text-white shadow-md backdrop-blur-md">
            <span>Scroll</span>
            <Icon icon="chevronDown" size="xsm" />
          </div>
        </div>

        {/* Center-bottom editorial copy with generous clearance above torn-paper edge & scroll cue */}
        <Container className="relative z-10 pb-24 md:pb-28">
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
              className="!text-[#ff8600] drop-shadow-sm tracking-tight"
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

          {/* Astryx-styled Spacious Hero Search Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const trimmed = searchQuery.trim();
              router.push(
                trimmed
                  ? `/experiences?q=${encodeURIComponent(trimmed)}`
                  : "/experiences",
              );
            }}
            role="search"
            aria-label="Search Bangkok experiences"
            className="mx-auto mt-6 flex w-full max-w-2xl items-center gap-2 rounded-2xl border border-stone-200/90 bg-white/95 p-2 shadow-2xl backdrop-blur-md transition-shadow focus-within:border-[#004c9e]/40 focus-within:ring-4 focus-within:ring-[#004c9e]/15"
          >
            <div className="min-w-0 flex-1">
              <TextInput
                label="Search Bangkok experiences"
                isLabelHidden
                type="search"
                size="lg"
                width="100%"
                startIcon="search"
                hasClear
                placeholder="Search temples, night markets, Michelin food…"
                value={searchQuery}
                onChange={setSearchQuery}
                controlStyle={{
                  border: "none",
                  background: "transparent",
                  boxShadow: "none",
                }}
              />
            </div>
            <Button
              label="Search"
              type="submit"
              variant="primary"
              size="lg"
              endContent={<Icon icon="chevronRight" size="sm" />}
            />
          </form>
        </Container>
      </div>
    </section>
  );
}
