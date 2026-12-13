import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { success, failure } from "@/lib/api";
export async function GET(request: Request) {
  try {
    const query = z
      .object({
        experienceId: z.string().min(1).max(100),
        date: z.iso.date().optional(),
      })
      .strict()
      .parse(Object.fromEntries(new URL(request.url).searchParams));
    const from = query.date
      ? new Date(`${query.date}T00:00:00+07:00`)
      : new Date();
    const to = query.date
      ? new Date(from.getTime() + 86400000)
      : new Date(from.getTime() + 90 * 86400000);
    const slots = await prisma.availability.findMany({
      where: {
        experienceId: query.experienceId,
        experience: { active: true },
        startsAt: {
          gt: new Date(Math.max(from.getTime(), Date.now())),
          lt: to,
        },
      },
      orderBy: { startsAt: "asc" },
      take: 1000,
    });
    return success(
      slots.map(({ id, startsAt, capacity, reserved }) => ({
        id,
        startsAt,
        remaining: capacity - reserved,
      })),
    );
  } catch (e) {
    return failure(e);
  }
}
