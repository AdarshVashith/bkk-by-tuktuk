import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Icon } from "@/components/astryx";
import { CTAButton } from "@/components/shared/CTAButton";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { EXPERIENCES } from "@/features/experiences/data/experiences";
import { AnimatedExperienceGrid } from "./AnimatedExperienceGrid";
import { TornPaperReveal } from "./TornPaperReveal";

export async function FeaturedExperiences() {
  const t = await getTranslations("featured");
  const featuredList = EXPERIENCES.filter((item) => item.featured);

  return (
    <TornPaperReveal
      background={
        <>
          <Image
            src="/images/bangkok/grand-palace-bg.avif"
            alt="The Grand Palace in Bangkok, Thailand"
            fill
            unoptimized
            quality={95}
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-stone-950/70 via-stone-950/58 to-stone-950/78" />
        </>
      }
    >
      <Container>
        <div className="flex flex-col gap-10">
          <SectionHeading
            eyebrow={t("eyebrow")}
            eyebrowVariant="orange"
            title={t("title")}
            subtitle={t("subtitle")}
            className="[&_h2]:!text-white [&_p]:!text-stone-200"
            action={
              <CTAButton
                label={t("viewAll")}
                href="/experiences"
                variant="secondary"
                size="md"
                endContent={<Icon icon="chevronRight" size="sm" />}
              />
            }
          />

          <AnimatedExperienceGrid experiences={featuredList} />
        </div>
      </Container>
    </TornPaperReveal>
  );
}
