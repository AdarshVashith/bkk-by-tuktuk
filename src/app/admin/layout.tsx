import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AstryxThemeProvider } from "@/components/providers/AstryxThemeProvider";
import "../globals.css";

export const metadata: Metadata = {
  title: "BKK Admin · Website CMS & Operations",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-stone-50 text-stone-900 antialiased">
        <AstryxThemeProvider>{children}</AstryxThemeProvider>
      </body>
    </html>
  );
}
