import { cookies } from "next/headers";
import { bookingCookie } from "@/lib/bookings";
import { verifySchema, verifyRazorpayPayment } from "@/lib/razorpay";
import { paymentRequestBody } from "@/lib/payment-request";
import { success, failure } from "@/lib/api";
export async function POST(request: Request) {
  try {
    const input = verifySchema.parse(await paymentRequestBody(request));
    return success(
      await verifyRazorpayPayment(
        input,
        (await cookies()).get(bookingCookie(input.bookingId))?.value,
      ),
    );
  } catch (error) {
    return failure(error);
  }
}
