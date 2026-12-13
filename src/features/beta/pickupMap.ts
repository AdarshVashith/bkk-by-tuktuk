function googleMapUrl(value: string) {
  const url = new URL(value);
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.port ||
    ![
      "google.com",
      "www.google.com",
      "maps.google.com",
      "www.google.co.th",
      "www.google.co.in",
    ].includes(url.hostname) ||
    (url.hostname !== "maps.google.com" &&
      !/^\/maps(?:\/|$)/.test(url.pathname))
  ) {
    throw Error("Invalid Google Maps link");
  }
  return url;
}

export function pickupMap(link?: string, fallback = "Bangkok, Thailand") {
  let query = fallback || "Bangkok, Thailand";
  let href =
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(query);
  if (link) {
    const url = googleMapUrl(link);
    const path = decodeURIComponent(url.pathname);
    // A place pin is more precise than the @ coordinates of the map viewport.
    const pin = path.match(/!3d(-?[\d.]+)!4d(-?[\d.]+)/);
    const place = path.match(/\/maps\/(?:place|search)\/([^/]+)/)?.[1];
    const center = path.match(/@(-?[\d.]+,-?[\d.]+)/)?.[1];
    const target = pin
      ? pin[1] + "," + pin[2]
      : url.searchParams.get("query") ||
        url.searchParams.get("q") ||
        url.searchParams.get("destination") ||
        url.searchParams.get("daddr") ||
        place?.replaceAll("+", " ") ||
        center ||
        url.searchParams.get("ll");
    if (!target?.trim()) throw Error("No location in link");
    query = target;
    href = url.href;
  }
  return {
    href,
    src:
      "https://www.google.com/maps?q=" +
      encodeURIComponent(query) +
      "&z=" +
      (link ? 16 : 11) +
      "&output=embed",
  };
}

export async function resolvePickupLink(value: string) {
  const url = new URL(value);
  if (
    url.origin === "https://maps.app.goo.gl" ||
    (url.origin === "https://goo.gl" && url.pathname.startsWith("/maps/"))
  ) {
    if (url.username || url.password) throw Error("Invalid short link");
    const response = await fetch(url, {
      redirect: "manual",
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    const location = response.headers.get("location");
    await response.body?.cancel();
    if (!location) throw Error("Short link did not resolve");
    return pickupMap(new URL(location, url).href).href;
  }
  return pickupMap(value).href;
}
