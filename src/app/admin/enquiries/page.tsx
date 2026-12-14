import Link from "next/link";
import { deliver } from "@/features/beta/delivery";
import { getAdminSession, hasPermission } from "@/lib/admin-auth";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { adminSettings as settings, version } from "@/features/beta/server";
import { z } from "zod";
import { buildWhatsAppUrl } from "@/lib/constants";
async function staff(scope: string) {
  const user = await getAdminSession();
  if (!user || !hasPermission(user.role, scope)) redirect("/admin/login");
}
async function save(data: FormData) {
  "use server";
  await staff("settings");
  const config = await settings();
  const revision = version(config);
  if (data.get("revision") !== revision)
    throw Error("Settings changed. Refresh and try again.");
  const tour = config.tours.find((t) => t.slug === data.get("slug"));
  if (!tour) return;
  const number = (key: string, min = 0, max = 100000) =>
    z.coerce.number().int().min(min).max(max).parse(data.get(key));
  config.days = number("days", 1, 180);
  config.months = number("months", 1, 12);
  tour.price = number("price", 1);
  tour.capacity = number("capacity", 0, 100);
  tour.child = data.get("child") ? number("child") : null;
  tour.times = z
    .array(z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/))
    .min(1)
    .parse(String(data.get("times")).trim().split(/[, ]+/));
  tour.categories = z
    .array(
      z.enum(["day-tour", "night-tour", "shell-shuan-shim", "michelin-food"]),
    )
    .min(1)
    .parse(data.getAll("categories"));
  const date = data.get("date");
  if (date) {
    const time = String(data.get("time"));
    if (time && !tour.times.includes(time)) return;
    tour.exceptions[z.iso.date().parse(date) + (time ? " " + time : "")] =
      number("override", 0, 100);
  }
  const locale = z
    .enum(["en", "zh", "ja", "ko", "ar"])
    .parse(data.get("locale"));
  const key = tour.slug + "-" + locale;
  const lines = (key: string) =>
    z.string().trim().min(1).parse(data.get(key)).split(/\r?\n/);
  const content = {
    highlights: lines("highlights"),
    included: lines("included"),
    excluded: lines("excluded"),
    info: lines("info"),
    route: lines("route").map((line) =>
      z.array(z.string().trim().min(1)).length(3).parse(line.split("|")),
    ),
    title: String(data.get("title")),
    description: String(data.get("description")),
    overview: String(data.get("overview")),
  };
  if (locale === "en") Object.assign(tour, content);
  else config.translations[key] = { approved: data.has("approved"), content };
  const settingsData = JSON.parse(JSON.stringify(config));
  await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(772091)`;
    const latest = await tx.betaSettings.findUnique({ where: { id: 1 } });
    if (
      latest &&
      version(latest.settings as unknown as typeof config) !== revision
    )
      throw Error("Settings changed. Refresh and try again.");
    await tx.betaSettings.upsert({
      where: { id: 1 },
      create: { id: 1, settings: settingsData },
      update: { settings: settingsData },
    });
  });
  revalidatePath("/", "layout");
  revalidatePath("/admin/enquiries");
}
async function change(data: FormData) {
  "use server";
  await staff("bookings");
  const id = String(data.get("id"));
  const action = String(data.get("action"));
  await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${id},3))`;
    const row = await tx.enquiry.findUniqueOrThrow({ where: { id } });
    const info = row.details as Record<string, string>;
    const allowed =
      row.status === "New"
        ? ["Confirmed", "Declined"]
        : row.status === "Confirmed"
          ? ["Completed", "Cancelled", "Resend", "Paid"]
          : [];
    if (!allowed.includes(action)) return;
    if (
      action === "Cancelled" &&
      Date.parse(info.date + "T" + info.time + ":00+07:00") - Date.now() <
        36 * 3600000
    )
      return;
    if (action === "Confirmed" || action === "Resend") {
      if (row.payment === "Paid") return;
      const url = z.url({ protocol: /^https$/ }).parse(data.get("url"));
      const pickup = z.string().min(1).parse(data.get("pickup"));
      const final = z.string().min(1).parse(data.get("final"));
      const token = crypto.randomUUID();
      const expires = new Date(Date.now() + 86400000);
      const details = { ...info, pickupTime: pickup, final, token, url };
      await tx.enquiry.update({
        where: { id },
        data: { status: "Confirmed", payment: "Link sent", expires, details },
      });
      const message = [
        row.reference,
        "Confirmed",
        info.tour,
        info.date,
        pickup,
        info.pickup,
        "Total: " + final,
        "Pay within 24 hours: " +
          (process.env.SITE_URL || "http://localhost:3000") +
          "/api/link/" +
          token,
      ].join("\n");
      await tx.notice.createMany({
        data: ["Email", "WhatsApp"].map((channel) => ({
          channel,
          enquiry: id,
          message,
        })),
      });
    } else
      await tx.enquiry.update({
        where: { id },
        data: action === "Paid" ? { payment: "Paid" } : { status: action },
      });
  });
  await deliver(id);
  revalidatePath("/admin/enquiries");
}
export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  const user = await getAdminSession();
  if (!user) redirect("/admin/login");
  const config = await settings();
  const lang = (await searchParams).lang || "en";
  const rows = hasPermission(user.role, "bookings")
    ? await prisma.enquiry.findMany({ orderBy: { created: "desc" } })
    : [];
  const notices = hasPermission(user.role, "bookings")
    ? await prisma.notice.findMany()
    : [];
  return (
    <div className="min-h-screen bg-[#f6f8fb] text-stone-900">
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-3.5">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-sm font-semibold text-[#112c4a] transition-colors hover:bg-stone-50"
            >
              ← Back to Admin
            </Link>
            <h1 className="text-lg font-bold text-[#112c4a]">
              Tour Enquiries &amp; Schedule Settings
            </h1>
          </div>
          <Link
            href="/"
            target="_blank"
            className="text-sm font-medium text-[#004c9e] hover:underline"
          >
            Public Site ↗
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-5xl space-y-5 p-6 [&_button]:rounded-full [&_button]:bg-[#004c9e] [&_button]:px-4 [&_button]:py-2 [&_button]:text-sm [&_button]:font-semibold [&_button]:text-white [&_input]:rounded-xl [&_input]:border [&_input]:border-stone-300 [&_input]:bg-white [&_input]:px-3 [&_input]:py-2 [&_textarea]:w-full [&_textarea]:rounded-xl [&_textarea]:border [&_textarea]:border-stone-300 [&_textarea]:bg-white [&_textarea]:p-3 [&_summary]:cursor-pointer [&_summary]:font-semibold">
      {rows.map((r) => {
        const d = r.details as Record<string, string>;
        return (
          <details key={r.id} className="rounded-xl bg-white p-5">
            <summary>
              {r.reference} · {d.name} · {d.date} · {r.status} ·{" "}
              {r.payment === "Link sent" && r.expires && r.expires < new Date()
                ? "Expired"
                : r.payment}
            </summary>
            {Object.entries(d)
              .filter(([k]) => !["url", "token"].includes(k))
              .map(([k, v]) => (
                <p key={k}>
                  {k}: {v}
                </p>
              ))}
            {["New", "Confirmed"].includes(r.status) && (
              <form action={change} className="my-3 flex flex-wrap gap-2">
                <input type="hidden" name="id" value={r.id} />
                {r.payment !== "Paid" && (
                  <>
                    <input
                      name="pickup"
                      required
                      placeholder="Pickup time"
                      defaultValue={d.pickupTime}
                    />
                    <input
                      name="final"
                      required
                      placeholder="Final amount THB"
                      defaultValue={d.final}
                    />
                    <input
                      name="url"
                      type="url"
                      required
                      placeholder="HTTPS payment link"
                    />
                    <button
                      name="action"
                      value={r.status === "New" ? "Confirmed" : "Resend"}
                    >
                      {r.status === "New" ? "Confirm" : "Renew link"}
                    </button>
                  </>
                )}
                {(r.status === "New"
                  ? ["Declined"]
                  : ["Paid", "Completed", "Cancelled"]
                ).map((a) => (
                  <button key={a} formNoValidate name="action" value={a}>
                    {a}
                  </button>
                ))}
              </form>
            )}
            {notices
              .filter((n) => n.enquiry === r.id)
              .map((n) => (
                <details key={n.id}>
                  <summary>
                    {n.channel} · {n.sent ? "Sent" : "Queued"}
                  </summary>
                  <pre className="whitespace-pre-wrap">{n.message}</pre>
                  <a
                    className="underline"
                    href={
                      n.channel === "Email"
                        ? "mailto:" +
                          encodeURIComponent(d.email) +
                          "?body=" +
                          encodeURIComponent(n.message)
                        : buildWhatsAppUrl(n.message).replace(
                            /wa.me\/\d+/,
                            "wa.me/" + d.phone.slice(1),
                          )
                    }
                  >
                    Open draft
                  </a>
                </details>
              ))}
          </details>
        );
      })}
      {hasPermission(user.role, "settings") && (
        <>
          <h2>Tour settings</h2>
          {["en", "zh", "ko", "ja", "ar"].map((l) => (
            <a key={l} className="me-4 underline" href={"?lang=" + l}>
              {l}
            </a>
          ))}
          {config.tours.map((t) => {
            const translation = config.translations[t.slug + "-" + lang];
            const copy = lang === "en" ? t : translation?.content;
            return (
              <details key={t.slug}>
                <summary>{t.title}</summary>
                <form action={save} className="grid gap-3 bg-white p-4">
                  <input
                    type="hidden"
                    name="revision"
                    value={version(config)}
                  />
                  <input type="hidden" name="slug" value={t.slug} />
                  <input type="hidden" name="locale" value={lang} />
                  {(
                    [
                      "highlights",
                      "included",
                      "excluded",
                      "info",
                      "route",
                    ] as const
                  ).map((k) => (
                    <label key={k}>
                      {k}{" "}
                      {k === "route"
                        ? "(time | stop | description)"
                        : "(one per line)"}
                      <textarea
                        rows={5}
                        required
                        name={k}
                        defaultValue={copy?.[k]
                          ?.map((line) =>
                            Array.isArray(line) ? line.join(" | ") : line,
                          )
                          .join("\n")}
                      />
                    </label>
                  ))}
                  {["title", "description", "overview"].map((k) => (
                    <label key={k}>
                      {k}
                      <textarea
                        name={k}
                        required
                        defaultValue={copy?.[k as "title"]}
                      />
                    </label>
                  ))}
                  {lang !== "en" && (
                    <label>
                      <input
                        name="approved"
                        type="checkbox"
                        defaultChecked={translation?.approved}
                      />{" "}
                      Expert approved
                    </label>
                  )}
                  {[
                    "day-tour",
                    "night-tour",
                    "shell-shuan-shim",
                    "michelin-food",
                  ].map((k) => (
                    <label key={k}>
                      <input
                        type="checkbox"
                        name="categories"
                        value={k}
                        defaultChecked={t.categories.includes(k)}
                      />
                      {k}
                    </label>
                  ))}
                  {Object.entries({
                    price: t.price,
                    child: t.child ?? "",
                    capacity: t.capacity,
                    days: config.days,
                    months: config.months,
                    times: t.times.join(" "),
                  }).map(([k, v]) => (
                    <label key={k}>
                      {k} <input name={k} defaultValue={v} />
                    </label>
                  ))}
                  <label>
                    Override date <input type="date" name="date" />
                  </label>
                  <label>
                    Optional time <input type="time" name="time" />
                  </label>
                  <label>
                    Vehicles (0 blocks){" "}
                    <input type="number" name="override" defaultValue={0} />
                  </label>
                  <pre>{JSON.stringify(t.exceptions)}</pre>
                  <button>Save</button>
                </form>
              </details>
            );
          })}
        </>
      )}
      </main>
    </div>
  );
}
