import Image from "next/image";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/shared/Container";
import { primaryNavItems } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { Link } from "@/i18n/navigation";

export async function Footer({
  logo,
  skyline,
}: {
  logo: string;
  skyline: string;
}) {
  const tFooter = await getTranslations("footer");
  const tNav = await getTranslations("nav");
  const year = 2026;

  return (
    <footer className="relative bg-[#eef5fc] text-stone-800">
      {/* Top Bangkok Skyline & TukTuk Silhouette Cutout rising over FAQ */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-20 h-20 w-full overflow-hidden md:-top-28 md:h-28"
      >
        <svg
          viewBox="0 0 1440 140"
          preserveAspectRatio="none"
          className="block h-full w-full fill-[#eef5fc]"
        >
          {/* Base rolling riverfront horizon */}
          <path d="M0,140 L0,104 C160,92 310,98 470,102 C640,106 820,90 1010,96 C1190,102 1320,92 1440,98 L1440,140 Z" />

          {/* Left: Grand Palace multi-tiered Thai roofs with chofah finials */}
          <path d="M72,102 L72,82 L94,68 L116,82 L116,102 Z" />
          <path d="M126,102 L126,74 L144,58 L158,42 L162,22 L166,42 L180,58 L198,74 L198,102 Z" />
          <path
            d="M144,58 L138,50 M180,58 L186,50"
            stroke="#eef5fc"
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
          <g transform="translate(935 56)" stroke="#eef5fc" fill="none">
            <circle cx="0" cy="0" r="24" strokeWidth="3.5" />
            <circle cx="0" cy="0" r="6" fill="#eef5fc" />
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
            stroke="#eef5fc"
            strokeWidth="2"
            fill="none"
          />
          <path
            d="M1158,96 L1202,42 L1246,96"
            stroke="#eef5fc"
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

      {/* Editorial Content Row with comfortable breathing room */}
      <Container className="relative z-10 pb-4 pt-14 md:pb-6 md:pt-16">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Left Column: Minimalist Framed Brand Box + 2-Line Copyright */}
          <div className="flex flex-col justify-between gap-10 md:col-span-6">
            <Link
              href="/"
              aria-label={siteConfig.name}
              className="w-fit rounded-xl py-2.5 transition-opacity hover:opacity-80"
            >
              <BrandLogo large src={logo} />
            </Link>

            <div className="flex flex-col gap-0.5 text-sm leading-relaxed text-stone-600">
              <p>{tFooter("copyright", { year })}</p>
              <p>{tFooter("languagesSupported")}</p>
            </div>
          </div>

          {/* Right Column 1: Explore */}
          <div className="flex flex-col gap-3 md:col-span-3">
            <p className="text-base font-semibold text-[#004c9e]">
              {tFooter("exploreTitle")}
            </p>
            <ul className="flex flex-col gap-2">
              {primaryNavItems.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    className="text-sm font-normal text-stone-700 transition-colors hover:text-[#004c9e]"
                  >
                    {tNav(item.key)}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/shell-shuan-shim"
                  className="text-sm font-semibold text-[#004c9e] hover:underline"
                >
                  Shell Shuan Shim food guide
                </Link>
              </li>
            </ul>
          </div>

          {/* Right Column 2: Contact */}
          <div className="flex flex-col gap-3 md:col-span-3">
            <p className="text-base font-semibold text-[#004c9e]">
              {tFooter("contactTitle")}
            </p>
            <div className="flex flex-col gap-2 text-sm font-normal text-stone-700">
              <p>{siteConfig.location}</p>
              <p>{siteConfig.operatingHours}</p>
              <a
                href={`mailto:${siteConfig.email}`}
                className="w-fit transition-colors hover:text-[#004c9e]"
              >
                {siteConfig.email}
              </a>
              <a
                href={siteConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-fit transition-colors hover:text-[#004c9e]"
              >
                WhatsApp: {siteConfig.phone}
              </a>
            </div>
          </div>
        </div>
      </Container>

      {/* Centered Monochrome Bangkok Sketch: full 72% width, no cropping, soft top & edge fade */}
      <div className="relative w-full overflow-hidden">
        <div
          className="relative mx-auto w-[96%] overflow-hidden md:w-[72%]"
          style={{
            maskImage:
              "linear-gradient(to bottom, transparent 18%, black 46%, black 100%), linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)",
            maskComposite: "intersect",
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 18%, black 46%, black 100%), linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)",
            WebkitMaskComposite: "source-in",
          }}
        >
          <Image
            src={skyline}
            alt=""
            width={1344}
            height={756}
            unoptimized
            quality={95}
            className="-mt-[18%] block h-auto w-full mix-blend-multiply"
          />
        </div>
      </div>
    </footer>
  );
}
