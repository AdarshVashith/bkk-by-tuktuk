import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { recordAuditLog, requireAdminApi } from "@/lib/admin-auth";
import { zodErrorResponse } from "@/lib/admin-api-helpers";
import { prisma } from "@/lib/prisma";

const settingsSchema = z.object({
  key: z.string().trim().min(1).max(80).default("general"),
  value: z.record(z.string(), z.unknown()),
});

export async function GET() {
  const { error } = await requireAdminApi("settings");
  if (error) return error;

  const settings = await prisma.siteSetting.findMany();
  return NextResponse.json({ success: true, data: settings });
}

export async function PATCH(req: NextRequest) {
  const { error, admin } = await requireAdminApi("settings");
  if (error || !admin) return error!;

  const body = await req.json().catch(() => null);
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const saved = await prisma.siteSetting.upsert({
    where: { key: parsed.data.key },
    create: {
      key: parsed.data.key,
      value: JSON.parse(JSON.stringify(parsed.data.value)),
    },
    update: {
      value: JSON.parse(JSON.stringify(parsed.data.value)),
    },
  });

  await recordAuditLog({
    adminUserId: admin.id,
    action: "UPDATE",
    entityType: "SiteSetting",
    entityId: saved.key,
    summary: `Updated site setting "${saved.key}"`,
  });

  return NextResponse.json({ success: true, data: saved });
}
