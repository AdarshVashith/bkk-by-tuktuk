import { NextRequest, NextResponse } from "next/server";
import { getMediaBucket } from "@/lib/media-store";

const MIME_BY_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
};

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ key: string[] }> },
) {
  const { key } = await context.params;
  if (
    !key?.length ||
    key.some((seg) => !seg || seg.includes("..") || !/^[a-zA-Z0-9._-]+$/.test(seg))
  ) {
    return new NextResponse("Not found", { status: 404 });
  }

  const blobKey = key.join("/");
  const bucket = await getMediaBucket();
  if (!bucket) {
    return new NextResponse("Not found", { status: 404 });
  }

  const object = await bucket.get(blobKey);
  if (!object) {
    return new NextResponse("Not found", { status: 404 });
  }

  const ext = blobKey.slice(blobKey.lastIndexOf(".")).toLowerCase();
  const contentType =
    object.httpMetadata?.contentType ??
    MIME_BY_EXT[ext] ??
    "application/octet-stream";

  return new NextResponse(object.body, {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
