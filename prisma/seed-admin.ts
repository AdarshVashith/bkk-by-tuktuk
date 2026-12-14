import "dotenv/config";
import { prisma } from "../src/lib/prisma";
import { hashPassword } from "../src/lib/admin-auth";
import { EXPERIENCES } from "../src/features/experiences/data/experiences";

async function main() {
  // 1. Seed Admin Users (one per role for testing RBAC)
  const defaultPassword = process.env.ADMIN_SEED_PASSWORD;
  if (!defaultPassword) throw new Error("Set ADMIN_SEED_PASSWORD before seeding admins");
  const passwordHash = hashPassword(defaultPassword);

  const users = [
    {
      email: "admin@bkkbytuktuk.com",
      name: "BKK Super Admin",
      role: "SUPER_ADMIN" as const,
    },
    {
      email: "content@bkkbytuktuk.com",
      name: "Bangkok Content Manager",
      role: "CONTENT_MANAGER" as const,
    },
    {
      email: "bookings@bkkbytuktuk.com",
      name: "Reservations Manager",
      role: "BOOKING_MANAGER" as const,
    },
    {
      email: "reviews@bkkbytuktuk.com",
      name: "Guest Reviews Moderator",
      role: "REVIEWER" as const,
    },
  ];

  const resetPassword = process.env.ADMIN_RESET_PASSWORD === "1";

  for (const u of users) {
    await prisma.adminUser.upsert({
      where: { email: u.email },
      create: { ...u, passwordHash, active: true },
      update: {
        name: u.name,
        role: u.role,
        active: true,
        ...(resetPassword ? { passwordHash } : {}),
      },
    });
  }

  // 2. Sync featured & displayOrder on Experiences
  for (let i = 0; i < EXPERIENCES.length; i++) {
    const exp = EXPERIENCES[i];
    await prisma.experience.updateMany({
      where: { id: exp.id },
      data: {
        featured: exp.featured,
        displayOrder: i + 1,
        status: "PUBLISHED",
        capacity: 12,
      },
    });
  }

  // 3. Seed Signature Services
  const signatureServices = [
    {
      slug: "day-tour",
      title: "Day Tours",
      tagline:
        "See Bangkok come alive by day. Discover iconic sights, hidden corners and local neighbourhoods as the city unfolds around you.",
      description:
        "Morning and afternoon private TukTuk loops through Old Town temples, royal canals, and artisan workshops.",
      image: "/images/experiences/day-tour.jpg",
      accentColor: "#4E5A3E",
      displayOrder: 1,
      featured: true,
      status: "PUBLISHED" as const,
    },
    {
      slug: "night-tour",
      title: "Night Tours",
      tagline:
        "Experience Bangkok after dark. Ride through the city's illuminated streets, lively neighbourhoods and vibrant night-time culture.",
      description:
        "Cool evening rides past floodlit stupas, 24-hour flower markets, and glowing Yaowarat Chinatown alleys.",
      image: "/images/experiences/night-tour.jpg",
      accentColor: "#3F4E5A",
      displayOrder: 2,
      featured: true,
      status: "PUBLISHED" as const,
    },
    {
      slug: "shell-shuan-shim",
      title: "Shell Shuan Shim",
      tagline:
        "Follow Bangkok's flavours, one stop at a time. Discover local favourites and celebrated Thai dishes through Shell Shuan Shim-recognised food experiences.",
      description:
        "Multi-generation Thai family kitchens awarded Thailand's heritage culinary seal.",
      image: "/images/food/shell-shuan-shim.jpg",
      accentColor: "#8E5246",
      displayOrder: 3,
      featured: true,
      status: "PUBLISHED" as const,
    },
    {
      slug: "michelin-food",
      title: "Michelin Food Tours",
      tagline:
        "Taste Bangkok's Michelin-worthy side. Hop from one remarkable food stop to another and discover the flavours that have earned Bangkok its Michelin recognition.",
      description:
        "Curated Bib Gourmand and Michelin-listed street kitchens without the 2-hour queue.",
      image: "/images/food/michelin-food.jpg",
      accentColor: "#9A744B",
      displayOrder: 4,
      featured: true,
      status: "PUBLISHED" as const,
    },
  ];

  for (const svc of signatureServices) {
    await prisma.signatureService.upsert({
      where: { slug: svc.slug },
      create: svc,
      update: svc,
    });
  }

  // 4. Seed Default Hero Banner & Placement
  const existingHero = await prisma.banner.findFirst({
    where: { title: "Default Homepage Hero" },
  });
  if (!existingHero) {
    await prisma.banner.create({
      data: {
        title: "Default Homepage Hero",
        heading: "Experience Bangkok. The TukTuk Way.",
        subheading:
          "Discover Bangkok's sights, culture and culinary treasures through curated TukTuk experiences.",
        ctaText: "Explore Experiences",
        ctaUrl: "/experiences",
        desktopImage: "/images/hero/bangkok-poster-banner.jpg",
        mobileImage: "/images/hero/bangkok-poster-banner.jpg",
        status: "PUBLISHED",
        enabled: true,
        displayOrder: 1,
        placements: {
          create: {
            location: "HOMEPAGE_HERO",
            pageKey: "home",
            displayOrder: 1,
          },
        },
      },
    });
  }

  // 5. Seed Homepage Sections
  const sections = [
    {
      key: "hero",
      heading: "Experience Bangkok. The TukTuk Way.",
      subheading:
        "Discover Bangkok's sights, culture and culinary treasures through curated TukTuk experiences.",
      layout: "full-bleed-poster",
      enabled: true,
      displayOrder: 1,
      status: "PUBLISHED" as const,
    },
    {
      key: "explore-bangkok",
      heading: "Explore the best of Bangkok by TukTuk.",
      subheading:
        "A curated collection of sightseeing, culture and culinary experiences across the city.",
      layout: "arched-envelope-grid",
      enabled: true,
      displayOrder: 2,
      status: "PUBLISHED" as const,
    },
    {
      key: "signature-experiences",
      heading: "Signature TukTuk Experiences",
      subheading:
        "Handpicked routes combining iconic sights, hidden alleys, and unforgettable Thai flavors.",
      layout: "torn-paper-grid",
      enabled: true,
      displayOrder: 3,
      status: "PUBLISHED" as const,
    },
    {
      key: "why-choose-bkk",
      heading: "Built for Curious Travelers, Not Tour Buses",
      subheading:
        "We design every ride like a local friend showing you their favorite corners of the city.",
      layout: "curved-arch-4col",
      enabled: true,
      displayOrder: 4,
      status: "PUBLISHED" as const,
    },
    {
      key: "customer-reviews",
      heading: "Loved by First-Timers & Returning Foodies",
      subheading: "Real notes from guests who explored Bangkok with our crew.",
      layout: "3-col-testimonials",
      enabled: true,
      displayOrder: 5,
      status: "PUBLISHED" as const,
    },
    {
      key: "faqs",
      heading: "Frequently Asked Questions",
      subheading: "Everything you need to know before hopping aboard.",
      layout: "accordion",
      enabled: true,
      displayOrder: 6,
      status: "PUBLISHED" as const,
    },
  ];

  for (const s of sections) {
    await prisma.homepageSection.upsert({
      where: { key: s.key },
      create: s,
      update: {},
    });
  }

  // 6. Seed Reviews
  const existingReviews = await prisma.review.count();
  if (existingReviews === 0) {
    await prisma.review.createMany({
      data: [
        {
          customerName: "Hannah & Liam K.",
          origin: "Melbourne, Australia",
          rating: 5,
          reviewText:
            "Best evening of our entire Thailand trip. Zipping through Chinatown in a private TukTuk and eating at three Shell Shuan Shim spots we would never have found alone.",
          source: "Google Reviews",
          experienceId: "exp-yaowarat-neon-flower-market",
          approved: true,
          featured: true,
          status: "PUBLISHED",
          displayOrder: 1,
        },
        {
          customerName: "Kenji T.",
          origin: "Tokyo, Japan",
          rating: 5,
          reviewText:
            "Our guide timed Wat Pho and the flower market to perfection. Zero tourist traps, super safe driving, and the Michelin Bib Gourmand noodles were unreal.",
          source: "TripAdvisor",
          experienceId: "exp-michelin-street-food-safari",
          approved: true,
          featured: true,
          status: "PUBLISHED",
          displayOrder: 2,
        },
        {
          customerName: "Nadia R.",
          origin: "Dubai, UAE",
          rating: 5,
          reviewText:
            "Traveling with parents can be tricky in Bangkok heat, but having a dedicated TukTuk waiting outside every stop made the morning temple tour effortless.",
          source: "Direct",
          experienceId: "exp-royal-rattanakosin",
          approved: true,
          featured: true,
          status: "PUBLISHED",
          displayOrder: 3,
        },
      ],
    });
  }

  // 7. Seed FAQs
  const existingFaqs = await prisma.fAQ.count();
  if (existingFaqs === 0) {
    await prisma.fAQ.createMany({
      data: [
        {
          question: "How many guests fit in one TukTuk?",
          answer:
            "Each private TukTuk comfortably seats up to 3 adults (or 2 adults and 2 small children). Larger groups travel together in a convoy of TukTuks with coordinated guides.",
          category: "rides",
          displayOrder: 1,
          status: "PUBLISHED",
        },
        {
          question: "Is hotel pickup included?",
          answer:
            "Yes, complimentary pickup is included for hotels in Central Bangkok (Sukhumvit, Silom, Sathorn, Siam, Riverside, and Old Town). Outside zones can meet at a convenient BTS/MRT station.",
          category: "pickup",
          displayOrder: 2,
          status: "PUBLISHED",
        },
        {
          question: "Are food tastings included in food tours?",
          answer:
            "Yes! Both Shell Shuan Shim and Michelin Food tours include curated tasting portions at 4–6 stops, bottled water, and local Thai herbal drinks.",
          category: "food",
          displayOrder: 3,
          status: "PUBLISHED",
        },
        {
          question: "What happens if it rains?",
          answer:
            "Our TukTuks are equipped with roll-down clear rain canopies, and we adjust stops smoothly to covered markets and indoor shophouses if a tropical shower passes.",
          category: "weather",
          displayOrder: 4,
          status: "PUBLISHED",
        },
        {
          question: "Can dietary restrictions be accommodated?",
          answer:
            "Let us know via WhatsApp or special requests before your ride if you are vegetarian, pescatarian, halal-friendly, or have allergies so we can tailor your tasting stops.",
          category: "food",
          displayOrder: 5,
          status: "PUBLISHED",
        },
      ],
    });
  }

  // 8. Seed Media Assets
  const existingMedia = await prisma.mediaAsset.count();
  if (existingMedia === 0) {
    await prisma.mediaAsset.createMany({
      data: [
        {
          title: "Bangkok Poster Hero Banner",
          url: "/images/hero/bangkok-poster-banner.jpg",
          mimeType: "image/jpeg",
          folder: "banners",
          altText: "BANGKOK — Wat Phra Kaew Yaksha guardian, Grand Palace roof, and TukTuk",
          description: "Primary homepage hero banner",
        },
        {
          title: "Wat Arun Daytime Spire",
          url: "/images/experiences/day-tour.jpg",
          mimeType: "image/jpeg",
          folder: "experiences",
          altText: "Wat Arun temple spire in Bangkok",
        },
        {
          title: "Yaowarat Chinatown Night TukTuk",
          url: "/images/experiences/night-tour.jpg",
          mimeType: "image/jpeg",
          folder: "experiences",
          altText: "Classic TukTuk in Yaowarat Chinatown at night",
        },
        {
          title: "Mango Sticky Rice & Thai Milk Tea",
          url: "/images/food/shell-shuan-shim.jpg",
          mimeType: "image/jpeg",
          folder: "restaurants",
          altText: "Traditional Thai mango sticky rice and iced milk tea",
        },
        {
          title: "Shrimp Pad Thai",
          url: "/images/food/michelin-food.jpg",
          mimeType: "image/jpeg",
          folder: "experiences",
          altText: "Bangkok street food shrimp Pad Thai",
        },
        {
          title: "Grand Palace Backdrop",
          url: "/images/bangkok/grand-palace-bg.avif",
          mimeType: "image/avif",
          folder: "banners",
          altText: "Grand Palace Bangkok spires",
        },
      ],
    });
  }

  // 9. Seed Site Settings
  await prisma.siteSetting.upsert({
    where: { key: "general" },
    create: {
      key: "general",
      value: {
        siteName: "BKK by TukTuk",
        tagline: "Private Curated Bangkok TukTuk & Culinary Tours",
        email: "hello@bkkbytuktuk.com",
        phone: "+66 81 234 5678",
        whatsappNumber: "66812345678",
        location: "Old Town (Phra Nakhon), Bangkok, Thailand",
        operatingHours: "Daily · 08:00 – 23:30 ICT",
        defaultLocale: "en",
      },
    },
    update: {},
  });

  console.log("Seeded Day 3 Admin Users, Banners, Homepage Sections, Signature Services, Reviews, FAQs, Media, and Site Settings.");
}

main().finally(() => prisma.$disconnect());
