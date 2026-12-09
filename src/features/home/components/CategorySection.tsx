import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Badge, Card, Heading, Icon, Text } from "@/components/astryx";
import { Container } from "@/components/shared/Container";
import { experienceCategories } from "@/config/categories";
import { Link } from "@/i18n/navigation";

const SERVICE_CARD_COLORS: Record<string, string> = {
  "day-tour": "#b45309", // Saffron Gold
  "night-tour": "#1e293b", // Midnight Bangkok
  "shell-shuan-shim": "#0f766e", // Chao Phraya Teal
  "michelin-food": "#9a3412", // Terracotta
};

export async function CategorySection() {
  const t = await getTranslations("categories");

  return (
    <section className="relative z-20 -mt-14 bg-[#f9ebd2] pb-16 pt-6 text-stone-900 md:-mt-20 md:pb-24 md:pt-8">
      {/* Organic Torn-Paper Edge Overlapping the Hero Banner */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-12 h-14 w-full overflow-hidden md:-top-16 md:h-20"
      >
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="h-full w-full fill-[#f9ebd2]"
        >
          <path d="M0,78 L36,64 L68,82 L108,52 L145,74 L192,38 L234,62 L278,44 L318,76 L362,56 L408,88 L448,66 L496,94 L542,72 L584,96 L628,68 L674,104 L718,84 L764,98 L812,64 L856,82 L904,48 L952,72 L996,42 L1046,66 L1094,34 L1144,58 L1192,30 L1242,56 L1288,36 L1338,60 L1388,38 L1440,54 L1440,120 L0,120 Z" />
        </svg>
      </div>

      <Container>
        <div className="flex flex-col gap-12 pt-4">
          {/* Editorial Heading + Tilted Stamp Badge */}
          <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
            <Heading
              level={2}
              type="display-2"
              justify="center"
              textWrap="balance"
              className="!text-[#9a3412]"
            >
              {t("title")}
            </Heading>

            <div className="-rotate-2 rounded-md border border-dashed border-[#9a3412]/50 bg-[#fbf8f1] px-3 py-1 shadow-sm">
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

          {/* 4 Scalloped Arch Service Cards in BKK Brand Colors */}
          <div className="grid gap-8 pt-6 sm:grid-cols-2 lg:grid-cols-4">
            {experienceCategories.map((category) => {
              const cardBg = SERVICE_CARD_COLORS[category.id] ?? "#9a3412";
              return (
                <Link
                  key={category.id}
                  href={`/experiences?category=${category.id}`}
                  className="group block h-full pt-8"
                >
                  <div
                    style={{ backgroundColor: cardBg }}
                    className="relative flex h-full flex-col items-center rounded-b-2xl rounded-t-xl px-5 pb-7 pt-20 text-center text-white shadow-md transition-transform duration-300 group-hover:-translate-y-1.5"
                  >
                    {/* Ornate Scalloped Crest & Circular Medallion */}
                    <div
                      style={{ backgroundColor: cardBg }}
                      className="absolute -top-10 flex h-24 w-32 items-center justify-center rounded-t-full shadow-sm"
                    >
                      <div className="relative h-20 w-20 overflow-hidden rounded-full border-4 border-[#f9ebd2] bg-white shadow-inner">
                        <Image
                          src={category.image}
                          alt={t(`items.${category.id}.name`)}
                          fill
                          className="object-cover transition-transform duration-300 group-hover:scale-110"
                          sizes="96px"
                        />
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between gap-4">
                      <div className="flex flex-col gap-2">
                        <Heading
                          level={3}
                          weight="bold"
                          justify="center"
                          className="!text-lg !text-white"
                        >
                          {t(`items.${category.id}.name`)}
                        </Heading>
                        <Text
                          as="p"
                          size="sm"
                          justify="center"
                          className="!text-white/90 leading-relaxed"
                        >
                          {t(`items.${category.id}.tagline`)}
                        </Text>
                      </div>

                      <span className="inline-flex items-center justify-center gap-1 pt-2 text-xs font-semibold uppercase tracking-wider text-amber-200 transition-colors group-hover:text-white">
                        {t("exploreLink")}
                        <Icon icon="chevronRight" size="xsm" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Editorial Welcome / Story Block */}
          <div className="mt-4 grid items-center gap-8 rounded-3xl bg-[#fbf8f1] p-6 shadow-sm md:p-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <Card padding={2} variant="default" elevation="med">
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-amber-50">
                  <Image
                    src="/images/experiences/day-tour.svg"
                    alt="Old Town Bangkok Temples"
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 40vw"
                  />
                </div>
              </Card>
            </div>

            <div className="flex flex-col gap-4 lg:col-span-7">
              <Heading
                level={3}
                type="display-3"
                className="uppercase tracking-wide !text-[#9a3412]"
              >
                Sawadee, Dear Traveler!
              </Heading>
              <Text as="p" size="base" className="!text-stone-800 leading-relaxed">
                Our crew crafts private TukTuk journeys through Bangkok with care — timed around morning temple bells, quiet canal alleys, and the exact hour street woks fire up.
              </Text>
              <Text as="p" size="base" className="!text-stone-800 leading-relaxed">
                From 60-year-old Shell Shuan Shim family kitchens to Michelin-recognized night stalls, every route is built so you experience Bangkok like a local friend is showing you around.
              </Text>
              <Text weight="semibold" size="lg" className="!text-[#9a3412] pt-1 italic">
                — The BKK by TukTuk Crew
              </Text>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
