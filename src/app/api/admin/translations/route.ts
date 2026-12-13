import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { recordAuditLog, requireAdminApi } from "@/lib/admin-auth";
import { zodErrorResponse } from "@/lib/admin-api-helpers";
import { prisma } from "@/lib/prisma";

const translationSchema = z.object({
  locale: z.enum(["en", "ja", "ko", "zh", "ar"]),
  namespace: z.string().trim().min(1).max(60),
  key: z.string().trim().min(1).max(120),
  value: z.string().trim().min(1).max(2000),
});

export async function GET(req: NextRequest) {
  const { error } = await requireAdminApi("languages");
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const locale = searchParams.get("locale")?.trim();

  const rows = await prisma.translation.findMany({
    where: locale ? { locale } : undefined,
    orderBy: [{ locale: "asc" }, { namespace: "asc" }, { key: "asc" }],
  });
  return NextResponse.json({ success: true, data: rows });
}

export async function POST(req: NextRequest) {
  const { error, admin } = await requireAdminApi("languages");
  if (error || !admin) return error!;

  const body = await req.json().catch(() => null);
  const parsed = translationSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const d = parsed.data;
  const saved = await prisma.translation.upsert({
    where: {
      locale_namespace_key: {
        locale: d.locale,
        namespace: d.namespace,
        key: d.key,
      },
    },
    create: d,
    update: { value: d.value },
  });

  await recordAuditLog({
    adminUserId: admin.id,
    action: "UPSERT",
    entityType: "Translation",
    entityId: saved.id,
    summary: `Updated translation ${d.locale}.${d.namespace}.${d.key}`,
  });

  return NextResponse.json({ success: true, data: saved });
}
