"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { CategoryFilter } from "./CategoryFilter";
import { Button, Drawer } from "@/components/astryx";
import { BookingFlow, type BookingTour } from "@/features/booking/components/BookingFlow";
import type { ExperienceCategoryId } from "@/config/categories";
import { EXPERIENCES } from "../data/experiences";
import { ExperienceCard } from "./ExperienceCard";
import { Link } from "@/i18n/navigation";
import { formatThb } from "@/lib/utils";

export function ExperiencesCatalogue({ initialCategory, tours, paymentEnabled }: {
  initialCategory: ExperienceCategoryId;
  tours: BookingTour[];
  paymentEnabled: boolean;
}) {
  const [category, setCategory] = useState(initialCategory);
  const items = EXPERIENCES.flatMap(item => {
    const tour = tours.find(entry => entry.slug === item.slug);
    return tour ? [{ ...item, ...tour, priceThb: tour.priceMinor / 100 }] : [];
  });
  const counts = {
    all: items.length,
    "day-tour": 0,
    "night-tour": 0,
    "shell-shuan-shim": 0,
    "michelin-food": 0,
  };
  for (const item of items) counts[item.category]++;
  return (
    <>
      <div className="min-w-0">
      <CategoryFilter value={category} counts={counts} onChange={setCategory} />
      </div>
      <TourResults key={category} paymentEnabled={paymentEnabled}
        items={items.filter(item => category === "all" || item.category === category)} />
    </>
  );
}

function TourResults({ items, paymentEnabled }: {
  items: (typeof EXPERIENCES[number] & BookingTour)[];
  paymentEnabled: boolean;
}) {
  const t = useTranslations("catalogue");
  const [hours, setHours] = useState<number[]>([]);
  const [selected, setSelected] = useState<BookingTour | null>(null);
  const [expanded, setExpanded] = useState(false);
  const prices = items.map(item => item.priceThb);
  const max = Math.max(0, ...prices);
  const [budget, setBudget] = useState(max);
  const results = items.filter(item =>
    (!hours.length || hours.includes(item.durationHours)) && item.priceThb <= budget
  );
  function reset() {
    setSelected(null);
    setHours([]);
    setBudget(max);
  }
  function choices<T extends string | number>(values: T[], checked: T[], update: (next: T[]) => void, label: (value: T) => string) {
    return Array.from(new Set(values)).map(value => (
      <label key={value} className="flex cursor-pointer items-center gap-3 py-2 text-sm">
        <input type="checkbox" className="size-4 accent-[#004c9e]" checked={checked.includes(value)}
          onChange={event => { setSelected(null); update(event.target.checked ? [...checked, value] : checked.filter(v => v !== value)); }} />
        {label(value)}
        <span className="ms-auto text-stone-500">{values.filter(v => v === value).length}</span>
      </label>
    ));
  }
  return (
    <>
      <div className="min-[1640px]:absolute min-[1640px]:inset-y-0 min-[1640px]:right-[calc(100%+24px)] min-[1640px]:w-[min(265px,calc(50vw-656px))]">
      <aside className="rounded-2xl border border-blue-100 bg-white px-4 shadow-sm min-[1640px]:sticky min-[1640px]:top-24">
        <div className="flex items-center justify-between py-4">
          <h2 className="hidden text-xl font-bold text-[#004c9e] min-[1640px]:block">Filters</h2>
          <button className="font-bold text-[#004c9e] min-[1640px]:hidden" aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}>Filters {expanded ? "−" : "+"}</button>
          <button className="text-sm text-[#004c9e] underline" onClick={reset}>Reset all</button>
        </div>
        <div className={expanded ? "block" : "hidden min-[1640px]:block"}>
          <label className="block border-t border-stone-200 py-5 font-bold">
            Max price per guest
            <output className="mt-2 block text-[#004c9e]">{formatThb(budget)}</output>
            <input type="range" aria-label="Max price per guest" min={Math.min(max, ...prices)} max={max}
              value={budget} onChange={e => { setSelected(null); setBudget(Number(e.target.value)); }} className="mt-3 w-full accent-[#004c9e]" />
          </label>
          <div className="border-t border-stone-200 py-4">
            <h3 className="mb-2 font-bold">Duration</h3>
            {choices(items.map(i => i.durationHours).sort((a,b) => a-b), hours, setHours, h => h + " hours")}
          </div>
        </div>
      </aside>
      </div>
      <div className="min-w-0">
        <div className="mb-4 flex flex-wrap justify-between gap-2 text-sm">
          <span role="status">{t("resultsCount", { count: results.length })}</span>
          {results.some(i => i.category === "shell-shuan-shim") &&
            <Link className="text-[#004c9e] underline" href="/shell-shuan-shim">Shell Shuan Shim food guide</Link>}
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.map(item => <ExperienceCard key={item.slug} experience={item} onBook={() => setSelected(item)} />)}
        </div>
        {!results.length && <button className="py-8 text-[#004c9e] underline" onClick={reset}>Clear filters to see all tours</button>}
      </div>
      <Drawer
        side="end"
        width={540}
        padding={4}
        label="Book your tour"
        isOpen={Boolean(selected)}
        onOpenChange={(open) => { if (!open) setSelected(null); }}
      >
        <div className="h-full overflow-y-auto pb-6">
          <div className="mb-4 flex items-center justify-between border-b border-stone-200 pb-3">
            <h2 className="text-xl font-bold text-[#004c9e]">Book your tour</h2>
            <Button label="Close" variant="ghost" size="sm" onClick={() => setSelected(null)} />
          </div>
          {selected && (
            <BookingFlow
              key={selected.id}
              inline
              tour={selected}
              paymentEnabled={paymentEnabled}
              onCheckoutStart={() => setSelected(null)}
            />
          )}
        </div>
      </Drawer>
    </>
  );
}
