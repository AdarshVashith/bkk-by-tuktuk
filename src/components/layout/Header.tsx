"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Button, Icon, Selector, Text, TopNav } from "@/components/astryx";
import { primaryNavItems } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { LOCALE_OPTIONS, type AppLocale } from "@/types/global";
import { MobileNavigation } from "./MobileNavigation";

export function Header() {
  const t = useTranslations("nav");
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const pathname = usePathname();

  const handleLocaleChange = (nextLocale: string | null) => {
    if (!nextLocale || nextLocale === locale) return;
    router.replace(pathname, { locale: nextLocale as AppLocale });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-amber-200/70 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90">
      <div className="mx-auto max-w-7xl px-2 sm:px-4 lg:px-6">
        <TopNav
          label="Primary navigation"
          heading={
            <Link
              href="/"
              className="flex items-center gap-2.5 rounded-lg py-1 pe-2 transition-opacity hover:opacity-90"
            >
              <Image
                src="/logos/bkk-logo.svg"
                alt={siteConfig.name}
                width={36}
                height={36}
                className="h-9 w-9 shrink-0 rounded-lg"
                priority
              />
              <div className="flex flex-col leading-tight">
                <Text weight="bold" size="base">
                  {siteConfig.name}
                </Text>
                <Text size="xsm" color="secondary" className="hidden sm:inline">
                  Bangkok · Private Tours
                </Text>
              </div>
            </Link>
          }
          centerContent={
            <div className="hidden items-center gap-1 lg:flex">
              {primaryNavItems.map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-amber-50 hover:text-amber-700 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-amber-400"
                >
                  {t(item.key)}
                </Link>
              ))}
            </div>
          }
          endContent={
            <div className="flex items-center gap-2">
              <div className="hidden w-32 sm:block">
                <Selector
                  label={t("languageLabel")}
                  isLabelHidden
                  size="sm"
                  variant="secondary"
                  value={locale}
                  onChange={handleLocaleChange}
                  options={LOCALE_OPTIONS.map((opt) => ({
                    value: opt.code,
                    label: opt.nativeLabel,
                  }))}
                  width="100%"
                />
              </div>

              <div className="hidden md:block">
                <Button
                  label={t("whatsapp")}
                  variant="secondary"
                  size="sm"
                  href={siteConfig.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  endContent={<Icon icon="externalLink" size="xsm" />}
                />
              </div>

              <div className="hidden sm:block">
                <Button
                  label={t("bookNow")}
                  variant="primary"
                  size="sm"
                  href="/experiences"
                  as={Link as never}
                />
              </div>

              <MobileNavigation />
            </div>
          }
        />
      </div>
    </header>
  );
}
