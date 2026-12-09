import type { ExperienceCategoryId } from "@/config/categories";

export interface Experience {
  id: string;
  slug: string;
  category: Exclude<ExperienceCategoryId, "all">;
  title: string;
  shortDescription: string;
  durationHours: number;
  priceThb: number;
  maxGuestsPerTukTuk: number;
  departureWindow: string;
  meetingArea: string;
  highlights: string[];
  stopsCount: number;
  featured: boolean;
  rating: number;
  reviewCount: number;
  image: string;
}
