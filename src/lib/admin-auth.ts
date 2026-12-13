import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { AdminRole } from "@/generated/prisma/client";
import { prisma } from "./prisma";

export const ADMIN_SESSION_COOKIE = "bkk_admin_session";
export const ADMIN_PREVIEW_COOKIE = "bkk_admin_preview";

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hashHex] = stored.split(":");
  if (!salt || !hashHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const target = Buffer.from(hashHex, "hex");
  if (derived.length !== target.length) return false;
  return crypto.timingSafeEqual(derived, target);
}

function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

// In-memory login rate limiter (max 8 attempts / 15 minutes per key)
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

export function checkLoginRateLimit(key: string): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(key, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return { allowed: true };
  }
  if (entry.count >= 8) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((entry.resetAt - now) / 1000),
    };
  }
  entry.count += 1;
  return { allowed: true };
}

export function clearLoginRateLimit(key: string) {
  loginAttempts.delete(key);
}

export async function createAdminSession(adminUserId: string) {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await prisma.adminSession.create({
    data: { tokenHash, adminUserId, expiresAt },
  });

  return { rawToken, expiresAt };
}

export type AuthenticatedAdmin = {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
};

export async function getAdminSession(): Promise<AuthenticatedAdmin | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!rawToken) return null;

  const session = await prisma.adminSession.findUnique({
    where: { tokenHash: hashToken(rawToken) },
    include: {
      adminUser: {
        select: { id: true, email: true, name: true, role: true, active: true },
      },
    },
  });

  if (!session || session.expiresAt < new Date() || !session.adminUser.active) {
    return null;
  }

  return {
    id: session.adminUser.id,
    email: session.adminUser.email,
    name: session.adminUser.name,
    role: session.adminUser.role,
  };
}

export async function isAdminPreviewEnabled(): Promise<boolean> {
  const cookieStore = await cookies();
  if (cookieStore.get(ADMIN_PREVIEW_COOKIE)?.value !== "1") return false;
  const admin = await getAdminSession();
  return admin !== null;
}

export const ROLE_PERMISSIONS: Record<AdminRole, readonly string[]> = {
  SUPER_ADMIN: ["*"],
  CONTENT_MANAGER: [
    "dashboard",
    "cms",
    "banners",
    "experiences",
    "services",
    "restaurants",
    "media",
    "faqs",
    "settings",
    "languages",
  ],
  BOOKING_MANAGER: ["dashboard", "bookings", "customers", "payments"],
  REVIEWER: ["dashboard", "reviews"],
};

export function hasPermission(role: AdminRole, scope: string): boolean {
  const perms = ROLE_PERMISSIONS[role] ?? [];
  return perms.includes("*") || perms.includes(scope);
}

export async function requireAdminApi(scope: string) {
  const admin = await getAdminSession();
  if (!admin) {
    return {
      error: NextResponse.json(
        { success: false, error: { code: "UNAUTHORIZED", message: "Admin authentication required." } },
        { status: 401 },
      ),
      admin: null,
    };
  }
  if (!hasPermission(admin.role, scope)) {
    return {
      error: NextResponse.json(
        { success: false, error: { code: "FORBIDDEN", message: "Insufficient permissions for this action." } },
        { status: 403 },
      ),
      admin: null,
    };
  }
  return { error: null, admin };
}

export async function recordAuditLog(params: {
  adminUserId: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  metadata?: unknown;
}) {
  await prisma.auditLog.create({
    data: {
      adminUserId: params.adminUserId,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      summary: params.summary,
      metadata: params.metadata ? JSON.parse(JSON.stringify(params.metadata)) : undefined,
    },
  });
}
