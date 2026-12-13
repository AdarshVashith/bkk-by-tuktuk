import type { Experience } from "../types/experience";
export interface ExperienceContent {
  gallery: { src: string; alt: string }[];
  highlights: string[];
  itinerary: { title: string; description: string }[];
  included: string[];
  excluded: string[];
  meetingPoint: string;
  pickup: string;
  faqs: { question: string; answer: string }[];
}
export function detailContent(experience: Experience): ExperienceContent {
  return {
    gallery: [
      { src: experience.image, alt: experience.title },
      {
        src: "/images/bangkok/grand-palace-bg.avif",
        alt: "Bangkok Old Town inspiration",
      },
    ],
    highlights: experience.highlights,
    itinerary: [
      {
        title: "Meet your local host",
        description: `Meet in ${experience.meetingArea}. Your host introduces the route and checks any dietary or accessibility requests.`,
      },
      ...experience.highlights.map((title) => ({
        title,
        description:
          "Explore with your host, with time for photographs and local stories. Stops and timing may vary with traffic, weather, and opening hours.",
      })),
      {
        title: "Return transfer",
        description:
          "Finish the route with your host and return to the agreed drop-off point.",
      },
    ],
    included: [
      "Private TukTuk transport and local host",
      "Drinking water",
      ...(experience.category.includes("food") ||
      experience.category === "shell-shuan-shim"
        ? ["Tastings described in the tour highlights"]
        : []),
    ],
    excluded: [
      "Personal purchases and optional tips",
      "Food, drinks, and entry fees not explicitly listed",
      "Transfers outside the agreed pickup area",
    ],
    meetingPoint: experience.meetingArea,
    pickup:
      "Request hotel pickup in the special requests field. The team will confirm the exact meeting address and pickup eligibility before departure.",
    faqs: [
      {
        question: "How many people fit in a TukTuk?",
        answer: `Up to ${experience.maxGuestsPerTukTuk} guests per TukTuk. Larger groups use multiple vehicles.`,
      },
      {
        question: "Can you accommodate dietary or accessibility needs?",
        answer:
          "Add your requirements when booking. Our team must confirm suitability; some stops have steps or shared cooking areas.",
      },
      {
        question: "What should I bring?",
        answer:
          "Bring comfortable shoes, sun or rain protection, and clothing that covers shoulders and knees for temple visits.",
      },
      {
        question: "Is payment collected online?",
        answer:
          "When online payments are available, you can pay securely using Razorpay. Your reservation is confirmed only after payment is verified. If checkout is unavailable, contact the team to arrange payment.",
      },
    ],
  };
}
