import { TornEdge } from "@/features/home/components/TornEdge";
import { getTranslations } from "next-intl/server";
import { Badge, Heading, Text } from "@/components/astryx";
import { Container } from "@/components/shared/Container";
import { experienceCategories } from "@/config/categories";
import {
  AnimatedServiceCards,
  type ServiceCardItem,
} from "./AnimatedServiceCards";
import { BangkokRouteMapSvg } from "./BangkokRouteMapSvg";

const SERVICE_CARD_COLORS: Record<string, string> = {
  "day-tour": "#004c9e",
  "night-tour": "#003873",
  "shell-shuan-shim": "#0865b5",
  "michelin-food": "#004586",
};

export async function CategorySection({
  images,
}: {
  images: import("@/features/beta/content").SiteImages;
}) {
  const t = await getTranslations("categories");

  const serviceItems: ServiceCardItem[] = experienceCategories.map((cat) => ({
    id: cat.id,
    name: t(`items.${cat.id}.name`),
    tagline: t(`items.${cat.id}.tagline`),
    image: images[cat.id],
    color: SERVICE_CARD_COLORS[cat.id] ?? "#004c9e",
    exploreLabel: t("exploreLink"),
  }));

  return (
    <section className="relative z-20 -mt-14 bg-[#fff0df] pb-16 pt-6 text-stone-900 md:-mt-20 md:pb-24 md:pt-8">
      <TornEdge className="text-[#fff0df]" />

      {/* Shared SVG Scalloped Arch ClipPath (normalized 0..1 coordinates) */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <clipPath id="bkk-scalloped-arch" clipPathUnits="objectBoundingBox">
            <path d="M0.5,0.02 C0.55,0.08 0.62,0.11 0.67,0.10 C0.70,0.17 0.77,0.22 0.83,0.22 C0.84,0.30 0.89,0.36 0.94,0.39 C0.92,0.47 0.94,0.55 0.98,0.61 L0.98,1 L0.02,1 L0.02,0.61 C0.06,0.55 0.08,0.47 0.06,0.39 C0.11,0.36 0.16,0.30 0.17,0.22 C0.23,0.22 0.30,0.17 0.33,0.10 C0.38,0.11 0.45,0.08 0.5,0.02 Z" />
          </clipPath>
        </defs>
      </svg>

      <Container>
        <div className="flex flex-col gap-14 pt-4">
          {/* Editorial Heading + Tilted Stamp Badge */}
          <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
            <Heading
              level={2}
              type="display-2"
              justify="center"
              textWrap="balance"
              className="!text-[#004c9e]"
            >
              {t("title")}
            </Heading>

            <div className="-rotate-2 rounded-md border border-dashed border-[#004c9e]/50 bg-[#ffffff] px-3 py-1 shadow-sm">
              <Badge label={t("eyebrow")} variant="orange" />
            </div>

            <Text
              as="p"
              type="large"
              justify="center"
              className="pt-1 !text-stone-700"
            >
              {t("subtitle")}
            </Text>
          </div>

          {/* Staggered Animated 4K HD Service Cards */}
          <AnimatedServiceCards items={serviceItems} />

          {/* Open Editorial Full-Bangkok Map (Left) + Story Copy (Right) with generous spacing */}
          <div className="mt-12 grid items-center gap-10 pt-10 md:mt-20 md:pt-14 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <BangkokRouteMapSvg />
            </div>

            <div className="flex flex-col gap-4 lg:col-span-6">
              <Heading
                level={3}
                type="display-3"
                className="uppercase tracking-wide !text-[#004c9e]"
              >
                Sawadee, Dear Traveler!
              </Heading>
              <Text
                as="p"
                size="base"
                className="!text-stone-800 leading-relaxed"
              >
                Our crew crafts private TukTuk journeys through Bangkok with
                care — timed around morning temple bells, quiet canal alleys,
                and the exact hour street woks fire up.
              </Text>
              <Text
                as="p"
                size="base"
                className="!text-stone-800 leading-relaxed"
              >
                From 60-year-old Shell Shuan Shim family kitchens to
                Michelin-recognized night stalls, every route is built so you
                experience Bangkok like a local friend is showing you around.
              </Text>
              <Text
                weight="semibold"
                size="lg"
                className="!text-[#004c9e] pt-1 italic"
              >
                — The BKK by TukTuk Crew
              </Text>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
