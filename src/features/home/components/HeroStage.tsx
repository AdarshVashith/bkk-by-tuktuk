"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Button, Heading, Icon, Text, TextInput } from "@/components/astryx";
import { CTAButton } from "@/components/shared/CTAButton";
import { Container } from "@/components/shared/Container";
import { siteConfig } from "@/config/site";
import { Link, useRouter } from "@/i18n/navigation";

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
  const quickCategories = [
    { id: "day-tour", label: "Day Tours" },
    { id: "night-tour", label: "Night Tours" },
    { id: "shell-shuan-shim", label: "Shell Shuan Shim" },
    { id: "michelin-food", label: "Michelin Food" },
  ];

  return (
    <section className="relative bg-stone-950 md:h-[116svh]">
      {/* Sticky 100svh frame on desktop with compact 16svh travel; auto-height on mobile so nothing clips */}
      <div className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-stone-950 pt-20 pb-14 md:sticky md:top-0 md:h-[100svh] md:min-h-[680px] md:pt-24 md:pb-0">
        {/* Full-width widescreen Bangkok hero carousel */}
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
              className={`object-cover object-center brightness-[0.78] transition-opacity duration-1000 motion-reduce:transition-none ${i === slide ? "opacity-100" : "opacity-0"}`}
            />
          ))}
          {/* Atmospheric dark scrim for crisp white typography & Astryx controls */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/65 to-black/95" />
        </div>

        {/* Centered editorial hero stack */}
        <Container className="relative z-10 flex flex-1 flex-col items-center justify-center py-4">
          <div className="mx-auto flex max-w-4xl flex-col items-center gap-3 text-center md:gap-4">
            <Heading
              level={1}
              type="display-1"
              justify="center"
              textWrap="balance"
              className="!text-4xl sm:!text-5xl md:!text-6xl lg:!text-7xl !font-extrabold !leading-[1.06] !text-white drop-shadow-sm tracking-tight"
            >
              {title}
            </Heading>

            <Text
              as="p"
              type="large"
              justify="center"
              textWrap="pretty"
              className="max-w-2xl !text-stone-200 drop-shadow-sm"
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
            className="mx-auto mt-6 flex w-full max-w-2xl items-center gap-2 rounded-2xl border border-stone-200/90 bg-white/95 p-1.5 shadow-2xl backdrop-blur-md transition-shadow focus-within:border-[#004c9e]/40 focus-within:ring-4 focus-within:ring-[#004c9e]/15"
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

          {/* Quick Category Pills */}
          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
            {quickCategories.map((cat) => (
              <Link
                key={cat.id}
                href={`/experiences?category=${cat.id}`}
                className="rounded-full border border-white/20 bg-black/50 px-3.5 py-1 text-xs font-medium text-stone-100 backdrop-blur-md transition hover:border-white/40 hover:bg-white/15"
              >
                {cat.label}
              </Link>
            ))}
          </div>

          {/* Primary + WhatsApp CTAs beneath search bar */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <CTAButton
              label={primaryCta}
              href="/experiences"
              variant="primary"
              size="lg"
              endContent={<Icon icon="chevronRight" size="sm" />}
            />
            <div className="[&_a]:!border-white/25 [&_a]:!bg-black/55 [&_a]:!text-white [&_a]:backdrop-blur-md [&_a:hover]:!bg-black/75">
              <Button
                label="Chat on WhatsApp"
                variant="secondary"
                size="lg"
                href={siteConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                endContent={<Icon icon="externalLink" size="xsm" />}
              />
            </div>
          </div>

          {/* Trust reassurance line */}
          <p className="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-xs font-medium text-stone-300">
            <span className="inline-flex items-center gap-1.5 text-[#ff8600]">
              <Icon icon="success" size="xsm" />
            </span>
            <span>
              100% Private Rides · English &amp; Multilingual Guides · Hotel
              Pickup Available
            </span>
          </p>
        </Container>

        {/* Bottom Left SVG Highlights & Right Carousel Dots */}
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-3 pb-16 sm:px-5 md:pb-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="flex flex-wrap items-start justify-start gap-8 text-center sm:gap-10">
              <div className="flex flex-col items-center gap-1.5">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-8 w-8 text-[#ff8600]"
                  fill="currentColor"
                >
                  <path d="M12 2.25l2.95 6.08 6.7.95-4.86 4.71 1.16 6.67L12 17.5l-5.95 3.16 1.16-6.67L2.35 9.28l6.7-.95L12 2.25z" />
                </svg>
                <span className="text-base font-bold leading-none text-[#ff8600] sm:text-lg">
                  4.9
                </span>
                <span className="text-xs font-medium text-stone-200 sm:text-sm">
                  Guest Rating
                </span>
              </div>

              <div className="flex flex-col items-center gap-1.5">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-8 w-8 text-[#ff8600]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="6" cy="19" r="3" />
                  <path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" />
                  <circle cx="18" cy="5" r="3" />
                </svg>
                <span className="text-base font-bold leading-none text-[#ff8600] sm:text-lg">
                  8
                </span>
                <span className="text-xs font-medium text-stone-200 sm:text-sm">
                  Curated Routes
                </span>
              </div>

              <div className="flex flex-col items-center gap-1.5">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-8 w-8 text-[#ff8600]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
                <span className="text-base font-bold leading-none text-[#ff8600] sm:text-lg">
                  100%
                </span>
                <span className="text-xs font-medium text-stone-200 sm:text-sm">
                  Private TukTuk
                </span>
              </div>
            </div>

            {images.length > 1 && (
              <div
                role="tablist"
                aria-label="Hero banner slides"
                className="flex items-center gap-2"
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
                        ? "w-6 bg-[#ff8600] shadow-sm"
                        : "w-2 bg-white/50 hover:bg-white/80"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
