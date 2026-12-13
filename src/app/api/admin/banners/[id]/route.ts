import { NextRequest, NextResponse } from "next/server";
import { recordAuditLog, requireAdminApi } from "@/lib/admin-auth";
import { notFoundResponse, zodErrorResponse } from "@/lib/admin-api-helpers";
import { bannerUpsertSchema } from "@/lib/admin-schemas";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { error, admin } = await requireAdminApi("banners");
  if (error || !admin) return error!;

  const { id } = await context.params;
  const existing = await prisma.banner.findUnique({ where: { id } });
  if (!existing) return notFoundResponse("Banner");

  const body = await req.json().catch(() => null);
  const parsed = bannerUpsertSchema.partial().safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const { placements, startsAt, endsAt, ...rest } = parsed.data;
  const updated = await prisma.$transaction(async (tx) => {
    if (placements) {
      await tx.bannerPlacement.deleteMany({ where: { bannerId: id } });
      await tx.bannerPlacement.createMany({
        data: placements.map((location, idx) => ({
          bannerId: id,
          location,
          displayOrder: idx + 1,
        })),
      });
    }

    return tx.banner.update({
      where: { id },
      data: {
        ...rest,
        ...(startsAt !== undefined
          ? { startsAt: startsAt ? new Date(startsAt) : null }
          : {}),
        ...(endsAt !== undefined
          ? { endsAt: endsAt ? new Date(endsAt) : null }
          : {}),
      },
      include: { placements: true },
    });
  });

  await recordAuditLog({
    adminUserId: admin.id,
    action: "UPDATE",
    entityType: "Banner",
    entityId: updated.id,
    summary: `Updated banner "${updated.title}" (${updated.status})`,
  });
  return NextResponse.json({ success: true, data: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { error, admin } = await requireAdminApi("banners");
  if (error || !admin) return error!;

  const { id } = await context.params;
  const existing = await prisma.banner.findUnique({ where: { id } });
  if (!existing) return notFoundResponse("Banner");

  await prisma.banner.delete({ where: { id } });
  await recordAuditLog({
    adminUserId: admin.id,
    action: "DELETE",
    entityType: "Banner",
    entityId: id,
    summary: `Deleted banner "${existing.title}"`,
  });
  return NextResponse.json({ success: true });
}
