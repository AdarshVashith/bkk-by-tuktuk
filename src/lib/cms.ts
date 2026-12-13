import type { BannerLocation, PublicationStatus } from "@/generated/prisma/client";
import { isAdminPreviewEnabled } from "./admin-auth";
import { prisma } from "./prisma";

export async function getPublishedBanners(
  location: BannerLocation,
  includeDrafts = false,
) {
  const now = new Date();
  const statuses: PublicationStatus[] = includeDrafts
    ? ["PUBLISHED", "DRAFT"]
    : ["PUBLISHED"];

  return prisma.banner.findMany({
    where: {
      enabled: true,
      status: { in: statuses },
      placements: { some: { location } },
      AND: [
        { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
        { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
      ],
    },
    orderBy: [{ displayOrder: "asc" }, { updatedAt: "desc" }],
  });
}

export async function getHomepageCmsData() {
  const preview = await isAdminPreviewEnabled();
  const statuses: PublicationStatus[] = preview
    ? ["PUBLISHED", "DRAFT"]
    : ["PUBLISHED"];

  const [
    heroBanners,
    sections,
    signatureServices,
    featuredExperiences,
    reviews,
    faqs,
  ] = await Promise.all([
    getPublishedBanners("HOMEPAGE_HERO", preview),
    prisma.homepageSection.findMany({
      where: { status: { in: statuses } },
      orderBy: [{ displayOrder: "asc" }],
    }),
    prisma.signatureService.findMany({
      where: { status: { in: statuses }, featured: true },
      orderBy: [{ displayOrder: "asc" }],
    }),
    prisma.experience.findMany({
      where: { status: { in: statuses }, featured: true },
      orderBy: [{ displayOrder: "asc" }],
      take: 8,
    }),
    prisma.review.findMany({
      where: {
        status: { in: statuses },
        featured: true,
        ...(preview ? {} : { approved: true }),
      },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
      take: 6,
    }),
    prisma.fAQ.findMany({
      where: { status: { in: statuses } },
      orderBy: [{ displayOrder: "asc" }],
    }),
  ]);

  const sectionMap = new Map(sections.map((s) => [s.key, s]));

  return {
    preview,
    heroBanner: heroBanners[0] ?? null,
    sectionMap,
    signatureServices,
    featuredExperiences,
    reviews,
    faqs,
  };
}
