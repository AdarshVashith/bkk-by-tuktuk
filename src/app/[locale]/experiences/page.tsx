import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import type { ExperienceCategoryId } from "@/config/categories";
import { ExperiencesCatalogue } from "@/features/experiences/components/ExperiencesCatalogue";

const VALID_CATEGORIES = new Set<ExperienceCategoryId>([
  "all",
  "day-tour",
  "night-tour",
  "shell-shuan-shim",
  "michelin-food",
]);

interface ExperiencesPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string }>;
}

async function CatalogueContent({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const rawCategory = resolvedSearchParams.category as
    | ExperienceCategoryId
    | undefined;
  const initialCategory: ExperienceCategoryId =
    rawCategory && VALID_CATEGORIES.has(rawCategory) ? rawCategory : "all";

  return <ExperiencesCatalogue initialCategory={initialCategory} />;
}

export default async function ExperiencesPage({
  params,
  searchParams,
}: ExperiencesPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("catalogue");

  return (
    <section className="pb-12 pt-24 md:pb-16 md:pt-28">
      <Container>
        <div className="flex flex-col gap-10">
          <SectionHeading
            eyebrow={t("eyebrow")}
            eyebrowVariant="orange"
            title={t("title")}
            subtitle={t("subtitle")}
          />

          <Suspense fallback={null}>
            <CatalogueContent searchParams={searchParams} />
          </Suspense>
        </div>
      </Container>
    </section>
  );
}
