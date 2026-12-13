import "dotenv/config";
import { readFile } from "node:fs/promises";
import { prisma } from "../src/lib/prisma";
import type { CatalogueRecord } from "../scripts/catalogue-parser";
async function main() {
  const catalogue: { records: CatalogueRecord[] } = JSON.parse(
    await readFile("data/shell-shuan-shim.json", "utf8"),
  );
  for (let i = 0; i < catalogue.records.length; i += 50) {
    await prisma.$transaction(
      catalogue.records
        .slice(i, i + 50)
        .map((data) =>
          prisma.restaurant.upsert({
            where: { id: data.id },
            create: data,
            update: data,
          }),
        ),
    );
  }
  console.log(
    `Imported ${catalogue.records.length} restaurant records. Tour prices, bookings, and capacity unchanged.`,
  );
}
main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
