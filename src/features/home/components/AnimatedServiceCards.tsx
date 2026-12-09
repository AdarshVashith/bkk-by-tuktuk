"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Heading, Icon, Text } from "@/components/astryx";
import { Link } from "@/i18n/navigation";

export interface ServiceCardItem {
  id: string;
  name: string;
  tagline: string;
  image: string;
  color: string;
  exploreLabel: string;
}

interface AnimatedServiceCardsProps {
  items: ServiceCardItem[];
}

export function AnimatedServiceCards({ items }: AnimatedServiceCardsProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion || typeof IntersectionObserver === "undefined") {
      const id = window.requestAnimationFrame(() => setIsVisible(true));
      return () => window.cancelAnimationFrame(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={gridRef}
      className="grid gap-8 pt-2 sm:grid-cols-2 lg:grid-cols-4"
    >
      {items.map((item, index) => (
        <Link
          key={item.id}
          href={`/experiences?category=${item.id}`}
          style={{
            transitionDelay: isVisible ? `${index * 95}ms` : "0ms",
          }}
          className={`group flex h-full flex-col transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
            isVisible
              ? "translate-y-0 scale-100 opacity-100"
              : "translate-y-10 scale-[0.96] opacity-0"
          }`}
        >
          {/* Top Scalloped Arch Image Frame: tucked deeply inside envelope so zero gap shows */}
          <div className="relative z-0 mx-auto -mb-16 aspect-square w-[92%] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform group-hover:-translate-y-4">
            <div
              className="relative h-full w-full overflow-hidden shadow-md transition-shadow duration-500 group-hover:shadow-xl"
              style={{
                clipPath: "url(#bkk-scalloped-arch)",
                backgroundColor: item.color,
              }}
            >
              <Image
                src={item.image}
                alt={item.name}
                fill
                unoptimized
                quality={95}
                className={
                  item.id === "day-tour" || item.id === "night-tour"
                    ? "object-cover object-[50%_20%]"
                    : "object-cover object-center"
                }
                sizes="(max-width: 768px) 85vw, 24vw"
              />
            </div>
          </div>

          {/* V-Cut Envelope Pocket Card stays anchored in front (z-10) */}
          <div className="relative z-10 flex flex-1 flex-col">
            <div
              style={{
                backgroundColor: item.color,
                clipPath:
                  "polygon(0 0, 50% 36px, 100% 0, 100% 100%, 0 100%)",
              }}
              className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-b-xl border-x-2 border-b-2 border-dashed border-[#f9ebd2]/65 px-5 pb-6 pt-12 text-center text-white shadow-lg transition-shadow duration-500 group-hover:shadow-2xl"
            >
              {/* Subtle Mandala Seal Watermark behind Title */}
              <div
                aria-hidden="true"
                className="pointer-events-none mx-auto -mt-4 mb-2 h-16 w-16 rounded-full border-2 border-dashed border-white/15 bg-white/5 transition-transform duration-700 ease-out group-hover:rotate-45 group-hover:scale-110"
              />

              <div className="-mt-12 flex flex-1 flex-col justify-between gap-4">
                <div className="flex flex-col gap-2">
                  <Heading
                    level={3}
                    weight="bold"
                    justify="center"
                    className="!text-lg !text-white"
                  >
                    {item.name}
                  </Heading>
                  <Text
                    as="p"
                    size="sm"
                    justify="center"
                    className="!text-white/90 leading-relaxed"
                  >
                    {item.tagline}
                  </Text>
                </div>

                <span className="inline-flex items-center justify-center gap-1 pt-2 text-xs font-semibold uppercase tracking-wider text-amber-200 underline decoration-amber-200/60 underline-offset-4 transition-all duration-300 group-hover:gap-2 group-hover:text-white">
                  {item.exploreLabel}
                  <Icon icon="chevronRight" size="xsm" />
                </span>
              </div>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
