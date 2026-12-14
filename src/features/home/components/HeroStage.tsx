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
    <section className="relative h-[140svh] bg-stone-950">
      {/* Sticky 100svh viewport frame so the torn-paper next section sweeps up over the hero on scroll */}
      <div className="sticky top-0 flex h-[100svh] min-h-[640px] flex-col justify-end overflow-hidden bg-stone-950 pt-24">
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
          {/* Dark bottom gradient scrim so white/orange hero copy and search bar pop cleanly */}
          <div className="absolute inset-x-0 bottom-0 h-[72%] bg-gradient-to-t from-black/90 via-black/50 to-transparent" />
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

        {/* Center-bottom editorial copy, search bar, and CTA below search bar */}
        <Container className="relative z-10 pb-16 md:pb-20">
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
