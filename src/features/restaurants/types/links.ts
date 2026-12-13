export function restaurantMapLink(
  restaurant: {
    latitude: number | null;
    longitude: number | null;
    qualityFlags: string[];
    address: string | null;
    province: string | null;
    nameEnglish: string;
  },
  sourceFields: Record<string, string>,
) {
  if (!restaurant.qualityFlags.includes("Coordinates need review")) {
    const source = sourceFields["Google Maps coordinates or verification note"];
    if (source) {
      try {
        const url = new URL(source);
        if (
          url.protocol === "https:" &&
          [
            "maps.app.goo.gl",
            "maps.google.com",
            "www.google.com",
            "google.com",
            "share.google",
            "goo.gl",
          ].includes(url.hostname)
        )
          return url.href;
      } catch {
        /* Plain coordinates and notes are not URLs. */
      }
    }
    if (restaurant.latitude !== null && restaurant.longitude !== null)
      return `https://www.google.com/maps/search/?api=1&query=${restaurant.latitude},${restaurant.longitude}`;
  }
  if (restaurant.address && restaurant.province)
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${restaurant.nameEnglish} ${restaurant.address} ${restaurant.province} Thailand`)}`;
  return null;
}
