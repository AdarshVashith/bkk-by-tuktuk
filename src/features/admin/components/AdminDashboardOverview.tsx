"use client";

import { useEffect, useState } from "react";
import { Badge, Button, Card, Heading, Icon, Text } from "@/components/astryx";
import { formatThb } from "@/lib/utils";
import { adminApi, statusBadgeVariant, type AdminSectionKey } from "../types";

interface DashboardPayload {
  metrics: {
    experiencesCount: number;
    publishedExperiencesCount: number;
    servicesCount: number;
    restaurantsCount: number;
    bannersCount: number;
    reviewsCount: number;
    pendingReviewsCount: number;
    bookingsCount: number;
    totalRevenueThb: number;
  };
  recentBookings: Array<{
    id: string;
    reference: string;
    guests: number;
    totalMinor: number;
    status: string;
    createdAt: string;
    customer: { fullName: string; email: string };
    experience: { title: string };
  }>;
  recentLogs: Array<{
    id: string;
    action: string;
    entityType: string;
    summary: string;
    createdAt: string;
    adminUser: { name: string; role: string };
  }>;
}

export function AdminDashboardOverview({
  onNavigate,
}: {
  onNavigate?: (key: AdminSectionKey) => void;
}) {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi<DashboardPayload>("/api/admin/dashboard")
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load"));
  }, []);

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        {error}
      </div>
    );
  }
  if (!data) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-2xl border border-stone-200 bg-white"
          />
        ))}
      </div>
    );
  }

  const m = data.metrics;
  const statCards: Array<{
    label: string;
    value: string;
    hint: string;
    target: AdminSectionKey;
  }> = [
    {
      label: "Experiences",
      value: `${m.publishedExperiencesCount} / ${m.experiencesCount}`,
      hint: "Published / Total",
      target: "experiences-all",
    },
    {
      label: "Signature Services",
      value: String(m.servicesCount),
      hint: "Homepage service cards",
      target: "services",
    },
    {
      label: "Shell Shuan Shim",
      value: m.restaurantsCount.toLocaleString("en-US"),
      hint: "Catalogue restaurants",
      target: "restaurants-catalogue",
    },
    {
      label: "Banners & Reviews",
      value: `${m.bannersCount} / ${m.reviewsCount}`,
      hint: `${m.pendingReviewsCount} pending review(s)`,
      target: m.pendingReviewsCount > 0 ? "reviews-pending" : "cms-banners",
    },
    {
      label: "Total Bookings",
      value: String(m.bookingsCount),
      hint: `${formatThb(m.totalRevenueThb)} booked`,
      target: "bookings-all",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Heading level={1} weight="bold" className="!text-2xl !text-[#112c4a]">
            Dashboard Overview
          </Heading>
          <Text size="sm" color="secondary">
            Live snapshot across Website CMS, Catalogue, Reviews, and Bookings.
          </Text>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            label="Hero Carousel"
            size="sm"
            variant="secondary"
            onClick={() => onNavigate?.("hero-carousel")}
          />
          <Button
            label="Manage Experiences"
            size="sm"
            variant="secondary"
            onClick={() => onNavigate?.("experiences-all")}
          />
          <Button
            label="Tour Enquiries"
            size="sm"
            variant="primary"
            href="/admin/enquiries"
            endContent={<Icon icon="chevronRight" size="xsm" />}
          />
        </div>
      </div>

      {/* Clickable KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {statCards.map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={() => onNavigate?.(s.target)}
            className="text-start transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-[#004c9e]"
          >
            <Card padding={4} variant="default" elevation="low" height="100%">
              <div className="flex h-full flex-col justify-between gap-1.5">
                <div className="flex items-center justify-between">
                  <Text size="xsm" weight="semibold" color="secondary">
                    {s.label}
                  </Text>
                  <Icon icon="chevronRight" size="xsm" color="secondary" />
                </div>
                <Text weight="bold" size="2xl" className="!text-[#112c4a]">
                  {s.value}
                </Text>
                <Text size="xsm" color="secondary">
                  {s.hint}
                </Text>
              </div>
            </Card>
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card padding={5} variant="default" elevation="low">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Heading level={2} weight="semibold" className="!text-lg">
                Recent Bookings
              </Heading>
              <Button
                label="View all"
                size="sm"
                variant="ghost"
                onClick={() => onNavigate?.("bookings-all")}
              />
            </div>
            {data.recentBookings.length === 0 ? (
              <div className="rounded-xl border border-dashed border-stone-200 bg-stone-50/70 p-6 text-center text-sm text-stone-500">
                No bookings recorded yet.
              </div>
            ) : (
              <div className="divide-y divide-stone-100">
                {data.recentBookings.map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-stone-900">
                        {b.reference} · {b.customer.fullName}
                      </p>
                      <p className="truncate text-xs text-stone-500">
                        {b.experience.title} · {b.guests} guests
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="font-semibold tabular-nums">
                        {formatThb(b.totalMinor / 100)}
                      </span>
                      <Badge
                        label={b.status}
                        variant={statusBadgeVariant(b.status)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        <Card padding={5} variant="default" elevation="low">
          <div className="space-y-4">
            <Heading level={2} weight="semibold" className="!text-lg">
              Audit Log Activity
            </Heading>
            {data.recentLogs.length === 0 ? (
              <div className="rounded-xl border border-dashed border-stone-200 bg-stone-50/70 p-6 text-center text-sm text-stone-500">
                No admin activity recorded yet.
              </div>
            ) : (
              <div className="divide-y divide-stone-100">
                {data.recentLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-start justify-between gap-3 py-2.5 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-stone-900">{log.summary}</p>
                      <p className="text-xs text-stone-500">
                        {log.adminUser.name} ({log.adminUser.role}) ·{" "}
                        {new Date(log.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <Badge label={log.action} variant="neutral" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
