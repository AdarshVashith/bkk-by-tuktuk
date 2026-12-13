import { NextRequest, NextResponse } from "next/server";
import { recordAuditLog, requireAdminApi } from "@/lib/admin-auth";
import { badRequest, zodErrorResponse } from "@/lib/admin-api-helpers";
import { signatureServiceSchema } from "@/lib/admin-schemas";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const { error } = await requireAdminApi("services");
  if (error) return error;

  const items = await prisma.signatureService.findMany({
    orderBy: [{ displayOrder: "asc" }, { title: "asc" }],
  });
  return NextResponse.json({ success: true, data: items });
}

export async function POST(req: NextRequest) {
  const { error, admin } = await requireAdminApi("services");
  if (error || !admin) return error!;

  const body = await req.json().catch(() => null);
  const parsed = signatureServiceSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const clash = await prisma.signatureService.findUnique({
    where: { slug: parsed.data.slug },
  });
  if (clash) return badRequest(`Slug "${parsed.data.slug}" is already used.`);

  const created = await prisma.signatureService.create({ data: parsed.data });
  await recordAuditLog({
    adminUserId: admin.id,
    action: "CREATE",
    entityType: "SignatureService",
    entityId: created.id,
    summary: `Created signature service "${created.title}"`,
  });
  return NextResponse.json({ success: true, data: created }, { status: 201 });
}
