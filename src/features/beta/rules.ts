import tours from "./tours.json";
export type Tour = (typeof tours)[number] & {
  published?: boolean;
  gallery?: string[];
  faqs?: string[][];
  scheduleNote?: string;
  mapQuery?: string;
  mapUrl?: string;
  seoTitle?: string;
  seoDescription?: string;
  child: number | null;
  capacity: number;
  exceptions: Record<string, number>;
};
export type Settings = {
  topTours?: string[];
  heroExtras?: string[];
  images?: import("./content").SiteImages;
  days: number;
  months: number;
  tours: Tour[];
  translations: Record<string, { approved: boolean; content: Partial<Tour> }>;
};
export const defaults: Settings = {
  days: 7,
  months: 3,
  tours: tours.map((t) => ({ ...t, child: null, capacity: 2, exceptions: {} })),
  translations: {},
};
export function bounds(days: number, months: number) {
  const today = new Date(
    new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok" }).format(
      new Date(),
    ) + "T00:00:00Z",
  );
  const end = new Date(today);
  end.setUTCMonth(end.getUTCMonth() + months, 1);
  end.setUTCDate(
    Math.min(
      today.getUTCDate(),
      new Date(
        Date.UTC(end.getUTCFullYear(), end.getUTCMonth() + 1, 0),
      ).getUTCDate(),
    ),
  );
  today.setUTCDate(today.getUTCDate() + days);
  return [today, end].map((d) => d.toISOString().slice(0, 10));
}
export function quote(t: Tour, a: number, c: number, i: number) {
  return {
    vehicles: Math.ceil(Math.max(a, c + i) / 2),
    amount: (a + Math.max(0, 2 - a - c)) * t.price + c * (t.child ?? 0),
    pending: Boolean(c && t.child === null),
  };
}
export function capacity(t: Tour, date: string, time: string) {
  return t.exceptions[date + " " + time] ?? t.exceptions[date] ?? t.capacity;
}
