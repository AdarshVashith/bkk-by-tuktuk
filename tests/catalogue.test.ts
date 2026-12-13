import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  parseCatalogue,
  type CatalogueRecord,
} from "../scripts/catalogue-parser";
import { restaurantMapLink } from "../src/features/restaurants/types/links";
const fixture = `# Shell Shuan Shim — Restaurant Catalogue
**Total records:** 1
## Catalogue records
### 1. ร้าน / Shop
- **Record ID:** abc123
- **Restaurant name (Thai):** ร้าน
- **Restaurant name (English):** Shop
- **Venue type:** Restaurant
- **Province:** กรุงเทพ
- **Address:** First line
Second line
- **Recommended dishes (English):** Noodles; Tea
- **Latitude:** 32.3
- **Longitude:** -122.6
## Province metadata
\`\`\`json
{"กรุงเทพ":"Bangkok"}
\`\`\`
`;
test("multiline fields and raw values survive parsing; invalid coordinates are not mapped", () => {
  const parsed = parseCatalogue(fixture);
  const r = parsed.records[0];
  assert.equal(r.address, "First line\nSecond line");
  assert.equal(r.sourceFields.Latitude, "32.3");
  assert.equal(r.latitude, null);
  assert.ok(r.qualityFlags.includes("Coordinates need review"));
  assert.deepEqual(r.dishesEnglish, ["Noodles", "Tea"]);
  assert.equal(r.province, "Bangkok");
  assert.equal(r.priceRange, null);
  assert.equal(r.awardYearBe, null);
  assert.ok(!restaurantMapLink(r, r.sourceFields)?.includes("32.3"));
});
test("malformed imports fail instead of silently losing records", () => {
  assert.throws(() =>
    parseCatalogue(fixture.replace("Total records:** 1", "Total records:** 2")),
  );
  assert.throws(() =>
    parseCatalogue(fixture.replace("- **Record ID:** abc123\n", "")),
  );
  assert.throws(() =>
    parseCatalogue(
      fixture.replace(
        "- **Venue type:**",
        "- **Record ID:** duplicate\n- **Venue type:**",
      ),
    ),
  );
});
test("complete dataset preserves every unique branch and expected totals", async () => {
  const data: {
    records: CatalogueRecord[];
    recordCount: number;
    sha256: string;
  } = JSON.parse(await readFile("data/shell-shuan-shim.json", "utf8"));
  assert.equal(data.recordCount, 1732);
  assert.equal(data.records.length, 1732);
  assert.equal(new Set(data.records.map((r) => r.id)).size, 1732);
  assert.equal(new Set(data.records.map((r) => r.slug)).size, 1732);
  assert.equal(
    data.records.filter((r) => r.province === "Bangkok").length,
    959,
  );
  assert.equal(
    data.records.filter((r) =>
      r.qualityFlags.includes("Coordinates need review"),
    ).length,
    5,
  );
  assert.equal(data.records.filter((r) => r.province === null).length, 96);
  assert.equal(
    data.sha256,
    "63db5bbda4705ae8af17bf2130cf7bf1bb23a323562508fd082da864be28b4a9",
  );
  assert.equal(data.records[13].address, data.records[13].sourceFields.Address);
  assert.ok(data.records[13].address?.includes("\n"));
});
test("map links do not permit unsafe or unknown source URL schemes", () => {
  const r = parseCatalogue(fixture).records[0];
  r.qualityFlags = [];
  r.address = null;
  for (const value of [
    "javascript:alert(1)",
    "https://evil.example/location",
    "https://google.com.evil.example/",
  ])
    assert.equal(
      restaurantMapLink(r, {
        "Google Maps coordinates or verification note": value,
      }),
      null,
    );
});
