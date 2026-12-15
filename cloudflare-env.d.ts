// Bridges the Wrangler-generated bindings (worker-configuration.d.ts) into the
// `CloudflareEnv` interface that `@opennextjs/cloudflare`'s getCloudflareContext()
// returns. Regenerate the bindings with `npm run cf-typegen` after editing wrangler.jsonc.
import type {} from "./worker-configuration.js";

declare global {
  interface CloudflareEnv extends Env {}
}

export {};
