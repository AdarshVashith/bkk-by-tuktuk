import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";

// Minimal, DB-driven setup: R2 holds the Next.js incremental (ISR / fetch) cache.
// If you later want instant on-demand `revalidatePath` / `revalidateTag` across
// all isolates, add a tag cache (D1) and a queue (Durable Object) here.
// See https://opennext.js.org/cloudflare/caching
export default defineCloudflareConfig({
  incrementalCache: r2IncrementalCache,
});
