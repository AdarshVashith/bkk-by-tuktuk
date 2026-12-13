import { razorpayEnabled } from "@/lib/razorpay";
import { RazorpayButton } from "@/features/booking/components/RazorpayButton";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getBooking, bookingCookie } from "@/lib/bookings";
import { formatThb } from "@/lib/utils";
import { siteConfig } from "@/config/site";
import { Link } from "@/i18n/navigation";
export const metadata = {
  title: "Your reservation | BKK by TukTuk",
  robots: { index: false, follow: false },
};
export default async function ConfirmationPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const { bookingId } = await params;
  const booking = await getBooking(
    bookingId,
    (await cookies()).get(bookingCookie(bookingId))?.value,
  );
  if (!booking) notFound();
  const paid = booking.payments.some((p) => p.status === "SUCCEEDED");
  const failed = !paid && booking.payments.some((p) => p.status === "FAILED");
  return (
    <main className="mx-auto max-w-3xl px-5 pb-16 pt-24 md:pt-28">
      <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-10">
        <p className="text-sm font-bold uppercase tracking-widest text-[#004c9e]">
          5 / 5 · Reservation details
        </p>
        <h1 className="mt-3 text-3xl font-bold">
          {paid
            ? "Your Bangkok adventure is confirmed"
            : "Your reservation has been saved"}
        </h1>
        <p
          className={`my-5 rounded-xl p-4 ${failed ? "bg-red-50" : "bg-amber-50"}`}
        >
          {paid
            ? "Payment received. We look forward to welcoming you."
            : failed
              ? "Payment failed. Contact our team to retry payment and confirm your tour."
              : "Payment pending — your payment has not been confirmed yet. Refresh your booking status if you have already paid."}
        </p>
        {!paid && razorpayEnabled() && <RazorpayButton bookingId={bookingId} />}
        <dl className="grid gap-5 sm:grid-cols-2">
          {[
            ["Booking reference", booking.reference],
            ["Experience", booking.experience.title],
            [
              "Date & time",
              new Intl.DateTimeFormat("en-GB", {
                timeZone: "Asia/Bangkok",
                dateStyle: "full",
                timeStyle: "short",
              }).format(booking.availability.startsAt) + " (Bangkok UTC+7)",
            ],
            ["Guests", booking.guests],
            ["Total amount", formatThb(booking.totalMinor / 100)],
            [
              "Payment status",
              paid ? "Succeeded" : failed ? "Failed" : "Pending",
            ],
            ["Full name", booking.customer.fullName],
            ["Email", booking.customer.email],
            ["Phone", booking.customer.phone],
            ["Special requests", booking.specialRequests || "None"],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-stone-500">{label}</dt>
              <dd className="mt-1 break-words font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-8 border-t pt-6">
          <h2 className="text-lg font-semibold">Need a hand?</h2>
          <p className="mt-2">
            Quote your booking reference when you contact us.
          </p>
          <a
            className="mt-2 block text-[#004c9e] underline"
            href={`mailto:${siteConfig.email}`}
          >
            {siteConfig.email}
          </a>
          <a
            className="mt-2 block text-[#004c9e] underline"
            href={siteConfig.whatsappUrl}
          >
            Chat with our team on WhatsApp
          </a>
          <p className="mt-4 text-xs text-stone-500">
            Keep this browser to view your private booking details. Access
            expires after 30 days.
          </p>
        </div>
        <Link href="/experiences" className="mt-6 inline-block underline">
          Explore more experiences
        </Link>
      </div>
    </main>
  );
}
