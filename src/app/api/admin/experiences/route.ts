import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { recordAuditLog, requireAdminApi } from "@/lib/admin-auth";
import { badRequest, zodErrorResponse } from "@/lib/admin-api-helpers";
import { experienceUpsertSchema } from "@/lib/admin-schemas";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { error } = await requireAdminApi("experiences");
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const categoryId = searchParams.get("categoryId")?.trim();
  const status = searchParams.get("status")?.trim();

  const items = await prisma.experience.findMany({
    where: {
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { slug: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
      ...(categoryId ? { categoryId } : {}),
      ...(status === "DRAFT" || status === "PUBLISHED" || status === "ARCHIVED"
        ? { status }
        : {}),
    },
    include: { category: true, _count: { select: { bookings: true, availability: true } } },
    orderBy: [{ displayOrder: "asc" }, { title: "asc" }],
  });

  return NextResponse.json({ success: true, data: items });
}

export async function POST(req: NextRequest) {
  const { error, admin } = await requireAdminApi("experiences");
  if (error || !admin) return error!;

  const body = await req.json().catch(() => null);
  const parsed = experienceUpsertSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const d = parsed.data;
  const existing = await prisma.experience.findUnique({ where: { slug: d.slug } });
  if (existing) return badRequest(`Slug "${d.slug}" is already in use.`);

  await prisma.category.upsert({
    where: { id: d.categoryId },
    create: { id: d.categoryId, name: d.categoryId.replaceAll("-", " ") },
    update: {},
  });

  const created = await prisma.experience.create({
    data: {
      id: `exp-${crypto.randomUUID().slice(0, 8)}`,
      slug: d.slug,
      title: d.title,
      description: d.description,
      priceMinor: d.priceThb * 100,
      durationHours: d.durationHours,
      image: d.image,
      categoryId: d.categoryId,
      capacity: d.capacity,
      featured: d.featured,
      displayOrder: d.displayOrder,
      status: d.status,
      active: d.status === "PUBLISHED",
      content: JSON.parse(
        JSON.stringify(
          d.content ?? {
            gallery: [d.image],
            highlights: [],
            itinerary: [],
            included: [],
            excluded: [],
            meetingPoint: "Old Town Bangkok",
            pickup: "Central Bangkok hotel pickup available",
            faqs: [],
          },
        ),
      ),
    },
  });

  await recordAuditLog({
    adminUserId: admin.id,
    action: "CREATE",
    entityType: "Experience",
    entityId: created.id,
    summary: `Created experience "${created.title}" (${created.status})`,
  });

  return NextResponse.json({ success: true, data: created }, { status: 201 });
}
