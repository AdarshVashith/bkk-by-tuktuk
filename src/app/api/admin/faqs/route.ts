import { NextRequest, NextResponse } from "next/server";
import { recordAuditLog, requireAdminApi } from "@/lib/admin-auth";
import { zodErrorResponse } from "@/lib/admin-api-helpers";
import { faqUpsertSchema } from "@/lib/admin-schemas";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const { error } = await requireAdminApi("faqs");
  if (error) return error;

  const items = await prisma.fAQ.findMany({
    orderBy: [{ displayOrder: "asc" }, { updatedAt: "desc" }],
  });
  return NextResponse.json({ success: true, data: items });
}

export async function POST(req: NextRequest) {
  const { error, admin } = await requireAdminApi("faqs");
  if (error || !admin) return error!;

  const body = await req.json().catch(() => null);
  const parsed = faqUpsertSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const created = await prisma.fAQ.create({ data: parsed.data });
  await recordAuditLog({
    adminUserId: admin.id,
    action: "CREATE",
    entityType: "FAQ",
    entityId: created.id,
    summary: `Created FAQ "${created.question.slice(0, 60)}"`,
  });
  return NextResponse.json({ success: true, data: created }, { status: 201 });
}
