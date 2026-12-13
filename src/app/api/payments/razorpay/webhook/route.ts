import { processRazorpayWebhook } from "@/lib/razorpay";
import { success, failure, ApiError } from "@/lib/api";
export async function POST(request: Request) {
  try {
    const raw = await request.text();
    if (raw.length > 1000000)
      throw new ApiError(413, "TOO_LARGE", "Webhook is too large.");
    return success(
      await processRazorpayWebhook(
        raw,
        request.headers.get("x-razorpay-signature") ?? "",
      ),
    );
  } catch (error) {
    return failure(error);
  }
}
