import { NextRequest, NextResponse } from "next/server";
import { recordAuditLog, requireAdminApi } from "@/lib/admin-auth";
import { zodErrorResponse } from "@/lib/admin-api-helpers";
import { bannerUpsertSchema } from "@/lib/admin-schemas";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const { error } = await requireAdminApi("banners");
  if (error) return error;

  const items = await prisma.banner.findMany({
    include: { placements: true },
    orderBy: [{ displayOrder: "asc" }, { updatedAt: "desc" }],
  });
  return NextResponse.json({ success: true, data: items });
}

export async function POST(req: NextRequest) {
  const { error, admin } = await requireAdminApi("banners");
  if (error || !admin) return error!;

  const body = await req.json().catch(() => null);
  const parsed = bannerUpsertSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const { placements, startsAt, endsAt, ...rest } = parsed.data;
  const created = await prisma.banner.create({
    data: {
      ...rest,
      startsAt: startsAt ? new Date(startsAt) : null,
      endsAt: endsAt ? new Date(endsAt) : null,
      placements: {
        create: placements.map((location, idx) => ({
          location,
          displayOrder: idx + 1,
        })),
      },
    },
    include: { placements: true },
  });

  await recordAuditLog({
    adminUserId: admin.id,
    action: "CREATE",
    entityType: "Banner",
    entityId: created.id,
    summary: `Created banner "${created.title}" (${created.status})`,
  });
  return NextResponse.json({ success: true, data: created }, { status: 201 });
}
