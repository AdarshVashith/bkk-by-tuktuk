import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Badge, Heading, Icon, Text } from "@/components/astryx";
import { CTAButton } from "@/components/shared/CTAButton";
import { Container } from "@/components/shared/Container";
import { siteConfig } from "@/config/site";

export async function HeroSection() {
  const t = await getTranslations("hero");

  return (
    <section className="relative overflow-hidden bg-[#fbf8f1] py-12 md:py-20">
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-10">
          <div className="flex flex-col gap-5 lg:col-span-6">
            <div className="w-fit">
              <Badge label={t("eyebrow")} variant="orange" />
            </div>

            <Heading
              level={1}
              type="display-1"
              textWrap="balance"
              className="!text-[#9a3412] tracking-tight"
            >
              {t("title")}
            </Heading>

            <Text
              as="p"
              type="large"
              color="secondary"
              textWrap="pretty"
              className="max-w-xl !text-stone-700"
            >
              {t("subtitle")}
            </Text>

            <div className="flex flex-wrap items-center gap-3 pt-2">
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

            <Text as="p" size="sm" className="!text-stone-600 pt-1">
              {t("trustLine")} · {t("stat1Value")} {t("stat1Label")} · {t("stat2Value")} {t("stat2Label")}
            </Text>
          </div>

          <div className="relative lg:col-span-6">
            <div className="relative mx-auto max-w-xl">
              <div
                aria-hidden="true"
                className="absolute -top-6 end-8 h-32 w-32 rounded-full bg-amber-300/70 blur-sm"
              />
              <div className="relative overflow-hidden rounded-3xl border-4 border-white bg-slate-900 shadow-xl">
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
        </div>
      </Container>
    </section>
  );
}
