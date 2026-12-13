import { NextRequest, NextResponse } from "next/server";
import { recordAuditLog, requireAdminApi } from "@/lib/admin-auth";
import { badRequest, notFoundResponse, zodErrorResponse } from "@/lib/admin-api-helpers";
import { experienceUpsertSchema } from "@/lib/admin-schemas";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { error } = await requireAdminApi("experiences");
  if (error) return error;

  const { id } = await context.params;
  const item = await prisma.experience.findUnique({
    where: { id },
    include: { category: true, images: { orderBy: { displayOrder: "asc" } } },
  });
  if (!item) return notFoundResponse("Experience");
  return NextResponse.json({ success: true, data: item });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { error, admin } = await requireAdminApi("experiences");
  if (error || !admin) return error!;

  const { id } = await context.params;
  const existing = await prisma.experience.findUnique({ where: { id } });
  if (!existing) return notFoundResponse("Experience");

  const body = await req.json().catch(() => null);
  const parsed = experienceUpsertSchema.partial().safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const d = parsed.data;
  if (d.slug && d.slug !== existing.slug) {
    const clash = await prisma.experience.findUnique({ where: { slug: d.slug } });
    if (clash) return badRequest(`Slug "${d.slug}" is already in use.`);
  }

  const updated = await prisma.experience.update({
    where: { id },
    data: {
      ...(d.title !== undefined ? { title: d.title } : {}),
      ...(d.slug !== undefined ? { slug: d.slug } : {}),
      ...(d.description !== undefined ? { description: d.description } : {}),
      ...(d.priceThb !== undefined ? { priceMinor: d.priceThb * 100 } : {}),
      ...(d.durationHours !== undefined ? { durationHours: d.durationHours } : {}),
      ...(d.image !== undefined ? { image: d.image } : {}),
      ...(d.categoryId !== undefined ? { categoryId: d.categoryId } : {}),
      ...(d.capacity !== undefined ? { capacity: d.capacity } : {}),
      ...(d.featured !== undefined ? { featured: d.featured } : {}),
      ...(d.displayOrder !== undefined ? { displayOrder: d.displayOrder } : {}),
      ...(d.status !== undefined
        ? { status: d.status, active: d.status === "PUBLISHED" }
        : {}),
      ...(d.content !== undefined
        ? { content: JSON.parse(JSON.stringify(d.content)) }
        : {}),
    },
  });

  await recordAuditLog({
    adminUserId: admin.id,
    action: "UPDATE",
    entityType: "Experience",
    entityId: updated.id,
    summary: `Updated experience "${updated.title}" (${updated.status})`,
  });

  return NextResponse.json({ success: true, data: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { error, admin } = await requireAdminApi("experiences");
  if (error || !admin) return error!;

  const { id } = await context.params;
  const existing = await prisma.experience.findUnique({
    where: { id },
    include: { _count: { select: { bookings: true } } },
  });
  if (!existing) return notFoundResponse("Experience");

  if (existing._count.bookings > 0) {
    const archived = await prisma.experience.update({
      where: { id },
      data: { status: "ARCHIVED", active: false },
    });
    await recordAuditLog({
      adminUserId: admin.id,
      action: "ARCHIVE",
      entityType: "Experience",
      entityId: id,
      summary: `Archived experience "${existing.title}" (has bookings)`,
    });
    return NextResponse.json({ success: true, data: archived });
  }

  await prisma.availability.deleteMany({ where: { experienceId: id } });
  await prisma.experience.delete({ where: { id } });
  await recordAuditLog({
    adminUserId: admin.id,
    action: "DELETE",
    entityType: "Experience",
    entityId: id,
    summary: `Deleted experience "${existing.title}"`,
  });
  return NextResponse.json({ success: true });
}
