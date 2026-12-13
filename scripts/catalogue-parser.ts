import { createHash } from "node:crypto";
export type CatalogueRecord = {
  id: string;
  slug: string;
  sourceOrder: number;
  nameEnglish: string;
  nameThai: string;
  catalogueCode: string | null;
  awardYearBe: number | null;
  province: string | null;
  provinceThai: string | null;
  venueType: string;
  cuisines: string[];
  branch: string | null;
  address: string | null;
  phone: string | null;
  dishesEnglish: string[];
  dishesThai: string[];
  openingDays: string | null;
  openingHours: string | null;
  priceRange: string | null;
  latitude: number | null;
  longitude: number | null;
  qualityFlags: string[];
  searchText: string;
  sourceFields: Record<string, string>;
};
const split = (value?: string) =>
  value
    ? value
        .split(";")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];
export function parseCatalogue(markdown: string) {
  const metadata = markdown.match(
    /## Province metadata\s+```json\s*([\s\S]*?)```/,
  );
  if (!metadata) throw new Error("Province metadata is missing.");
  const provinces: Record<string, string> = JSON.parse(metadata[1]);
  const recordSection = markdown
    .split("## Catalogue records")[1]
    ?.split("## Province metadata")[0];
  if (!recordSection) throw new Error("Catalogue records section is missing.");
  const records: CatalogueRecord[] = [];
  const ids = new Set<string>();
  for (const match of recordSection.matchAll(
    /^### (\d+)\. (.+)\r?\n([\s\S]*?)(?=^### |$(?![\s\S]))/gm,
  )) {
    const fields: Record<string, string> = {};
    let lastField: string | undefined;
    for (const line of match[3].split(/\r?\n/)) {
      if (!line.trim()) continue;
      const field = line.match(/^- \*\*(.+?):\*\* (.*)$/);
      if (!field) {
        if (!lastField)
          throw new Error(`Unrecognised line in record ${match[1]}`);
        fields[lastField] += "\n" + line.trim();
        continue;
      }
      if (field[1] in fields)
        throw new Error(`Duplicate field in record ${match[1]}: ${field[1]}`);
      fields[field[1]] = field[2].trim();
      lastField = field[1];
    }
    const id = fields["Record ID"];
    if (!id || ids.has(id))
      throw new Error(`Missing or duplicate record ID: ${id}`);
    ids.add(id);
    const nameEnglish = fields["Restaurant name (English)"];
    const nameThai = fields["Restaurant name (Thai)"];
    if (!nameEnglish || !nameThai)
      throw new Error(`Missing restaurant name: ${id}`);
    const provinceThai = fields["Province"] || null;
    const province = provinceThai
      ? (provinces[provinceThai] ?? provinceThai)
      : null;
    const qualityFlags: string[] = [];
    const rawLat = fields["Latitude"],
      rawLon = fields["Longitude"];
    let latitude = rawLat ? Number(rawLat) : null,
      longitude = rawLon ? Number(rawLon) : null;
    if (
      (rawLat || rawLon) &&
      !(
        latitude !== null &&
        longitude !== null &&
        Number.isFinite(latitude) &&
        Number.isFinite(longitude) &&
        latitude >= 5.5 &&
        latitude <= 20.5 &&
        longitude >= 97 &&
        longitude <= 106.5
      )
    ) {
      qualityFlags.push("Coordinates need review");
      latitude = null;
      longitude = null;
    }
    if (!province) qualityFlags.push("Province not supplied");
    const stem =
      nameEnglish
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 90) || "restaurant";
    const record: CatalogueRecord = {
      id,
      slug: `${stem}-${id}`,
      sourceOrder: Number(match[1]),
      nameEnglish,
      nameThai,
      catalogueCode: fields["Catalogue code"] || null,
      awardYearBe: /^\d{4}$/.test(fields["Award year (B.E.)"] ?? "")
        ? Number(fields["Award year (B.E.)"])
        : null,
      province,
      provinceThai,
      venueType: fields["Venue type"] || "",
      cuisines: split(fields["Cuisine"]),
      branch: fields["Branch"] || null,
      address: fields["Address"] || null,
      phone: fields["Phone"] || null,
      dishesEnglish: split(fields["Recommended dishes (English)"]),
      dishesThai: split(fields["Recommended dishes (Thai)"]),
      openingDays:
        fields["Opening days / note (English)"] ||
        fields["Opening days / note"] ||
        null,
      openingHours:
        fields["Opening hours (English)"] ||
        fields["Opening hours"] ||
        [fields["Opening time"], fields["Closing time"]]
          .filter(Boolean)
          .join(" – ") ||
        null,
      priceRange: fields["Price range"] || null,
      latitude,
      longitude,
      qualityFlags,
      searchText: [
        nameEnglish,
        nameThai,
        province,
        provinceThai,
        fields["Branch"],
        fields["Address"],
        fields["Cuisine"],
        fields["Recommended dishes (English)"],
        fields["Recommended dishes (Thai)"],
      ]
        .filter(Boolean)
        .join(" "),
      sourceFields: fields,
    };
    records.push(record);
  }
  const declared = Number(
    markdown.match(/\*\*Total records:\*\* ([\d,]+)/)?.[1].replaceAll(",", ""),
  );
  if (!records.length || records.length !== declared)
    throw new Error(`Expected ${declared} records, parsed ${records.length}.`);
  return {
    source: "Shell_Shuan_Shim_Catalogue.md",
    sha256: createHash("sha256").update(markdown).digest("hex"),
    recordCount: records.length,
    provinces,
    records,
  };
}
