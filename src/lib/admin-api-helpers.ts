import { NextResponse } from "next/server";
import type { ZodError } from "zod";

export function badRequest(message: string, details?: unknown) {
  return NextResponse.json(
    { success: false, error: { code: "VALIDATION_ERROR", message, details } },
    { status: 400 },
  );
}

export function zodErrorResponse(err: ZodError) {
  return badRequest(err.issues[0]?.message ?? "Validation failed", err.issues);
}

export function notFoundResponse(entity = "Record") {
  return NextResponse.json(
    { success: false, error: { code: "NOT_FOUND", message: `${entity} not found.` } },
    { status: 404 },
  );
}
