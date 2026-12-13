import { cookies } from "next/headers";
import { bookingSchema } from "@/features/booking/schemas/booking";
import { bookingCookie, createBooking } from "@/lib/bookings";
import { success, failure, ApiError } from "@/lib/api";
export async function POST(request: Request) {
  try {
    const origin = request.headers.get("origin");
    if (origin && origin !== new URL(request.url).origin)
      throw new ApiError(403, "FORBIDDEN", "Invalid request origin.");
    const body = await request.text();
    if (body.length > 10000)
      throw new ApiError(413, "TOO_LARGE", "Request is too large.");
    const input = bookingSchema.parse(JSON.parse(body));
    const booking = await createBooking(input);
    (await cookies()).set(bookingCookie(booking.id), input.accessToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return success(booking, 201);
  } catch (e) {
    return failure(e);
  }
}
