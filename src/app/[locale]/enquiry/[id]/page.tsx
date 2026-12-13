import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { siteConfig } from "@/config/site";
export const metadata = {
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};
export default async function Receipt({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const row = await prisma.enquiry.findUnique({
    where: { id: (await params).id },
  });
  if (!row) notFound();
  return (
    <main className="mx-auto max-w-2xl px-5 pt-32 pb-48">
      <h1 className="text-4xl font-bold">Enquiry received</h1>
      <p className="my-5 font-bold text-blue-800">
        {row.reference} ·{" "}
        {row.status === "New" ? "Awaiting confirmation" : row.status}
      </p>
      <dl className="mb-6 rounded-2xl bg-blue-50 p-6">
        {Object.entries(row.details as Record<string, string>)
          .filter(([k]) => !["url", "token"].includes(k))
          .map(([key, value]) => (
            <div
              className="grid grid-cols-[30%_1fr] gap-3 border-b border-blue-100 py-2"
              key={key}
            >
              <dt className="capitalize">{key}</dt>
              <dd className="break-words">{String(value) || "—"}</dd>
            </div>
          ))}
      </dl>
      <p>
        Our team confirms your pickup time and sends a payment link valid for 24
        hours.
      </p>
      <a className="underline" href={siteConfig.whatsappUrl}>
        WhatsApp support
      </a>
    </main>
  );
}
