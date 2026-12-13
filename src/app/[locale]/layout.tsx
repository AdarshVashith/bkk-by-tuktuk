import { siteImages } from "@/features/beta/server";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import {
  getMessages,
  getTranslations,
  setRequestLocale,
} from "next-intl/server";
import { AppShell } from "@/components/astryx";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { AstryxThemeProvider } from "@/components/providers/AstryxThemeProvider";
import { routing } from "@/i18n/routing";
import { LOCALES, RTL_LOCALES, type AppLocale } from "@/types/global";

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolvedLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  const t = await getTranslations({
    locale: resolvedLocale,
    namespace: "metadata",
  });

  const { logo } = await siteImages();
  return {
    title: t("title"),
    icons: { icon: logo, apple: logo },
    description: t("description"),
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const images = await siteImages();
  const messages = await getMessages();
  const isRtl = RTL_LOCALES.includes(locale as AppLocale);

  return (
    <html lang={locale} dir={isRtl ? "rtl" : "ltr"}>
      <body className="min-h-screen antialiased">
        <NextIntlClientProvider messages={messages}>
          <AstryxThemeProvider>
            <AppShell
              height="auto"
              variant="elevated"
              mobileNav={false}
              topNav={<Header logo={images.logo} />}
            >
              <div className="flex min-h-[calc(100vh-4rem)] flex-col justify-between">
                <div>{children}</div>
                <Footer logo={images.logo} skyline={images.footer} />
              </div>
            </AppShell>
          </AstryxThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
