export function BangkokRouteMapSvg() {
  return (
    <svg
      viewBox="0 0 520 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Illustrated map of Bangkok Old Town, Chao Phraya River, and TukTuk route"
      className="h-auto w-full select-none"
    >
      {/* Subtle Old Town street grid lines */}
      <g stroke="#9A3412" strokeOpacity="0.14" strokeWidth="1.5">
        <path d="M210 55 L465 95" />
        <path d="M225 135 L470 170" />
        <path d="M240 220 L460 250" />
        <path d="M260 300 L445 325" />
        <path d="M265 40 L235 350" />
        <path d="M350 45 L320 355" />
        <path d="M430 65 L400 355" />
      </g>

      {/* Chao Phraya River winding through Bangkok */}
      <path
        d="M175 18 C195 85, 130 135, 145 205 C160 275, 225 305, 185 388"
        stroke="#4E7A88"
        strokeOpacity="0.45"
        strokeWidth="36"
        strokeLinecap="round"
      />
      <path
        d="M175 18 C195 85, 130 135, 145 205 C160 275, 225 305, 185 388"
        stroke="#4E7A88"
        strokeOpacity="0.75"
        strokeWidth="2"
        strokeDasharray="8 8"
        strokeLinecap="round"
      />

      {/* Curated TukTuk Route Loop */}
      <path
        d="M108 168 C135 128, 195 112, 232 134 C272 156, 265 210, 296 236 C332 266, 396 254, 418 214 C442 170, 385 104, 312 108 C258 110, 240 132, 232 134"
        stroke="#9A3412"
        strokeWidth="3"
        strokeDasharray="7 6"
        strokeLinecap="round"
      />

      {/* River label */}
      <text
        x="114"
        y="348"
        fill="#3F4E5A"
        fontSize="11"
        fontWeight="600"
        letterSpacing="1.8"
      >
        CHAO PHRAYA RIVER
      </text>

      {/* Landmark Pins */}
      {/* 1. Wat Arun (West Bank) */}
      <g transform="translate(108 168)">
        <circle r="13" fill="#4E5A3E" fillOpacity="0.18" />
        <circle r="6" fill="#4E5A3E" stroke="#F9EBD2" strokeWidth="2.5" />
        <text
          x="-46"
          y="-16"
          fill="#1C1917"
          fontSize="12"
          fontWeight="700"
        >
          Wat Arun
        </text>
      </g>

      {/* 2. Grand Palace & Wat Pho */}
      <g transform="translate(232 134)">
        <circle r="15" fill="#9A3412" fillOpacity="0.18" />
        <circle r="7" fill="#9A3412" stroke="#F9EBD2" strokeWidth="2.5" />
        <text
          x="-12"
          y="-20"
          fill="#9A3412"
          fontSize="12.5"
          fontWeight="700"
        >
          Grand Palace &amp; Wat Pho
        </text>
      </g>

      {/* 3. Pak Khlong Talat (Flower Market) */}
      <g transform="translate(296 236)">
        <circle r="13" fill="#3F4E5A" fillOpacity="0.18" />
        <circle r="6" fill="#3F4E5A" stroke="#F9EBD2" strokeWidth="2.5" />
        <text
          x="-46"
          y="24"
          fill="#1C1917"
          fontSize="11.5"
          fontWeight="700"
        >
          Flower Market
        </text>
      </g>

      {/* 4. Yaowarat (Chinatown) */}
      <g transform="translate(418 214)">
        <circle r="14" fill="#8E5246" fillOpacity="0.2" />
        <circle r="6.5" fill="#8E5246" stroke="#F9EBD2" strokeWidth="2.5" />
        <text
          x="-32"
          y="25"
          fill="#1C1917"
          fontSize="12"
          fontWeight="700"
        >
          Yaowarat Chinatown
        </text>
      </g>

      {/* 5. Banthat Thong / Old Town Food */}
      <g transform="translate(362 114)">
        <circle r="13" fill="#9A744B" fillOpacity="0.2" />
        <circle r="6" fill="#9A744B" stroke="#F9EBD2" strokeWidth="2.5" />
        <text
          x="-28"
          y="-16"
          fill="#1C1917"
          fontSize="11.5"
          fontWeight="700"
        >
          Old Town Kitchens
        </text>
      </g>

      {/* Minimalist Compass Rose */}
      <g transform="translate(64 62)" stroke="#9A3412" strokeOpacity="0.65">
        <circle cx="0" cy="0" r="20" strokeWidth="1.2" strokeDasharray="3 3" />
        <path d="M0 -15 L3 -3 L15 0 L3 3 L0 15 L-3 3 L-15 0 L-3 -3 Z" fill="#9A3412" fillOpacity="0.2" strokeWidth="1.2" />
        <text
          x="-4"
          y="-24"
          fill="#9A3412"
          stroke="none"
          fontSize="10"
          fontWeight="700"
        >
          N
        </text>
      </g>
    </svg>
  );
}
