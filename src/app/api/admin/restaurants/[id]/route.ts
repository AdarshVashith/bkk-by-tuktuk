import { NextRequest, NextResponse } from "next/server";
import { recordAuditLog, requireAdminApi } from "@/lib/admin-auth";
import { notFoundResponse, zodErrorResponse } from "@/lib/admin-api-helpers";
import { restaurantUpsertSchema } from "@/lib/admin-schemas";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { error, admin } = await requireAdminApi("restaurants");
  if (error || !admin) return error!;

  const { id } = await context.params;
  const existing = await prisma.restaurant.findUnique({ where: { id } });
  if (!existing) return notFoundResponse("Restaurant");

  const body = await req.json().catch(() => null);
  const parsed = restaurantUpsertSchema.partial().safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const d = parsed.data;
  const updated = await prisma.restaurant.update({
    where: { id },
    data: {
      ...(d.nameEnglish !== undefined ? { nameEnglish: d.nameEnglish } : {}),
      ...(d.nameThai !== undefined ? { nameThai: d.nameThai } : {}),
      ...(d.province !== undefined ? { province: d.province } : {}),
      ...(d.venueType !== undefined ? { venueType: d.venueType } : {}),
      ...(d.cuisines !== undefined ? { cuisines: d.cuisines } : {}),
      ...(d.dishesEnglish !== undefined ? { dishesEnglish: d.dishesEnglish } : {}),
      ...(d.address !== undefined ? { address: d.address } : {}),
      ...(d.phone !== undefined ? { phone: d.phone } : {}),
      ...(d.openingHours !== undefined ? { openingHours: d.openingHours } : {}),
      ...(d.priceRange !== undefined ? { priceRange: d.priceRange } : {}),
      ...(d.description !== undefined ? { description: d.description } : {}),
      ...(d.googleMapsUrl !== undefined ? { googleMapsUrl: d.googleMapsUrl } : {}),
      ...(d.image !== undefined ? { image: d.image } : {}),
      ...(d.featured !== undefined ? { featured: d.featured } : {}),
      ...(d.status !== undefined ? { status: d.status } : {}),
    },
  });

  await recordAuditLog({
    adminUserId: admin.id,
    action: "UPDATE",
    entityType: "Restaurant",
    entityId: updated.id,
    summary: `Updated restaurant "${updated.nameEnglish}" (${updated.status})`,
  });
  return NextResponse.json({ success: true, data: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { error, admin } = await requireAdminApi("restaurants");
  if (error || !admin) return error!;

  const { id } = await context.params;
  const existing = await prisma.restaurant.findUnique({ where: { id } });
  if (!existing) return notFoundResponse("Restaurant");

  await prisma.restaurant.delete({ where: { id } });
  await recordAuditLog({
    adminUserId: admin.id,
    action: "DELETE",
    entityType: "Restaurant",
    entityId: id,
    summary: `Deleted restaurant "${existing.nameEnglish}"`,
  });
  return NextResponse.json({ success: true });
}
