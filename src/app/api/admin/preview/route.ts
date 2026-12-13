import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  ADMIN_PREVIEW_COOKIE,
  requireAdminApi,
} from "@/lib/admin-auth";

const previewSchema = z.object({ enabled: z.boolean() });

export async function POST(req: NextRequest) {
  const { error } = await requireAdminApi("dashboard");
  if (error) return error;

  const body = await req.json().catch(() => null);
  const parsed = previewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: { code: "VALIDATION_ERROR", message: "Invalid preview flag" } },
      { status: 400 },
    );
  }

  const res = NextResponse.json({
    success: true,
    data: { preview: parsed.data.enabled },
  });
  if (parsed.data.enabled) {
    res.cookies.set(ADMIN_PREVIEW_COOKIE, "1", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });
  } else {
    res.cookies.delete(ADMIN_PREVIEW_COOKIE);
  }
  return res;
}
