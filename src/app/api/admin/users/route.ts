import { NextRequest, NextResponse } from "next/server";
import { hashPassword, recordAuditLog, requireAdminApi } from "@/lib/admin-auth";
import { badRequest, zodErrorResponse } from "@/lib/admin-api-helpers";
import { adminUserCreateSchema } from "@/lib/admin-schemas";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const { error } = await requireAdminApi("users");
  if (error) return error;

  const users = await prisma.adminUser.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      active: true,
      createdAt: true,
      _count: { select: { auditLogs: true } },
    },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json({ success: true, data: users });
}

export async function POST(req: NextRequest) {
  const { error, admin } = await requireAdminApi("users");
  if (error || !admin) return error!;

  const body = await req.json().catch(() => null);
  const parsed = adminUserCreateSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const email = parsed.data.email.toLowerCase();
  const clash = await prisma.adminUser.findUnique({ where: { email } });
  if (clash) return badRequest(`Admin user "${email}" already exists.`);

  const created = await prisma.adminUser.create({
    data: {
      email,
      name: parsed.data.name,
      passwordHash: hashPassword(parsed.data.password),
      role: parsed.data.role,
      active: parsed.data.active,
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
    action: "CREATE",
    entityType: "AdminUser",
    entityId: created.id,
    summary: `Created admin user "${created.email}" (${created.role})`,
  });

  return NextResponse.json({ success: true, data: created }, { status: 201 });
}
