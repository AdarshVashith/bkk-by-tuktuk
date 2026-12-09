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

      {/* Shared SVG Scalloped Arch ClipPath (normalized 0..1 coordinates) */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <clipPath id="bkk-scalloped-arch" clipPathUnits="objectBoundingBox">
            <path d="M0.5,0.02 C0.55,0.08 0.62,0.11 0.67,0.10 C0.70,0.17 0.77,0.22 0.83,0.22 C0.84,0.30 0.89,0.36 0.94,0.39 C0.92,0.47 0.94,0.55 0.98,0.61 L0.98,1 L0.02,1 L0.02,0.61 C0.06,0.55 0.08,0.47 0.06,0.39 C0.11,0.36 0.16,0.30 0.17,0.22 C0.23,0.22 0.30,0.17 0.33,0.10 C0.38,0.11 0.45,0.08 0.5,0.02 Z" />
          </clipPath>
        </defs>
      </svg>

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

          {/* 4 Scalloped-Arch Envelope Stamp Service Cards */}
          <div className="grid gap-8 pt-2 sm:grid-cols-2 lg:grid-cols-4">
            {experienceCategories.map((category) => {
              const cardBg = SERVICE_CARD_COLORS[category.id] ?? "#9a3412";
              return (
                <Link
                  key={category.id}
                  href={`/experiences?category=${category.id}`}
                  className="group flex h-full flex-col transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5"
                >
                  {/* Top Scalloped Arch Image Frame */}
                  <div className="relative mx-auto -mb-10 aspect-[5/4] w-[88%] overflow-hidden">
                    <div
                      className="relative h-full w-full overflow-hidden shadow-md"
                      style={{
                        clipPath: "url(#bkk-scalloped-arch)",
                        backgroundColor: cardBg,
                      }}
                    >
                      <Image
                        src={category.image}
                        alt={t(`items.${category.id}.name`)}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        sizes="(max-width: 768px) 80vw, 22vw"
                      />
                    </div>
                  </div>

                  {/* V-Cut Envelope Pocket Card with Stamp Border */}
                  <div className="relative flex flex-1 flex-col">
                    {/* V-Notch Envelope Lip */}
                    <div
                      style={{
                        backgroundColor: cardBg,
                        clipPath:
                          "polygon(0 0, 50% 42px, 100% 0, 100% 100%, 0 100%)",
                      }}
                      className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-b-xl border-x-2 border-b-2 border-dashed border-[#f9ebd2]/65 px-5 pb-6 pt-14 text-center text-white shadow-lg"
                    >
                      {/* Subtle Mandala Seal Watermark behind Title */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none mx-auto -mt-4 mb-2 h-16 w-16 rounded-full border-2 border-dashed border-white/15 bg-white/5"
                      />

                      <div className="-mt-12 flex flex-1 flex-col justify-between gap-4">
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

                        <span className="inline-flex items-center justify-center gap-1 pt-2 text-xs font-semibold uppercase tracking-wider text-amber-200 underline decoration-amber-200/60 underline-offset-4 transition-colors group-hover:text-white">
                          {t("exploreLink")}
                          <Icon icon="chevronRight" size="xsm" />
                        </span>
                      </div>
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
