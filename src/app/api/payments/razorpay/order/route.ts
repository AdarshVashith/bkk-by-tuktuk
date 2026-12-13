import { cookies } from "next/headers";
import { z } from "zod";
import { bookingCookie } from "@/lib/bookings";
import { createRazorpayOrder } from "@/lib/razorpay";
import { paymentRequestBody } from "@/lib/payment-request";
import { success, failure } from "@/lib/api";
export async function POST(request: Request) {
  try {
    const { bookingId } = z
      .object({ bookingId: z.uuid() })
      .strict()
      .parse(await paymentRequestBody(request));
    return success(
      await createRazorpayOrder(
        bookingId,
        (await cookies()).get(bookingCookie(bookingId))?.value,
      ),
    );
  } catch (error) {
    return failure(error);
  }
}
