"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button, Divider, Drawer, DrawerHeader, Icon, Selector } from "@/components/astryx";
import { primaryNavItems } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { LOCALE_OPTIONS, type AppLocale } from "@/types/global";

export function MobileNavigation() {
  const [isOpen, setIsOpen] = useState(false);
  const t = useTranslations("nav");
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const pathname = usePathname();

  const handleLocaleChange = (nextLocale: string | null) => {
    if (!nextLocale || nextLocale === locale) return;
    router.replace(pathname, { locale: nextLocale as AppLocale });
    setIsOpen(false);
  };

  return (
    <div className="xl:hidden">
      <Button
        label={t("openMenu")}
        variant="ghost"
        size="md"
        isIconOnly
        icon={<Icon icon="menu" size="md" />}
        onClick={() => setIsOpen(true)}
      />
      <Drawer
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        label={t("openMenu")}
        side="end"
        width={340}
        padding={4}
      >
        <div className="flex h-full flex-col justify-between gap-6">
          <div className="flex flex-col gap-5">
            <DrawerHeader
              title={siteConfig.name}
              subtitle={siteConfig.location}
            />
            <nav aria-label={t("openMenu")} className="flex flex-col gap-1">
              {primaryNavItems.map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className="rounded-full px-3.5 py-2.5 text-[18px] font-semibold text-[#004c9e] transition-colors hover:bg-[#fff0df] hover:text-[#004c9e]"
                >
                  {t(item.key)}
                </Link>
              ))}
            </nav>
            <Divider />
            <Selector
              label={t("languageLabel")}
              value={locale}
              onChange={handleLocaleChange}
              options={LOCALE_OPTIONS.filter(opt=>opt.code==="en"||opt.code==="zh").map((opt) => ({
                value: opt.code,
                label: opt.nativeLabel,
                description: opt.label,
              }))}
              width="100%"
            />
          </div>

          <div className="flex flex-col gap-3">
            <Button
              label={t("whatsapp")}
              variant="secondary"
              size="lg"
              width="100%"
              href={siteConfig.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              endContent={<Icon icon="externalLink" size="sm" />}
            />
            <Button
              label={t("bookNow")}
              variant="primary"
              size="lg"
              width="100%"
              href="/experiences"
              as={Link as never}
              onClick={() => setIsOpen(false)}
            />
          </div>
        </div>
      </Drawer>
    </div>
  );
}
