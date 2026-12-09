import Image from "next/image";
import { getTranslations } from "next-intl/server";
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
          <path d="M0,120 L0,92 C110,84 190,62 280,68 C330,71 360,82 410,80 L418,54 L424,54 L424,38 L428,24 L432,38 L432,54 L438,54 L446,80 C490,82 540,68 610,72 C655,75 685,84 720,82 L732,46 L740,22 L746,6 L752,22 L760,46 L772,82 C820,80 865,64 930,62 C985,60 1030,76 1085,78 L1095,58 L1115,58 L1115,48 L1132,48 L1138,58 L1145,78 C1210,78 1280,66 1355,72 C1395,75 1420,82 1440,86 L1440,120 Z" />
        </svg>
      </div>

      {/* Editorial Content Row (compact so full footer fits without scrolling) */}
      <Container className="relative z-10 pb-2 pt-10 md:pb-3 md:pt-12">
        <div className="grid gap-8 md:grid-cols-12">
          {/* Left Column: Minimalist Framed Brand Box + 2-Line Copyright */}
          <div className="flex flex-col justify-between gap-8 md:col-span-6">
            <Link
              href="/"
              className="w-fit border border-stone-300 bg-[#f5f4f0] px-5 py-2.5 transition-colors hover:border-stone-500"
            >
              <span className="font-serif text-sm font-semibold tracking-widest uppercase text-stone-900">
                {siteConfig.name}
              </span>
            </Link>

            <div className="flex flex-col gap-0.5 text-xs leading-relaxed text-stone-500">
              <p>{tFooter("copyright", { year })}</p>
              <p>{tFooter("languagesSupported")}</p>
            </div>
          </div>

          {/* Right Column 1: Explore */}
          <div className="flex flex-col gap-3 md:col-span-3">
            <p className="text-sm font-normal text-stone-400">
              {tFooter("exploreTitle")}
            </p>
            <ul className="flex flex-col gap-2">
              {primaryNavItems.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    className="text-sm font-normal text-stone-700 transition-colors hover:text-[#9a3412]"
                  >
                    {tNav(item.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Column 2: Contact */}
          <div className="flex flex-col gap-3 md:col-span-3">
            <p className="text-sm font-normal text-stone-400">
              {tFooter("contactTitle")}
            </p>
            <div className="flex flex-col gap-2 text-sm font-normal text-stone-700">
              <p>{siteConfig.location}</p>
              <p>{siteConfig.operatingHours}</p>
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
                className="w-fit transition-colors hover:text-[#9a3412]"
              >
                WhatsApp: {siteConfig.phone}
              </a>
            </div>
          </div>
        </div>
      </Container>

      {/* Centered Monochrome Bangkok Sketch with feathered edges & ~10% reduced height */}
      <div className="relative w-full overflow-hidden">
        <div
          className="relative mx-auto w-[90%] overflow-hidden md:w-[62%]"
          style={{
            maskImage:
              "radial-gradient(ellipse 92% 92% at 50% 62%, black 58%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 92% 92% at 50% 62%, black 58%, transparent 100%)",
          }}
        >
          <Image
            src="/images/bangkok/footer-skyline-sketch.jpg"
            alt="Architectural sketch of Bangkok skyline including Grand Palace, Wat Arun, and a TukTuk"
            width={1344}
            height={756}
            unoptimized
            quality={95}
            className="-mt-[27%] block h-auto w-full mix-blend-multiply"
          />
        </div>
      </div>
    </footer>
  );
}
