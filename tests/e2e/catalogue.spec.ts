import { test, expect } from "@playwright/test";
test("catalogue search, filters, pagination, and restaurant details", async ({
  page,
  request,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/shell-shuan-shim");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "A good meal.",
  );
  await expect(page.getByRole("article")).toHaveCount(24);
  await expect(
    page.getByRole("status").filter({ hasText: "1,732 restaurants" }),
  ).toBeVisible();
  await page.getByRole("combobox", { name: "Province", exact: true }).selectOption("Bangkok");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(page).toHaveURL(/province=Bangkok/);
  await expect(
    page.getByRole("status").filter({ hasText: "959 restaurants" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Next →", exact: true }).click();
  await expect(page).toHaveURL(/page=2/);
  await expect(page.getByRole("combobox", { name: "Province", exact: true })).toHaveValue(
    "Bangkok",
  );
  await page.getByRole("searchbox", { name: "Search restaurants or dishes" }).fill("Jinda");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(page.getByRole("article").first()).toContainText("Jinda");
  const result = await request.get("/api/restaurants?q=Jinda&province=Bangkok");
  const r = (await result.json()).data.restaurants[0];
  await page.goto(`/shell-shuan-shim/${r.slug}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    r.nameEnglish,
  );
  await expect(
    page.getByRole("heading", { name: "What to try" }),
  ).toBeVisible();
  await page.locator("summary:visible").filter({ hasText: "Full catalogue information" }).click();
  await expect(page.getByText("Record ID", { exact: true }).filter({ visible: true })).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: testInfo.outputPath("restaurant-detail.png"),
    fullPage: true,
  });
  await page.goto("/shell-shuan-shim?q=zzznomatchingrestaurantxyz");
  await expect(
    page.getByRole("heading", { name: "No restaurants found" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Reset filters" }).click();
  await expect(page.getByRole("article")).toHaveCount(24);
  await page.screenshot({
    path: testInfo.outputPath("restaurant-catalogue.png"),
    fullPage: true,
  });
  expect(errors).toEqual([]);
});
test("restaurant APIs return bounded pages and validate input", async ({
  request,
}) => {
  const all = await request.get("/api/restaurants");
  const data = (await all.json()).data;
  expect(data.total).toBe(1732);
  expect(data.restaurants).toHaveLength(24);
  expect(data.restaurants[0]).not.toHaveProperty("sourceFields");
  expect((await request.get("/api/restaurants?page=0")).status()).toBe(400);
  expect((await request.get("/api/restaurants?extra=bad")).status()).toBe(400);
  expect((await request.get("/api/restaurants/does-not-exist")).status()).toBe(
    404,
  );
  const thai = await request.get(
    `/api/restaurants?q=${encodeURIComponent("จินดา")}`,
  );
  expect((await thai.json()).data.total).toBeGreaterThan(0);
  const cuisine = await request.get(
    `/api/restaurants?cuisine=${encodeURIComponent("อาหารจีน")}`,
  );
  const filtered = (await cuisine.json()).data;
  expect(filtered.total).toBeGreaterThan(0);
  expect(
    filtered.restaurants.every((r: { cuisines: string[] }) =>
      r.cuisines.includes("อาหารจีน"),
    ),
  ).toBe(true);
});
