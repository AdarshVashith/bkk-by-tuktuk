import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Divider, Heading, Text } from "@/components/astryx";
import { Container } from "@/components/shared/Container";
import { primaryNavItems } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { Link } from "@/i18n/navigation";

export async function Footer() {
  const tFooter = await getTranslations("footer");
  const tNav = await getTranslations("nav");
  const year = 2026;

  return (
    <footer className="border-t border-amber-200/70 bg-slate-950 text-slate-200">
      <Container className="py-12 md:py-16">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="flex flex-col gap-4 md:col-span-5">
            <Link href="/" className="flex w-fit items-center gap-3">
              <Image
                src="/logos/bkk-logo.svg"
                alt={siteConfig.name}
                width={40}
                height={40}
                className="h-10 w-10 rounded-lg"
              />
              <span className="text-lg font-bold text-white">
                {siteConfig.name}
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-slate-400">
              {tFooter("description")}
            </p>
            <p className="text-xs font-medium tracking-wide text-amber-400">
              {tFooter("languagesSupported")}
            </p>
          </div>

          <div className="flex flex-col gap-3 md:col-span-3">
            <Heading level={3} weight="semibold" className="!text-sm !text-white">
              {tFooter("exploreTitle")}
            </Heading>
            <ul className="flex flex-col gap-2">
              {primaryNavItems.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    className="text-sm text-slate-400 transition-colors hover:text-amber-400"
                  >
                    {tNav(item.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-3 md:col-span-4">
            <Heading level={3} weight="semibold" className="!text-sm !text-white">
              {tFooter("contactTitle")}
            </Heading>
            <div className="flex flex-col gap-2 text-sm text-slate-400">
              <Text as="p" size="sm" className="!text-slate-300">
                {siteConfig.location}
              </Text>
              <Text as="p" size="sm" className="!text-slate-400">
                {siteConfig.operatingHours}
              </Text>
              <a
                href={`mailto:${siteConfig.email}`}
                className="w-fit text-slate-300 transition-colors hover:text-amber-400"
              >
                {siteConfig.email}
              </a>
              <a
                href={siteConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-fit font-medium text-amber-400 transition-colors hover:text-amber-300"
              >
                WhatsApp: {siteConfig.phone}
              </a>
            </div>
          </div>
        </div>

        <div className="my-8 opacity-20">
          <Divider />
        </div>

        <div className="flex flex-col items-start justify-between gap-3 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>{tFooter("copyright", { year })}</p>
          <p>Astryx Design System · Next.js App Router</p>
        </div>
      </Container>
    </footer>
  );
}
