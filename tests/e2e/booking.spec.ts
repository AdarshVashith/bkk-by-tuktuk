import "dotenv/config";
import { Pool } from "pg";
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
import { test, expect } from "@playwright/test";
const createdIds: string[] = [];
test.afterEach(async () => {
  for (const id of createdIds.splice(0)) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const {
        rows: [booking],
      } = await client.query('SELECT * FROM "Booking" WHERE id = $1', [id]);
      await client.query('DELETE FROM "Payment" WHERE "bookingId" = $1', [id]);
      await client.query('DELETE FROM "Booking" WHERE id = $1', [id]);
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
  }
});
test.afterAll(() => pool.end());
test("detail, gallery, validation, booking and persistent confirmation", async ({
  page,
  context,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/experiences/bangkok-day-tour");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Royal Rattanakosin",
  );
  await page.getByRole("button", { name: /View image 2/ }).click();
  await expect(
    page.getByRole("button", { name: /View image 2/ }),
  ).toHaveAttribute("aria-pressed", "true");
  await page
    .locator("#book")
    .getByRole("button", { name: "Decrease guests", exact: true })
    .click();
  const date = page.getByLabel("Tour date", { exact: true });
  await expect(date.locator("option")).not.toHaveCount(1);
  await date.selectOption({ index: 1 });
  await page
    .getByRole("radiogroup", { name: "Departure time" })
    .locator("button:not([disabled])")
    .first()
    .click();
  await page.getByRole("button", { name: "Book Now", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Let’s plan your ride",
  );
  await page
    .getByRole("radiogroup", { name: "Departure time" })
    .locator("button:not([disabled])")
    .first()
    .click();
  await page.getByRole("button", { name: "Continue to your details" }).click();
  await page.getByRole("button", { name: "Review booking" }).click();
  await expect(page.getByText("Enter your full name")).toBeVisible();
  await page.getByLabel("Full name", { exact: true }).fill("Browser QA Guest");
  await page
    .getByLabel("Email", { exact: true })
    .fill("browser-qa@example.test");
  await page.getByLabel("Phone with country code").fill("+66812345678");
  await page.getByRole("button", { name: "Review booking" }).click();
  await expect(
    page.getByText("Price breakdown", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Reserve — payment pending" }).click();
  await expect(page).toHaveURL(/\/booking\/confirmation\//);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Your reservation has been saved",
  );
  await page.reload();
  await expect(
    page.getByText("Browser QA Guest", { exact: true }),
  ).toBeVisible();
  const id = page.url().split("/").pop()!;
  createdIds.push(id);
  const response = await context.request.get(`/api/bookings/${id}`);
  expect(response.status()).toBe(200);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: testInfo.outputPath("confirmation.png"),
    fullPage: true,
  });
  const stranger = await context.browser()!.newContext();
  expect(
    (
      await stranger.request.get(`http://localhost:3100/api/bookings/${id}`)
    ).status(),
  ).toBe(404);
  await stranger.close();
  await pool.query('UPDATE "Payment" SET status = $1 WHERE "bookingId" = $2', [
    "FAILED",
    id,
  ]);
  await page.reload();
  await expect(
    page.getByText(
      "Payment failed. Contact our team to retry payment and confirm your tour.",
    ),
  ).toBeVisible();
  await pool.query('UPDATE "Payment" SET status = $1 WHERE "bookingId" = $2', [
    "SUCCEEDED",
    id,
  ]);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Your Bangkok adventure is confirmed",
  );
  expect(errors).toEqual([]);
});
test("API errors are structured and private bookings are protected", async ({
  request,
}) => {
  expect((await request.get("/api/experiences/unknown-tour")).status()).toBe(
    404,
  );
  expect(
    (await request.get("/api/availability?experienceId=x&date=bad")).status(),
  ).toBe(400);
  const response = await request.post("/api/bookings", {
    data: { guests: 0, priceMinor: 1 },
  });
  expect(response.status()).toBe(400);
  expect((await response.json()).success).toBe(false);
  expect(
    (
      await request.get("/api/bookings/00000000-0000-4000-8000-000000000000")
    ).status(),
  ).toBe(404);
});

test("every seeded experience has a detail page", async ({
  page,
  request,
}, testInfo) => {
  const response = await request.get("/api/experiences");
  const { data } = await response.json();
  expect(data).toHaveLength(8);
  for (const tour of data) {
    await page.goto(`/experiences/${tour.slug}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      tour.title,
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
  await page.screenshot({
    path: testInfo.outputPath("experience.png"),
    fullPage: true,
  });
});
