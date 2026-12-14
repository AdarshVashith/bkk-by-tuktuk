"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Button, Card, Badge, Heading } from "@/components/astryx";
import { adminApi } from "../types";
import type { Tour } from "@/features/beta/rules";
import {
  galleryPhotos,
  imageDefaults,
  localImage,
  type SiteImages,
} from "@/features/beta/content";

const categories = {
  "day-tour": "Day Tours",
  "night-tour": "Night Tours",
  "shell-shuan-shim": "Shell Shuan Shim",
  "michelin-food": "Michelin Food Tours",
};
const slots = {
  logo: "Logo & browser icon",
  hero: "Homepage hero",
  about: "About background",
  footer: "Footer skyline",
  ...categories,
};
type Asset = { title: string; url: string };
type Data = {
  topTours: string[];
  heroExtras: string[];
  revision: string;
  tours: Tour[];
  images: SiteImages;
};
const endpoint = "/api/admin/site-content";
const keys = Object.keys(slots) as (keyof SiteImages)[];
const builtins = keys.map((k) => ({
  url: imageDefaults[k],
  title: slots[k] + " · default",
}));
const field =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 shadow-xs transition focus:border-[#004c9e] focus:outline-none focus:ring-2 focus:ring-[#004c9e]/15";
const link =
  "cursor-pointer text-sm font-semibold text-[#004c9e] underline underline-offset-4";
const errorText = (e: unknown) =>
  e instanceof Error ? e.message : "Could not save changes.";
function Rows({
  initial,
  columns,
}: {
  initial: string[][];
  columns: string[];
}) {
  const [rows, set] = useState(initial.map((values, id) => ({ id, values })));
  const name = columns.length === 3 ? "route" : "faqs";
  return (
    <div className="space-y-3">
      {rows.map(({ id, values }, i) => (
        <div key={id} className="space-y-2 rounded-xl bg-slate-50 p-3">
          <div className="flex items-center gap-4">
            <b className="mr-auto">
              {name === "route" ? "Stop" : "FAQ"} {i + 1}
            </b>
            {i > 0 && (
              <button
                type="button"
                className={link}
                onClick={() => {
                  const next = [...rows];
                  [next[i - 1], next[i]] = [next[i], next[i - 1]];
                  set(next);
                }}
              >
                Move up
              </button>
            )}
            <button
              type="button"
              className={link}
              onClick={() => set(rows.filter((r) => r.id !== id))}
            >
              Remove
            </button>
          </div>
          {columns.map((label, j) => (
            <label className="block text-sm" key={label}>
              {label}
              {j === columns.length - 1 ? (
                <textarea
                  className={field}
                  name={name}
                  defaultValue={values[j]}
                  required
                />
              ) : (
                <input
                  className={field}
                  name={name}
                  defaultValue={values[j]}
                  type={label === "Time" ? "time" : "text"}
                  required
                />
              )}
            </label>
          ))}
        </div>
      ))}
      <Button
        type="button"
        variant="secondary"
        label={name === "route" ? "+ Add stop" : "+ Add FAQ"}
        onClick={() =>
          set([
            ...rows,
            { id: Math.max(0, ...rows.map((r) => r.id)) + 1, values: [] },
          ])
        }
      />
    </div>
  );
}

export function SiteEditor({
  initialCategory,
  homeSection,
  imagesOnly = false,
  preview = false,
}: {
  preview?: boolean;
  initialCategory?: keyof typeof categories;
  homeSection?: "hero-carousel" | "top-tours";
  imagesOnly?: boolean;
}) {
  const [data, setData] = useState<Data>();
  const [assets, setAssets] = useState<Asset[]>(builtins);
  const [images, setImages] = useState<SiteImages>(imageDefaults);
  const [editing, setEditing] = useState<{ tour?: Tour }>();
  const [picks, setPicks] = useState<string[]>([]);
  const [photos, setPhotos] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  useEffect(() => {
    let active = true;
    Promise.all([
      adminApi<Data>(endpoint),
      adminApi<Asset[]>("/api/admin/media"),
    ])
      .then(([d, list]) => {
        if (!active) return;
        setData(d);
        setPicks(
          homeSection === "top-tours"
            ? d.topTours
            : [d.images.hero, ...d.heroExtras],
        );
        setImages(d.images);
        setAssets([
          ...builtins,
          ...list.filter(
            (a) =>
              localImage.test(a.url) &&
              (a.url.startsWith("/uploads/") || a.url.startsWith("/api/media/")),
          ),
        ]);
      })
      .catch((e) => {
        if (active) setError(errorText(e));
      });
    return () => {
      active = false;
    };
  }, [homeSection]);
  const tour = editing?.tour;
  function open(t?: Tour) {
    window.scrollTo({ top: 0, behavior: "instant" });
    setEditing({ tour: t });
    setNotice("");
    setError("");
    setPhotos(t ? galleryPhotos(t) : [images[initialCategory ?? "day-tour"]]);
  }
  async function save(body: object, message: string) {
    if (!data || busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const d = await adminApi<Data>(endpoint, {
        method: "POST",
        body: JSON.stringify({ ...body, revision: data.revision }),
      });
      setData(d);
      setImages(d.images);
      setEditing(undefined);
      setNotice(message);
      window.scrollTo({ top: 0, behavior: "instant" });
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }
  function picker(
    label: string,
    url: string,
    choose: (url: string) => void,
    variant: "banner" | "compact" = "compact",
  ) {
    const selectedAsset = assets.find((a) => a.url === url);
    const isBanner = variant === "banner";
    const previewBox = (
      <div
        className={
          isBanner
            ? "relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
            : "relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
        }
      >
        {url ? (
          <>
            <Image
              src={url}
              fill
              unoptimized
              alt={label}
              className="object-cover"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/65 via-slate-950/20 to-transparent px-3 py-2">
              <p className="truncate text-xs font-medium text-white">
                {selectedAsset?.title ?? url}
              </p>
            </div>
          </>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 p-4 text-center text-slate-400">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              className="h-8 w-8 text-slate-300"
              aria-hidden="true"
            >
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <circle cx="8.5" cy="10" r="1.5" />
              <path d="m21 15-4.5-4.5a1.5 1.5 0 0 0-2.1 0L7 18" />
            </svg>
            <span className="text-xs font-medium text-slate-500">
              No image selected
            </span>
          </div>
        )}
      </div>
    );

    const controls = (
      <div className="space-y-3">
        <label className="block space-y-1.5">
          <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
            {isBanner ? "Image source" : label}
          </span>
          <select
            className={field}
            value={url}
            required
            onChange={(e) => choose(e.target.value)}
          >
            <option value="">Choose an image from library…</option>
            {assets.map((a, i) => (
              <option key={i} value={a.url}>
                {a.title}
              </option>
            ))}
          </select>
        </label>

        <label
          className={`group flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/80 px-3.5 py-2.5 transition hover:border-[#004c9e] hover:bg-blue-50/40 ${
            busy ? "pointer-events-none opacity-60" : ""
          }`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#004c9e] shadow-xs ring-1 ring-slate-200/80 transition group-hover:bg-[#004c9e] group-hover:text-white">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path d="M12 16V4" />
                <path d="m7 9 5-5 5 5" />
                <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
              </svg>
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-800">
                {busy ? "Uploading image…" : "Upload new image"}
              </p>
              <p className="truncate text-xs text-slate-500">
                JPG, PNG, WebP or AVIF · max 4 MB
              </p>
            </div>
          </div>
          <span className="shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 shadow-2xs transition group-hover:border-[#004c9e]/40 group-hover:text-[#004c9e]">
            Browse
          </span>
          <input
            type="file"
            className="sr-only"
            disabled={busy}
            accept="image/jpeg,image/png,image/avif,image/webp"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              if (file.size > 4 * 1024 * 1024) {
                setError(
                  `File "${file.name}" is ${(file.size / (1024 * 1024)).toFixed(1)} MB. Max upload size is 4 MB.`,
                );
                return;
              }
              setBusy(true);
              setError("");
              setNotice("");
              try {
                const form = new FormData();
                form.set("file", file);
                form.set("folder", "website");
                const [asset] = await adminApi<Asset[]>("/api/admin/media", {
                  method: "POST",
                  body: form,
                });
                setAssets((prev) => [asset, ...prev]);
                choose(asset.url);
              } catch (e) {
                setError(errorText(e));
              } finally {
                setBusy(false);
              }
            }}
          />
        </label>
      </div>
    );

    if (isBanner) {
      return (
        <div className="grid gap-5 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] md:items-center">
          {previewBox}
          {controls}
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {previewBox}
        {controls}
      </div>
    );
  }
  const messages = (
    <>
      {error && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-red-800">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="rounded-xl bg-blue-50 p-3">
          {notice}
        </p>
      )}
    </>
  );
  if (!data) return error ? messages : <p>Loading website content…</p>;
  if (homeSection) {
    const hero = homeSection === "hero-carousel";
    const available = data.tours.filter(
      (t) => t.published !== false && !picks.includes(t.slug),
    );
    const move = (index: number, offset: number) => {
      const next = [...picks];
      const to = index + offset;
      [next[index], next[to]] = [next[to], next[index]];
      setPicks(next);
    };
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <Heading level={1}>
                {hero ? "Hero Carousel" : "Top Tours"}
              </Heading>
              {hero && (
                <Badge
                  label={`${picks.length} / 10 ${picks.length === 1 ? "slide · Static" : "slides · 6s rotation"}`}
                  variant="blue"
                />
              )}
            </div>
            <p className="text-sm text-slate-600">
              {hero
                ? "The first photo is the opening banner. Add up to 10 photos to rotate every 6 seconds."
                : "Choose published tours to show below the Bangkok map. Remove all tours to hide this section."}
            </p>
          </div>
          {hero && (
            <Button
              label="+ Add banner"
              variant="secondary"
              isDisabled={busy || picks.length >= 10}
              onClick={() => setPicks([...picks, ""])}
            />
          )}
        </div>

        <fieldset disabled={busy} className="space-y-4">
          {picks.map((value, i) => {
            const item = data.tours.find((t) => t.slug === value);
            return (
              <Card key={i} padding={4} elevation="low">
                {hero ? (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-2.5">
                        <Badge
                          label={i === 0 ? "Banner 1 · Opening" : `Banner ${i + 1}`}
                          variant={i === 0 ? "blue" : "neutral"}
                        />
                        <span className="text-xs font-medium text-slate-500">
                          {i === 0
                            ? "Shown immediately on page load"
                            : `Appears after ${i * 6}s`}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {i > 0 && (
                          <button
                            type="button"
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                            onClick={() => move(i, -1)}
                          >
                            ↑ Move up
                          </button>
                        )}
                        {i < picks.length - 1 && (
                          <button
                            type="button"
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                            onClick={() => move(i, 1)}
                          >
                            ↓ Move down
                          </button>
                        )}
                        {picks.length > 1 && (
                          <button
                            type="button"
                            className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                            onClick={() =>
                              setPicks(picks.filter((_, j) => i !== j))
                            }
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                    {picker(
                      "Banner " + (i + 1),
                      value,
                      (url) =>
                        setPicks((prev) =>
                          prev.map((x, j) => (i === j ? url : x)),
                        ),
                      "banner",
                    )}
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-4">
                    <Badge label={String(i + 1)} variant="blue" />
                    {item && (
                      <>
                        <Image
                          src={item.image}
                          width={110}
                          height={76}
                          alt=""
                          unoptimized
                          className="h-20 rounded-xl object-cover"
                        />
                        <div className="min-w-0 flex-1 basis-40">
                          <Heading level={3}>{item.title}</Heading>
                          <p>
                            {item.duration} · ฿
                            {item.price.toLocaleString("en-US")}
                          </p>
                        </div>
                      </>
                    )}
                    <div className="flex flex-wrap gap-3">
                      {i > 0 && (
                        <button
                          type="button"
                          className={link}
                          onClick={() => move(i, -1)}
                        >
                          Move up
                        </button>
                      )}
                      {i < picks.length - 1 && (
                        <button
                          type="button"
                          className={link}
                          onClick={() => move(i, 1)}
                        >
                          Move down
                        </button>
                      )}
                      <button
                        type="button"
                        className="text-sm font-semibold text-red-700 underline"
                        onClick={() =>
                          setPicks(picks.filter((_, j) => i !== j))
                        }
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
          {!hero && (
            <label className="block font-semibold">
              Add a tour
              <select
                className={field}
                value=""
                disabled={!available.length}
                onChange={(e) => {
                  if (e.target.value) setPicks([...picks, e.target.value]);
                }}
              >
                <option value="">
                  {available.length
                    ? "Choose a tour"
                    : "All published tours selected"}
                </option>
                {available.map((t) => (
                  <option key={t.slug} value={t.slug}>
                    {t.title}
                  </option>
                ))}
              </select>
            </label>
          )}
        </fieldset>

        <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white/95 px-5 py-3.5 shadow-lg backdrop-blur">
          <div className="min-w-0 flex-1">
            {messages}
            {!error && !notice && (
              <p className="text-xs text-slate-500">
                {picks.includes("")
                  ? "Select or upload an image for every banner slot before saving."
                  : "Changes take effect on the live homepage as soon as you save."}
              </p>
            )}
          </div>
          <Button
            variant="primary"
            size="lg"
            label={hero ? "Save carousel" : "Save top tours"}
            isDisabled={busy || picks.includes("")}
            onClick={() =>
              save(
                hero
                  ? {
                      action: "images",
                      images: { ...images, hero: picks[0] },
                      heroExtras: picks.slice(1),
                    }
                  : { action: "images", images, topTours: picks },
                hero ? "Hero carousel saved." : "Top tours saved.",
              )
            }
          />
        </div>
      </div>
    );
  }
  if (imagesOnly)
    return (
      <div className="space-y-5">
        <Heading level={1}>Website images</Heading>
        <p>
          Choose a library image or upload JPG, PNG, WebP or AVIF up to 5 MB.
          Changes go live when you save. Edit tour covers and galleries under
          All Experiences.
        </p>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {keys.map((key) => (
            <Card padding={4} key={key} elevation="low">
              {picker(slots[key], images[key], (url) =>
                setImages((prev) => ({ ...prev, [key]: url })),
              )}
              <button
                className={link}
                disabled={busy}
                onClick={() =>
                  setImages({ ...images, [key]: imageDefaults[key] })
                }
              >
                Restore default
              </button>
            </Card>
          ))}
        </div>
        <div className="sticky bottom-0 z-10 space-y-2 bg-white p-4 shadow-md">
          {messages}
          <Button
            label="Save website images"
            variant="primary"
            size="lg"
            isDisabled={busy}
            onClick={() =>
              save({ action: "images", images }, "Website images saved.")
            }
          />
        </div>
      </div>
    );
  if (!editing)
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Heading level={1}>
            {initialCategory ? categories[initialCategory] : "All Experiences"}
          </Heading>
          <Button
            label="+ New experience"
            variant="primary"
            onClick={() => open()}
          />
        </div>
        {messages}
        <input
          type="search"
          aria-label="Search experiences"
          placeholder="Search by name or slug"
          className={field}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {data.tours
          .filter(
            (t) =>
              (!initialCategory || t.categories.includes(initialCategory)) &&
              (t.title + " " + t.slug)
                .toLowerCase()
                .includes(query.toLowerCase()),
          )
          .map((t) => (
            <Card key={t.slug} padding={4} elevation="low">
              <div className="flex flex-wrap items-center gap-4">
                <Image
                  src={t.image}
                  alt=""
                  unoptimized
                  width={116}
                  height={80}
                  className="h-20 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1 basis-52">
                  <Heading level={3}>{t.title}</Heading>
                  <p className="my-2 text-sm">
                    {t.duration} · ฿{t.price.toLocaleString("en-US")} ·{" "}
                    {t.times.join(", ")}
                  </p>
                  <Badge
                    variant={t.published === false ? "neutral" : "blue"}
                    label={t.published === false ? "Draft" : "Published"}
                  />
                </div>
                {(preview || t.published !== false) && (
                  <Button
                    label={t.published === false ? "Preview" : "View"}
                    variant="ghost"
                    href={"/experiences/" + t.slug}
                    target="_blank"
                  />
                )}
                <Button
                  label="Duplicate"
                  variant="ghost"
                  isDisabled={busy}
                  onClick={() => {
                    open(t);
                    setEditing({
                      tour: {
                        ...t,
                        title: t.title + " (copy)",
                        slug: "",
                        published: false,
                      },
                    });
                  }}
                />
                <Button
                  label="Edit"
                  variant="secondary"
                  isDisabled={busy}
                  onClick={() => open(t)}
                />
                <Button
                  label="Delete"
                  variant="destructive"
                  isDisabled={busy}
                  onClick={() => {
                    if (
                      confirm(
                        "Permanently delete " +
                          t.title +
                          " and its translations? This cannot be undone.",
                      )
                    )
                      void save(
                        { action: "delete", original: t.slug },
                        "Experience deleted.",
                      );
                  }}
                />
              </div>
            </Card>
          ))}
      </div>
    );
  const input = (
    name: string,
    label: string,
    value?: string | number | null,
    type = "text",
    required = true,
  ) => (
    <label key={name} className="block font-semibold">
      {label}
      <input
        className={field}
        type={type}
        name={name}
        required={required}
        defaultValue={value ?? ""}
        min={name === "capacity" ? 0 : 1}
      />
    </label>
  );
  const area = (
    name: string,
    label: string,
    value?: string,
    required = true,
  ) => (
    <label key={name} className="block font-semibold sm:col-span-2">
      {label}
      <textarea
        className={field}
        name={name}
        rows={3}
        required={required}
        defaultValue={value}
      />
    </label>
  );
  return (
    <form
      className="space-y-6 [&_fieldset]:space-y-4 [&_fieldset]:rounded-2xl [&_fieldset]:border [&_fieldset]:border-blue-100 [&_fieldset]:bg-white [&_fieldset]:p-5 [&_legend]:px-2 [&_legend]:text-xl [&_legend]:font-bold [&_legend]:text-[#004c9e]"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const text = (key: string) => String(f.get(key) ?? "").trim();
        const lines = (key: string) =>
          text(key)
            .split(/\r?\n/)
            .map((s) => s.trim())
            .filter(Boolean);
        const rows = (key: string, n: number) => {
          const values = f.getAll(key);
          return Array.from({ length: values.length / n }, (_, i) =>
            values.slice(i * n, (i + 1) * n),
          );
        };
        void save(
          {
            action: "save",
            original: tour?.slug || null,
            tour: {
              ...Object.fromEntries(f),
              published: f.has("published"),
              categories: f.getAll("categories"),
              related: f.getAll("related"),
              times: text("times").split(/[,\s]+/),
              price: Number(text("price")),
              capacity: Number(text("capacity")),
              child: text("child") ? Number(text("child")) : null,
              image: photos[0],
              gallery: photos.slice(1),
              highlights: lines("highlights"),
              info: lines("info"),
              included: lines("included"),
              excluded: lines("excluded"),
              route: rows("route", 3),
              faqs: rows("faqs", 2),
            },
          },
          "Experience saved.",
        );
      }}
    >
      <Heading level={1}>{tour?.title ?? "New experience"}</Heading>
      <p>
        English content is shared across languages until an approved translation
        exists. Manage translations and date overrides in{" "}
        <a href="/admin/enquiries" target="_blank" className={link}>
          Tour settings
        </a>
        .
      </p>
      <fieldset>
        <legend>Tour details</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          {input("title", "Experience name", tour?.title)}
          {input("slug", "URL slug · lowercase with hyphens", tour?.slug)}
          {input("duration", "Duration", tour?.duration)}
          {input("badge", "Card badge", tour?.badge ?? "Day")}
          {input("language", "Guide language", tour?.language ?? "English")}
          {input(
            "group",
            "Group information",
            tour?.group ?? "Private · up to 2 adults + 2 children per TukTuk",
          )}
          {area("description", "Short description", tour?.description)}
          {area("overview", "Overview", tour?.overview)}
        </div>
        <div className="flex flex-wrap gap-4">
          {Object.entries(categories).map(([key, label]) => (
            <label key={key}>
              <input
                type="checkbox"
                name="categories"
                value={key}
                defaultChecked={
                  tour
                    ? tour.categories.includes(key)
                    : key === (initialCategory ?? "day-tour")
                }
              />{" "}
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Cover & gallery</legend>
        <p>
          The first image is the cover. The first three appear on the page, and
          the full set opens in the photo viewer.
        </p>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {photos.map((url, i) => (
            <div className="min-w-0" key={i}>
              {picker(i ? "Photo " + (i + 1) : "Cover image", url, (v) =>
                setPhotos((prev) => prev.map((p, j) => (j === i ? v : p))),
              )}
              {i > 0 && (
                <div className="flex gap-4">
                  <button
                    type="button"
                    disabled={busy}
                    className={link}
                    onClick={() => setPhotos(photos.filter((_, j) => j !== i))}
                  >
                    Remove
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    className={link}
                    onClick={() => {
                      const next = [...photos];
                      [next[i], next[i - 1]] = [next[i - 1], next[i]];
                      setPhotos(next);
                    }}
                  >
                    Move up
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
        <Button
          label="+ Add photo"
          type="button"
          isDisabled={busy || photos.length >= 16}
          onClick={() => setPhotos([...photos, ""])}
        />
      </fieldset>
      <fieldset>
        <legend>Pricing & availability</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          {input("price", "Adult price (THB)", tour?.price, "number")}
          {input(
            "child",
            "Child price (blank if pending)",
            tour?.child,
            "number",
            false,
          )}
          {input("capacity", "TukTuks per slot", tour?.capacity ?? 2, "number")}
          {input(
            "times",
            "Departure times · HH:MM, HH:MM",
            tour?.times.join(", "),
          )}
          {area(
            "scheduleNote",
            "Schedule note (optional)",
            tour?.scheduleNote,
            false,
          )}
        </div>
      </fieldset>
      <fieldset>
        <legend>Itinerary</legend>
        <Rows
          initial={tour?.route ?? [[]]}
          columns={["Time", "Stop", "Description"]}
        />
      </fieldset>
      <fieldset>
        <legend>Meeting point &amp; pickup</legend>
        {area("pickup", "Pickup instructions", tour?.pickup)}
        <label className="block font-semibold">
          Google Maps link (optional)
          <input
            type="url"
            name="mapUrl"
            className={field}
            placeholder="https://maps.app.goo.gl/…"
            defaultValue={tour?.mapUrl ?? ""}
            maxLength={8192}
          />
        </label>
        <p className="text-sm">
          Paste a Google Maps place or pin link. This sets both the embedded map
          and the Open in Google Maps button.
        </p>
        {input(
          "mapQuery",
          "Location name when no link is provided",
          tour?.mapQuery || "Bangkok, Thailand",
          "text",
          false,
        )}
      </fieldset>
      <fieldset>
        <legend>Visitor information</legend>
        {area(
          "highlights",
          "Highlights · one per line",
          tour?.highlights.join("\n"),
        )}
        {area("included", "Included · one per line", tour?.included.join("\n"))}
        {area("excluded", "Excluded · one per line", tour?.excluded.join("\n"))}
        {area(
          "info",
          "Important information · cancellation first, one item per line",
          tour?.info.join("\n"),
        )}
        {area(
          "reviews",
          "Reviews section",
          tour?.reviews ??
            "No reviews yet. Be one of the first to ride with us and share your experience.",
        )}
      </fieldset>
      <fieldset>
        <legend>Search preview</legend>
        {input(
          "seoTitle",
          "Page title (defaults to tour name)",
          tour?.seoTitle,
          "text",
          false,
        )}
        {area(
          "seoDescription",
          "Meta description (defaults to short description)",
          tour?.seoDescription,
          false,
        )}
      </fieldset>
      <fieldset>
        <legend>FAQs</legend>
        <p>Leave empty to use the standard tour questions.</p>
        <Rows initial={tour?.faqs ?? []} columns={["Question", "Answer"]} />
      </fieldset>
      <fieldset>
        <legend>Related experiences</legend>
        {data.tours
          .filter((x) => x.slug !== tour?.slug)
          .map((x) => (
            <label key={x.slug} className="block">
              <input
                type="checkbox"
                name="related"
                value={x.slug}
                defaultChecked={tour?.related.includes(x.slug)}
              />{" "}
              {x.title}
            </label>
          ))}
      </fieldset>
      <div className="sticky bottom-0 z-10 space-y-2 rounded-xl bg-white p-4 shadow-lg">
        {messages}
        <div className="flex flex-wrap items-center gap-4">
          <label className="mr-auto font-semibold">
            <input
              type="checkbox"
              name="published"
              defaultChecked={!!tour && tour.published !== false}
            />{" "}
            Published on website
          </label>
          <Button
            type="button"
            label="Cancel"
            variant="ghost"
            isDisabled={busy}
            onClick={() => {
              setEditing(undefined);
              setError("");
            }}
          />
          <Button
            type="submit"
            label="Save experience"
            variant="primary"
            isDisabled={busy}
          />
        </div>
      </div>
    </form>
  );
}
