"use client";

import { useTranslations } from "next-intl";
import { Badge, Tab, TabList } from "@/components/astryx";
import {
  experienceCategories,
  type ExperienceCategoryId,
} from "@/config/categories";

interface CategoryFilterProps {
  value: ExperienceCategoryId;
  onChange: (category: ExperienceCategoryId) => void;
  counts: Record<ExperienceCategoryId, number>;
}

export function CategoryFilter({
  value,
  onChange,
  counts,
}: CategoryFilterProps) {
  const tCatalogue = useTranslations("catalogue");
  const tCategories = useTranslations("categories.items");

  return (
    <TabList
      value={value}
      onChange={(next) => onChange(next as ExperienceCategoryId)}
      size="md"
      hasDivider
      overflow="auto"
    >
      <Tab
        value="all"
        label={tCatalogue("allCategories")}
        endContent={<Badge label={counts.all} variant="neutral" />}
      />
      {experienceCategories.map((cat) => (
        <Tab
          key={cat.id}
          value={cat.id}
          label={tCategories(`${cat.id}.name`)}
          endContent={
            <Badge label={counts[cat.id]} variant={cat.badgeVariant} />
          }
        />
      ))}
    </TabList>
  );
}
