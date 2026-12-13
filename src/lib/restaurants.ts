import { z } from "zod";
import { prisma } from "./prisma";
import type { Prisma } from "@/generated/prisma/client";
export const restaurantQuerySchema = z.object({
  q: z.string().trim().max(120).default(""),
  province: z.string().trim().max(80).default(""),
  cuisine: z.string().trim().max(80).default(""),
  page: z.coerce.number().int().min(1).max(1000).default(1),
});
export type RestaurantQuery = z.infer<typeof restaurantQuerySchema>;
export const restaurantCardSelect = {
  id: true,
  slug: true,
  nameEnglish: true,
  nameThai: true,
  province: true,
  provinceThai: true,
  branch: true,
  venueType: true,
  dishesEnglish: true,
  dishesThai: true,
  priceRange: true,
  openingHours: true,
  awardYearBe: true,
  cuisines: true,
} satisfies Prisma.RestaurantSelect;
export type RestaurantCardData = Prisma.RestaurantGetPayload<{
  select: typeof restaurantCardSelect;
}>;
export async function listRestaurants(query: RestaurantQuery) {
  const where: Prisma.RestaurantWhereInput = {
    ...(query.q
      ? { searchText: { contains: query.q, mode: "insensitive" } }
      : {}),
    ...(query.province === "unspecified"
      ? { province: null }
      : query.province
        ? { province: query.province }
        : {}),
    ...(query.cuisine ? { cuisines: { has: query.cuisine } } : {}),
  };
  const total = await prisma.restaurant.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / 24));
  const page = Math.min(query.page, pageCount);
  const restaurants = await prisma.restaurant.findMany({
    where,
    select: restaurantCardSelect,
    orderBy: { sourceOrder: "asc" },
    take: 24,
    skip: (page - 1) * 24,
  });
  return { restaurants, total, page, pageCount };
}
export async function restaurantFacets() {
  const [provinces, cuisineGroups, total, bangkok] = await Promise.all([
    prisma.restaurant.groupBy({
      by: ["province"],
      _count: true,
      orderBy: { province: "asc" },
    }),
    prisma.restaurant.findMany({
      select: { cuisines: true },
      distinct: ["cuisines"],
    }),
    prisma.restaurant.count(),
    prisma.restaurant.count({ where: { province: "Bangkok" } }),
  ]);
  return {
    provinces: provinces.map((p) => ({
      name: p.province ?? "Province not supplied",
      value: p.province ?? "unspecified",
      count: p._count,
    })),
    cuisines: [...new Set(cuisineGroups.flatMap((r) => r.cuisines))].sort(),
    total,
    bangkok,
  };
}
export function getRestaurant(slug: string) {
  return prisma.restaurant.findUnique({ where: { slug } });
}
