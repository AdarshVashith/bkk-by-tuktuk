import { test } from "node:test";
import assert from "node:assert/strict";
import { pickupMap, resolvePickupLink } from "../src/features/beta/pickupMap";

test("pin overrides the map viewport", () => {
  const url =
    "https://www.google.com/maps/place/Wat+Pho/@13.7,100.4,15z/data=!3d13.746!4d100.493";
  const map = pickupMap(url);
  assert.equal(map.href, url);
  assert.equal(new URL(map.src).searchParams.get("q"), "13.746,100.493");
});
test("location link, existing fallback and invalid destinations", () => {
  assert.equal(
    new URL(
      pickupMap("https://maps.google.com/?q=Wat+Pho").src,
    ).searchParams.get("q"),
    "Wat Pho",
  );
  assert.equal(
    new URL(pickupMap("", "Old Town").src).searchParams.get("q"),
    "Old Town",
  );
  assert.throws(() => pickupMap("https://example.com/maps?q=test"));
  assert.throws(() => pickupMap("https://www.google.com/maps"));
});
test("short links expand once and must point to Maps", async (t) => {
  const target = "https://www.google.com/maps/search/?api=1&query=Wat+Pho";
  const request = t.mock.method(globalThis, "fetch", async () =>
    Response.redirect(target),
  );
  assert.equal(
    await resolvePickupLink("https://maps.app.goo.gl/example"),
    target,
  );
  request.mock.mockImplementation(async () =>
    Response.redirect("https://example.com"),
  );
  await assert.rejects(resolvePickupLink("https://maps.app.goo.gl/example"));
});
