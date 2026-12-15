import { getCloudflareContext } from "@opennextjs/cloudflare";

/**
 * Returns the Cloudflare R2 bucket used for admin media uploads when running on
 * Cloudflare Workers (and under `wrangler dev` / `opennextjs-cloudflare preview`).
 * Returns null during a plain `next dev` with no Cloudflare context, so callers
 * can fall back to the local `public/uploads` folder.
 */
export async function getMediaBucket(): Promise<R2Bucket | null> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    return env.MEDIA_BUCKET ?? null;
  } catch {
    return null;
  }
}
