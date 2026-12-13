import { createHash, randomUUID } from "node:crypto";
import { prisma } from "./prisma";
import { ApiError } from "./api";
import type { BookingInput } from "@/features/booking/schemas/booking";
export const tokenHash = (token: string) =>
  createHash("sha256").update(token).digest("hex");
export const bookingCookie = (id: string) => `bkk_booking_${id}`;
export async function getBooking(id: string, token: string | undefined) {
  if (!token) return null;
  return prisma.booking.findFirst({
    where: { id, accessHash: tokenHash(token) },
    select: {
      id: true,
      reference: true,
      guests: true,
      unitPriceMinor: true,
      totalMinor: true,
      currency: true,
      status: true,
      specialRequests: true,
      experience: { select: { title: true, slug: true, durationHours: true } },
      availability: { select: { startsAt: true } },
      customer: { select: { fullName: true, email: true, phone: true } },
      payments: { select: { status: true, amountMinor: true } },
    },
  });
}
export async function createBooking(input: BookingInput) {
  return prisma.$transaction(async (tx) => {
    // Serialize matching idempotency keys, including simultaneous retries.
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${input.requestKey}, 0))`;
    const existing = await tx.booking.findUnique({
      where: { requestKey: input.requestKey },
      include: { customer: true },
    });
    if (existing) {
      if (
        existing.accessHash !== tokenHash(input.accessToken) ||
        existing.experienceId !== input.experienceId ||
        existing.availabilityId !== input.availabilityId ||
        existing.guests !== input.guests ||
        existing.customer.fullName !== input.fullName ||
        existing.customer.email !== input.email ||
        existing.customer.phone !== input.phone ||
        (existing.specialRequests ?? "") !== (input.specialRequests ?? "")
      )
        throw new ApiError(
          409,
          "REQUEST_CONFLICT",
          "This request already belongs to a reservation. Retry with the original details or contact support.",
        );
      return {
        id: existing.id,
        reference: existing.reference,
        totalMinor: existing.totalMinor,
      };
    }
    const experience = await tx.experience.findFirst({
      where: { id: input.experienceId, active: true },
    });
    if (!experience)
      throw new ApiError(404, "NOT_FOUND", "Experience not found.");
    // The guarded UPDATE acquires a row lock; PostgreSQL rechecks capacity after waiting.
    const reserved =
      await tx.$executeRaw`UPDATE "Availability" SET "reserved" = "reserved" + ${input.guests} WHERE "id" = ${input.availabilityId} AND "experienceId" = ${experience.id} AND "startsAt" > NOW() AND "reserved" + ${input.guests} <= "capacity"`;
    if (!reserved)
      throw new ApiError(
        409,
        "UNAVAILABLE",
        "This departure no longer has enough seats. Choose another date or fewer guests.",
      );
    const totalMinor = experience.priceMinor * input.guests;
    return tx.booking.create({
      data: {
        reference: `BKK-${randomUUID().replaceAll("-", "").slice(0, 12).toUpperCase()}`,
        requestKey: input.requestKey,
        accessHash: tokenHash(input.accessToken),
        experience: { connect: { id: experience.id } },
        availability: { connect: { id: input.availabilityId } },
        guests: input.guests,
        unitPriceMinor: experience.priceMinor,
        totalMinor,
        specialRequests: input.specialRequests,
        customer: {
          create: {
            fullName: input.fullName,
            email: input.email,
            phone: input.phone,
          },
        },
        payments: { create: { amountMinor: totalMinor } },
      },
      select: { id: true, reference: true, totalMinor: true },
    });
  });
}
