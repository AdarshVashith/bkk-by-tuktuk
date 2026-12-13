import { NextRequest, NextResponse } from "next/server";
import { recordAuditLog, requireAdminApi } from "@/lib/admin-auth";
import { zodErrorResponse } from "@/lib/admin-api-helpers";
import { reviewUpsertSchema } from "@/lib/admin-schemas";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { error } = await requireAdminApi("reviews");
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const filter = searchParams.get("filter");

  const items = await prisma.review.findMany({
    where:
      filter === "approved"
        ? { approved: true }
        : filter === "featured"
          ? { featured: true }
          : filter === "pending"
            ? { approved: false }
            : undefined,
    include: { experience: { select: { id: true, title: true, slug: true } } },
    orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ success: true, data: items });
}

export async function POST(req: NextRequest) {
  const { error, admin } = await requireAdminApi("reviews");
  if (error || !admin) return error!;

  const body = await req.json().catch(() => null);
  const parsed = reviewUpsertSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const created = await prisma.review.create({
    data: {
      ...parsed.data,
      experienceId: parsed.data.experienceId || null,
    },
  });
  await recordAuditLog({
    adminUserId: admin.id,
    action: "CREATE",
    entityType: "Review",
    entityId: created.id,
    summary: `Created review by "${created.customerName}" (${created.status})`,
  });
  return NextResponse.json({ success: true, data: created }, { status: 201 });
}
