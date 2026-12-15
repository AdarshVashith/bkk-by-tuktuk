import { resolvePickupLink } from "@/features/beta/pickupMap";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { adminSettings, version } from "@/features/beta/server";
import { defaults, type Settings, type Tour } from "@/features/beta/rules";
import { imageDefaults, localImage, topTourIds } from "@/features/beta/content";

const line = z.string().trim().min(1).max(4000);
const lines = z.array(line).min(1).max(80);
const slug = z
  .string()
  .max(100)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const image = z.string().regex(localImage);
const tourSchema = z.object({
  slug,
  title: line,
  description: line,
  overview: line,
  group: line,
  language: line,
  duration: line,
  badge: line,
  categories: z
    .array(
      z.enum(["day-tour", "night-tour", "shell-shuan-shim", "michelin-food"]),
    )
    .min(1),
  image,
  gallery: z.array(image).max(15),
  highlights: lines,
  route: z
    .array(z.tuple([time, line, line]))
    .min(1)
    .max(80),
  included: lines,
  excluded: lines,
  info: lines,
  pickup: line,
  reviews: line,
  mapUrl: z.string().trim().max(8192).optional(),
  mapQuery: z.string().trim().max(200).optional(),
  seoTitle: z.string().trim().max(180).optional(),
  seoDescription: z.string().trim().max(500).optional(),
  scheduleNote: z.string().trim().max(1000).optional(),
  faqs: z
    .array(z.tuple([line, line]))
    .max(40)
    .optional(),
  related: z.array(slug).max(12),
  published: z.boolean(),
  price: z.number().int().positive().max(100000),
  child: z.number().int().positive().max(100000).nullable(),
  capacity: z.number().int().min(0).max(100),
  times: z.array(time).min(1).max(48),
});
const change = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("images"),
    heroExtras: z.array(image).max(9).optional(),
    topTours: z.array(slug).optional(),
    images: z.record(
      z.enum(
        Object.keys(imageDefaults) as [
          keyof typeof imageDefaults,
          ...(keyof typeof imageDefaults)[],
        ],
      ),
      image,
    ),
  }),
  z.object({
    action: z.literal("save"),
    original: slug.nullable(),
    tour: tourSchema,
  }),
  z.object({ action: z.literal("delete"), original: slug }),
]);
const payload = (config: Settings) => ({
  tours: config.tours,
  topTours: topTourIds(config),
  heroExtras: config.heroExtras ?? [],
  images: { ...imageDefaults, ...config.images },
  revision: version(config),
});
const fail = (message: string, status = 400) =>
  Response.json({ success: false, error: { message } }, { status });

