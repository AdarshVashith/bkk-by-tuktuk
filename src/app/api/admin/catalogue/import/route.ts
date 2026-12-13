import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { recordAuditLog, requireAdminApi } from "@/lib/admin-auth";
import { zodErrorResponse } from "@/lib/admin-api-helpers";
import { prisma } from "@/lib/prisma";

const importRowSchema = z.object({
  slug: z.string().trim().min(2).max(140).optional(),
  catalogueCode: z.string().trim().optional().nullable(),
  nameEnglish: z.string().trim().min(1),
  nameThai: z.string().trim().default(""),
  province: z.string().trim().optional().nullable(),
  venueType: z.string().trim().default("Restaurant"),
  cuisines: z.array(z.string()).default([]),
  dishesEnglish: z.array(z.string()).default([]),
  address: z.string().trim().optional().nullable(),
  openingHours: z.string().trim().optional().nullable(),
});

const importPayloadSchema = z.object({
  confirm: z.boolean().default(false),
  rows: z.array(importRowSchema).min(1).max(500),
});

function toSlug(input: string) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 120);
}

export async function POST(req: NextRequest) {
  const { error, admin } = await requireAdminApi("restaurants");
  if (error || !admin) return error!;

  const body = await req.json().catch(() => null);
  const parsed = importPayloadSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const normalized = parsed.data.rows.map((r) => ({
    ...r,
    resolvedSlug: r.slug || toSlug(r.nameEnglish) || `rest-${crypto.randomUUID().slice(0, 8)}`,
  }));

  const slugs = normalized.map((r) => r.resolvedSlug);
  const existing = await prisma.restaurant.findMany({
    where: { slug: { in: slugs } },
    select: { id: true, slug: true, nameEnglish: true },
  });
  const existingSet = new Set(existing.map((e) => e.slug));

  const seenInBatch = new Set<string>();
  const duplicatesInBatch: string[] = [];
  const toCreate: typeof normalized = [];
  const toUpdate: typeof normalized = [];

  for (const row of normalized) {
    if (seenInBatch.has(row.resolvedSlug)) {
      duplicatesInBatch.push(row.resolvedSlug);
      continue;
    }
    seenInBatch.add(row.resolvedSlug);
    if (existingSet.has(row.resolvedSlug)) {
      toUpdate.push(row);
    } else {
      toCreate.push(row);
    }
  }

  if (!parsed.data.confirm) {
    return NextResponse.json({
      success: true,
      data: {
        preview: true,
        totalRows: parsed.data.rows.length,
        newCount: toCreate.length,
        updateCount: toUpdate.length,
        duplicateInFileCount: duplicatesInBatch.length,
        sampleNew: toCreate.slice(0, 5).map((r) => r.nameEnglish),
        sampleUpdates: toUpdate.slice(0, 5).map((r) => r.nameEnglish),
      },
    });
  }

  const maxOrder = await prisma.restaurant.aggregate({ _max: { sourceOrder: true } });
  let nextOrder = (maxOrder._max.sourceOrder ?? 0) + 1;

  for (const row of [...toCreate, ...toUpdate]) {
    const searchText = [
      row.nameEnglish,
      row.nameThai,
      row.province ?? "",
      ...row.cuisines,
      ...row.dishesEnglish,
    ]
      .join(" ")
      .toLowerCase();

    await prisma.restaurant.upsert({
      where: { slug: row.resolvedSlug },
      create: {
        id: `rest-${crypto.randomUUID().slice(0, 8)}`,
        slug: row.resolvedSlug,
        sourceOrder: nextOrder++,
        nameEnglish: row.nameEnglish,
        nameThai: row.nameThai || row.nameEnglish,
        catalogueCode: row.catalogueCode ?? null,
        province: row.province ?? "Bangkok",
        venueType: row.venueType,
        cuisines: row.cuisines,
        dishesEnglish: row.dishesEnglish,
        dishesThai: [],
        address: row.address ?? null,
        openingHours: row.openingHours ?? null,
        qualityFlags: [],
        searchText,
        sourceFields: {},
        status: "PUBLISHED",
      },
      update: {
        nameEnglish: row.nameEnglish,
        ...(row.nameThai ? { nameThai: row.nameThai } : {}),
        ...(row.province !== undefined ? { province: row.province } : {}),
        venueType: row.venueType,
        cuisines: row.cuisines,
        dishesEnglish: row.dishesEnglish,
        searchText,
      },
    });
  }

  await recordAuditLog({
    adminUserId: admin.id,
    action: "IMPORT",
    entityType: "Restaurant",
    entityId: "bulk",
    summary: `Imported ${toCreate.length} new and updated ${toUpdate.length} existing restaurants`,
  });

  return NextResponse.json({
    success: true,
    data: {
      preview: false,
      created: toCreate.length,
      updated: toUpdate.length,
      skippedDuplicates: duplicatesInBatch.length,
    },
  });
}
