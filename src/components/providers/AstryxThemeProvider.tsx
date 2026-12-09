"use client";

import type { ReactNode } from "react";
import { Theme } from "@/components/astryx";
import { defaultThemeSlug, themes } from "@/astryx-themes";

interface AstryxThemeProviderProps {
  children: ReactNode;
}

export function AstryxThemeProvider({ children }: AstryxThemeProviderProps) {
  return (
    <Theme theme={themes[defaultThemeSlug]} mode="light">
      {children}
    </Theme>
  );
}
