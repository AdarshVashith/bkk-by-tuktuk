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
  const [isTopHovered, setIsTopHovered] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isVisible = !isHome || isScrolled || isTopHovered;

  const handleLocaleChange = (nextLocale: string | null) => {
    if (!nextLocale || nextLocale === locale) return;
    router.replace(pathname, { locale: nextLocale as AppLocale });
  };

  return (
    <>
      {/* Invisible top-edge hover sensor on homepage so hovering the top brings the header down */}
      {isHome && !isVisible ? (
        <div
          aria-hidden="true"
          onMouseEnter={() => setIsTopHovered(true)}
          className="fixed inset-x-0 top-0 z-50 h-14"
        />
      ) : null}

      <header
        onMouseEnter={() => setIsTopHovered(true)}
        onMouseLeave={() => setIsTopHovered(false)}
        className={`fixed inset-x-0 top-0 z-40 border-b border-stone-200/70 bg-[#ffffff]/95 backdrop-blur-md transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
          isVisible
            ? "translate-y-0 opacity-100"
            : "-translate-y-full opacity-0 pointer-events-none"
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
                <BrandLogo src={logo} />
              </Link>
            }
            centerContent={
              <div className="hidden items-center gap-1 xl:flex">
                {primaryNavItems.map((item) => (
                  <Link
                    key={item.key}
                    href={item.href}
                    className="rounded-full whitespace-nowrap px-3 py-2 text-[16px] font-semibold tracking-normal text-[#004c9e] transition-colors hover:bg-[#fff0df] hover:text-[#004c9e]"
                  >
                    {t(item.key)}
                  </Link>
                ))}
              </div>
            }
            endContent={
              <div className="flex items-center gap-2">
                <div className="hidden w-36 sm:block">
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

                <div className="hidden md:block">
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
