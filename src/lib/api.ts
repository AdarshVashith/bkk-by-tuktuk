import { ZodError } from "zod";
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}
export function success(data: unknown, status = 200) {
  return Response.json(
    { success: true, data },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}
export function failure(error: unknown) {
  const known = error instanceof ApiError;
  const validation = error instanceof ZodError || error instanceof SyntaxError;
  if (!known && !validation)
    console.error(
      "Request failed",
      error instanceof Error ? error.name : "Unknown error",
    );
  return Response.json(
    {
      success: false,
      error: {
        code: known
          ? error.code
          : validation
            ? "VALIDATION_ERROR"
            : "SERVICE_UNAVAILABLE",
        message: known
          ? error.message
          : validation
            ? "Please check the submitted fields."
            : "Booking service is temporarily unavailable. Please try again.",
        ...(error instanceof ZodError
          ? { fields: error.flatten().fieldErrors }
          : {}),
      },
    },
    {
      status: known ? error.status : validation ? 400 : 503,
      headers: { "Cache-Control": "no-store" },
    },
  );
}
