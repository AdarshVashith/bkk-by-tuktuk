import { TopTours } from "@/features/home/components/TopTours";
import { topTourIds, imageDefaults } from "@/features/beta/content";
import { localizedSettings } from "@/features/beta/server";
import { TornEdge } from "@/features/home/components/TornEdge";
import { setRequestLocale } from "next-intl/server";
import { CategorySection } from "@/features/home/components/CategorySection";
import { HeroSection } from "@/features/home/components/HeroSection";

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const config = await localizedSettings(locale);
  const images = { ...imageDefaults, ...config.images };
  const picks = topTourIds(config).flatMap((id) =>
    config.tours.filter((t) => t.slug === id && t.published !== false),
  );
  const slides = [images.hero, ...(config.heroExtras ?? [])];

  return (
    <>
      <HeroSection images={slides} />
      <CategorySection images={images} />
      <TopTours tours={picks} locale={locale} />
      <section
        id="about"
        className="relative z-20 overflow-clip scroll-mt-20 bg-[#fff0df]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 [clip-path:inset(0)]"
        >
          <div
            style={{ backgroundImage: `url("${images.about}")` }}
            className="fixed inset-0 bg-cover bg-center motion-reduce:absolute"
          />
          <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,0,0,0.55),rgba(0,0,0,0.72)_55%,rgba(0,0,0,0.62))]" />
        </div>
        <div
          aria-hidden="true"
          className="about-edge pointer-events-none absolute inset-x-0 bottom-full h-24 bg-[#fff0df]"
        >
          <TornEdge className="text-[#fff0df] top-[calc(100%-1px)]! rotate-180" />
        </div>
        <div className="about-copy relative mx-auto max-w-4xl px-6 pt-24 pb-36 md:pt-32">
          <h2 className="mb-6 text-[#ff8600]! text-center text-4xl! font-bold tracking-tight md:text-5xl!">
            {locale === "zh" ? "关于 BKK by TukTuk" : "About BKK by TukTuk"}
          </h2>
          <div className="space-y-6 text-center [&>p]:text-center! [&>p]:text-pretty [&>p]:text-lg! [&>p]:font-medium! [&>p]:leading-relaxed! [&>p]:text-white! md:[&>p]:text-[22px]! [text-shadow:0_1px_4px_rgba(0,0,0,0.65)]">
            <p>
              {locale === "zh"
                ? "BKK by TukTuk 是一家位于曼谷的观光、文化和美食体验公司。我们带领游客跳出传统观光路线，乘坐嘟嘟车体验曼谷。"
                : "BKK by TukTuk is a Bangkok-based sightseeing, cultural and culinary experience company. It takes tourists beyond conventional sightseeing and lets them experience the city by TukTuk."}
            </p>
            <p>
              {locale === "zh"
                ? "每趟私人嘟嘟车之旅都将曼谷的景点、文化与美食融入精心设计的行程，并提供上门接送服务，让游客以更地道、更有趣的方式探索曼谷。"
                : "Each experience combines Bangkok's sights, culture and food into a curated, private TukTuk tour, with door-to-door pickup and drop-off. It is designed for tourists who want to discover the city in a more authentic and engaging way."}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
