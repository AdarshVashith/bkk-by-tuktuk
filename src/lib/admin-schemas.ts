import { z } from "zod";

export const publicationStatusSchema = z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]);

export const bannerLocationSchema = z.enum([
  "HOMEPAGE_HERO",
  "HOMEPAGE_MID",
  "DAY_TOUR_BANNER",
  "NIGHT_TOUR_BANNER",
  "FOOD_TOUR_BANNER",
  "SIGNATURE_SERVICE_BANNER",
  "PROMOTIONAL_BANNER",
]);

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid admin email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const adminUserCreateSchema = z.object({
  email: z.string().trim().email(),
  name: z.string().trim().min(2).max(100),
  password: z.string().min(8).max(128),
  role: z.enum(["SUPER_ADMIN", "CONTENT_MANAGER", "BOOKING_MANAGER", "REVIEWER"]),
  active: z.boolean().optional().default(true),
});

export const adminUserPatchSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  role: z.enum(["SUPER_ADMIN", "CONTENT_MANAGER", "BOOKING_MANAGER", "REVIEWER"]).optional(),
  active: z.boolean().optional(),
  password: z.string().min(8).max(128).optional(),
});

export const experienceUpsertSchema = z.object({
  title: z.string().trim().min(2).max(160),
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9-]+$/),
  categoryId: z.string().trim().min(1),
  description: z.string().trim().min(10).max(2000),
  priceThb: z.number().int().min(100).max(500000),
  durationHours: z.number().min(0.5).max(72),
  image: z.string().trim().min(1),
  capacity: z.number().int().min(1).max(50).default(12),
  featured: z.boolean().default(false),
  displayOrder: z.number().int().min(0).max(999).default(0),
  status: publicationStatusSchema.default("DRAFT"),
  content: z
    .object({
      gallery: z.array(z.string()).default([]),
      highlights: z.array(z.string()).default([]),
      itinerary: z
        .array(z.object({ title: z.string(), description: z.string() }))
        .default([]),
      included: z.array(z.string()).default([]),
      excluded: z.array(z.string()).default([]),
      meetingPoint: z.string().default(""),
      pickup: z.string().default(""),
      faqs: z
        .array(z.object({ question: z.string(), answer: z.string() }))
        .default([]),
    })
    .optional(),
});

export const signatureServiceSchema = z.object({
  slug: z.string().trim().min(2).max(100).regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(2).max(120),
  tagline: z.string().trim().min(4).max(300),
  description: z.string().trim().min(4).max(2000),
  image: z.string().trim().min(1),
  accentColor: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/).default("#4E5A3E"),
  displayOrder: z.number().int().min(0).max(999).default(0),
  featured: z.boolean().default(true),
  status: publicationStatusSchema.default("DRAFT"),
});

export const bannerUpsertSchema = z.object({
  title: z.string().trim().min(2).max(140),
  heading: z.string().trim().min(2).max(200),
  subheading: z.string().trim().max(400).optional().nullable(),
  ctaText: z.string().trim().max(60).optional().nullable(),
  ctaUrl: z.string().trim().max(300).optional().nullable(),
  desktopImage: z.string().trim().min(1),
  mobileImage: z.string().trim().optional().nullable(),
  status: publicationStatusSchema.default("DRAFT"),
  enabled: z.boolean().default(true),
  displayOrder: z.number().int().min(0).max(999).default(0),
  startsAt: z.string().datetime().optional().nullable(),
  endsAt: z.string().datetime().optional().nullable(),
  placements: z.array(bannerLocationSchema).default(["HOMEPAGE_HERO"]),
});

export const homepageSectionSchema = z.object({
  key: z.string().trim().min(2).max(80),
  heading: z.string().trim().min(1).max(200),
  subheading: z.string().trim().max(400).optional().nullable(),
  layout: z.string().trim().min(1).max(80).default("default"),
  enabled: z.boolean().default(true),
  displayOrder: z.number().int().min(0).max(999).default(0),
  status: publicationStatusSchema.default("PUBLISHED"),
  config: z.record(z.string(), z.unknown()).optional().nullable(),
});

export const restaurantUpsertSchema = z.object({
  slug: z.string().trim().min(2).max(140).regex(/^[a-z0-9-]+$/),
  nameEnglish: z.string().trim().min(2).max(200),
  nameThai: z.string().trim().min(1).max(200),
  catalogueCode: z.string().trim().max(60).optional().nullable(),
  awardYearBe: z.number().int().min(2500).max(2700).optional().nullable(),
  province: z.string().trim().max(120).optional().nullable(),
  venueType: z.string().trim().min(1).max(100).default("Restaurant"),
  cuisines: z.array(z.string().trim()).default([]),
  dishesEnglish: z.array(z.string().trim()).default([]),
  address: z.string().trim().max(500).optional().nullable(),
  phone: z.string().trim().max(80).optional().nullable(),
  openingHours: z.string().trim().max(160).optional().nullable(),
  priceRange: z.string().trim().max(80).optional().nullable(),
  description: z.string().trim().max(2000).optional().nullable(),
  googleMapsUrl: z.string().trim().max(500).optional().nullable(),
  image: z.string().trim().max(500).optional().nullable(),
  featured: z.boolean().default(false),
  status: publicationStatusSchema.default("PUBLISHED"),
});

export const reviewUpsertSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  origin: z.string().trim().max(120).optional().nullable(),
  rating: z.number().int().min(1).max(5).default(5),
  reviewText: z.string().trim().min(5).max(2000),
  source: z.string().trim().min(1).max(80).default("Direct"),
  sourceUrl: z.string().trim().max(400).optional().nullable(),
  customerPhoto: z.string().trim().max(400).optional().nullable(),
  experienceId: z.string().trim().optional().nullable(),
  approved: z.boolean().default(false),
  featured: z.boolean().default(false),
  status: publicationStatusSchema.default("DRAFT"),
  displayOrder: z.number().int().min(0).max(999).default(0),
});

export const faqUpsertSchema = z.object({
  question: z.string().trim().min(4).max(300),
  answer: z.string().trim().min(4).max(2000),
  category: z.string().trim().min(1).max(60).default("general"),
  displayOrder: z.number().int().min(0).max(999).default(0),
  status: publicationStatusSchema.default("PUBLISHED"),
});

export const mediaCreateSchema = z.object({
  title: z.string().trim().min(1).max(140),
  url: z.string().trim().min(1).max(1000),
  mimeType: z.string().trim().default("image/jpeg"),
  sizeBytes: z.number().int().min(0).default(0),
  folder: z.string().trim().min(1).max(60).default("general"),
  altText: z.string().trim().max(240).optional().nullable(),
  description: z.string().trim().max(500).optional().nullable(),
});

export const mediaPatchSchema = z.object({
  title: z.string().trim().min(1).max(140).optional(),
  folder: z.string().trim().min(1).max(60).optional(),
  altText: z.string().trim().max(240).optional().nullable(),
  description: z.string().trim().max(500).optional().nullable(),
});

export const bookingPatchSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["PENDING_PAYMENT", "CONFIRMED", "CANCELLED", "COMPLETED"]),
});
