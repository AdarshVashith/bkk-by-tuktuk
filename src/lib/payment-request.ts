import { ApiError } from "./api";
export async function paymentRequestBody(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin)
    throw new ApiError(403, "FORBIDDEN", "Invalid request origin.");
  const raw = await request.text();
  if (raw.length > 10000)
    throw new ApiError(413, "TOO_LARGE", "Request is too large.");
  return JSON.parse(raw);
}
