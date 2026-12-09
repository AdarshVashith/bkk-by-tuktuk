"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Card, Heading, Text } from "@/components/astryx";
import type { ExperienceCategoryId } from "@/config/categories";
import { EXPERIENCES } from "../data/experiences";
import { CategoryFilter } from "./CategoryFilter";
import { ExperienceGrid } from "./ExperienceGrid";

interface ExperiencesCatalogueProps {
  initialCategory?: ExperienceCategoryId;
}

export function ExperiencesCatalogue({
  initialCategory = "all",
}: ExperiencesCatalogueProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<ExperienceCategoryId>(initialCategory);
  const t = useTranslations("catalogue");

  const counts = useMemo<Record<ExperienceCategoryId, number>>(() => {
    return {
      all: EXPERIENCES.length,
      "day-tour": EXPERIENCES.filter((e) => e.category === "day-tour").length,
      "night-tour": EXPERIENCES.filter((e) => e.category === "night-tour")
        .length,
      "shell-shuan-shim": EXPERIENCES.filter(
        (e) => e.category === "shell-shuan-shim",
      ).length,
      "michelin-food": EXPERIENCES.filter(
        (e) => e.category === "michelin-food",
      ).length,
    };
  }, []);

  const filteredExperiences = useMemo(() => {
    if (selectedCategory === "all") return EXPERIENCES;
    return EXPERIENCES.filter((e) => e.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <CategoryFilter
          value={selectedCategory}
          onChange={setSelectedCategory}
          counts={counts}
        />
        <Text size="sm" color="secondary">
          {t("resultsCount", { count: filteredExperiences.length })}
        </Text>
      </div>

      <ExperienceGrid
        experiences={filteredExperiences}
        onResetFilter={() => setSelectedCategory("all")}
      />

      <Card padding={5} variant="muted" elevation="none">
        <div className="flex flex-col gap-1.5">
          <Heading level={3} weight="semibold">
            {t("detailPlaceholderTitle")}
          </Heading>
          <Text as="p" size="sm" color="secondary">
            {t("detailPlaceholderBody")}
          </Text>
        </div>
      </Card>
    </div>
  );
}
