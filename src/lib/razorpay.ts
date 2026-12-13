import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { prisma } from "./prisma";
import { ApiError } from "./api";
import { tokenHash } from "./bookings";
export function razorpayEnabled() {
  return Boolean(
    process.env.RAZORPAY_KEY_ID &&
    process.env.RAZORPAY_KEY_SECRET &&
    process.env.RAZORPAY_WEBHOOK_SECRET,
  );
}
function credentials() {
  if (!razorpayEnabled())
    throw new ApiError(
      503,
      "PAYMENT_NOT_CONFIGURED",
      "Online payments are not available yet. Your reservation is saved; contact our team for help.",
    );
  return {
    key: process.env.RAZORPAY_KEY_ID!,
    secret: process.env.RAZORPAY_KEY_SECRET!,
  };
}
export function validSignature(
  message: string,
  signature: string,
  secret: string,
) {
  if (!/^[a-f0-9]{64}$/i.test(signature)) return false;
  const expected = createHmac("sha256", secret).update(message).digest();
  return timingSafeEqual(expected, Buffer.from(signature, "hex"));
}
async function razorpayRequest(path: string, body?: unknown): Promise<unknown> {
  const { key, secret } = credentials();
  const response = await fetch(`https://api.razorpay.com/v1/${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: `Basic ${Buffer.from(`${key}:${secret}`).toString("base64")}`,
      "Content-Type": "application/json",
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok)
    throw new ApiError(
      502,
      "PAYMENT_PROVIDER_ERROR",
      "Razorpay could not process this request. Please try again or contact our team.",
    );
  return response.json();
}
const orderSchema = z.object({
  id: z.string().regex(/^order_[a-zA-Z0-9]+$/),
  amount: z.number().int(),
  currency: z.string(),
});
export const paymentEntitySchema = z.object({
  id: z.string().regex(/^pay_[a-zA-Z0-9]+$/),
  order_id: z.string(),
  amount: z.number().int(),
  currency: z.string(),
  status: z.string(),
});
export async function createRazorpayOrder(
  bookingId: string,
  accessToken: string | undefined,
) {
  const { key } = credentials();
  if (!accessToken) throw new ApiError(404, "NOT_FOUND", "Booking not found.");
  return prisma.$transaction(
    async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${bookingId}, 1))`;
      const booking = await tx.booking.findFirst({
        where: { id: bookingId, accessHash: tokenHash(accessToken) },
        include: {
          payments: { orderBy: { createdAt: "asc" } },
          customer: true,
          experience: true,
          availability: true,
        },
      });
      if (!booking) throw new ApiError(404, "NOT_FOUND", "Booking not found.");
      if (booking.payments.some((p) => p.status === "SUCCEEDED"))
        throw new ApiError(
          409,
          "ALREADY_PAID",
          "Payment is already received. Refresh your booking.",
        );
      if (
        booking.status !== "PENDING_PAYMENT" ||
        booking.availability.startsAt <= new Date()
      )
        throw new ApiError(
          409,
          "BOOKING_CLOSED",
          "This reservation cannot accept payment. Please contact our team.",
        );
      let payment =
        booking.payments.find((p) => p.providerOrderId) ?? booking.payments[0];
      if (!payment)
        payment = await tx.payment.create({
          data: { bookingId, amountMinor: booking.totalMinor },
        });
      let orderId = payment.providerOrderId;
      if (!orderId) {
        const order = orderSchema.parse(
          await razorpayRequest("orders", {
            amount: booking.totalMinor,
            currency: booking.currency,
            receipt: booking.reference,
            notes: { bookingId },
          }),
        );
        if (
          order.amount !== booking.totalMinor ||
          order.currency !== booking.currency
        )
          throw new ApiError(
            502,
            "PAYMENT_MISMATCH",
            "Payment amount could not be verified.",
          );
        orderId = order.id;
        await tx.payment.update({
          where: { id: payment.id },
          data: { provider: "razorpay", providerOrderId: orderId },
        });
      }
      return {
        key,
        orderId,
        amount: booking.totalMinor,
        currency: booking.currency,
        name: "BKK by TukTuk",
        description: booking.experience.title,
        prefill: {
          name: booking.customer.fullName,
          email: booking.customer.email,
          contact: booking.customer.phone,
        },
      };
    },
    { timeout: 15000, maxWait: 10000 },
  );
}
// Used by both the verified checkout callback and signed webhook. A captured payment
// is terminal here: late failures and duplicate events cannot undo confirmation.
export async function applyRazorpayPayment(
  entity: z.infer<typeof paymentEntitySchema>,
) {
  return prisma.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({
      where: { providerOrderId: entity.order_id },
      include: { booking: true },
    });
    if (!payment || payment.provider !== "razorpay")
      throw new ApiError(404, "ORDER_NOT_FOUND", "Payment order not found.");
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${payment.bookingId}, 1))`;
    if (
      entity.amount !== payment.amountMinor ||
      entity.amount !== payment.booking.totalMinor ||
      entity.currency !== payment.booking.currency
    )
      throw new ApiError(
        400,
        "PAYMENT_MISMATCH",
        "Payment does not match the reservation.",
      );
    if (entity.status === "captured") {
      await tx.payment.update({
        where: { id: payment.id },
        data: { status: "SUCCEEDED", transactionReference: entity.id },
      });
      await tx.booking.update({
        where: { id: payment.bookingId },
        data: { status: "CONFIRMED" },
      });
    } else if (entity.status === "failed") {
      await tx.payment.updateMany({
        where: { id: payment.id, status: { not: "SUCCEEDED" } },
        data: { status: "FAILED" },
      });
    }
    const current = await tx.payment.findUniqueOrThrow({
      where: { id: payment.id },
    });
    return { bookingId: payment.bookingId, status: current.status };
  });
}
export const verifySchema = z
  .object({
    bookingId: z.uuid(),
    razorpay_order_id: z.string().regex(/^order_[a-zA-Z0-9]+$/),
    razorpay_payment_id: z.string().regex(/^pay_[a-zA-Z0-9]+$/),
    razorpay_signature: z.string().regex(/^[a-f0-9]{64}$/i),
  })
  .strict();
export async function verifyRazorpayPayment(
  input: z.infer<typeof verifySchema>,
  accessToken: string | undefined,
) {
  const { secret } = credentials();
  if (!accessToken) throw new ApiError(404, "NOT_FOUND", "Booking not found.");
  const payment = await prisma.payment.findFirst({
    where: {
      bookingId: input.bookingId,
      providerOrderId: input.razorpay_order_id,
      provider: "razorpay",
      booking: { accessHash: tokenHash(accessToken) },
    },
  });
  if (!payment?.providerOrderId)
    throw new ApiError(404, "NOT_FOUND", "Payment order not found.");
  if (
    !validSignature(
      `${payment.providerOrderId}|${input.razorpay_payment_id}`,
      input.razorpay_signature,
      secret,
    )
  )
    throw new ApiError(
      400,
      "INVALID_SIGNATURE",
      "Payment signature could not be verified.",
    );
  const entity = paymentEntitySchema.parse(
    await razorpayRequest(`payments/${input.razorpay_payment_id}`),
  );
  if (
    entity.id !== input.razorpay_payment_id ||
    entity.order_id !== payment.providerOrderId
  )
    throw new ApiError(
      400,
      "PAYMENT_MISMATCH",
      "Payment order does not match.",
    );
  return applyRazorpayPayment(entity);
}
export async function processRazorpayWebhook(raw: string, signature: string) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret)
    throw new ApiError(
      503,
      "PAYMENT_NOT_CONFIGURED",
      "Webhook is not configured.",
    );
  if (!validSignature(raw, signature, secret))
    throw new ApiError(400, "INVALID_SIGNATURE", "Invalid webhook signature.");
  const body = z
    .object({ event: z.string(), payload: z.unknown() })
    .parse(JSON.parse(raw));
  if (
    !["payment.captured", "payment.failed", "order.paid"].includes(body.event)
  )
    return { ignored: true };
  const payload = z
    .object({ payment: z.object({ entity: paymentEntitySchema }) })
    .parse(body.payload);
  const entity = payload.payment.entity;
  if (
    (body.event === "payment.failed" && entity.status !== "failed") ||
    (body.event !== "payment.failed" && entity.status !== "captured")
  )
    throw new ApiError(400, "INVALID_EVENT", "Unexpected payment status.");
  // A merchant account can serve other applications; acknowledge unrelated orders.
  if (
    !(await prisma.payment.findUnique({
      where: { providerOrderId: entity.order_id },
    }))
  )
    return { ignored: true };
  return applyRazorpayPayment(entity);
}
