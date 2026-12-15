import { test, after, before } from "node:test";
import assert from "node:assert/strict";
import { randomUUID, randomBytes, createHmac } from "node:crypto";
import { prisma } from "../src/lib/prisma";
import { createBooking } from "../src/lib/bookings";
import {
  createRazorpayOrder,
  verifyRazorpayPayment,
  processRazorpayWebhook,
  validSignature,
} from "../src/lib/razorpay";
const originalFetch = globalThis.fetch;
const oldEnv = {
  key: process.env.RAZORPAY_KEY_ID,
  secret: process.env.RAZORPAY_KEY_SECRET,
  webhook: process.env.RAZORPAY_WEBHOOK_SECRET,
};
let slotId: string, bookingId: string;
const token = randomBytes(32).toString("hex");
const entity = {
  id: "pay_Test123",
  order_id: "order_Test123",
  amount: 185000,
  currency: "THB",
  status: "captured",
};
const sign = (value: string, secret = "test-secret") =>
  createHmac("sha256", secret).update(value).digest("hex");
before(async () => {
  process.env.RAZORPAY_KEY_ID = "rzp_test_placeholder";
  process.env.RAZORPAY_KEY_SECRET = "test-secret";
  process.env.RAZORPAY_WEBHOOK_SECRET = "test-webhook";
  const slot = await prisma.availability.create({
    data: {
      experienceId: "exp-royal-rattanakosin",
      startsAt: new Date(Date.now() + 120 * 86400000),
      capacity: 3,
    },
  });
  slotId = slot.id;
  const booking = await createBooking({
    experienceId: slot.experienceId,
    availabilityId: slotId,
    guests: 1,
    fullName: "Payment QA",
    email: "payment-qa@example.test",
    phone: "+66812345678",
    requestKey: randomUUID(),
    accessToken: token,
  });
  bookingId = booking.id;
});
after(async () => {
  globalThis.fetch = originalFetch;
  for (const [name, value] of Object.entries({
    RAZORPAY_KEY_ID: oldEnv.key,
    RAZORPAY_KEY_SECRET: oldEnv.secret,
    RAZORPAY_WEBHOOK_SECRET: oldEnv.webhook,
  })) {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
  const booking = await prisma.booking.findUniqueOrThrow({
    where: { id: bookingId },
  });
  await prisma.payment.deleteMany({ where: { bookingId } });
  await prisma.booking.delete({ where: { id: bookingId } });
  await prisma.customer.delete({ where: { id: booking.customerId } });
  await prisma.availability.delete({ where: { id: slotId } });
  await prisma.$disconnect();
});
test("signature checks reject tampering and malformed signatures", () => {
  assert.equal(validSignature("hello", sign("hello"), "test-secret"), true);
  for (const bad of ["bad", "0".repeat(64), sign("different")])
    assert.equal(validSignature("hello", bad, "test-secret"), false);
});
test("orders require private access, use server amount/currency, and concurrent retries reuse one order", async () => {
  await assert.rejects(createRazorpayOrder(bookingId, undefined));
  await assert.rejects(createRazorpayOrder(bookingId, "wrong"));
  let calls = 0;
  globalThis.fetch = async (_url, options) => {
    calls++;
    const body = JSON.parse(options?.body as string);
    assert.equal(body.amount, 185000);
    assert.equal(body.currency, "THB");
    return Response.json({
      id: entity.order_id,
      amount: body.amount,
      currency: body.currency,
    });
  };
  const results = await Promise.all(
    Array.from({ length: 3 }, () => createRazorpayOrder(bookingId, token)),
  );
  assert.equal(calls, 1);
  assert.equal(new Set(results.map((r) => r.orderId)).size, 1);
});
test("callback requires signature and checks provider payment/order/amount/currency", async () => {
  const input = {
    bookingId,
    razorpay_order_id: entity.order_id,
    razorpay_payment_id: entity.id,
    razorpay_signature: sign(`${entity.order_id}|${entity.id}`),
  };
  await assert.rejects(
    verifyRazorpayPayment(
      { ...input, razorpay_signature: "0".repeat(64) },
      token,
    ),
  );
  await assert.rejects(verifyRazorpayPayment(input, "wrong"));
  for (const patch of [
    { amount: 1 },
    { currency: "INR" },
    { order_id: "order_other" },
    { id: "pay_other" },
  ]) {
    globalThis.fetch = async () => Response.json({ ...entity, ...patch });
    await assert.rejects(verifyRazorpayPayment(input, token));
  }
  globalThis.fetch = async () =>
    Response.json({ ...entity, status: "authorized" });
  assert.equal((await verifyRazorpayPayment(input, token)).status, "PENDING");
  assert.equal(
    (await prisma.booking.findUniqueOrThrow({ where: { id: bookingId } }))
      .status,
    "PENDING_PAYMENT",
  );
});
test("signed failure webhook records failure, captured event confirms, duplicate and late failure cannot undo payment", async () => {
  const webhook = (event: string, status: string) =>
    JSON.stringify({
      event,
      payload: { payment: { entity: { ...entity, status } } },
    });
  const failed = webhook("payment.failed", "failed");
  await assert.rejects(processRazorpayWebhook(failed, "0".repeat(64)));
  assert.equal(
    (
      (await processRazorpayWebhook(failed, sign(failed, "test-webhook"))) as {
        status: string;
      }
    ).status,
    "FAILED",
  );
  const paid = webhook("payment.captured", "captured");
  await assert.rejects(
    processRazorpayWebhook(paid + " ", sign(paid, "test-webhook")),
  );
  await Promise.all(
    Array.from({ length: 3 }, () =>
      processRazorpayWebhook(paid, sign(paid, "test-webhook")),
    ),
  );
  await processRazorpayWebhook(failed, sign(failed, "test-webhook"));
  assert.equal(
    (await prisma.payment.findFirstOrThrow({ where: { bookingId } })).status,
    "SUCCEEDED",
  );
  assert.equal(
    (await prisma.booking.findUniqueOrThrow({ where: { id: bookingId } }))
      .status,
    "CONFIRMED",
  );
  await assert.rejects(createRazorpayOrder(bookingId, token));
});
test("verified callback is idempotent after webhook confirmation", async () => {
  globalThis.fetch = async () => Response.json(entity);
  const result = await verifyRazorpayPayment(
    {
      bookingId,
      razorpay_order_id: entity.order_id,
      razorpay_payment_id: entity.id,
      razorpay_signature: sign(`${entity.order_id}|${entity.id}`),
    },
    token,
  );
  assert.equal(result.status, "SUCCEEDED");
  assert.equal(await prisma.payment.count({ where: { bookingId } }), 1);
});
test("missing credentials fail closed", async () => {
  delete (process.env as Record<string, string | undefined>).RAZORPAY_KEY_ID;
  await assert.rejects(createRazorpayOrder(bookingId, token), /not available/);
});
