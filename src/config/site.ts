import { buildWhatsAppUrl } from "@/lib/constants";

export const siteConfig = {
  name: "BKK by TukTuk",
  tagline: "Private Curated Bangkok TukTuk & Culinary Tours",
  description:
    "Discover Bangkok by iconic electric & classic TukTuk — temple day tours, neon night markets, Shell Shuan Shim street legends, and Michelin-recognized dining.",
  email: "hello@bkkbytuktuk.com",
  phone: "+66 81 234 5678",
  location: "Old Town (Phra Nakhon), Bangkok, Thailand",
  operatingHours: "Daily · 08:00 – 23:30 ICT",
  whatsappUrl: buildWhatsAppUrl(),
  social: {
    instagram: "https://instagram.com",
    facebook: "https://facebook.com",
    tiktok: "https://tiktok.com",
  },
} as const;
