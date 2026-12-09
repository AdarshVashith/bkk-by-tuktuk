export function BangkokRouteMapSvg() {
  return (
    <svg
      viewBox="0 0 580 540"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Geographic outline map of Greater Bangkok showing the Chao Phraya River and key tour districts"
      className="h-auto min-h-[360px] w-full select-none md:min-h-[460px]"
    >
      {/* Greater Bangkok (Krung Thep Maha Nakhon) Geographic City Boundary */}
      <path
        d="M178 48 L228 36 L278 44 L344 52 L426 42 L488 78 L536 124 L548 188 L522 246 L484 274 L436 278 L412 318 L372 328 L334 316 L306 338 L298 378 L278 398 L254 388 L238 418 L224 468 L194 504 L152 496 L128 456 L104 414 L64 384 L48 336 L68 286 L54 236 L76 184 L112 146 L138 96 Z"
        fill="#9A3412"
        fillOpacity="0.06"
        stroke="#9A3412"
        strokeOpacity="0.55"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Subtle Inner District Division Lines */}
      <g stroke="#9A3412" strokeOpacity="0.16" strokeWidth="1.2" strokeDasharray="4 4">
        <path d="M138 96 L284 148 L488 78" />
        <path d="M76 184 L236 226 L484 274" />
        <path d="M68 286 L236 292 L372 328" />
        <path d="M278 44 L256 224 L268 388" />
        <path d="M366 50 L348 242 L334 316" />
      </g>

      {/* Iconic Chao Phraya River S-Curve (North to Gulf of Thailand) */}
      <path
        d="M214 26 C228 84, 198 134, 212 184 C228 232, 184 252, 204 294 C224 334, 274 344, 258 396 C246 436, 224 468, 210 518"
        stroke="#4E7A88"
        strokeOpacity="0.45"
        strokeWidth="22"
        strokeLinecap="round"
      />
      <path
        d="M214 26 C228 84, 198 134, 212 184 C228 232, 184 252, 204 294 C224 334, 274 344, 258 396 C246 436, 224 468, 210 518"
        stroke="#3F6A78"
        strokeOpacity="0.8"
        strokeWidth="1.8"
        strokeDasharray="6 6"
        strokeLinecap="round"
      />

      {/* Curated TukTuk Tour Loop across Historic Core & Food Strip */}
      <path
        d="M174 248 C186 218, 220 206, 236 226 C252 246, 258 274, 286 276 C318 278, 336 244, 306 224 C276 204, 248 214, 236 226"
        stroke="#9A3412"
        strokeWidth="2.8"
        strokeDasharray="6 5"
        strokeLinecap="round"
      />

      {/* District / Region Watermark Labels */}
      <text
        x="408"
        y="156"
        fill="#9A3412"
        fillOpacity="0.45"
        fontSize="11"
        fontWeight="700"
        letterSpacing="1.6"
      >
        EAST BANGKOK
      </text>
      <text
        x="82"
        y="334"
        fill="#3F4E5A"
        fillOpacity="0.6"
        fontSize="11"
        fontWeight="700"
        letterSpacing="1.6"
      >
        THONBURI
      </text>
      <text
        x="232"
        y="468"
        fill="#3F6A78"
        fontSize="10.5"
        fontWeight="600"
        letterSpacing="1.4"
      >
        CHAO PHRAYA RIVER
      </text>

      {/* Key Bangkok Landmarks & Tour Zones */}
      {/* 1. Chatuchak (North) */}
      <g transform="translate(248 122)">
        <circle r="5" fill="#4E5A3E" stroke="#F9EBD2" strokeWidth="2" />
        <text x="10" y="4" fill="#1C1917" fontSize="11.5" fontWeight="600">
          Chatuchak
        </text>
      </g>

      {/* 2. Wat Arun (West Bank / Thonburi) */}
      <g transform="translate(174 248)">
        <circle r="12" fill="#4E5A3E" fillOpacity="0.2" />
        <circle r="6" fill="#4E5A3E" stroke="#F9EBD2" strokeWidth="2.5" />
        <text x="-68" y="4" fill="#1C1917" fontSize="12" fontWeight="700">
          Wat Arun
        </text>
      </g>

      {/* 3. Grand Palace & Old Town (Rattanakosin) */}
      <g transform="translate(236 226)">
        <circle r="14" fill="#9A3412" fillOpacity="0.2" />
        <circle r="6.5" fill="#9A3412" stroke="#F9EBD2" strokeWidth="2.5" />
        <text x="12" y="-10" fill="#9A3412" fontSize="12" fontWeight="700">
          Old Town &amp; Grand Palace
        </text>
      </g>

      {/* 4. Yaowarat Chinatown */}
      <g transform="translate(262 272)">
        <circle r="11" fill="#8E5246" fillOpacity="0.22" />
        <circle r="5.5" fill="#8E5246" stroke="#F9EBD2" strokeWidth="2" />
        <text x="-76" y="18" fill="#1C1917" fontSize="11.5" fontWeight="700">
          Yaowarat
        </text>
      </g>

      {/* 5. Siam & Sukhumvit */}
      <g transform="translate(332 232)">
        <circle r="11" fill="#9A744B" fillOpacity="0.22" />
        <circle r="5.5" fill="#9A744B" stroke="#F9EBD2" strokeWidth="2" />
        <text x="10" y="4" fill="#1C1917" fontSize="11.5" fontWeight="700">
          Siam &amp; Sukhumvit
        </text>
      </g>

      {/* 6. Silom & Sathorn */}
      <g transform="translate(286 292)">
        <circle r="11" fill="#3F4E5A" fillOpacity="0.22" />
        <circle r="5.5" fill="#3F4E5A" stroke="#F9EBD2" strokeWidth="2" />
        <text x="10" y="6" fill="#1C1917" fontSize="11.5" fontWeight="700">
          Silom &amp; Riverside
        </text>
      </g>

      {/* Compass Rose */}
      <g transform="translate(68 72)" stroke="#9A3412" strokeOpacity="0.7">
        <circle cx="0" cy="0" r="22" strokeWidth="1.2" strokeDasharray="3 3" />
        <path
          d="M0 -16 L3.5 -3.5 L16 0 L3.5 3.5 L0 16 L-3.5 3.5 L-16 0 L-3.5 -3.5 Z"
          fill="#9A3412"
          fillOpacity="0.2"
          strokeWidth="1.2"
        />
        <text
          x="-4"
          y="-26"
          fill="#9A3412"
          stroke="none"
          fontSize="10.5"
          fontWeight="700"
        >
          N
        </text>
      </g>
    </svg>
  );
}
