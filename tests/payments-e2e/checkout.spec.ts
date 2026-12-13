import "dotenv/config";
import { randomUUID, randomBytes } from "node:crypto";
import { Pool } from "pg";
import { test, expect } from "@playwright/test";
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
let bookingId: string;
test.beforeEach(async ({ context }) => {
  const availability = await context.request.get(
    "/api/availability?experienceId=exp-royal-rattanakosin",
  );
  const slot = (await availability.json()).data.find(
    (s: { remaining: number }) => s.remaining > 0,
  );
  const response = await context.request.post("/api/bookings", {
    data: {
      experienceId: "exp-royal-rattanakosin",
      availabilityId: slot.id,
      guests: 1,
      fullName: "Checkout QA",
      email: "checkout-qa@example.test",
      phone: "+66812345678",
      requestKey: randomUUID(),
      accessToken: randomBytes(32).toString("hex"),
    },
  });
  expect(response.status()).toBe(201);
  bookingId = (await response.json()).data.id;
});
test.afterEach(async () => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const {
      rows: [booking],
    } = await client.query('SELECT * FROM "Booking" WHERE id = $1', [
      bookingId,
    ]);
    await client.query('DELETE FROM "Payment" WHERE "bookingId" = $1', [
      bookingId,
    ]);
    await client.query('DELETE FROM "Booking" WHERE id = $1', [bookingId]);
    await client.query('DELETE FROM "Customer" WHERE id = $1', [
      booking.customerId,
    ]);
    await client.query(
      'UPDATE "Availability" SET reserved = reserved - $1 WHERE id = $2',
      [booking.guests, booking.availabilityId],
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
});
test.afterAll(() => pool.end());
for (const scenario of ["success", "dismiss", "failed"] as const) {
  test(`Razorpay checkout ${scenario}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route("https://checkout.razorpay.com/v1/checkout.js", (route) =>
      route.fulfill({
        contentType: "application/javascript",
        body: `window.Razorpay = class { constructor(options) { this.options = options; } on(event, handler) { this.failed = handler; } open() { ${scenario === "success" ? 'this.options.handler({ razorpay_order_id: "order_UITest", razorpay_payment_id: "pay_UITest", razorpay_signature: "a".repeat(64) });' : scenario === "failed" ? "this.failed(); this.options.modal.ondismiss();" : "this.options.modal.ondismiss();"} } };`,
      }),
    );
    await page.route("**/api/payments/razorpay/order", (route) =>
      route.fulfill({
        json: {
          success: true,
          data: {
            key: "rzp_test_mock",
            orderId: "order_UITest",
            amount: 185000,
            currency: "THB",
            name: "BKK by TukTuk",
            description: "QA tour",
            prefill: {
              name: "Checkout QA",
              email: "checkout-qa@example.test",
              contact: "+66812345678",
            },
          },
        },
      }),
    );
    let verified = false;
    await page.route("**/api/payments/razorpay/verify", async (route) => {
      expect(route.request().postDataJSON()).toMatchObject({
        bookingId,
        razorpay_order_id: "order_UITest",
        razorpay_payment_id: "pay_UITest",
      });
      verified = true;
      await route.fulfill({
        json: { success: true, data: { bookingId, status: "PENDING" } },
      });
    });
    await page.goto(`/booking/payment/${bookingId}`);
    await page
      .getByRole("button", { name: "Pay securely with Razorpay" })
      .click();
    if (scenario === "success") {
      await expect(page).toHaveURL(`/booking/confirmation/${bookingId}`);
      expect(verified).toBe(true);
      await expect(page.getByText("Pending", { exact: true })).toBeVisible();
    } else {
      await expect(page.getByRole("status").filter({ hasText: "Checkout closed" })).toContainText("Checkout closed");
      await expect(
        page.getByRole("button", { name: "Pay securely with Razorpay" }),
      ).toBeEnabled();
      expect(verified).toBe(false);
    }
    expect(errors).toEqual([]);
  });
}
