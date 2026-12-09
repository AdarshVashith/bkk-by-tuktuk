"use client";

import { useTranslations } from "next-intl";
import { Card, Collapsible, CollapsibleGroup, Text } from "@/components/astryx";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";

export function FAQSection() {
  const t = useTranslations("faq");
  const items = t.raw("items") as Array<{ question: string; answer: string }>;

  return (
    <section
      id="faq"
      className="scroll-mt-24 bg-gradient-to-t from-[#edd9b4] via-[#f9ebd2]/60 to-[#fbf8f1] pb-24 pt-14 md:pb-32 md:pt-20"
    >
      <Container size="narrow">
        <div className="flex flex-col gap-10">
          <SectionHeading
            eyebrow={t("eyebrow")}
            eyebrowVariant="neutral"
            title={t("title")}
            subtitle={t("subtitle")}
            align="center"
          />

          <Card padding={4} variant="default" elevation="low">
            <CollapsibleGroup type="single" defaultValue="faq-0" hasDividers density="spacious">
              {items.map((item, index) => (
                <Collapsible
                  key={item.question}
                  value={`faq-${index}`}
                  trigger={
                    <Text weight="semibold" size="base">
                      {item.question}
                    </Text>
                  }
                >
                  <Text as="p" size="sm" color="secondary">
                    {item.answer}
                  </Text>
                </Collapsible>
              ))}
            </CollapsibleGroup>
          </Card>
        </div>
      </Container>
    </section>
  );
}
