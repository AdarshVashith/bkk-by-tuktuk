import { NextRequest, NextResponse } from "next/server";
import { recordAuditLog, requireAdminApi } from "@/lib/admin-auth";
import { notFoundResponse, zodErrorResponse } from "@/lib/admin-api-helpers";
import { faqUpsertSchema } from "@/lib/admin-schemas";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { error, admin } = await requireAdminApi("faqs");
  if (error || !admin) return error!;

  const { id } = await context.params;
  const existing = await prisma.fAQ.findUnique({ where: { id } });
  if (!existing) return notFoundResponse("FAQ");

  const body = await req.json().catch(() => null);
  const parsed = faqUpsertSchema.partial().safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const updated = await prisma.fAQ.update({ where: { id }, data: parsed.data });
  await recordAuditLog({
    adminUserId: admin.id,
    action: "UPDATE",
    entityType: "FAQ",
    entityId: updated.id,
    summary: `Updated FAQ "${updated.question.slice(0, 60)}"`,
  });
  return NextResponse.json({ success: true, data: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { error, admin } = await requireAdminApi("faqs");
  if (error || !admin) return error!;

  const { id } = await context.params;
  const existing = await prisma.fAQ.findUnique({ where: { id } });
  if (!existing) return notFoundResponse("FAQ");

  await prisma.fAQ.delete({ where: { id } });
  await recordAuditLog({
    adminUserId: admin.id,
    action: "DELETE",
    entityType: "FAQ",
    entityId: id,
    summary: `Deleted FAQ "${existing.question.slice(0, 60)}"`,
  });
  return NextResponse.json({ success: true });
}
