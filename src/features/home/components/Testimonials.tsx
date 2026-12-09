import { getTranslations } from "next-intl/server";
import { Avatar, Badge, Card, Text } from "@/components/astryx";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";

export async function Testimonials() {
  const t = await getTranslations("testimonials");
  const items = t.raw("items") as Array<{
    quote: string;
    author: string;
    origin: string;
    tour: string;
  }>;

  return (
    <section className="bg-[#fbf8f1] py-14 md:py-20">
      <Container>
        <div className="flex flex-col gap-10">
          <SectionHeading
            eyebrow={t("eyebrow")}
            eyebrowVariant="teal"
            title={t("title")}
            subtitle={t("subtitle")}
            align="center"
          />

          <div className="grid gap-6 md:grid-cols-3">
            {items.map((item) => (
              <Card key={item.author} padding={5} variant="default" elevation="low">
                <div className="flex h-full flex-col justify-between gap-5">
                  <div className="flex flex-col gap-3">
                    <div className="w-fit">
                      <Badge label="★★★★★" variant="yellow" />
                    </div>
                    <Text as="p" size="base">
                      “{item.quote}”
                    </Text>
                  </div>

                  <div className="flex items-center gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                    <Avatar name={item.author} size="md" />
                    <div className="flex flex-col">
                      <Text weight="semibold" size="sm">
                        {item.author}
                      </Text>
                      <Text size="xsm" color="secondary">
                        {item.origin} · {item.tour}
                      </Text>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
