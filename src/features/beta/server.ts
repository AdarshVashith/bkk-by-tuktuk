import { isAdminPreviewEnabled } from "@/lib/admin-auth";
import { cache } from "react";
import { createHash } from "node:crypto";
import { imageDefaults } from "./content";
import { prisma } from "@/lib/prisma";
import { defaults, type Settings } from "./rules";
export async function adminSettings() {
  const row = await prisma.betaSettings.findUnique({ where: { id: 1 } });
  return row
    ? (row.settings as unknown as Settings)
    : structuredClone(defaults);
}
export async function inventory(slug: string) {
  const rows = await prisma.enquiry.groupBy({
    by: ["slot"],
    where: {
      slot: { startsWith: slug + " " },
      status: { in: ["New", "Confirmed", "Completed"] },
    },
    _sum: { vehicles: true },
  });
  return Object.fromEntries(
    rows.map((r) => [r.slot.slice(slug.length + 1), r._sum.vehicles ?? 0]),
  );
}

export async function localizedSettings(locale: string) {
  const config = (await isAdminPreviewEnabled())
    ? await adminSettings()
    : await settings();
  return {
    ...config,
    tours: config.tours.map((t) => {
      const translation = config.translations[t.slug + "-" + locale];
      return translation?.approved ? { ...t, ...translation.content } : t;
    }),
  };
}

export const version = (config: Settings) =>
  createHash("sha256").update(JSON.stringify(config)).digest("hex");
export const siteImages = cache(async function siteImages() {
  return { ...imageDefaults, ...(await adminSettings()).images };
});
export async function settings() {
  const config = await adminSettings();
  const visible = config.tours.filter((t) => t.published !== false);
  return {
    ...config,
    tours: visible.map((t) => ({
      ...t,
      related: t.related.filter((id) => visible.some((x) => x.slug === id)),
    })),
  };
}
