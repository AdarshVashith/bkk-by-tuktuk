import { BrandLogo } from "@/components/shared/BrandLogo";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/shared/Container";
import { experienceCategories } from "@/config/categories";
import { primaryNavItems } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { Link } from "@/i18n/navigation";

export async function Footer({
  logo,
}: {
  logo: string;
  skyline?: string;
}) {
  const tFooter = await getTranslations("footer");
  const tNav = await getTranslations("nav");
  const tCats = await getTranslations("categories");
  const year = 2026;

  return (
    <footer className="relative z-30 bg-[#112c4a] text-white">
      {/* Top Bangkok Skyline & TukTuk Silhouette Cutout rising cleanly over About section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-20 h-20 w-full overflow-hidden md:-top-28 md:h-28"
      >
        <svg
          viewBox="0 0 1440 140"
          preserveAspectRatio="none"
          className="block h-full w-full fill-[#112c4a]"
        >
          {/* Base rolling riverfront horizon */}
          <path d="M0,140 L0,104 C160,92 310,98 470,102 C640,106 820,90 1010,96 C1190,102 1320,92 1440,98 L1440,140 Z" />

          {/* Left: Grand Palace multi-tiered Thai roofs with chofah finials */}
          <path d="M72,102 L72,82 L94,68 L116,82 L116,102 Z" />
          <path d="M126,102 L126,74 L144,58 L158,42 L162,22 L166,42 L180,58 L198,74 L198,102 Z" />
          <path
            d="M144,58 L138,50 M180,58 L186,50"
            stroke="#112c4a"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path d="M206,102 L206,78 L226,64 L246,78 L246,102 Z" />
          {/* Golden Chedi silhouette */}
          <path d="M264,102 L268,74 L274,52 L278,24 L282,52 L288,74 L292,102 Z" />

          {/* Left-Center: Classic Bangkok TukTuk Silhouette */}
          <g transform="translate(340 58)">
            <path d="M6,34 C6,22 14,14 26,14 L52,14 C62,14 70,22 70,34 L70,44 L6,44 Z" />
            <path d="M14,16 L22,2 L52,2 L60,16 Z" />
            <circle cx="18" cy="44" r="7" />
            <circle cx="56" cy="44" r="7" />
          </g>

          {/* Center: Wat Arun Stepped Prang & 4 Corner Spires */}
          <path d="M634,104 L638,80 L644,68 L650,80 L654,104 Z" />
          <path d="M666,104 L672,72 L684,54 L692,32 L696,10 L700,32 L708,54 L720,72 L726,104 Z" />
          <path d="M738,104 L742,80 L748,68 L754,80 L758,104 Z" />

          {/* Center-Right: Giant Swing (Sao Chingcha) */}
          <path d="M810,102 L818,36 L824,36 L818,102 Z" />
          <path d="M858,102 L850,36 L856,36 L864,102 Z" />
          <path d="M812,34 L862,34 L860,42 L814,42 Z" />

          {/* Asiatique Riverside Ferris Wheel */}
          <g transform="translate(935 56)" stroke="#112c4a" fill="none">
            <circle cx="0" cy="0" r="24" strokeWidth="3.5" />
            <circle cx="0" cy="0" r="6" fill="#112c4a" />
            <path
              d="M-16,18 L0,0 L16,18 M-24,0 L24,0 M0,-24 L0,24 M-17,-17 L17,17 M17,-17 L-17,17"
              strokeWidth="1.8"
            />
            <path d="M-12,44 L0,0 L12,44" strokeWidth="3.5" />
          </g>

          {/* Right: Mahanakhon Pixelated Tower & Modern Bangkok Skyline */}
          <path d="M1020,100 L1020,56 L1042,56 L1042,100 Z" />
          <path d="M1052,100 L1052,22 L1078,22 L1078,44 L1070,44 L1070,56 L1078,56 L1078,100 Z" />
          <path d="M1088,100 L1088,48 L1112,48 L1112,100 Z" />

          {/* Far Right: Rama VIII Cable-Stayed Bridge & Palm Trees */}
          <path d="M1196,100 L1200,26 L1205,26 L1209,100 Z" />
          <path
            d="M1140,96 L1202,30 L1264,96"
            stroke="#112c4a"
            strokeWidth="2"
            fill="none"
          />
          <path
            d="M1158,96 L1202,42 L1246,96"
            stroke="#112c4a"
            strokeWidth="1.5"
            fill="none"
          />
          <g transform="translate(1310 66)">
            <rect x="-2" y="8" width="4" height="28" />
            <path d="M0,10 C-14,4 -22,12 -24,18 C-16,14 -8,14 0,12 C8,14 16,14 24,18 C22,12 14,4 0,10 Z" />
            <path d="M0,10 C-10,-2 -18,0 -20,6 C-12,4 -5,6 0,10 C5,6 12,4 20,6 C18,0 10,-2 0,10 Z" />
          </g>
        </svg>
      </div>

      {/* Main Footer Content with generous top/bottom margin so everything stays clearly visible */}
      <Container className="relative z-10 pb-10 pt-14 md:pb-12 md:pt-16">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="flex flex-col gap-4 md:col-span-4">
            <Link
              href="/"
              aria-label={siteConfig.name}
              className="w-fit rounded-xl py-1 transition-opacity hover:opacity-85"
            >
              <BrandLogo large inverted src={logo} />
            </Link>
            <p className="max-w-xs text-sm leading-relaxed !text-slate-300">
              Private Bangkok culture &amp; culinary TukTuk experiences crafted
              by local storytellers.
            </p>
          </div>

          {/* Experiences Column */}
          <div className="flex flex-col gap-3 md:col-span-3">
            <p className="text-sm font-semibold tracking-wide !text-white">
              Experiences
            </p>
            <ul className="flex flex-col gap-2">
              {experienceCategories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/experiences?category=${cat.id}`}
                    className="text-sm text-slate-300 transition-colors hover:text-[#ff8600]"
                  >
                    {tCats(`items.${cat.id}.name`)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Explore Column */}
          <div className="flex flex-col gap-3 md:col-span-2">
            <p className="text-sm font-semibold tracking-wide !text-white">
              {tFooter("exploreTitle")}
            </p>
            <ul className="flex flex-col gap-2">
              {primaryNavItems.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    className={`text-sm transition-colors hover:text-[#ff8600] ${
                      item.key === "shellShuanShim"
                        ? "font-semibold text-[#ff8600] hover:underline"
                        : "text-slate-300"
                    }`}
                  >
                    {tNav(item.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Hours Column */}
          <div className="flex flex-col gap-3 md:col-span-3">
            <p className="text-sm font-semibold tracking-wide !text-white">
              {tFooter("contactTitle")}
            </p>
            <div className="flex flex-col gap-2 text-sm text-slate-300">
              <p className="!text-slate-300">{siteConfig.location}</p>
              <p className="!text-slate-300">{siteConfig.operatingHours}</p>
              <a
                href={`mailto:${siteConfig.email}`}
                className="w-fit text-slate-300 transition-colors hover:text-white"
              >
                {siteConfig.email}
              </a>
              <a
                href={siteConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-fit font-semibold text-[#ff8600] transition-opacity hover:opacity-90"
              >
                Chat on WhatsApp →
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Back to Top Bar */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs text-slate-400">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <p className="!text-slate-400">{tFooter("copyright", { year })}</p>
            <p className="!text-slate-400">{tFooter("languagesSupported")}</p>
          </div>
          <a
            href="#top"
            className="rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
          >
            Back to top ↑
          </a>
        </div>
      </Container>
    </footer>
  );
}
