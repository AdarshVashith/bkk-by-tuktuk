import { NextRequest, NextResponse } from "next/server";
import { recordAuditLog, requireAdminApi } from "@/lib/admin-auth";
import { zodErrorResponse } from "@/lib/admin-api-helpers";
import { homepageSectionSchema } from "@/lib/admin-schemas";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const { error } = await requireAdminApi("cms");
  if (error) return error;

  const sections = await prisma.homepageSection.findMany({
    orderBy: [{ displayOrder: "asc" }, { key: "asc" }],
  });
  return NextResponse.json({ success: true, data: sections });
}

export async function POST(req: NextRequest) {
  const { error, admin } = await requireAdminApi("cms");
  if (error || !admin) return error!;

  const body = await req.json().catch(() => null);
  const parsed = homepageSectionSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const d = parsed.data;
  const saved = await prisma.homepageSection.upsert({
    where: { key: d.key },
    create: {
      ...d,
      config: d.config ? JSON.parse(JSON.stringify(d.config)) : undefined,
    },
    update: {
      heading: d.heading,
      subheading: d.subheading,
      layout: d.layout,
      enabled: d.enabled,
      displayOrder: d.displayOrder,
      status: d.status,
      config: d.config ? JSON.parse(JSON.stringify(d.config)) : undefined,
    },
  });

  await recordAuditLog({
    adminUserId: admin.id,
    action: "UPSERT",
    entityType: "HomepageSection",
    entityId: saved.id,
    summary: `Updated homepage section "${saved.key}" (${saved.status}, enabled=${saved.enabled})`,
  });
  return NextResponse.json({ success: true, data: saved });
}
