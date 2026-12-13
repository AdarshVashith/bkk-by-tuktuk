import { Link } from "@/i18n/navigation";
export function CatalogueBanner() {
  return (
    <aside className="flex flex-col justify-between gap-5 rounded-3xl bg-[#004c9e] p-6 text-white sm:flex-row sm:items-center sm:p-8">
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-widest text-[#ffba70]">
          Shell Shuan Shim · Restaurant catalogue
        </p>
        <h2 className="text-[#ff8600]! text-2xl font-bold">
          Find your next favourite Thai kitchen.
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/85">
          Explore restaurant names, signature dishes, listed hours and locations
          from our Shell Shuan Shim catalogue.
        </p>
      </div>
      <Link
        href="/shell-shuan-shim?province=Bangkok"
        className="shrink-0 rounded-full bg-[#ff8600] px-6 py-3 text-center font-semibold text-[#112c4a]"
      >
        Explore the food guide →
      </Link>
    </aside>
  );
}
