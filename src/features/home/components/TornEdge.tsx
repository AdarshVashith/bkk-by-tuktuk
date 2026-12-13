export function TornEdge({ className }: { className: string }) {
  return (
      <div
        aria-hidden="true"
        className={`${className} pointer-events-none absolute inset-x-0 -top-12 h-14 w-full overflow-hidden md:-top-16 md:h-20`}
      >
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="block h-full w-full fill-current"
        >
          <path d="M0,78 L36,64 L68,82 L108,52 L145,74 L192,38 L234,62 L278,44 L318,76 L362,56 L408,88 L448,66 L496,94 L542,72 L584,96 L628,68 L674,104 L718,84 L764,98 L812,64 L856,82 L904,48 L952,72 L996,42 L1046,66 L1094,34 L1144,58 L1192,30 L1242,56 L1288,36 L1338,60 L1388,38 L1440,54 L1440,120 L0,120 Z" />
        </svg>
      </div>
  );
}
