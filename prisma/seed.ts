import "dotenv/config";
import { prisma } from "../src/lib/prisma";
import { EXPERIENCES } from "../src/features/experiences/data/experiences";
import { detailContent } from "../src/features/experiences/data/details";
async function main() {
  for (const tour of EXPERIENCES) {
    await prisma.category.upsert({
      where: { id: tour.category },
      create: { id: tour.category, name: tour.category.replaceAll("-", " ") },
      update: {},
    });
    const data = {
      slug: tour.slug,
      title: tour.title,
      description: tour.shortDescription,
      priceMinor: tour.priceThb * 100,
      durationHours: tour.durationHours,
      image: tour.image,
      categoryId: tour.category,
      content: JSON.parse(JSON.stringify(detailContent(tour))),
    };
    await prisma.experience.upsert({
      where: { id: tour.id },
      create: { id: tour.id, ...data },
      update: data,
    });
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Bangkok",
    }).format(new Date());
    for (let day = 1; day <= 60; day++) {
      const date = new Date(`${today}T00:00:00Z`);
      date.setUTCDate(date.getUTCDate() + day);
      const startsAt = new Date(
        `${date.toISOString().slice(0, 10)}T${tour.departureWindow.slice(0, 5)}:00+07:00`,
      );
      await prisma.availability.upsert({
        where: { experienceId_startsAt: { experienceId: tour.id, startsAt } },
        create: { experienceId: tour.id, startsAt, capacity: 12 },
        update: {},
      });
    }
  }
  console.log(
    "Seeded eight experiences and 60 days of sample availability. Existing reservations preserved.",
  );
}
main().finally(() => prisma.$disconnect());
