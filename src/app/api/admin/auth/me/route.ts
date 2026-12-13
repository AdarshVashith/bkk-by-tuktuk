import { NextResponse } from "next/server";
import { getAdminSession, isAdminPreviewEnabled } from "@/lib/admin-auth";

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: "Not signed in" } },
      { status: 401 },
    );
  }
  const preview = await isAdminPreviewEnabled();
  return NextResponse.json({ success: true, data: { ...admin, preview } });
}
