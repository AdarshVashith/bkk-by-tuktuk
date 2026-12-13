import { NextRequest, NextResponse } from "next/server";
import { recordAuditLog, requireAdminApi } from "@/lib/admin-auth";
import { notFoundResponse, zodErrorResponse } from "@/lib/admin-api-helpers";
import { bookingPatchSchema } from "@/lib/admin-schemas";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { error } = await requireAdminApi("bookings");
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const status = searchParams.get("status")?.trim();

  const [bookings, customers, payments] = await Promise.all([
    prisma.booking.findMany({
      where: {
        ...(status && status !== "ALL" ? { status } : {}),
        ...(q
          ? {
              OR: [
                { reference: { contains: q, mode: "insensitive" } },
                { customer: { fullName: { contains: q, mode: "insensitive" } } },
                { customer: { email: { contains: q, mode: "insensitive" } } },
              ],
            }
          : {}),
      },
      include: {
        customer: true,
        experience: { select: { title: true, slug: true } },
        availability: { select: { startsAt: true } },
        payments: { orderBy: { createdAt: "desc" }, take: 1 },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.customer.findMany({
      include: { _count: { select: { bookings: true } } },
      take: 100,
    }),
    prisma.payment.findMany({
      include: {
        booking: {
          select: {
            reference: true,
            customer: { select: { fullName: true, email: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
  ]);

  return NextResponse.json({
    success: true,
    data: { bookings, customers, payments },
  });
}

export async function PATCH(req: NextRequest) {
  const { error, admin } = await requireAdminApi("bookings");
  if (error || !admin) return error!;

  const body = await req.json().catch(() => null);
  const parsed = bookingPatchSchema.safeParse(body);
  if (!parsed.success) return zodErrorResponse(parsed.error);

  const existing = await prisma.booking.findUnique({
    where: { id: parsed.data.id },
  });
  if (!existing) return notFoundResponse("Booking");

  const updated = await prisma.booking.update({
    where: { id: parsed.data.id },
    data: { status: parsed.data.status },
  });

  await recordAuditLog({
    adminUserId: admin.id,
    action: "UPDATE",
    entityType: "Booking",
    entityId: updated.id,
    summary: `Changed booking ${updated.reference} status to ${updated.status}`,
  });

  return NextResponse.json({ success: true, data: updated });
}
