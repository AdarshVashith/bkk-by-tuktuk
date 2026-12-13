import { cookies } from "next/headers";
import { z } from "zod";
import { bookingCookie, getBooking } from "@/lib/bookings";
import { success, failure, ApiError } from "@/lib/api";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const id = z.uuid().parse((await params).id);
    const booking = await getBooking(
      id,
      (await cookies()).get(bookingCookie(id))?.value,
    );
    if (!booking)
      throw new ApiError(
        404,
        "NOT_FOUND",
        "Booking not found or access has expired.",
      );
    return success(booking);
  } catch (e) {
    return failure(e);
  }
}
