import {deliver} from "@/features/beta/delivery";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { settings } from "@/features/beta/server";
import { bounds, quote, capacity } from "@/features/beta/rules";
const field = z.string().trim().min(1).max(300);
const count = z.number().int().min(0).max(12);
const schema = z
  .object({
    id: z.uuid(),
    slug: field,
    date: z.iso.date(),
    time: field,
    adults: count.min(1),
    children: count,
    infants: count,
    name: field,
    email: z.email(),
    phone: z.string().regex(/^\+[1-9]\d{6,14}$/),
    country: field,
    pickup: field,
    dropoff: z.string().max(300),
    requests: z.string().max(1000),
  })
  .strict();
export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return Response.json(
      {
        error:
          "Check your details and include the country code in your phone number.",
      },
      { status: 400 },
    );
  const { id, slug, date, time, adults, children, infants, ...contact } =
    parsed.data;
  const config = await settings();
  const tour = config.tours.find((t) => t.slug === slug);
  const [min, max] = bounds(config.days, config.months);
  if (!tour || date < min || date > max || !tour.times.includes(time))
    return Response.json(
      { error: "Choose an available date and time." },
      { status: 400 },
    );
  const { vehicles, amount, pending } = quote(tour, adults, children, infants);
  const slot = [slug, date, time].join(" ");
  const reference = "BKK-" + crypto.randomUUID().slice(0, 8).toUpperCase();
  const details = {
    tour: tour.title,
    date,
    time,
    adults,
    children,
    infants,
    estimate:
      "฿" +
      amount.toLocaleString("en-US") +
      (pending ? " + child fare to be confirmed" : ""),
    ...contact,
    dropoff: contact.dropoff || contact.pickup,
  };
  const ok = await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${slot}, 2))`;
    if (await tx.enquiry.findUnique({ where: { id } })) return true;
    const used = await tx.enquiry.aggregate({
      where: { slot, status: { in: ["New", "Confirmed", "Completed"] } },
      _sum: { vehicles: true },
    });
    if ((used._sum.vehicles ?? 0) + vehicles > capacity(tour, date, time))
      return false;
    await tx.enquiry.create({
      data: { id, reference, details, vehicles, slot },
    });
    const message = [
      reference,
      "Awaiting confirmation",
      ...Object.entries(details).map(([k, v]) => k + ": " + v),
    ].join("\n");
    await tx.notice.createMany({
      data: ["Email", "WhatsApp"].map((channel) => ({
        channel,
        enquiry: id,
        message,
      })),
    });
    return true;
  });
  if(ok) await deliver(id);
  return ok
    ? Response.json({ id })
    : Response.json(
        {
          error:
            "This departure has insufficient capacity. Choose another time or date.",
        },
        { status: 409 },
      );
}
