"use client";
import { useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { CategoryFilter } from "@/features/experiences/components/CategoryFilter";
import { TextInput } from "@/components/astryx";
import type { ExperienceCategoryId } from "@/config/categories";
import type { Tour } from "./rules";
import { useTranslations, useLocale } from "next-intl";
import Image from "next/image";
const PAGE_SIZE = 6;

export function Catalogue({
  tours,
  initial,
  initialQuery = "",
}: {
  tours: Tour[];
  initial: ExperienceCategoryId;
  initialQuery?: string;
}) {
  const [category, set] = useState(initial);
  const [query, setQuery] = useState(initialQuery);
  const t = useTranslations("categories");
  const zh = useLocale() === "zh";
  const counts = {
    all: tours.length,
    "day-tour": 0,
    "night-tour": 0,
    "shell-shuan-shim": 0,
    "michelin-food": 0,
  };
  for (const tour of tours)
    for (const key of tour.categories) counts[key as ExperienceCategoryId]++;
  const items = tours.filter(
    (x) => category === "all" || x.categories.includes(category),
  );
  const [price, setPrice] = useState(0);
  const [duration, setDuration] = useState("");
  const max = Math.max(...items.map((x) => x.price), 0);
  const [page, setPage] = useState(1);
  const grid = useRef<HTMLDivElement>(null);
  const normalizedQuery = query.trim().toLowerCase();
  const results = items.filter(
    (x) =>
      x.price <= (price || max) &&
      (!duration || x.duration === duration) &&
      (!normalizedQuery ||
        x.title.toLowerCase().includes(normalizedQuery) ||
        x.description.toLowerCase().includes(normalizedQuery) ||
        x.categories.some((c) => c.toLowerCase().includes(normalizedQuery))),
  );
  const pages = Math.ceil(results.length / PAGE_SIZE);
  const start = (page - 1) * PAGE_SIZE;
  function goToPage(next: number) {
    setPage(next);
    grid.current?.focus({ preventScroll: true });
    grid.current?.scrollIntoView({ block: "start" });
  }

  return (
    <div className="space-y-6">
      <div className="max-w-md">
        <TextInput
          label="Search experiences"
          isLabelHidden
          type="search"
          size="md"
          width="100%"
          startIcon="search"
          hasClear
          placeholder="Search experiences by name or keyword…"
          value={query}
          onChange={(v) => {
            setPage(1);
            setQuery(v);
          }}
        />
      </div>
      <CategoryFilter
        value={category}
        counts={counts}
        onChange={(v) => {
          setPage(1);
          set(v);
          setPrice(0);
          setDuration("");
        }}
      />
      <p className="text-lg">
        {category === "all"
          ? t("title") + " " + t("subtitle")
          : t("items." + category + ".tagline")}
      </p>
      <div className="md:absolute md:inset-y-0 md:-left-[244px] md:mb-0 md:w-[220px]">
        <aside className="md:sticky md:top-24 md:max-h-[calc(100dvh-7rem)] overflow-y-auto overscroll-contain space-y-4 rounded-2xl border border-blue-100 bg-white p-4 shadow-sm">
          <h2 className="border-b border-blue-100 pb-3 text-xl font-bold">{zh ? "筛选" : "Filters"}</h2>
          <label className="block font-semibold">
            {zh ? "最高价格" : "Max price"} · ฿{price || max}
            <input
              className="mt-2 block w-full accent-[#004c9e]"
              type="range"
              min={Math.min(...items.map((x) => x.price), max)}
              max={max}
              value={price || max}
              onChange={(e) => { setPage(1); setPrice(+e.target.value); }}
            />
          </label>
          <label className="block font-semibold">
            {zh ? "时长" : "Duration"}
          <select
            className="booking-input"
            aria-label={zh ? "时长" : "Duration"}
            value={duration}
            onChange={(e) => { setPage(1); setDuration(e.target.value); }}
          >
            <option value="">{zh ? "所有时长" : "All durations"}</option>
            {Array.from(new Set(items.map((x) => x.duration))).map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
          </label>
          <button
            className="text-[#004c9e] underline underline-offset-4"
            onClick={() => {
              setPage(1);
              setDuration("");
              setPrice(0);
            }}
          >
            {zh ? "重置" : "Reset filters"}
          </button>
        </aside>
      </div>
      <div ref={grid} tabIndex={-1} className="grid scroll-mt-28 gap-6 outline-none sm:grid-cols-2 md:grid-cols-1 min-[900px]:grid-cols-2 xl:grid-cols-3">
        {results.slice(start, start + PAGE_SIZE)
          .map((x) => (
            <Link
              href={"/experiences/" + x.slug}
              key={x.slug}
              className="flex flex-col gap-3 rounded-3xl border border-blue-100 bg-white p-4 shadow-sm hover:shadow-lg"
            >
              <Image
                unoptimized
                src={x.image}
                width={600}
                height={400}
                alt={x.title}
                className="aspect-[3/2] w-full rounded-2xl object-cover"
              />
              <span className="text-sm font-semibold text-[#004c9e]">
                {x.badge} · {x.duration}
              </span>
              <h2 className="text-xl font-bold">{x.title}</h2>
              <p>{x.description}</p>
              <p className="mt-auto text-sm">
                {zh
                  ? "至少两人 · 私人上门接送"
                  : "Min. 2 guests · Private · Door pickup"}
              </p>
              <strong>
                {zh ? "每人起价" : "From"} ฿{x.price.toLocaleString("en-US")}{" "}
                {zh ? "" : "/ person"}
              </strong>
              <span className="rounded-xl bg-[#ff8600] p-3 text-center font-semibold">
                {zh ? "查看体验" : "View Experience"} →
              </span>
            </Link>
          ))}
      </div>
      {!results.length && <p role="status">{zh ? "没有符合条件的行程，请调整筛选条件。" : "No matching tours. Try adjusting the filters."}</p>}
      {pages > 1 && (
        <nav aria-label={zh ? "行程分页" : "Tour pages"} className="flex flex-wrap items-center justify-center gap-2 pt-3 text-[#004c9e] [&>button]:h-11 [&>button]:min-w-11 [&>button]:rounded-xl [&>button]:border [&>button]:border-blue-100 [&>button]:px-3 [&>button]:font-semibold [&>button:disabled]:opacity-40 [&>button:enabled]:cursor-pointer">
          <button disabled={page === 1} onClick={() => goToPage(page - 1)}>
            {zh ? "上一页" : "Previous"}
          </button>
          {Array.from({ length: pages }, (_, i) => (
            <button key={i} aria-current={page === i + 1 ? "page" : undefined}
              className="aria-[current=page]:bg-[#004c9e] aria-[current=page]:text-white"
              onClick={() => goToPage(i + 1)}>
              {i + 1}
            </button>
          ))}
          <button disabled={page === pages} onClick={() => goToPage(page + 1)}>
            {zh ? "下一页" : "Next"}
          </button>
        </nav>
      )}
    </div>
  );
}
