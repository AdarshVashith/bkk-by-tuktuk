import { getRestaurant } from "@/lib/restaurants";
import { success, failure, ApiError } from "@/lib/api";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const restaurant = await getRestaurant((await params).slug);
    if (!restaurant)
      throw new ApiError(404, "NOT_FOUND", "Restaurant not found.");
    return success(restaurant);
  } catch (error) {
    return failure(error);
  }
}
