import "dotenv/config";
import { prisma } from "../src/lib/prisma";
import { defaults, type Settings } from "../src/features/beta/rules";

async function seed() {
  await prisma.$transaction(async tx => {
    const row = await tx.betaSettings.findUnique({where:{id:1}});
    const current = row ? row.settings as unknown as Settings : defaults;
    const tours = defaults.tours.map(tour => {
      const saved = current.tours.find(item => item.slug === tour.slug);
      return {...tour, child:saved?.child ?? tour.child, capacity:saved?.capacity ?? tour.capacity,
        exceptions:saved?.exceptions ?? {}, image:saved?.image ?? tour.image};
    });
    const settings = JSON.parse(JSON.stringify({...current,tours}));
    await tx.betaSettings.upsert({where:{id:1},create:{id:1,settings},update:{settings}});
    for (const [displayOrder,tour] of tours.entries()) {
      const categoryId = tour.categories[0];
      await tx.category.upsert({where:{id:categoryId},create:{id:categoryId,name:categoryId.replaceAll("-"," ")},update:{}});
      const data = {slug:tour.slug,title:tour.title,description:tour.description,priceMinor:tour.price*100,
        durationHours:parseFloat(tour.duration),categoryId,displayOrder,image:tour.image,content:JSON.parse(JSON.stringify(tour))};
      await tx.experience.upsert({where:{slug:tour.slug},create:{id:'beta-'+tour.slug,...data},update:data});
    }
  },{timeout:15000});
  const saved = await prisma.betaSettings.findUniqueOrThrow({where:{id:1}});
  const tours=(saved.settings as unknown as Settings).tours;
  console.log(tours.length,'tours,',tours.flatMap(t=>t.route).length,'stops,',tours.flatMap(t=>t.times).length,'departures');
}
seed().finally(()=>prisma.$disconnect());
