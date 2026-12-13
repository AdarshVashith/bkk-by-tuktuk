import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { bookingCookie, getBooking } from "@/lib/bookings";
import { razorpayEnabled } from "@/lib/razorpay";
import { RazorpayButton } from "@/features/booking/components/RazorpayButton";
import { Link } from "@/i18n/navigation";
import { formatThb } from "@/lib/utils";
export const metadata = {
  title: "Complete payment | BKK by TukTuk",
  robots: { index: false, follow: false },
};
export default async function PaymentPage({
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
  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <div className="rounded-3xl border border-stone-200 p-7">
        <p className="text-sm text-[#004c9e]">4 / 5 · Secure payment</p>
        <h1 className="my-4 text-3xl font-bold">
          {paid ? "Payment received" : "Complete your booking"}
        </h1>
        <h2 className="text-xl font-semibold">{booking.experience.title}</h2>
        <p className="my-3">
          {booking.guests} guests · Reference {booking.reference}
        </p>
        <p className="text-2xl font-bold">
          {formatThb(booking.totalMinor / 100)} THB
        </p>
        {!paid &&
          (razorpayEnabled() ? (
            <RazorpayButton bookingId={bookingId} />
          ) : (
            <p className="my-5">
              Online payments are not available yet. Your reservation is saved;
              contact our team to arrange payment.
            </p>
          ))}
        <Link
          href={`/booking/confirmation/${bookingId}`}
          className="mt-5 inline-block underline"
        >
          View reservation details
        </Link>
      </div>
    </main>
  );
}
