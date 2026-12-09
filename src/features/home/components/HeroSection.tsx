import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Heading, Icon, Text } from "@/components/astryx";
import { CTAButton } from "@/components/shared/CTAButton";
import { Container } from "@/components/shared/Container";

export async function HeroSection() {
  const t = await getTranslations("hero");

  return (
    <section className="relative flex min-h-[calc(100svh-4rem)] flex-col justify-end overflow-hidden bg-[#fbf8f1]">
      {/* Full-width edge-to-edge editorial illustration */}
      <div className="pointer-events-none absolute inset-0">
        <Image
          src="/images/hero/bangkok-banner.jpg"
          alt="Bangkok Old Town, Wat Arun, and TukTuk full-width editorial illustration"
          fill
          priority
          unoptimized
          quality={100}
          sizes="100vw"
          className="object-cover object-top md:object-center"
        />
        {/* Soft bottom cream wash for crisp centered typography */}
        <div className="absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-[#fbf8f1] via-[#fbf8f1]/85 to-transparent" />
      </div>

      <Container className="relative z-10 pb-10 pt-48 md:pb-14 md:pt-56">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 text-center">
          <Heading
            level={1}
            type="display-1"
            justify="center"
            textWrap="balance"
            className="!text-[#9a3412] tracking-tight"
          >
            {t("title")}
          </Heading>

          <Text
            as="p"
            type="large"
            justify="center"
            textWrap="pretty"
            className="max-w-2xl !text-stone-700"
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
      </Container>
    </section>
  );
}
