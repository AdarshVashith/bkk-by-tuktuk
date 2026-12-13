import { readFile, writeFile } from "node:fs/promises";
import { parseCatalogue } from "./catalogue-parser";
async function main() {
  const path = process.argv[2];
  if (!path)
    throw new Error(
      "Usage: npm run catalogue:import -- /path/to/Shell_Shuan_Shim_Catalogue.md",
    );
  const catalogue = parseCatalogue(await readFile(path, "utf8"));
  await writeFile(
    "data/shell-shuan-shim.json",
    JSON.stringify(catalogue, null, 2) + "\n",
  );
  console.log(
    JSON.stringify(
      {
        records: catalogue.recordCount,
        bangkok: catalogue.records.filter((r) => r.province === "Bangkok")
          .length,
        coordinateReview: catalogue.records.filter((r) =>
          r.qualityFlags.includes("Coordinates need review"),
        ).length,
        missingProvince: catalogue.records.filter((r) => !r.province).length,
        sha256: catalogue.sha256,
      },
      null,
      2,
    ),
  );
}
main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
