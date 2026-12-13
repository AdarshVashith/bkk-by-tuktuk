import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { recordAuditLog, requireAdminApi } from "@/lib/admin-auth";
import { badRequest, zodErrorResponse } from "@/lib/admin-api-helpers";
import { restaurantUpsertSchema } from "@/lib/admin-schemas";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { error } = await requireAdminApi("restaurants");
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const province = searchParams.get("province")?.trim();
  const status = searchParams.get("status")?.trim();
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(searchParams.get("pageSize")) || 20));

  const where: import("@/generated/prisma/client").Prisma.RestaurantWhereInput = {
    ...(q
      ? {
          OR: [
            { nameEnglish: { contains: q, mode: "insensitive" as const } },
            { nameThai: { contains: q, mode: "insensitive" as const } },
            { slug: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
    ...(province ? { province } : {}),
    ...(status === "DRAFT" || status === "PUBLISHED" || status === "ARCHIVED"
      ? { status }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.restaurant.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: [{ featured: "desc" }, { sourceOrder: "asc" }],
    }),
    prisma.restaurant.count({ where }),
  ]);

  return NextResponse.json({
    success: true,
    data: { items, total, page, pageSize },
  });
}

export async function POST(req: NextRequest) {
  const { error, admin } = await requireAdminApi("restaurants");
  if (error || !admin) return error!;

  const body = await req.json().catch(() => null);
  const parsed = restaurantUpsertSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const d = parsed.data;
  const clash = await prisma.restaurant.findUnique({ where: { slug: d.slug } });
  if (clash) return badRequest(`Slug "${d.slug}" is already in use.`);

  const maxOrder = await prisma.restaurant.aggregate({
    _max: { sourceOrder: true },
  });

  const created = await prisma.restaurant.create({
    data: {
      id: `rest-${crypto.randomUUID().slice(0, 8)}`,
      slug: d.slug,
      sourceOrder: (maxOrder._max.sourceOrder ?? 0) + 1,
      nameEnglish: d.nameEnglish,
      nameThai: d.nameThai,
      catalogueCode: d.catalogueCode ?? null,
      awardYearBe: d.awardYearBe ?? null,
      province: d.province ?? "Bangkok",
      venueType: d.venueType,
      cuisines: d.cuisines,
      dishesEnglish: d.dishesEnglish,
      dishesThai: [],
      address: d.address ?? null,
      phone: d.phone ?? null,
      openingHours: d.openingHours ?? null,
      priceRange: d.priceRange ?? null,
      description: d.description ?? null,
      googleMapsUrl: d.googleMapsUrl ?? null,
      image: d.image ?? null,
      featured: d.featured,
      status: d.status,
      qualityFlags: [],
      searchText: [d.nameEnglish, d.nameThai, d.province ?? "", ...d.cuisines, ...d.dishesEnglish]
        .join(" ")
        .toLowerCase(),
      sourceFields: {},
    },
  });

  await recordAuditLog({
    adminUserId: admin.id,
    action: "CREATE",
    entityType: "Restaurant",
    entityId: created.id,
    summary: `Created restaurant "${created.nameEnglish}" (${created.status})`,
  });

  return NextResponse.json({ success: true, data: created }, { status: 201 });
}
