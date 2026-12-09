import { getTranslations } from "next-intl/server";
import { Card, Heading, Icon, Text } from "@/components/astryx";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { CurvedScrollReveal } from "./CurvedScrollReveal";

const WHY_ICONS = ["check", "success", "info", "clock"] as const;

export async function WhyChooseUs() {
  const t = await getTranslations("whyUs");
  const items = t.raw("items") as Array<{ title: string; description: string }>;

  return (
    <CurvedScrollReveal bgColor="#fbf8f1">
      <Container>
        <div className="flex flex-col gap-10">
          <div className="flex flex-col items-center gap-3 text-center">
            <SectionHeading
              eyebrow={t("eyebrow")}
              eyebrowVariant="orange"
              title={t("title")}
              subtitle={t("subtitle")}
              align="center"
              className="[&_h2]:!text-slate-900 [&_p]:!text-slate-700"
            />
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item, idx) => (
              <Card
                key={item.title}
                padding={5}
                variant="default"
                elevation="low"
              >
                <div className="flex h-full flex-col gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100/80 text-[#9a3412]">
                    <Icon
                      icon={WHY_ICONS[idx % WHY_ICONS.length]}
                      size="md"
                      color="accent"
                    />
                  </div>
                  <Heading level={3} weight="semibold" className="!text-slate-900">
                    {item.title}
                  </Heading>
                  <Text as="p" size="sm" color="secondary" className="!text-slate-600">
                    {item.description}
                  </Text>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </Container>
    </CurvedScrollReveal>
  );
}
