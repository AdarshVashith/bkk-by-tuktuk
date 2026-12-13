import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getRestaurant } from "@/lib/restaurants";
import { restaurantMapLink } from "@/features/restaurants/types/links";
export const dynamic = "force-dynamic";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const r = await getRestaurant((await params).slug);
  return {
    title: r
      ? `${r.nameEnglish} | Shell Shuan Shim | BKK by TukTuk`
      : "Restaurant not found",
  };
}
export default async function RestaurantDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const restaurant = await getRestaurant((await params).slug);
  if (!restaurant) notFound();
  const fields = restaurant.sourceFields as Record<string, string>;
  const maps = restaurantMapLink(restaurant, fields);
  const phones =
    restaurant.phone
      ?.split(/[,/;]|\s+หรือ\s+/)
      .map((p) => ({ label: p.trim(), number: p.replace(/[^\d+]/g, "") }))
      .filter((p) => /^\+?\d{8,15}$/.test(p.number)) ?? [];
  const dishes = restaurant.dishesEnglish.length
    ? restaurant.dishesEnglish
    : restaurant.dishesThai;
  return (
    <main className="mx-auto max-w-6xl px-5 pb-36 pt-28 sm:px-8">
      <Link href="/shell-shuan-shim" className="font-semibold text-[#004c9e]">
        ← Restaurant catalogue
      </Link>
      <header className="my-8 rounded-3xl bg-[#eef5fc] p-7 sm:p-10">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#004c9e]">
          Shell Shuan Shim · {restaurant.province ?? "Thailand"}
        </p>
        <h1 className="text-3xl font-bold sm:text-5xl">
          {restaurant.nameEnglish}
        </h1>
        <p lang="th" className="mt-4 text-xl text-stone-600">
          {restaurant.nameThai}
        </p>
        {restaurant.branch && (
          <p className="mt-2 text-stone-600">Branch: {restaurant.branch}</p>
        )}
        <div className="mt-5 flex flex-wrap gap-2">
          {restaurant.cuisines.map((c) => (
            <span key={c} className="rounded-full bg-white px-3 py-1.5 text-sm">
              {c}
            </span>
          ))}
          {restaurant.awardYearBe && (
            <span className="rounded-full bg-[#fff0df] px-3 py-1.5 text-sm">
              Listed award year: {restaurant.awardYearBe} B.E. (
              {restaurant.awardYearBe - 543})
            </span>
          )}
        </div>
      </header>
      <div className="grid gap-9 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-8">
          <section>
            <h2 className="mb-5 text-2xl font-bold">What to try</h2>
            {dishes.length ? (
              <ul className="space-y-3">
                {dishes.map((dish, i) => (
                  <li
                    key={`${i}-${dish}`}
                    className="rounded-xl border border-[#d0e3f7] p-4"
                  >
                    <p className="font-semibold">{dish}</p>
                    {restaurant.dishesEnglish.length > 0 && restaurant.dishesEnglish.length === restaurant.dishesThai.length &&
                      restaurant.dishesThai[i] && (
                        <p lang="th" className="mt-1 text-sm text-stone-500">
                          {restaurant.dishesThai[i]}
                        </p>
                      )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-stone-600">
                Recommended dishes were not supplied for this restaurant.
              </p>
            )}
          </section>
          {fields.Highlights && (
            <section>
              <h2 className="mb-3 text-2xl font-bold">From the catalogue</h2>
              <p
                lang="th"
                className="whitespace-pre-line leading-relaxed text-stone-600"
              >
                {fields.Highlights}
              </p>
            </section>
          )}
          <section>
            <h2 className="mb-3 text-2xl font-bold">Location & directions</h2>
            <p className="whitespace-pre-line leading-relaxed">
              {restaurant.address ?? "An address was not supplied."}
            </p>
            {fields["Directions / landmark"] && (
              <p className="mt-3 whitespace-pre-line text-stone-600">
                {fields["Directions / landmark"]}
              </p>
            )}
            {maps && (
              <a
                href={maps}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-block rounded-full bg-[#004c9e] px-6 py-3 font-semibold text-white"
              >
                Find on Google Maps ↗
              </a>
            )}
            {restaurant.qualityFlags.includes("Coordinates need review") && (
              <p className="mt-3 text-sm text-stone-500">
                The supplied map coordinates need checking. Confirm the address
                with the restaurant.
              </p>
            )}
          </section>
        </div>
        <aside className="space-y-6">
          <section className="rounded-2xl border border-[#d0e3f7] p-6">
            <h2 className="mb-5 text-2xl font-bold">Plan your visit</h2>
            <dl className="space-y-5">
              {[
                ["Listed opening days", restaurant.openingDays],
                ["Listed opening hours", restaurant.openingHours],
                ["Kitchen closes", fields["Kitchen closing time"]],
                ["Listed price range", restaurant.priceRange],
                ["Venue type", restaurant.venueType],
                ["Phone", restaurant.phone],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                    {label}
                  </dt>
                  <dd className="mt-1 whitespace-pre-line break-words">
                    {value || "Not supplied"}
                  </dd>
                </div>
              ))}
            </dl>
            {phones.map((p) => (
              <a
                key={p.number}
                href={`tel:${p.number}`}
                className="mt-4 block font-semibold text-[#004c9e] underline"
              >
                Call {p.label}
              </a>
            ))}
            <p className="mt-5 border-t pt-4 text-xs leading-relaxed text-stone-500">
              Hours and prices come from the catalogue and may change. A
              catalogue entry does not confirm a table reservation or inclusion
              in a tour.
            </p>
          </section>
          <section className="rounded-2xl bg-[#fff0df] p-6">
            <h2 className="text-xl font-bold">Explore Bangkok by TukTuk</h2>
            <p className="my-3 text-sm leading-relaxed">
              Looking for a guided food experience? Explore our tours and ask
              the team about your preferred stops.
            </p>
            <Link
              href="/experiences?category=shell-shuan-shim"
              className="inline-block rounded-full bg-[#ff8600] px-5 py-3 font-semibold"
            >
              Browse food tours →
            </Link>
          </section>
        </aside>
      </div>
      <details className="mt-10 rounded-2xl border border-stone-200 p-5">
        <summary className="cursor-pointer font-semibold text-[#004c9e]">
          Full catalogue information
        </summary>
        <p className="my-4 text-sm text-stone-500">
          Original field labels and values are preserved below. Unexplained
          flags and scores are source metadata, not customer ratings.
        </p>
        <dl className="divide-y divide-stone-100">
          {Object.entries(fields).map(([label, value]) => (
            <div
              key={label}
              className="grid gap-1 py-3 sm:grid-cols-[220px_1fr]"
            >
              <dt className="text-sm font-semibold text-stone-500">{label}</dt>
              <dd className="min-w-0 whitespace-pre-line break-words text-sm [overflow-wrap:anywhere]">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </details>
    </main>
  );
}
