import { Link } from "@/i18n/navigation";
import type { RestaurantCardData } from "@/lib/restaurants";
export function RestaurantCard({
  restaurant,
}: {
  restaurant: RestaurantCardData;
}) {
  const dishes = restaurant.dishesEnglish.length
    ? restaurant.dishesEnglish
    : restaurant.dishesThai;
  return (
    <article className="flex h-full flex-col rounded-2xl border border-[#d0e3f7] bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="rounded-full bg-[#eef5fc] px-3 py-1.5 font-semibold text-[#004c9e]">
          {restaurant.province ?? "Province not supplied"}
        </span>
        {restaurant.awardYearBe && (
          <span className="text-stone-500">
            Listed award · {restaurant.awardYearBe} B.E.
          </span>
        )}
      </div>
      <h2 className="text-xl font-bold leading-snug">
        <Link
          href={`/shell-shuan-shim/${restaurant.slug}`}
          className="hover:underline"
        >
          {restaurant.nameEnglish}
        </Link>
      </h2>
      <p lang="th" className="mt-2 text-sm text-stone-600">
        {restaurant.nameThai}
      </p>
      {restaurant.branch && (
        <p className="mt-1 text-xs text-stone-500">
          Branch: {restaurant.branch}
        </p>
      )}
      <div className="my-5 flex-1">
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#004c9e]">
          Dishes to discover
        </p>
        <p className="text-sm leading-relaxed text-stone-700">
          {dishes.slice(0, 3).join(" · ") || "Recommended dishes not supplied."}
        </p>
        {dishes.length > 3 && (
          <p className="mt-2 text-xs text-stone-500">
            +{dishes.length - 3} more in the catalogue
          </p>
        )}
      </div>
      <div className="space-y-2 border-t border-stone-100 pt-4 text-sm">
        <p>
          <span className="text-stone-500">Listed price range: </span>
          {restaurant.priceRange ?? "Not supplied"}
        </p>
        {restaurant.openingHours && (
          <p className="text-stone-600">Hours: {restaurant.openingHours}</p>
        )}
        <Link
          href={`/shell-shuan-shim/${restaurant.slug}`}
          className="inline-block pt-2 font-semibold text-[#004c9e]"
        >
          Explore restaurant →
        </Link>
      </div>
    </article>
  );
}
