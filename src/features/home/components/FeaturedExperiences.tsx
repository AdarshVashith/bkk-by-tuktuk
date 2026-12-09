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
    <section className="bg-amber-50/40 py-14 md:py-20 dark:bg-slate-900/40">
      <Container>
        <div className="flex flex-col gap-10">
          <SectionHeading
            eyebrow={t("eyebrow")}
            eyebrowVariant="orange"
            title={t("title")}
            subtitle={t("subtitle")}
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
