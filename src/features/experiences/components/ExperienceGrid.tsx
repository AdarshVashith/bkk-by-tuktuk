"use client";

import { useTranslations } from "next-intl";
import { Button, EmptyState, Icon } from "@/components/astryx";
import type { Experience } from "../types/experience";
import { ExperienceCard } from "./ExperienceCard";

interface ExperienceGridProps {
  experiences: Experience[];
  onResetFilter?: () => void;
}

export function ExperienceGrid({
  experiences,
  onResetFilter,
}: ExperienceGridProps) {
  const t = useTranslations("catalogue");

  if (experiences.length === 0) {
    return (
      <EmptyState
        icon={<Icon icon="search" size="lg" color="secondary" />}
        title={t("emptyTitle")}
        description={t("emptyDescription")}
        actions={
          onResetFilter ? (
            <Button
              label={t("resetFilter")}
              variant="primary"
              size="md"
              onClick={onResetFilter}
            />
          ) : undefined
        }
      />
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {experiences.map((experience) => (
        <ExperienceCard key={experience.id} experience={experience} />
      ))}
    </div>
  );
}
