import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { AspectRatio, Badge, Card, Heading, Icon, Text } from "@/components/astryx";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { experienceCategories } from "@/config/categories";
import { Link } from "@/i18n/navigation";

export async function CategorySection() {
  const t = await getTranslations("categories");

  return (
    <section className="py-14 md:py-20">
      <Container>
        <div className="flex flex-col gap-10">
          <SectionHeading
            eyebrow={t("eyebrow")}
            eyebrowVariant="teal"
            title={t("title")}
            subtitle={t("subtitle")}
            align="center"
          />

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {experienceCategories.map((category) => (
              <Link
                key={category.id}
                href={`/experiences?category=${category.id}`}
                className="group block h-full"
              >
                <Card padding={0} variant="default" elevation="low" height="100%">
                  <div className="flex h-full flex-col overflow-hidden rounded-[inherit]">
                    <div className="overflow-hidden bg-slate-100 dark:bg-slate-900">
                      <AspectRatio ratio={16 / 10}>
                        <Image
                          src={category.image}
                          alt={t(`items.${category.id}.name`)}
                          fill
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                          sizes="(max-width: 768px) 100vw, 25vw"
                        />
                      </AspectRatio>
                    </div>
                    <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                      <div className="flex flex-col gap-2">
                        <div className="w-fit">
                          <Badge
                            label={t(`items.${category.id}.name`)}
                            variant={category.badgeVariant}
                          />
                        </div>
                        <Heading level={3} weight="semibold">
                          {t(`items.${category.id}.name`)}
                        </Heading>
                        <Text as="p" size="sm" color="secondary">
                          {t(`items.${category.id}.tagline`)}
                        </Text>
                      </div>
                      <span className="inline-flex items-center gap-1 text-sm font-medium text-amber-700 transition-colors group-hover:text-amber-600 dark:text-amber-400">
                        {t("exploreLink")}
                        <Icon icon="chevronRight" size="xsm" />
                      </span>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
