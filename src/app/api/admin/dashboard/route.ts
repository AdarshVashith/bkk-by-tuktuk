import { adminSettings } from "@/features/beta/server";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const { error } = await requireAdminApi("dashboard");
  if (error) return error;

  const [
    config,
    servicesCount,
    restaurantsCount,
    bannersCount,
    reviewsCount,
    pendingReviewsCount,
    bookingsCount,
    revenueAgg,
    recentBookings,
    recentLogs,
  ] = await Promise.all([
    adminSettings(),
    prisma.signatureService.count(),
    prisma.restaurant.count(),
    prisma.banner.count(),
    prisma.review.count(),
    prisma.review.count({ where: { approved: false } }),
    prisma.booking.count(),
    prisma.booking.aggregate({ _sum: { totalMinor: true } }),
    prisma.booking.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        customer: { select: { fullName: true, email: true } },
        experience: { select: { title: true } },
        payments: { orderBy: { createdAt: "desc" }, take: 1 },
      },
    }),
    prisma.auditLog.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: {
        adminUser: { select: { name: true, email: true, role: true } },
      },
    }),
  ]);

  return NextResponse.json({
    success: true,
    data: {
      metrics: {
        experiencesCount: config.tours.length,
        publishedExperiencesCount: config.tours.filter(
          (t) => t.published !== false,
        ).length,
        servicesCount,
        restaurantsCount,
        bannersCount,
        reviewsCount,
        pendingReviewsCount,
        bookingsCount,
        totalRevenueThb: Math.round((revenueAgg._sum.totalMinor ?? 0) / 100),
      },
      recentBookings,
      recentLogs,
    },
  });
}
