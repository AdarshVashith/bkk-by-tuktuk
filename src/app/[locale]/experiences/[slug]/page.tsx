import { pickupMap } from "@/features/beta/pickupMap";
import { galleryPhotos } from "@/features/beta/content";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { siteConfig } from "@/config/site";
import { notFound } from "next/navigation";
import { localizedSettings, inventory } from "@/features/beta/server";
import { bounds } from "@/features/beta/rules";
import { Enquire } from "@/features/beta/Enquire";
import { ExperienceGallery } from "@/features/experiences/components/ExperienceGallery";
import {
  AspectRatio,
  Badge,
  Button,
  Card,
  ClickableCard,
  Collapsible,
  CollapsibleGroup,
  Divider,
  Heading,
  Text,
} from "@/components/astryx";
import { Link, getPathname } from "@/i18n/navigation";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string; locale: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug, locale } = await params;
  const t = (await localizedSettings(locale)).tours.find(
    (x) => x.slug === slug,
  );
  return {
    robots:
      t?.published === false ? { index: false, follow: false } : undefined,
    title: t?.seoTitle || t?.title,
    description: t?.seoDescription || t?.description,
  };
}
export default async function Detail({ params }: Props) {
  const { slug, locale } = await params;
  const config = await localizedSettings(locale);
  const t = config.tours.find((x) => x.slug === slug);
  if (!t) notFound();
  const map = pickupMap(t.mapUrl, t.mapQuery);
  const zh = locale === "zh";
  const path = (slug?: string) =>
    getPathname({
      locale,
      href: slug ? "/experiences/" + slug : "/experiences",
    });
  const categories = await getTranslations({
    locale,
    namespace: "categories.items",
  });
  const photos = galleryPhotos(t);
  const faqs = zh
    ? [
        [
          "什么时候出发？",
          `曼谷时间 ${t.times.join(" / ")}，全程约 ${t.duration}。`,
        ],
        ["可以一个人参加吗？", "可以，最低按两人收费。"],
        ["在哪里接我？", t.pickup],
        ["何时付款？", "我们确认行程后会发送付款链接，有效期为24小时。"],
        ["可以取消吗？", t.info[0]],
      ]
    : [
        [
          "When does this tour start?",
          `Departure times are ${t.times.join(" or ")} (Bangkok time). Allow ${t.duration} for the tour.`,
        ],
        ["Can I ride alone?", "Yes. The minimum charge is for two guests."],
        ["Where will I meet my guide?", t.pickup],
        [
          "When do I pay?",
          "Once our team confirms your tour, we send a payment link valid for 24 hours.",
        ],
        ["Can I cancel?", t.info[0]],
      ];
  const list = (title: string, lines: string[], marker = "•") => (
    <section>
      <Heading level={2} className="mb-4 text-2xl! font-bold! text-[#004c9e]!">
        {title}
      </Heading>
      <ul className="space-y-3">
        {lines.map((line) => (
          <li className="flex gap-3" key={line}>
            <span aria-hidden="true" className="font-bold text-[#004c9e]">
              {marker}
            </span>
            <Text type="large">{line}</Text>
          </li>
        ))}
      </ul>
    </section>
  );
  return (
    <main className="mx-auto w-full max-w-7xl px-5 pt-28 pb-48 md:px-8">
      <Button
        variant="ghost"
        href={path()}
        label={zh ? "← 所有体验" : "← All experiences"}
      />
      <div className="mt-5 flex flex-wrap items-center gap-2 text-sm font-semibold">
        {t.categories.map((id) => (
          <Link
            key={id}
            href={{ pathname: "/experiences", query: { category: id } }}
          >
            <Badge variant="orange" label={categories(id + ".name")} />
          </Link>
        ))}
        <Text weight="semibold">
          {t.duration} · {t.language} ·{" "}
          {zh ? "私人接送" : "Private door pickup"}
        </Text>
      </div>
      <Heading
        level={1}
        type="display-2"
        className="mt-3 text-4xl! font-bold! tracking-tight md:text-5xl! text-[#004c9e]!"
      >
        {t.title}
      </Heading>
      <Text
        as="p"
        display="block"
        type="large"
        className="mt-3 mb-5 text-lg leading-relaxed"
      >
        {t.description}
      </Text>
      <ExperienceGallery
        key={slug}
        zh={zh}
        images={photos.map((src) => ({
          src,
          alt: t.title,
        }))}
      />
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px] xl:gap-14">
        <article className="min-w-0 space-y-8 leading-relaxed [&_h2]:mb-4 [&_h2]:text-2xl [&_h2]:font-bold">
          <section>
            <Heading
              level={2}
              className="mb-4 text-2xl! font-bold! text-[#004c9e]!"
            >
              {zh ? "行程概览" : "Overview"}
            </Heading>
            <Text as="p" display="block" type="large">
              {t.overview}
            </Text>
            <div className="mt-5 rounded-r-xl border-l-4 border-[#ff8600] bg-[#fff7ed] px-5 py-4">
              <Text as="p" display="block" type="large" weight="semibold">
                {t.group}
              </Text>
            </div>
          </section>
          {list(zh ? "行程亮点" : "Highlights", t.highlights, "✓")}
          <section>
            <Heading
              level={2}
              className="mb-4 text-2xl! font-bold! text-[#004c9e]!"
            >
              {zh ? "行程安排" : "Itinerary"}
            </Heading>
            <ol>
              {t.route.map(([time, name, desc]) => (
                <li
                  key={time + name}
                  className="grid grid-cols-[4rem_1fr] gap-3"
                >
                  <time>
                    <Badge label={time} variant="blue" />
                  </time>
                  <div className="relative border-l-2 border-orange-200 pb-5 pl-5 before:absolute before:top-2 before:-left-[7px] before:size-3 before:rounded-full before:bg-[#ff8600]">
                    <Text weight="bold" type="large">
                      {name}
                    </Text>
                    <Text as="p" display="block" type="large">
                      {desc}
                    </Text>
                  </div>
                </li>
              ))}
            </ol>
            {t.scheduleNote ? (
              <Text as="p" display="block" type="large">
                {t.scheduleNote}
              </Text>
            ) : (
              t.times.length > 1 && (
                <Text as="p" display="block" type="large">
                  {zh ? "出发时间" : "Departures"} · {t.times.join(" / ")}
                </Text>
              )
            )}
          </section>
          <Divider />
          <div className="grid gap-6 sm:grid-cols-2">
            {list(zh ? "费用包含" : "What's included", t.included, "✓")}
            {list(zh ? "费用不含" : "What's excluded", t.excluded, "×")}
          </div>
          <Divider />
          <section>
            <Heading
              level={2}
              className="mb-4 text-2xl! font-bold! text-[#004c9e]!"
            >
              {zh ? "集合地点与接送" : "Meeting point & pickup"}
            </Heading>
            <Text as="p" display="block" type="large">
              {t.pickup}
            </Text>
            <iframe
              title={zh ? "接送地点地图" : "Pickup location map"}
              loading="lazy"
              className="my-4 h-60 w-full rounded-2xl border border-blue-100"
              src={map.src}
            />
            <div className="flex flex-wrap gap-3">
              <Button
                variant="secondary"
                href={map.href}
                label={zh ? "查看地图" : "Open in Google Maps"}
              />
              <Button
                variant="secondary"
                href={siteConfig.whatsappUrl}
                label={
                  zh ? "通过 WhatsApp 咨询" : "Ask about pickup on WhatsApp"
                }
              />
            </div>
          </section>
          {list(zh ? "重要信息" : "Important information", t.info)}
          <section>
            <Heading
              level={2}
              className="mb-4 text-2xl! font-bold! text-[#004c9e]!"
            >
              {zh ? "评价" : "Reviews"}
            </Heading>
            <Card variant="muted" padding={5}>
              <Text as="p" display="block" type="large">
                {t.reviews}
              </Text>
            </Card>
          </section>
          <section>
            <Heading
              level={2}
              className="mb-4 text-2xl! font-bold! text-[#004c9e]!"
            >
              {zh ? "常见问题" : "FAQs"}
            </Heading>
            <Card padding={4} elevation="low">
              <CollapsibleGroup type="single" hasDividers density="spacious">
                {(t.faqs?.length ? t.faqs : faqs).map(([question, answer]) => (
                  <Collapsible
                    key={question}
                    value={question}
                    trigger={
                      <Text
                        weight="semibold"
                        size="lg"
                        className="text-[#004c9e]! leading-snug! md:text-xl!"
                      >
                        {question}
                      </Text>
                    }
                  >
                    <Text
                      as="p"
                      display="block"
                      size="base"
                      className="leading-relaxed!"
                    >
                      {answer}
                    </Text>
                  </Collapsible>
                ))}
              </CollapsibleGroup>
            </Card>
          </section>
        </article>
        <div className="min-w-0 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto lg:p-2">
          {t.published === false ? (
            <p id="availability" className="rounded-xl bg-orange-50 p-5">
              Draft preview · Enquiries are disabled.
            </p>
          ) : (
            <Enquire
              tour={t}
              windowDates={bounds(config.days, config.months)}
              used={await inventory(slug)}
              zh={zh}
            />
          )}
        </div>
      </div>
      <section className="mt-12 border-t border-blue-100 pt-8">
        <Heading
          level={2}
          className="mb-5 text-3xl! font-bold! text-[#004c9e]!"
        >
          {zh ? "相关体验" : "Related experiences"}
        </Heading>
        <div className="grid gap-5 md:grid-cols-3">
          {t.related
            .map((id) => config.tours.find((x) => x.slug === id))
            .map(
              (x) =>
                x && (
                  <ClickableCard
                    key={x.slug}
                    label={x.title}
                    padding={0}
                    elevation="low"
                    href={path(x.slug)}
                  >
                    <AspectRatio ratio={16 / 9}>
                      <Image
                        src={x.image}
                        alt=""
                        fill
                        unoptimized
                        className="rounded-t-xl object-cover"
                      />
                    </AspectRatio>
                    <div className="space-y-2 p-5">
                      <Text size="sm">
                        {x.duration} · {zh ? "每人起价" : "From"} ฿
                        {x.price.toLocaleString("en-US")}
                      </Text>
                      <Heading level={3} className="text-xl! text-[#004c9e]!">
                        {x.title} →
                      </Heading>
                    </div>
                  </ClickableCard>
                ),
            )}
        </div>
      </section>
      {t.published !== false && (
        <div className="fixed inset-x-4 bottom-4 z-30 [body:has(#availability:target)_&]:hidden lg:hidden">
          <Button
            variant="primary"
            width="100%"
            size="lg"
            href="#availability"
            label={
              zh
                ? `查询可订日期 · ฿${t.price}/人`
                : `Check Availability · ฿${t.price.toLocaleString("en-US")} / person`
            }
          />
        </div>
      )}
    </main>
  );
}
