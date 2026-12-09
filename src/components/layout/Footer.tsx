import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Text } from "@/components/astryx";
import { Container } from "@/components/shared/Container";
import { primaryNavItems } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { Link } from "@/i18n/navigation";

export async function Footer() {
  const tFooter = await getTranslations("footer");
  const tNav = await getTranslations("nav");
  const year = 2026;

  return (
    <footer className="relative bg-[#f5f4f0] text-stone-800">
      {/* Top Bangkok Skyline Silhouette Cutout rising over the previous section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-14 h-16 w-full overflow-hidden md:-top-20 md:h-24"
      >
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="block h-full w-full fill-[#f5f4f0]"
        >
          {/* Rolling horizon + Bangkok temple spires, Giant Swing, palms & TukTuk silhouette */}
          <path d="M0,120 L0,92 C110,84 190,62 280,68 C330,71 360,82 410,80 L418,54 L424,54 L424,38 L428,24 L432,38 L432,54 L438,54 L446,80 C490,82 540,68 610,72 C655,75 685,84 720,82 L732,46 L740,22 L746,6 L752,22 L760,46 L772,82 C820,80 865,64 930,62 C985,60 1030,76 1085,78 L1095,58 L1115,58 L1115,48 L1132,48 L1138,58 L1145,78 C1210,78 1280,66 1355,72 C1395,75 1420,82 1440,86 L1440,120 Z" />
        </svg>
      </div>

      {/* Editorial Footer Columns (Arcus-inspired placement) */}
      <Container className="relative z-10 pb-8 pt-10 md:pt-14">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Left Column: Framed Brand Box + Copyright */}
          <div className="flex flex-col justify-between gap-8 md:col-span-6">
            <Link
              href="/"
              className="flex w-fit items-center gap-2.5 border border-stone-300 bg-white/80 px-3.5 py-2 shadow-2xs transition-colors hover:border-stone-400"
            >
              <Image
                src="/logos/bkk-logo.svg"
                alt={siteConfig.name}
                width={26}
                height={26}
                className="h-6.5 w-6.5 rounded-md"
              />
              <span className="font-serif text-sm font-bold tracking-widest uppercase text-stone-900">
                {siteConfig.name}
              </span>
            </Link>

            <div className="flex flex-col gap-1.5 text-xs text-stone-500">
              <p>{tFooter("copyright", { year })}</p>
              <p className="text-stone-400">{tFooter("languagesSupported")}</p>
            </div>
          </div>

          {/* Right Column 1: Explore / Navigation */}
          <div className="flex flex-col gap-3 md:col-span-3">
            <Text size="sm" weight="medium" className="!text-stone-400">
              {tFooter("exploreTitle")}
            </Text>
            <ul className="flex flex-col gap-2">
              {primaryNavItems.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    className="text-sm font-medium text-stone-700 transition-colors hover:text-[#9a3412]"
                  >
                    {tNav(item.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Column 2: Contact & Hours */}
          <div className="flex flex-col gap-3 md:col-span-3">
            <Text size="sm" weight="medium" className="!text-stone-400">
              {tFooter("contactTitle")}
            </Text>
            <div className="flex flex-col gap-2 text-sm text-stone-700">
              <p>{siteConfig.location}</p>
              <p className="text-stone-500">{siteConfig.operatingHours}</p>
              <a
                href={`mailto:${siteConfig.email}`}
                className="w-fit transition-colors hover:text-[#9a3412]"
              >
                {siteConfig.email}
              </a>
              <a
                href={siteConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-fit font-medium text-[#9a3412] transition-colors hover:underline"
              >
                WhatsApp: {siteConfig.phone}
              </a>
            </div>
          </div>
        </div>
      </Container>

      {/* Bottom Monochrome Architectural Bangkok Skyline Sketch */}
      <div className="relative w-full overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-16 bg-gradient-to-b from-[#f5f4f0] to-transparent" />
        <div className="relative mx-auto h-48 w-full max-w-[1600px] sm:h-64 md:h-80 lg:h-96">
          <Image
            src="/images/bangkok/footer-skyline-sketch.jpg"
            alt="Architectural sketch of Bangkok skyline including Grand Palace, Wat Arun, and a TukTuk"
            fill
            unoptimized
            quality={95}
            sizes="100vw"
            className="object-cover object-bottom mix-blend-multiply"
          />
        </div>
      </div>
    </footer>
  );
}
