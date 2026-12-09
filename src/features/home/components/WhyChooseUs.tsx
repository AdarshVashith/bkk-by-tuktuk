import { getTranslations } from "next-intl/server";
import { Card, Heading, Icon, Text } from "@/components/astryx";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";

const WHY_ICONS = ["check", "success", "info", "clock"] as const;

export async function WhyChooseUs() {
  const t = await getTranslations("whyUs");
  const items = t.raw("items") as Array<{ title: string; description: string }>;

  return (
    <section className="bg-slate-900 py-14 text-white md:py-20">
      <Container>
        <div className="flex flex-col gap-10">
          <div className="flex flex-col items-center gap-3 text-center">
            <SectionHeading
              eyebrow={t("eyebrow")}
              eyebrowVariant="yellow"
              title={t("title")}
              subtitle={t("subtitle")}
              align="center"
              className="[&_h2]:!text-white [&_p]:!text-slate-300"
            />
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item, idx) => (
              <Card
                key={item.title}
                padding={5}
                variant="muted"
                elevation="none"
              >
                <div className="flex h-full flex-col gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                    <Icon
                      icon={WHY_ICONS[idx % WHY_ICONS.length]}
                      size="md"
                      color="accent"
                    />
                  </div>
                  <Heading level={3} weight="semibold">
                    {item.title}
                  </Heading>
                  <Text as="p" size="sm" color="secondary">
                    {item.description}
                  </Text>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
