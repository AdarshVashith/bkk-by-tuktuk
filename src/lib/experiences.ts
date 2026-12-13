import { prisma } from "./prisma";
const aliases: Record<string, string> = {
  "bangkok-day-tour": "royal-rattanakosin-morning-tuktuk",
  "bangkok-night-tour": "yaowarat-neon-and-midnight-flower-market",
  "michelin-food-tour": "michelin-bib-gourmand-night-safari",
};
export function getExperience(slug: string) {
  return prisma.experience.findFirst({
    where: { slug: aliases[slug] ?? slug, active: true },
    include: { category: true },
  });
}
