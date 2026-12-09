"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { AspectRatio, Badge, Button, Card, Divider, Heading, Icon, Text } from "@/components/astryx";
import { experienceCategories } from "@/config/categories";
import { Link } from "@/i18n/navigation";
import { buildWhatsAppUrl } from "@/lib/constants";
import { formatThb } from "@/lib/utils";
import type { Experience } from "../types/experience";

interface ExperienceCardProps {
  experience: Experience;
}

export function ExperienceCard({ experience }: ExperienceCardProps) {
  const tCat = useTranslations("categories.items");
  const tCard = useTranslations("catalogue");

  const categoryMeta = experienceCategories.find(
    (c) => c.id === experience.category,
  );
  const badgeVariant = categoryMeta?.badgeVariant ?? "neutral";
  const categoryName = tCat(`${experience.category}.name`);

  const inquiryHref = buildWhatsAppUrl(
    `Sawadee! I'd like to inquire about "${experience.title}" (${experience.durationHours}h, ${formatThb(experience.priceThb)}).`,
  );

  return (
    <Card padding={0} variant="default" elevation="low">
      <article
        id={experience.slug}
        className="flex h-full flex-col overflow-hidden rounded-[inherit]"
      >
        <div className="relative overflow-hidden bg-slate-100 dark:bg-slate-900">
          <AspectRatio ratio={16 / 10}>
            <Image
              src={experience.image}
              alt={experience.title}
              fill
              className="object-cover transition-transform duration-300 hover:scale-105"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          </AspectRatio>
          <div className="absolute start-3 top-3">
            <Badge label={categoryName} variant={badgeVariant} />
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between gap-4 p-5">
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Icon icon="clock" size="xsm" />
                {experience.durationHours}h · {experience.departureWindow}
              </span>
              <span className="font-medium text-amber-600 dark:text-amber-400">
                ★ {experience.rating.toFixed(1)} ({experience.reviewCount})
              </span>
            </div>

            <Heading level={3} weight="semibold" maxLines={2}>
              {experience.title}
            </Heading>

            <Text as="p" size="sm" color="secondary" maxLines={3}>
              {experience.shortDescription}
            </Text>

            <ul className="flex flex-col gap-1 pt-1">
              {experience.highlights.slice(0, 2).map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-1.5 text-xs text-slate-600 dark:text-slate-300"
                >
                  <Icon
                    icon="check"
                    size="xsm"
                    color="accent"
                    className="mt-0.5 shrink-0"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-3 pt-1">
            <Divider />
            <div className="flex items-end justify-between gap-2">
              <div className="flex flex-col">
                <Text size="xsm" color="secondary">
                  {tCard("privateRide")} · {tCard("perPerson")}
                </Text>
                <Text weight="bold" size="xl">
                  {formatThb(experience.priceThb)}
                </Text>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  label={tCard("viewDetails")}
                  variant="ghost"
                  size="sm"
                  href={`/experiences?category=${experience.category}#${experience.slug}`}
                  as={Link as never}
                />
                <Button
                  label={tCard("bookCta")}
                  variant="primary"
                  size="sm"
                  href={inquiryHref}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              </div>
            </div>
          </div>
        </div>
      </article>
    </Card>
  );
}
