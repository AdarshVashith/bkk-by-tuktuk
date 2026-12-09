"use client";

import { useEffect, useRef, useState } from "react";
import { ExperienceCard } from "@/features/experiences/components/ExperienceCard";
import type { Experience } from "@/features/experiences/types/experience";

interface AnimatedExperienceGridProps {
  experiences: Experience[];
}

export function AnimatedExperienceGrid({
  experiences,
}: AnimatedExperienceGridProps) {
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
      className="grid gap-6 md:grid-cols-2 lg:grid-cols-4"
    >
      {experiences.map((experience, index) => (
        <div
          key={experience.id}
          style={{
            transitionDelay: isVisible ? `${index * 95}ms` : "0ms",
          }}
          className={`transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform hover:-translate-y-1.5 ${
            isVisible
              ? "translate-y-0 scale-100 opacity-100"
              : "translate-y-10 scale-[0.96] opacity-0"
          }`}
        >
          <ExperienceCard experience={experience} />
        </div>
      ))}
    </div>
  );
}
