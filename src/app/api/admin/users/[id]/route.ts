import { NextRequest, NextResponse } from "next/server";
import { hashPassword, recordAuditLog, requireAdminApi } from "@/lib/admin-auth";
import { notFoundResponse, zodErrorResponse } from "@/lib/admin-api-helpers";
import { adminUserPatchSchema } from "@/lib/admin-schemas";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { error, admin } = await requireAdminApi("users");
  if (error || !admin) return error!;

  const { id } = await context.params;
  const existing = await prisma.adminUser.findUnique({ where: { id } });
  if (!existing) return notFoundResponse("Admin user");

  const body = await req.json().catch(() => null);
  const parsed = adminUserPatchSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const updated = await prisma.adminUser.update({
    where: { id },
    data: {
      ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
      ...(parsed.data.role !== undefined ? { role: parsed.data.role } : {}),
      ...(parsed.data.active !== undefined ? { active: parsed.data.active } : {}),
      ...(parsed.data.password !== undefined
        ? { passwordHash: hashPassword(parsed.data.password) }
        : {}),
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      active: true,
      createdAt: true,
    },
  });

  await recordAuditLog({
    adminUserId: admin.id,
    action: "UPDATE",
    entityType: "AdminUser",
    entityId: updated.id,
    summary: `Updated admin user "${updated.email}" (role=${updated.role}, active=${updated.active})`,
  });

  return NextResponse.json({ success: true, data: updated });
}
