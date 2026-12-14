import type { AdminRole } from "@/generated/prisma/client";

export type PublicationStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export type AdminSectionKey =
  | "top-tours"
  | "hero-carousel"
  | "site-images"
  | "dashboard"
  | "cms-sections"
  | "cms-banners"
  | "cms-placements"
  | "cms-faqs"
  | "cms-navigation"
  | "cms-footer"
  | "experiences-all"
  | "experiences-day"
  | "experiences-night"
  | "experiences-food"
  | "experiences-michelin"
  | "services"
  | "restaurants-catalogue"
  | "restaurants-featured"
  | "media-images"
  | "reviews-all"
  | "reviews-pending"
  | "reviews-approved"
  | "reviews-featured"
  | "bookings-all"
  | "bookings-customers"
  | "bookings-payments"
  | "languages"
  | "users"
  | "settings";

export interface AdminUserInfo {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
}

export async function adminApi<T>(
  url: string,
  options?: RequestInit,
): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      ...(options?.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
      ...(options?.headers ?? {}),
    },
  });
  const text = await res.text();
  let json: {
    success?: boolean;
    data?: T;
    error?: { message?: string };
  } | null = null;
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }
  }
  if (res.status === 413) {
    throw new Error(
      "File is too large for the server (max 4 MB per upload). Please compress or resize the image and try again.",
    );
  }
  if (!res.ok || !json?.success) {
    throw new Error(
      json?.error?.message ??
        (text ? text.slice(0, 160) : `Request failed (HTTP ${res.status})`),
    );
  }
  return json.data as T;
}

export function statusBadgeVariant(
  status: string,
): "success" | "warning" | "neutral" | "error" {
  if (
    status === "PUBLISHED" ||
    status === "SUCCEEDED" ||
    status === "CONFIRMED"
  )
    return "success";
  if (
    status === "DRAFT" ||
    status === "PENDING" ||
    status === "PENDING_PAYMENT"
  )
    return "warning";
  if (status === "FAILED" || status === "CANCELLED") return "error";
  return "neutral";
}
