import { NextRequest, NextResponse } from "next/server";
import { recordAuditLog, requireAdminApi } from "@/lib/admin-auth";
import { notFoundResponse, zodErrorResponse } from "@/lib/admin-api-helpers";
import { reviewUpsertSchema } from "@/lib/admin-schemas";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { error, admin } = await requireAdminApi("reviews");
  if (error || !admin) return error!;

  const { id } = await context.params;
  const existing = await prisma.review.findUnique({ where: { id } });
  if (!existing) return notFoundResponse("Review");

  const body = await req.json().catch(() => null);
  const parsed = reviewUpsertSchema.partial().safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const updated = await prisma.review.update({
    where: { id },
    data: {
      ...parsed.data,
      ...(parsed.data.experienceId !== undefined
        ? { experienceId: parsed.data.experienceId || null }
        : {}),
    },
  });
  await recordAuditLog({
    adminUserId: admin.id,
    action: "UPDATE",
    entityType: "Review",
    entityId: updated.id,
    summary: `Updated review by "${updated.customerName}" (approved=${updated.approved}, featured=${updated.featured}, status=${updated.status})`,
  });
  return NextResponse.json({ success: true, data: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { error, admin } = await requireAdminApi("reviews");
  if (error || !admin) return error!;

  const { id } = await context.params;
  const existing = await prisma.review.findUnique({ where: { id } });
  if (!existing) return notFoundResponse("Review");

  await prisma.review.delete({ where: { id } });
  await recordAuditLog({
    adminUserId: admin.id,
    action: "DELETE",
    entityType: "Review",
    entityId: id,
    summary: `Deleted review by "${existing.customerName}"`,
  });
  return NextResponse.json({ success: true });
}
