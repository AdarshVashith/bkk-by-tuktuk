import type { Tour } from "./rules";

export const imageDefaults = {
  logo: "/logos/bkk-logo.svg",
  hero: "/images/hero/bangkok-poster-banner.jpg",
  about: "/images/bangkok/grand-palace-bg.avif",
  footer: "/images/bangkok/footer-skyline-sketch.jpg",
  "day-tour": "/images/experiences/day-tour.jpg",
  "night-tour": "/images/experiences/night-tour.jpg",
  "shell-shuan-shim": "/images/food/shell-shuan-shim.jpg",
  "michelin-food": "/images/food/michelin-food.jpg",
};
export type SiteImages = Record<keyof typeof imageDefaults, string>;
export const localImage =
  /^\/(?:images|uploads|logos|api\/media)\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(?:jpg|jpeg|png|webp|avif|svg)$/i;

export function galleryPhotos(t: Tour) {
  if (t.gallery) return [t.image, ...t.gallery];
  const d = imageDefaults;
  const fallback = t.categories.includes("night-tour")
    ? [d["night-tour"], d["shell-shuan-shim"], d["michelin-food"]]
    : [d.about, d["day-tour"], d["shell-shuan-shim"]];
  return [...new Set([t.image, ...fallback])].slice(0, 3);
}

export function topTourIds(
  config: Pick<import("./rules").Settings, "topTours" | "tours">,
) {
  if (config.topTours) return config.topTours;
  const published = config.tours.filter((t) => t.published !== false);
  const picks = ["day-tour", "night-tour", "michelin-food"].map(
    (id) => published.find((t) => t.categories.includes(id))?.slug,
  );
  return [
    ...new Set(
      [...picks, ...published.map((t) => t.slug)].filter(
        (id): id is string => !!id,
      ),
    ),
  ].slice(0, 3);
}
