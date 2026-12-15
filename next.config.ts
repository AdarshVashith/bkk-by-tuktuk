import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// Makes Cloudflare bindings (R2, env/secrets) available via getCloudflareContext()
// during `next dev`. No effect on the production build.
initOpenNextCloudflareForDev();

const nextConfig: NextConfig = {
  // Keep dev/build/test tooling out of the Cloudflare Worker bundle (Workers have a
  // hard size limit). These are only used at build/dev/test time, never at runtime.
  outputFileTracingExcludes: {
    "**": [
      "node_modules/prisma/**",
      "node_modules/@prisma/dev/**",
      "node_modules/@prisma/engines/**",
      "node_modules/@electric-sql/**",
      "node_modules/esbuild-wasm/**",
      "node_modules/esbuild/**",
      "node_modules/@esbuild/**",
      "node_modules/@eloqnt/**",
      "node_modules/@astryxdesign/cli/**",
      "node_modules/playwright-core/**",
      "node_modules/@playwright/**",
      "node_modules/workerd/**",
      "node_modules/miniflare/**",
      "node_modules/wrangler/**",
      "node_modules/cloudflare/**",
      // We only use the PostgreSQL query compiler; drop the other dialects' WASM.
      "node_modules/@prisma/client/runtime/query_compiler_*.mysql.*",
      "node_modules/@prisma/client/runtime/query_compiler_*.sqlite.*",
      "node_modules/@prisma/client/runtime/query_compiler_*.sqlserver.*",
      "node_modules/@prisma/client/runtime/query_compiler_*.cockroachdb.*",
    ],
  },
  experimental: {
    turbopackPluginRuntimeStrategy: "workerThreads",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
