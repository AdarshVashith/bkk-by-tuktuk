import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { AspectRatio, Badge, Card, Heading, Icon, Text } from "@/components/astryx";
import { CTAButton } from "@/components/shared/CTAButton";
import { Container } from "@/components/shared/Container";
import { EXPERIENCES } from "@/features/experiences/data/experiences";
import { formatThb } from "@/lib/utils";

interface SpotlightConfig {
  id: string;
  key: "day" | "night" | "shell" | "michelin";
  categoryId: "day-tour" | "night-tour" | "shell-shuan-shim" | "michelin-food";
  badgeVariant: "orange" | "purple" | "teal" | "yellow";
  image: string;
  reverse?: boolean;
}

const SPOTLIGHTS: SpotlightConfig[] = [
  {
    id: "day-tours",
    key: "day",
    categoryId: "day-tour",
    badgeVariant: "orange",
    image: "/images/experiences/day-tour.jpg",
  },
  {
    id: "night-tours",
    key: "night",
    categoryId: "night-tour",
    badgeVariant: "purple",
    image: "/images/experiences/night-tour.jpg",
    reverse: true,
  },
  {
    id: "food-tours",
    key: "shell",
    categoryId: "shell-shuan-shim",
    badgeVariant: "teal",
    image: "/images/food/shell-shuan-shim.jpg",
  },
  {
    id: "michelin-tours",
    key: "michelin",
    categoryId: "michelin-food",
    badgeVariant: "yellow",
    image: "/images/food/michelin-food.jpg",
    reverse: true,
  },
];

export async function TourSpotlights() {
  const t = await getTranslations("spotlights");

  return (
    <section className="py-14 md:py-20">
      <Container>
        <div className="flex flex-col gap-16 md:gap-24">
          {SPOTLIGHTS.map((spot) => {
            const matchingTours = EXPERIENCES.filter(
              (exp) => exp.category === spot.categoryId,
            );

            return (
              <div
                key={spot.id}
                id={spot.id}
                className="grid scroll-mt-24 items-center gap-8 lg:grid-cols-12 lg:gap-12"
              >
                <div
                  className={`lg:col-span-6 ${
                    spot.reverse ? "lg:order-2" : "lg:order-1"
                  }`}
                >
                  <Card padding={0} variant="default" elevation="med">
                    <div className="overflow-hidden rounded-[inherit]">
                      <AspectRatio ratio={16 / 10}>
                        <Image
                          src={spot.image}
                          alt={t(`${spot.key}.title`)}
                          fill
                          className="object-cover"
                          sizes="(max-width: 1024px) 100vw, 50vw"
                        />
                      </AspectRatio>
                    </div>
                  </Card>
                </div>

                <div
                  className={`flex flex-col gap-4 lg:col-span-6 ${
                    spot.reverse ? "lg:order-1" : "lg:order-2"
                  }`}
                >
                  <div className="w-fit">
                    <Badge
                      label={t(`${spot.key}.eyebrow`)}
                      variant={spot.badgeVariant}
                    />
                  </div>
                  <Heading level={2} type="display-2" textWrap="balance">
                    {t(`${spot.key}.title`)}
                  </Heading>
                  <Text as="p" type="large" color="secondary" textWrap="pretty">
                    {t(`${spot.key}.subtitle`)}
                  </Text>

                  <div className="flex flex-col gap-2 pt-1">
                    {matchingTours.map((tour) => (
                      <div
                        key={tour.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900"
                      >
                        <div className="flex flex-col">
                          <Text weight="semibold" size="sm">
                            {tour.title}
                          </Text>
                          <Text size="xsm" color="secondary">
                            {tour.durationHours}h · {tour.stopsCount} stops
                          </Text>
                        </div>
                        <Text weight="bold" size="sm" color="accent">
                          {formatThb(tour.priceThb)}
                        </Text>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2">
                    <CTAButton
                      label={t(`${spot.key}.cta`)}
                      href={`/experiences?category=${spot.categoryId}`}
                      variant="primary"
                      size="md"
                      endContent={<Icon icon="chevronRight" size="sm" />}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
