import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Badge, Card, Heading, Icon, Text } from "@/components/astryx";
import { CTAButton } from "@/components/shared/CTAButton";
import { Container } from "@/components/shared/Container";
import { siteConfig } from "@/config/site";

export async function HeroSection() {
  const t = await getTranslations("hero");

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-amber-50/80 via-[#fffdf7] to-[#fffdf7] py-12 md:py-20 dark:from-slate-900 dark:via-slate-950 dark:to-slate-950">
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col gap-6 lg:col-span-6">
            <div className="w-fit">
              <Badge label={t("eyebrow")} variant="orange" />
            </div>

            <Heading level={1} type="display-1" textWrap="balance">
              {t("title")}
            </Heading>

            <Text
              as="p"
              type="large"
              color="secondary"
              textWrap="pretty"
              className="max-w-xl"
            >
              {t("subtitle")}
            </Text>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <CTAButton
                label={t("primaryCta")}
                href="/experiences"
                variant="primary"
                size="lg"
                endContent={<Icon icon="chevronRight" size="sm" />}
              />
              <CTAButton
                label={t("secondaryCta")}
                href={siteConfig.whatsappUrl}
                external
                variant="secondary"
                size="lg"
                endContent={<Icon icon="externalLink" size="sm" />}
              />
            </div>

            <Text as="p" size="sm" color="secondary">
              {t("trustLine")}
            </Text>

            <div className="grid grid-cols-3 gap-3 pt-2 sm:max-w-md">
              <Card padding={3} variant="default" elevation="low">
                <div className="flex flex-col">
                  <Text weight="bold" size="lg">
                    {t("stat1Value")}
                  </Text>
                  <Text size="xsm" color="secondary">
                    {t("stat1Label")}
                  </Text>
                </div>
              </Card>
              <Card padding={3} variant="default" elevation="low">
                <div className="flex flex-col">
                  <Text weight="bold" size="lg">
                    {t("stat2Value")}
                  </Text>
                  <Text size="xsm" color="secondary">
                    {t("stat2Label")}
                  </Text>
                </div>
              </Card>
              <Card padding={3} variant="default" elevation="low">
                <div className="flex flex-col">
                  <Text weight="bold" size="lg">
                    {t("stat3Value")}
                  </Text>
                  <Text size="xsm" color="secondary">
                    {t("stat3Label")}
                  </Text>
                </div>
              </Card>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-amber-200/70 bg-slate-900 shadow-2xl dark:border-slate-800">
              <Image
                src="/images/hero/bangkok-tuktuk-hero.svg"
                alt="Bangkok skyline and private TukTuk at dusk"
                width={960}
                height={640}
                priority
                className="h-auto w-full object-cover"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
