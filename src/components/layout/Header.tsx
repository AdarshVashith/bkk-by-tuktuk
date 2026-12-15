"use client";

import { BrandLogo } from "@/components/shared/BrandLogo";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button, Icon, Selector, TopNav } from "@/components/astryx";
import { primaryNavItems } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { LOCALE_OPTIONS, type AppLocale } from "@/types/global";
import { MobileNavigation } from "./MobileNavigation";

export function Header({ logo }: { logo: string }) {
  const t = useTranslations("nav");
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isTransparent = isHome && !isScrolled;

  const handleLocaleChange = (nextLocale: string | null) => {
    if (!nextLocale || nextLocale === locale) return;
    router.replace(pathname, { locale: nextLocale as AppLocale });
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
          isTransparent
            ? "border-b border-transparent bg-gradient-to-b from-black/75 via-black/40 to-transparent"
            : "border-b border-stone-200/70 bg-[#ffffff]/95 shadow-xs backdrop-blur-md"
        }`}
      >
        <div className="mx-auto max-w-[1440px] px-2 sm:px-4 lg:px-6">
          <TopNav
            label="Primary navigation"
            heading={
              <Link
                href="/"
                aria-label={siteConfig.name}
                className="flex items-center gap-2.5 rounded-lg py-1 pe-2 transition-opacity hover:opacity-90"
              >
                <BrandLogo src={logo} inverted={isTransparent} />
              </Link>
            }
            centerContent={
              <div className="hidden items-center gap-1 xl:flex">
                {primaryNavItems.map((item) => (
                  <Link
                    key={item.key}
                    href={item.href}
                    className={`rounded-full whitespace-nowrap px-3 py-2 text-[16px] font-semibold tracking-normal transition-colors ${
                      isTransparent
                        ? "text-white/90 hover:bg-white/15 hover:text-white"
                        : "text-[#004c9e] hover:bg-[#fff0df] hover:text-[#004c9e]"
                    }`}
                  >
                    {t(item.key)}
                  </Link>
                ))}
              </div>
            }
            endContent={
              <div className="flex items-center gap-2">
                <div
                  className={`hidden w-36 sm:block ${
                    isTransparent
                      ? "[&_button]:!border-white/25 [&_button]:!bg-black/50 [&_button]:!text-white [&_button]:backdrop-blur-md [&_svg]:!text-white"
                      : ""
                  }`}
                >
                  <Selector
                    label={t("languageLabel")}
                    isLabelHidden
                    size="md"
                    variant="secondary"
                    value={locale}
                    onChange={handleLocaleChange}
                    options={LOCALE_OPTIONS.filter(
                      (opt) => opt.code === "en" || opt.code === "zh",
                    ).map((opt) => ({
                      value: opt.code,
                      label: opt.nativeLabel,
                    }))}
                    width="100%"
                  />
                </div>

                <div
                  className={`hidden md:block ${
                    isTransparent
                      ? "[&_a]:!border-white/25 [&_a]:!bg-black/50 [&_a]:!text-white [&_a]:backdrop-blur-md [&_a:hover]:!bg-black/70"
                      : ""
                  }`}
                >
                  <Button
                    label={t("whatsapp")}
                    variant="secondary"
                    className="!text-[16px]"
                    size="md"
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
                    className="!text-[16px]"
                    size="md"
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
    </>
  );
}
