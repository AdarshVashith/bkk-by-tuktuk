import { NextRequest, NextResponse } from "next/server";
import { recordAuditLog, requireAdminApi } from "@/lib/admin-auth";
import { notFoundResponse, zodErrorResponse } from "@/lib/admin-api-helpers";
import { mediaPatchSchema } from "@/lib/admin-schemas";
import type { Settings } from "@/features/beta/rules";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { error, admin } = await requireAdminApi("media");
  if (error || !admin) return error!;

  const { id } = await context.params;
  const existing = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!existing) return notFoundResponse("Media asset");

  const body = await req.json().catch(() => null);
  const parsed = mediaPatchSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const updated = await prisma.mediaAsset.update({
    where: { id },
    data: parsed.data,
  });
  await recordAuditLog({
    adminUserId: admin.id,
    action: "UPDATE",
    entityType: "MediaAsset",
    entityId: updated.id,
    summary: `Updated media "${updated.title}"`,
  });
  return NextResponse.json({ success: true, data: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { error, admin } = await requireAdminApi("media");
  if (error || !admin) return error!;

  const { id } = await context.params;
  const existing = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!existing) return notFoundResponse("Media asset");

  const removed = await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(772091)`;
    const row = await tx.betaSettings.findUnique({ where: { id: 1 } });
    const config = row?.settings as unknown as Settings | undefined;
    if (
      config?.heroExtras?.includes(existing.url) ||
      Object.values(config?.images ?? {}).includes(existing.url) ||
      config?.tours.some(
        (t) => t.image === existing.url || t.gallery?.includes(existing.url),
      )
    )
      return false;
    await tx.mediaAsset.delete({ where: { id } });
    return true;
  });
  if (!removed)
    return NextResponse.json(
      {
        success: false,
        error: {
          message:
            "This image is in use. Replace it on the website or tour first.",
        },
      },
      { status: 409 },
    );
  await recordAuditLog({
    adminUserId: admin.id,
    action: "DELETE",
    entityType: "MediaAsset",
    entityId: id,
    summary: `Deleted media "${existing.title}"`,
  });
  return NextResponse.json({ success: true });
}
