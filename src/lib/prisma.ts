import { PrismaClient } from "@/generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { neonConfig } from "@neondatabase/serverless";
// Neon's serverless driver talks to Postgres over WebSocket/HTTPS (not raw TCP),
// which is what works reliably on Cloudflare Workers. DATABASE_URL must be a Neon
// connection string. One-shot queries go over HTTPS fetch (fast cold start,
// reliable under wrangler dev); interactive transactions use a WebSocket connection.
neonConfig.poolQueryViaFetch = true;
// Retry transient HTTPS fetch failures (e.g. Neon cold-start or undici socket reset in dev).
neonConfig.fetchFunction = async (
  input: RequestInfo | URL,
  init?: RequestInit,
) => {
  const maxAttempts = 3;
  for (let attempt = 1; ; attempt++) {
    try {
      return await fetch(input, init);
    } catch (error) {
      if (attempt >= maxAttempts || init?.signal?.aborted) throw error;
      await new Promise((resolve) => setTimeout(resolve, 250 * attempt));
    }
  }
};
const globalDb = globalThis as unknown as { prisma?: PrismaClient };
export const prisma =
  globalDb.prisma ??
  new PrismaClient({
    adapter: new PrismaNeon({ connectionString: process.env.DATABASE_URL }),
  });
if (process.env.NODE_ENV !== "production") globalDb.prisma = prisma;
