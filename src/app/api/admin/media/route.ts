import crypto from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { getStore } from "@netlify/blobs";
import { NextRequest, NextResponse } from "next/server";
import { recordAuditLog, requireAdminApi } from "@/lib/admin-auth";
import { badRequest, zodErrorResponse } from "@/lib/admin-api-helpers";
import { mediaCreateSchema } from "@/lib/admin-schemas";
import { prisma } from "@/lib/prisma";

const ALLOWED_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "image/svg+xml": ".svg",
};
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4MB (stays under Netlify Functions 6MB payload limit)

export async function GET(req: NextRequest) {
  const { error } = await requireAdminApi("media");
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const folder = searchParams.get("folder")?.trim();
  const q = searchParams.get("q")?.trim();

  const items = await prisma.mediaAsset.findMany({
    where: {
      ...(folder && folder !== "all" ? { folder } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { altText: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ success: true, data: items });
}

export async function POST(req: NextRequest) {
  const { error, admin } = await requireAdminApi("media");
  if (error || !admin) return error!;

  const contentType = req.headers.get("content-type") ?? "";

  if (contentType.includes("multipart/form-data")) {
    try {
      const form = await req.formData();
      const files = form.getAll("files").filter((f): f is File => f instanceof File);
      const single = form.get("file");
      if (single instanceof File && !files.length) files.push(single);

      if (!files.length) return badRequest("Attach at least one image file.");

      const folder = String(form.get("folder") ?? "general")
        .replace(/[^a-z0-9-_]/gi, "")
        .toLowerCase() || "general";
      const altText = form.get("altText") ? String(form.get("altText")) : null;

      const useNetlifyBlobs = Boolean(
        process.env.NETLIFY_BLOBS_CONTEXT ||
          process.env.NETLIFY ||
          process.env.AWS_LAMBDA_FUNCTION_NAME,
      );
      const blobStore = useNetlifyBlobs ? getStore("media-uploads") : null;
      const uploadDir = path.join(process.cwd(), "public", "uploads", folder);
      if (!useNetlifyBlobs) {
        await mkdir(uploadDir, { recursive: true });
      }

      const createdAssets = [];
      for (const file of files) {
        const ext = ALLOWED_MIME[file.type];
        if (!ext) {
          return badRequest(
            `Unsupported file type "${file.type}". Allowed: JPG, PNG, WebP, AVIF, SVG.`,
          );
        }
        if (file.size > MAX_UPLOAD_BYTES) {
          return badRequest(`File "${file.name}" exceeds the 4MB upload limit.`);
        }

        const arrayBuffer = await file.arrayBuffer();
        const safeName = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}${ext}`;
        let url: string;
        if (blobStore) {
          const blobKey = `${folder}/${safeName}`;
          await blobStore.set(blobKey, arrayBuffer, {
            metadata: { contentType: file.type },
          });
          url = `/api/media/${blobKey}`;
        } else {
          await writeFile(
            path.join(uploadDir, safeName),
            Buffer.from(arrayBuffer),
          );
          url = `/uploads/${folder}/${safeName}`;
        }
        const asset = await prisma.mediaAsset.create({
          data: {
            title: file.name.replace(/\.[^/.]+$/, ""),
            url,
            mimeType: file.type,
            sizeBytes: file.size,
            folder,
            altText,
          },
        });
        createdAssets.push(asset);
      }

      await recordAuditLog({
        adminUserId: admin.id,
        action: "UPLOAD",
        entityType: "MediaAsset",
        entityId: createdAssets[0].id,
        summary: `Uploaded ${createdAssets.length} media file(s) to "${folder}"`,
      });

      return NextResponse.json(
        { success: true, data: createdAssets },
        { status: 201 },
      );
    } catch (err) {
      console.error("Media upload error:", err);
      return NextResponse.json(
        {
          success: false,
          error: {
            message:
              err instanceof Error ? err.message : "Failed to upload media.",
          },
        },
        { status: 500 },
      );
    }
  }

  const body = await req.json().catch(() => null);
  const parsed = mediaCreateSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const created = await prisma.mediaAsset.create({ data: parsed.data });
  await recordAuditLog({
    adminUserId: admin.id,
    action: "CREATE",
    entityType: "MediaAsset",
    entityId: created.id,
    summary: `Registered media "${created.title}"`,
  });

  return NextResponse.json({ success: true, data: [created] }, { status: 201 });
}
