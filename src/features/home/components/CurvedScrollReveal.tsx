import type { ReactNode } from "react";

interface CurvedScrollRevealProps {
  children: ReactNode;
  bgColor?: string;
}

export function CurvedScrollReveal({
  children,
  bgColor = "#fbf8f1",
}: CurvedScrollRevealProps) {
  return (
    <section
      style={{ backgroundColor: bgColor }}
      className="relative z-40 -mt-10 pb-16 pt-12 text-slate-900 md:-mt-16 md:pb-24 md:pt-16"
    >
      {/* Always-visible Seamless Curved Top Arch */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-[76px] h-20 w-full overflow-hidden md:-top-[108px] md:h-28"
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

      <div className="relative z-10">{children}</div>
    </section>
  );
}
