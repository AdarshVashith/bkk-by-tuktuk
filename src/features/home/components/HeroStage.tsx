"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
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
  return (
    <section className="relative h-[116svh] bg-stone-950">
      {/* Sticky 100svh frame with compact 16svh travel so the torn-paper cut sweeps up cleanly on scroll */}
      <div className="sticky top-0 flex h-[100svh] min-h-[680px] flex-col justify-between overflow-hidden bg-stone-950 pt-24">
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
          {/* Subtle top + rich dark bottom scrim so white brand wordmark and hero copy pop cleanly */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/15 to-black/90" />
        </div>

        {/* Prominent white company wordmark on the banner */}
        <div className="pointer-events-none relative z-10 flex flex-1 items-center justify-center px-4">
          <span className="brand-wordmark select-none text-center text-6xl font-extrabold leading-[0.95] tracking-tight text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.55)] sm:text-7xl md:text-8xl lg:text-[7rem] xl:text-[8.5rem]">
            BKK by TukTuk
          </span>
        </div>

        {images.length > 1 && (
          <div
            role="tablist"
            aria-label="Hero banner slides"
            className="absolute inset-x-0 bottom-5 z-20 flex items-center justify-center gap-2 md:bottom-6"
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

        {/* Center-bottom editorial copy, search bar, and CTA */}
        <Container className="relative z-10 pb-14 md:pb-16">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 text-center">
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

          <div className="mt-5 flex justify-center">
            <CTAButton
              label={primaryCta}
              href="/experiences"
              variant="primary"
              size="lg"
              endContent={<Icon icon="chevronRight" size="sm" />}
            />
          </div>
        </Container>
      </div>
    </section>
  );
}
