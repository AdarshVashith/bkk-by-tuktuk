import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Heading, Icon, Text } from "@/components/astryx";
import { CTAButton } from "@/components/shared/CTAButton";
import { Container } from "@/components/shared/Container";

export async function HeroSection() {
  const t = await getTranslations("hero");

  return (
    <section className="relative flex min-h-[calc(100svh-4rem)] items-center overflow-hidden bg-[#fbf8f1] py-10 lg:py-0">
      {/* Full-frame editorial collage background on desktop */}
      <div className="pointer-events-none absolute inset-0 hidden lg:block">
        <Image
          src="/images/hero/bangkok-banner.jpg"
          alt="Bangkok Wat Arun temple and iconic TukTuk collage"
          fill
          priority
          sizes="100vw"
          className="object-cover object-right"
        />
        {/* Subtle left-side readability gradient into #fbf8f1 */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#fbf8f1] via-[#fbf8f1]/85 to-transparent lg:w-[58%]" />
      </div>

      <Container className="relative z-10">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="flex flex-col gap-5 lg:col-span-6">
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
              textWrap="pretty"
              className="max-w-md !text-stone-700"
            >
              {t("subtitle")}
            </Text>

            <div className="pt-2">
              <CTAButton
                label={t("primaryCta")}
                href="/experiences"
                variant="primary"
                size="lg"
                endContent={<Icon icon="chevronRight" size="sm" />}
              />
            </div>
          </div>

          {/* Mobile / tablet banner visual */}
          <div className="lg:hidden">
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl">
              <Image
                src="/images/hero/bangkok-banner.jpg"
                alt="Bangkok Wat Arun temple and iconic TukTuk collage"
                fill
                priority
                sizes="100vw"
                className="object-cover object-right"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
