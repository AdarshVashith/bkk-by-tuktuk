import { test, after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID, randomBytes } from "node:crypto";
import { prisma } from "../src/lib/prisma";
import { createBooking, getBooking } from "../src/lib/bookings";
import { bookingSchema } from "../src/features/booking/schemas/booking";
const ids: string[] = [];
const customers: string[] = [];
const experienceId = "exp-royal-rattanakosin";
async function slot(
  capacity = 3,
  startsAt = new Date(Date.now() + 86400000 * 100),
) {
  const value = await prisma.availability.create({
    data: {
      experienceId,
      capacity,
      startsAt: new Date(startsAt.getTime() + Math.random() * 1000000),
    },
  });
  ids.push(value.id);
  return value;
}
function input(availabilityId: string, guests = 2) {
  return {
    experienceId,
    availabilityId,
    guests,
    fullName: "QA Guest",
    email: "qa@example.test",
    phone: "+66812345678",
    requestKey: randomUUID(),
    accessToken: randomBytes(32).toString("hex"),
  };
}
after(async () => {
  const records = await prisma.booking.findMany({
    where: { availabilityId: { in: ids } },
  });
  customers.push(...records.map((r) => r.customerId));
  await prisma.payment.deleteMany({
    where: { bookingId: { in: records.map((r) => r.id) } },
  });
  await prisma.booking.deleteMany({ where: { availabilityId: { in: ids } } });
  await prisma.customer.deleteMany({ where: { id: { in: customers } } });
  await prisma.availability.deleteMany({ where: { id: { in: ids } } });
  await prisma.$disconnect();
});
test("rejects invalid customer fields, guests, and injected pricing", () => {
  const valid = input(randomUUID());
  assert.equal(bookingSchema.safeParse(valid).success, true);
  for (const patch of [
    { guests: 0 },
    { guests: 13 },
    { guests: 1.5 },
    { email: "bad" },
    { phone: "1234" },
    { fullName: "" },
    { priceMinor: 1 },
  ])
    assert.equal(
      bookingSchema.safeParse({ ...valid, ...patch }).success,
      false,
    );
});
test("server price, private access, and sequential retry", async () => {
  const s = await slot();
  const data = input(s.id);
  const result = await createBooking(data);
  assert.equal(result.totalMinor, 370000);
  assert.equal((await createBooking(data)).id, result.id);
  await assert.rejects(createBooking({ ...data, guests: 1 }));
  assert.equal(
    (await prisma.availability.findUniqueOrThrow({ where: { id: s.id } }))
      .reserved,
    2,
  );
  assert.equal(await getBooking(result.id, undefined), null);
  assert.equal(await getBooking(result.id, "wrong"), null);
  const booking = await getBooking(result.id, data.accessToken);
  assert.equal(booking?.payments[0].status, "PENDING");
  assert.equal(booking?.customer.email, data.email);
});
test("concurrent requests cannot overbook", async () => {
  const s = await slot(3);
  const results = await Promise.allSettled(
    Array.from({ length: 8 }, () => createBooking(input(s.id, 2))),
  );
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  assert.equal(
    (await prisma.availability.findUniqueOrThrow({ where: { id: s.id } }))
      .reserved,
    2,
  );
  assert.equal(
    await prisma.booking.count({ where: { availabilityId: s.id } }),
    1,
  );
});
test("concurrent retries create only one reservation", async () => {
  const s = await slot(12);
  const data = input(s.id);
  const results = await Promise.all(
    Array.from({ length: 5 }, () => createBooking(data)),
  );
  assert.equal(new Set(results.map((r) => r.id)).size, 1);
  assert.equal(
    (await prisma.availability.findUniqueOrThrow({ where: { id: s.id } }))
      .reserved,
    2,
  );
});
test("past, unknown, and mismatched slots cannot be booked", async () => {
  const s = await slot(3, new Date(Date.now() - 86400000));
  await assert.rejects(createBooking(input(s.id)));
  await assert.rejects(createBooking(input(randomUUID())));
  const future = await slot();
  await assert.rejects(
    createBooking({
      ...input(future.id),
      experienceId: "exp-illuminated-stupas-skyline",
    }),
  );
  assert.equal(
    (await prisma.availability.findUniqueOrThrow({ where: { id: future.id } }))
      .reserved,
    0,
  );
});
