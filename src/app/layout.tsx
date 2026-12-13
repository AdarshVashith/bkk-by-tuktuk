import type { ReactNode } from "react";
import "@fontsource-variable/bricolage-grotesque";
import "./globals.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
