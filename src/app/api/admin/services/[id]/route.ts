import { NextRequest, NextResponse } from "next/server";
import { recordAuditLog, requireAdminApi } from "@/lib/admin-auth";
import { notFoundResponse, zodErrorResponse } from "@/lib/admin-api-helpers";
import { signatureServiceSchema } from "@/lib/admin-schemas";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { error, admin } = await requireAdminApi("services");
  if (error || !admin) return error!;

  const { id } = await context.params;
  const existing = await prisma.signatureService.findUnique({ where: { id } });
  if (!existing) return notFoundResponse("Signature service");

  const body = await req.json().catch(() => null);
  const parsed = signatureServiceSchema.partial().safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const updated = await prisma.signatureService.update({
    where: { id },
    data: parsed.data,
  });
  await recordAuditLog({
    adminUserId: admin.id,
    action: "UPDATE",
    entityType: "SignatureService",
    entityId: updated.id,
    summary: `Updated signature service "${updated.title}" (${updated.status})`,
  });
  return NextResponse.json({ success: true, data: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { error, admin } = await requireAdminApi("services");
  if (error || !admin) return error!;

  const { id } = await context.params;
  const existing = await prisma.signatureService.findUnique({ where: { id } });
  if (!existing) return notFoundResponse("Signature service");

  await prisma.signatureService.delete({ where: { id } });
  await recordAuditLog({
    adminUserId: admin.id,
    action: "DELETE",
    entityType: "SignatureService",
    entityId: id,
    summary: `Deleted signature service "${existing.title}"`,
  });
  return NextResponse.json({ success: true });
}
