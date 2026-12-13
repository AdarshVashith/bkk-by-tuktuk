"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { AspectRatio, Badge, Button, Heading, Icon, Text } from "@/components/astryx";
import { experienceCategories } from "@/config/categories";
import { Link } from "@/i18n/navigation";
import { formatThb } from "@/lib/utils";
import type { Experience } from "../types/experience";

const PASTEL_CARD_BODY: Record<string, string> = {
  "day-tour": "bg-[#eef5fc]",
  "night-tour": "bg-[#e3effb]",
  "shell-shuan-shim": "bg-[#fff0df]",
  "michelin-food": "bg-[#fff6eb]",
};

interface ExperienceCardProps {
  experience: Experience;
  onBook?: () => void;
}

export function ExperienceCard({ experience, onBook }: ExperienceCardProps) {
  const tCat = useTranslations("categories.items");
  const tCard = useTranslations("catalogue");

  const categoryMeta = experienceCategories.find(
    (c) => c.id === experience.category,
  );
  const badgeVariant = categoryMeta?.badgeVariant ?? "neutral";
  const categoryName = tCat(`${experience.category}.name`);
  const pastelBg = PASTEL_CARD_BODY[experience.category] ?? "bg-stone-50";


  return (
    <article
      id={experience.slug}
      className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/80 p-2.5 shadow-md transition-shadow duration-300 hover:shadow-xl ${pastelBg}`}
    >
      {onBook && <button type="button" aria-label={`Book ${experience.title}`}
        onClick={onBook} className="absolute inset-0 z-10 cursor-pointer rounded-2xl focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-700" />}
      {/* Inset Rounded Image Frame */}
      <div className="relative overflow-hidden rounded-xl bg-stone-200">
        <AspectRatio ratio={16 / 11}>
          <Image
            src={experience.image}
            alt={experience.title}
            fill
            unoptimized
            quality={90}
            className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
          />
        </AspectRatio>
        <div className="absolute start-2.5 top-2.5">
          <Badge label={categoryName} variant={badgeVariant} />
        </div>
      </div>

      {/* Soft Pastel Body */}
      <div className="flex flex-1 flex-col justify-between gap-4 px-2.5 pb-2.5 pt-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2 text-xs text-stone-600">
            <span className="inline-flex items-center gap-1">
              <Icon icon="clock" size="xsm" />
              {experience.durationHours}h · {experience.departureWindow}
            </span>
            <span className="font-semibold text-[#004c9e]">
              ★ {experience.rating.toFixed(1)}
            </span>
          </div>

          <Heading
            level={3}
            weight="bold"
            maxLines={2}
            className="!text-base !text-stone-900"
          >
            {experience.title}
          </Heading>

          <Text
            as="p"
            size="sm"
            maxLines={3}
            className="!text-stone-700 leading-relaxed"
          >
            {experience.shortDescription}
          </Text>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-2 border-t border-stone-900/10 pt-3">
          <div className="flex flex-col">
            <Text size="xsm" className="!text-stone-600">
              {tCard("privateRide")} · {tCard("perPerson")}
            </Text>
            <Text weight="bold" size="lg" className="!text-stone-900">
              {formatThb(experience.priceThb)}
            </Text>
          </div>

          <div className="relative z-20 flex items-center gap-1.5">
            <Button
              label={tCard("viewDetails")}
              variant="ghost"
              size="sm"
              href={`/experiences/${experience.slug}`}
              as={Link as never}
            />
            <Button
              label={tCard("bookCta")}
              variant="primary"
              size="sm"
              {...(onBook ? { onClick: onBook } : {
                href: `/booking?experience=${experience.slug}`, as: Link as never,
              })}
            />
          </div>
        </div>
      </div>
    </article>
  );
}
