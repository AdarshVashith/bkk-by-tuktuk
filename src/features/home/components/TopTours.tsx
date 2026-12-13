import Image from "next/image";
import { Heading, Badge, Text, Button } from "@/components/astryx";
import { Container } from "@/components/shared/Container";
import { Link, getPathname } from "@/i18n/navigation";
import type { Tour } from "@/features/beta/rules";

export function TopTours({ tours, locale }: { tours: Tour[]; locale: string }) {
  if (!tours.length) return null;
  const zh = locale === "zh";
  return (
    <section
      aria-labelledby="top-tours"
      className="relative z-20 bg-[#fff0df] pb-16 md:pb-24"
    >
      <Container>
        <div className="mb-7 flex justify-center border-t border-[#004c9e]/15 pt-10">
          <Heading justify="center" level={2} type="display-2" className="text-[#004c9e]!">
            <span id="top-tours">{zh ? "热门行程" : "Top Tours"}</span>
          </Heading>
        </div>
        <div className="flex flex-wrap justify-center gap-6">
          {tours.map((t) => (
            <Link
              key={t.slug}
              href={"/experiences/" + t.slug}
              className="group flex w-full sm:w-[calc((100%_-_1.5rem)/2)] lg:w-[calc((100%_-_3rem)/3)] min-w-0 flex-col overflow-hidden rounded-3xl bg-white shadow-sm transition-shadow hover:shadow-lg"
            >
              <div className="relative aspect-[3/2] overflow-hidden">
                <Image
                  src={t.image}
                  fill
                  alt=""
                  unoptimized
                  className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
                />
                <div className="absolute top-4 left-4">
                  <Badge variant="orange" label={t.badge} />
                </div>
              </div>
              <div className="flex flex-1 flex-col gap-3 p-5">
                <Text justify="center" weight="semibold">
                  {t.duration} · {zh ? "最低两人收费" : "Min. 2 guests"}
                </Text>
                <Heading justify="center" level={3} className="text-xl! text-[#004c9e]!">
                  {t.title}
                </Heading>
                <Text justify="center" as="p" display="block">
                  {t.description}
                </Text>
                <div className="mt-auto flex flex-wrap items-center justify-center gap-3 border-t border-blue-100 pt-4">
                  <span>
                    {zh ? "每人起价" : "From"}{" "}
                    <strong>฿{t.price.toLocaleString("en-US")}</strong>
                    {zh ? "" : " / person"}
                  </span>
                  <span className="rounded-full bg-[#ff8600] px-4 py-2 font-semibold text-[#112c4a]">
                    {zh ? "查看体验" : "View Experience"} →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
        <div className="mt-8 flex justify-center">
          <Button
            variant="secondary"
            label={zh ? "所有体验 →" : "All experiences →"}
            href={getPathname({ locale, href: "/experiences" })}
          />
        </div>
      </Container>
    </section>
  );
}
