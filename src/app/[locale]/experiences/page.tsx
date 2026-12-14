import { localizedSettings } from "@/features/beta/server";
import { Catalogue } from "@/features/beta/Catalogue";
import { Suspense } from "react";
import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { SectionHeading } from "@/components/shared/SectionHeading";
import type { ExperienceCategoryId } from "@/config/categories";

const VALID_CATEGORIES = new Set<ExperienceCategoryId>([
  "all",
  "day-tour",
  "night-tour",
  "shell-shuan-shim",
  "michelin-food",
]);

interface ExperiencesPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string; q?: string }>;
}

async function CatalogueContent({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const rawCategory = resolvedSearchParams.category as
    ExperienceCategoryId | undefined;
  const initialCategory: ExperienceCategoryId =
    rawCategory && VALID_CATEGORIES.has(rawCategory) ? rawCategory : "all";
  const initialQuery = resolvedSearchParams.q?.trim() ?? "";

  return (
    <Catalogue
      key={`${initialCategory}:${initialQuery}`}
      initial={initialCategory}
      initialQuery={initialQuery}
      tours={(await localizedSettings(await getLocale())).tours}
    />
  );
}

export default async function ExperiencesPage({
  params,
  searchParams,
}: ExperiencesPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("catalogue");

  return (
    <section className="pb-32 pt-24 md:pb-44 md:pt-28">
      <div className="mx-auto w-full px-4 sm:px-6 md:max-w-[calc(76rem+528px)] md:pl-[264px] md:pr-[clamp(24px,calc(50%_-_38rem),264px)]">
        <div className="relative flex flex-col gap-6 md:min-h-[300px]">
          <div className="mb-4">
            <SectionHeading
              eyebrow={t("eyebrow")}
              eyebrowVariant="orange"
              title={t("title")}
              subtitle={t("subtitle")}
            />
          </div>
          <Suspense fallback={null}>
            <CatalogueContent searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
