import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
const globalDb = globalThis as unknown as { prisma?: PrismaClient };
export const prisma =
  globalDb.prisma ??
  new PrismaClient({
    adapter: new PrismaPg({
      connectionString: process.env.NETLIFY_DB_URL ?? process.env.DATABASE_URL,
      max: 10,
    }),
  });
if (process.env.NODE_ENV !== "production") globalDb.prisma = prisma;
