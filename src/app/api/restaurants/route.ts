import { restaurantQuerySchema, listRestaurants } from "@/lib/restaurants";
import { success, failure } from "@/lib/api";
export async function GET(request: Request) {
  try {
    const query = restaurantQuerySchema
      .strict()
      .parse(Object.fromEntries(new URL(request.url).searchParams));
    return success(await listRestaurants(query));
  } catch (error) {
    return failure(error);
  }
}
