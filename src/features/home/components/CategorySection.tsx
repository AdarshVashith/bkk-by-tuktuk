import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Card, Heading, Icon, Text } from "@/components/astryx";
import { Container } from "@/components/shared/Container";
import { experienceCategories } from "@/config/categories";
import { Link } from "@/i18n/navigation";

export async function CategorySection() {
  const t = await getTranslations("categories");

  return (
    <section className="relative rounded-t-[36px] bg-[#a9c6d2] py-14 text-stone-900 md:rounded-t-[48px] md:py-20">
      <Container>
        <div className="flex flex-col gap-12">
          <div className="flex flex-col items-center gap-2 text-center">
            <Heading
              level={2}
              type="display-2"
              justify="center"
              className="uppercase tracking-wide !text-stone-900"
            >
              {t("title")}
            </Heading>
            <Text
              as="p"
              type="large"
              justify="center"
              className="max-w-2xl !text-stone-800"
            >
              {t("subtitle")}
            </Text>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {experienceCategories.map((category) => (
              <Link
                key={category.id}
                href={`/experiences?category=${category.id}`}
                className="group block h-full"
              >
                <Card padding={3} variant="default" elevation="low" height="100%">
                  <div className="flex h-full flex-col justify-between gap-3">
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-full rounded-b-lg bg-stone-100">
                      <Image
                        src={category.image}
                        alt={t(`items.${category.id}.name`)}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                        sizes="(max-width: 768px) 100vw, 25vw"
                      />
                    </div>
                    <div className="flex flex-col items-center gap-1 px-1 pb-1 text-center">
                      <Heading level={3} weight="bold" justify="center" className="!text-base !text-stone-900">
                        {t(`items.${category.id}.name`)}
                      </Heading>
                      <Text as="p" size="xsm" justify="center" className="!text-stone-600">
                        {t(`items.${category.id}.tagline`)}
                      </Text>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>

          {/* Minimalist decorative TukTuk emblem divider */}
          <div className="flex items-center justify-center gap-4 py-2 opacity-80">
            <span className="h-px w-16 bg-stone-800/40" />
            <Icon icon="chevronRight" size="sm" />
            <Image
              src="/logos/bkk-logo.svg"
              alt="BKK by TukTuk"
              width={32}
              height={32}
              className="h-8 w-8 rounded-lg"
            />
            <Icon icon="chevronLeft" size="sm" />
            <span className="h-px w-16 bg-stone-800/40" />
          </div>

          {/* Editorial Welcome / Story Block */}
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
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
