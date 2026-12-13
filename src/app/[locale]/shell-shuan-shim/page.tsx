import { Link } from "@/i18n/navigation";
import {
  listRestaurants,
  restaurantFacets,
  restaurantQuerySchema,
} from "@/lib/restaurants";
import { RestaurantCard } from "@/features/restaurants/components/RestaurantCard";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Shell Shuan Shim Restaurant Catalogue | BKK by TukTuk",
  description:
    "Discover Thai restaurants, recommended dishes, listed opening hours and locations in our Shell Shuan Shim catalogue.",
};
export default async function RestaurantCatalogue({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const parsed = restaurantQuerySchema.safeParse(params);
  const query = parsed.success ? parsed.data : restaurantQuerySchema.parse({});
  const [results, facets] = await Promise.all([
    listRestaurants(query),
    restaurantFacets(),
  ]);
  function pageHref(page: number) {
    const p = new URLSearchParams();
    for (const key of ["q", "province", "cuisine"] as const)
      if (query[key]) p.set(key, query[key]);
    p.set("page", String(page));
    return `/shell-shuan-shim?${p}`;
  }
  return (
    <main className="pb-36 pt-28 text-[#112c4a]">
      <section className="mx-auto max-w-7xl px-5 sm:px-8">
        <Link
          href="/experiences?category=shell-shuan-shim"
          className="text-sm font-semibold text-[#004c9e]"
        >
          ← Food tours
        </Link>
        <div className="my-7 grid gap-8 rounded-[2rem] bg-[#004c9e] p-7 sm:p-10 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#ffba70]">
              Shell Shuan Shim · The food guide
            </p>
            <h1 className="max-w-3xl text-[#ff8600]! text-4xl font-bold leading-tight sm:text-5xl">
              A good meal.
              <br />A great story.
            </h1>
            <p className="mt-5 max-w-2xl leading-relaxed text-white/85">
              Discover the kitchens, dishes and neighbourhood flavours in our
              Shell Shuan Shim restaurant catalogue. Start in Bangkok, or
              explore across Thailand.
            </p>
          </div>
          <dl className="flex gap-8 text-white lg:flex-col lg:gap-5">
            <div>
              <dt className="text-sm text-white/70">Catalogue entries</dt>
              <dd className="text-4xl font-bold text-[#ffba70]">
                {facets.total.toLocaleString("en")}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-white/70">Bangkok entries</dt>
              <dd className="text-3xl font-bold">
                {facets.bangkok.toLocaleString("en")}
              </dd>
            </div>
          </dl>
        </div>
        <form
          className="grid gap-4 rounded-2xl border border-[#d0e3f7] bg-[#eef5fc] p-5 md:grid-cols-[2fr_1fr_1fr_auto] md:items-end"
          aria-label="Filter restaurants"
        >
          <label className="text-sm font-semibold">
            Search restaurants or dishes
            <input
              type="search"
              name="q"
              defaultValue={query.q}
              maxLength={120}
              placeholder="Try noodles, roast duck, or a Thai name"
              className="booking-input"
            />
          </label>
          <label className="text-sm font-semibold">
            Province
            <select
              name="province"
              aria-label="Province"
              defaultValue={query.province}
              className="booking-input"
            >
              <option value="">All provinces</option>
              {facets.provinces.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.name} ({p.count})
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold">
            Cuisine
            <select
              name="cuisine"
              aria-label="Cuisine"
              defaultValue={query.cuisine}
              className="booking-input"
            >
              <option value="">All cuisines</option>
              {facets.cuisines.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            className="rounded-xl bg-[#ff8600] px-7 py-3.5 font-bold"
          >
            Search
          </button>
        </form>
        {!parsed.success && (
          <p role="alert" className="mt-3 text-sm text-red-700">
            Some filters were invalid and have been reset. Please try again.
          </p>
        )}
        <div className="my-6 flex flex-wrap items-center justify-between gap-3">
          <p role="status" className="text-sm text-stone-600">
            {results.total.toLocaleString("en")} restaurants
            {query.province
              ? ` · ${query.province === "unspecified" ? "Province not supplied" : query.province}`
              : ""}{" "}
            · Page {results.page} of {results.pageCount}
          </p>
          <div className="flex gap-4 text-sm font-semibold text-[#004c9e]">
            <Link href="/shell-shuan-shim?province=Bangkok">Bangkok only</Link>
            <Link href="/shell-shuan-shim">Clear filters</Link>
          </div>
        </div>
        <p className="mb-6 text-xs leading-relaxed text-stone-500">
          Restaurant information is reproduced from the supplied catalogue.
          Hours and price ranges are listings, not live availability. Please
          confirm with the restaurant before visiting.
        </p>
        {results.restaurants.length ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {results.restaurants.map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-[#fff0df] p-10 text-center">
            <h2 className="text-2xl font-bold">No restaurants found</h2>
            <p className="my-3">Try another dish, name or province.</p>
            <Link href="/shell-shuan-shim" className="font-semibold underline">
              Reset filters
            </Link>
          </div>
        )}
        {results.pageCount > 1 && (
          <nav
            aria-label="Catalogue pages"
            className="mt-9 flex items-center justify-center gap-6"
          >
            {results.page > 1 && (
              <Link
                href={pageHref(results.page - 1)}
                className="rounded-full border border-[#004c9e] px-5 py-2 font-semibold text-[#004c9e]"
              >
                ← Previous
              </Link>
            )}
            <span className="text-sm">
              {results.page} / {results.pageCount}
            </span>
            {results.page < results.pageCount && (
              <Link
                href={pageHref(results.page + 1)}
                className="rounded-full bg-[#004c9e] px-5 py-2 font-semibold text-white"
              >
                Next →
              </Link>
            )}
          </nav>
        )}
      </section>
    </main>
  );
}
