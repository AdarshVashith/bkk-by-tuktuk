import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  checkLoginRateLimit,
  clearLoginRateLimit,
  createAdminSession,
  recordAuditLog,
  verifyPassword,
} from "@/lib/admin-auth";
import { loginSchema } from "@/lib/admin-schemas";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const body = await req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: parsed.error.issues[0]?.message ?? "Invalid credentials",
        },
      },
      { status: 400 },
    );
  }

  const rateKey = `${ip}:${parsed.data.email.toLowerCase()}`;
  const rate = checkLoginRateLimit(rateKey);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "RATE_LIMITED",
          message: `Too many login attempts. Try again in ${rate.retryAfterSec}s.`,
        },
      },
      { status: 429 },
    );
  }

  const user = await prisma.adminUser.findUnique({
    where: { email: parsed.data.email.toLowerCase() },
  });

  if (!user || !user.active || !verifyPassword(parsed.data.password, user.passwordHash)) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INVALID_CREDENTIALS",
          message: "Invalid email or password.",
        },
      },
      { status: 401 },
    );
  }

  clearLoginRateLimit(rateKey);
  const { rawToken, expiresAt } = await createAdminSession(user.id);
  await recordAuditLog({
    adminUserId: user.id,
    action: "LOGIN",
    entityType: "AdminUser",
    entityId: user.id,
    summary: `${user.email} signed in to admin dashboard`,
  });

  const res = NextResponse.json({
    success: true,
    data: { id: user.id, email: user.email, name: user.name, role: user.role },
  });

  res.cookies.set(ADMIN_SESSION_COOKIE, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });

  return res;
}