export async function GET() {
  const { error } = await requireAdminApi("experiences");
  if (error) return error;
  return Response.json(
    { success: true, data: payload(await adminSettings()) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
export async function POST(req: Request) {
  const { admin, error } = await requireAdminApi("experiences");
  if (error || !admin) return error!;
  const body = (await req.json().catch(() => null)) as { revision?: unknown };
  const parsed = change.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return fail(issue.path.join(" · ") + " — " + issue.message);
  }
  const op = parsed.data;
  if (op.action === "save" && op.tour.mapUrl) {
    try {
      op.tour.mapUrl = await resolvePickupLink(op.tour.mapUrl);
    } catch {
      return fail(
        "Could not read the pickup location. Open the place in Google Maps and paste the full HTTPS address, or clear the link to use the location name.",
      );
    }
  }
  const result = await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(772091)`;
    const row = await tx.betaSettings.findUnique({ where: { id: 1 } });
    const config = row
      ? (row.settings as unknown as Settings)
      : structuredClone(defaults);
    if (body.revision !== version(config))
      return fail("Another edit was saved. Reload before editing again.", 409);
    const assets =
      op.action === "images"
        ? [...Object.values(op.images), ...(op.heroExtras ?? [])]
        : op.action === "save"
          ? [op.tour.image, ...op.tour.gallery]
          : [];
    const uploads = await tx.mediaAsset.findMany({
      where: {
        url: { in: assets },
        OR: [
          { url: { startsWith: "/uploads/" } },
          { url: { startsWith: "/api/media/" } },
        ],
      },
      select: { url: true },
    });
    const allowed = new Set([
      ...Object.values(imageDefaults),
      ...uploads.map((x) => x.url),
    ]);
    if (assets.some((url) => !allowed.has(url)))
      return fail("Choose an available image from the media library.");
    if (op.action === "images") {
      const slides = [
        op.images.hero,
        ...(op.heroExtras ?? config.heroExtras ?? []),
      ];
      if (new Set(slides).size !== slides.length)
        return fail("Choose a different image for each banner.");
      if (op.topTours) {
        if (
          new Set(op.topTours).size !== op.topTours.length ||
          op.topTours.some(
            (id) =>
              !config.tours.some((t) => t.slug === id && t.published !== false),
          )
        )
          return fail("Choose distinct published tours.");
        config.topTours = op.topTours;
      }
      if (op.heroExtras) config.heroExtras = op.heroExtras;
      config.images = op.images;
    } else {
      const old = config.tours.find((t) => t.slug === op.original);
      if (op.original && !old) return fail("Tour not found.", 404);
      const next = op.action === "save" ? op.tour.slug : null;
      if (old && old.slug !== next) {
        if (
          await tx.enquiry.count({
            where: { slot: { startsWith: old.slug + " " } },
          })
        )
          return fail(
            "This tour has enquiries. Keep the slug and unpublish it instead.",
            409,
          );
        if (config.topTours)
          config.topTours = config.topTours.flatMap((id) =>
            id !== old.slug ? [id] : next ? [next] : [],
          );
        for (const tour of config.tours)
          tour.related = tour.related.flatMap((id) =>
            id !== old.slug ? [id] : next ? [next] : [],
          );
        for (const lang of ["en", "zh", "ja", "ko", "ar"]) {
          const key = old.slug + "-" + lang;
          if (next && config.translations[key])
            config.translations[next + "-" + lang] = config.translations[key];
          delete config.translations[key];
        }
      }
      if (op.action === "delete")
        config.tours = config.tours.filter((t) => t !== old);
      else {
        const t = op.tour;
        if (config.tours.some((x) => x !== old && x.slug === t.slug))
          return fail("That URL slug is already in use.", 409);
        if (
          t.related.some(
            (id) => id === t.slug || !config.tours.some((x) => x.slug === id),
          )
        )
          return fail("Invalid related tour.");
        if (new Set(t.times).size !== t.times.length)
          return fail("Remove duplicate departure times.");
        if (new Set([t.image, ...t.gallery]).size !== 1 + t.gallery.length)
          return fail("Choose distinct gallery photos.");
        const updated: Tour = {
          shots: [],
          coverBrief: "",
          cardImageBrief: "",
          itineraryNote: "",
          minimum: "Min. 2 guests",
          cta: "View Experience",
          tagline: "Private · Door pickup",
          exceptions: {},
          ...old,
          ...t,
        };
        if (!updated.published && config.topTours)
          config.topTours = config.topTours.filter((id) => id !== updated.slug);
        if (old) config.tours[config.tours.indexOf(old)] = updated;
        else config.tours.push(updated);
      }
    }
    const settings = JSON.parse(JSON.stringify(config));
    const saved = await tx.betaSettings.upsert({
      where: { id: 1 },
      create: { id: 1, settings },
      update: { settings },
    });
    await tx.auditLog.create({
      data: {
        adminUserId: admin.id,
        action:
          op.action === "delete"
            ? "DELETE"
            : op.action === "save" && !op.original
              ? "CREATE"
              : "UPDATE",
        entityType: op.action === "images" ? "WebsiteImages" : "Tour",
        entityId:
          op.action === "images"
            ? "site"
            : op.action === "save"
              ? op.tour.slug
              : op.original,
        summary:
          op.action === "images"
            ? op.topTours
              ? "Updated top tours"
              : op.heroExtras
                ? "Updated hero carousel"
                : "Updated website images"
            : op.action === "delete"
              ? "Deleted " + op.original
              : "Saved " + op.tour.title,
      },
    });
    return Response.json({
      success: true,
      data: payload(saved.settings as unknown as Settings),
    });
  });
  if (result.ok) revalidatePath("/", "layout");
  return result;
}
