import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Icon } from "@/components/astryx";
import { CTAButton } from "@/components/shared/CTAButton";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { ExperienceCard } from "@/features/experiences/components/ExperienceCard";
import { EXPERIENCES } from "@/features/experiences/data/experiences";

export async function FeaturedExperiences() {
  const t = await getTranslations("featured");
  const featuredList = EXPERIENCES.filter((item) => item.featured);

  return (
    <section className="relative overflow-hidden bg-stone-950 pb-16 pt-24 md:pb-24 md:pt-32">
      {/* Grand Palace Background Image + Warm Dark Scrim */}
      <div className="pointer-events-none absolute inset-0">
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
      </div>

      {/* Top Torn-Paper Cutout transitioning from #f9ebd2 parchment */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-14 w-full overflow-hidden md:h-20"
      >
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="h-full w-full fill-[#f9ebd2]"
        >
          <path d="M0,0 L1440,0 L1440,46 L1392,72 L1344,38 L1292,68 L1242,42 L1190,78 L1140,48 L1088,82 L1038,52 L986,86 L936,44 L886,74 L836,40 L784,78 L732,48 L682,84 L632,50 L580,82 L528,44 L476,74 L424,38 L372,72 L322,42 L270,76 L218,46 L166,80 L114,48 L64,74 L24,52 L0,64 Z" />
        </svg>
      </div>

      <Container className="relative z-20">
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

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {featuredList.map((experience) => (
              <ExperienceCard key={experience.id} experience={experience} />
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
