"use client";

import { useEffect, useState } from "react";
import { Badge, Card, Heading, Text } from "@/components/astryx";
import { formatThb } from "@/lib/utils";
import { adminApi, statusBadgeVariant } from "../types";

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

export function AdminDashboardOverview() {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi<DashboardPayload>("/api/admin/dashboard")
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load"));
  }, []);

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        {error}
      </div>
    );
  }
  if (!data) {
    return <Text color="secondary">Loading dashboard metrics…</Text>;
  }

  const m = data.metrics;
  const statCards = [
    {
      label: "Experiences",
      value: `${m.publishedExperiencesCount} / ${m.experiencesCount}`,
      hint: "Published / Total",
    },
    {
      label: "Signature Services",
      value: String(m.servicesCount),
      hint: "Active service cards",
    },
    {
      label: "Shell Shuan Shim",
      value: m.restaurantsCount.toLocaleString("en-US"),
      hint: "Catalogue restaurants",
    },
    {
      label: "Banners & Reviews",
      value: `${m.bannersCount} / ${m.reviewsCount}`,
      hint: `${m.pendingReviewsCount} pending review(s)`,
    },
    {
      label: "Total Bookings",
      value: String(m.bookingsCount),
      hint: `${formatThb(m.totalRevenueThb)} booked`,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <Heading level={1} weight="bold" className="!text-2xl">
          Dashboard Overview
        </Heading>
        <Text size="sm" color="secondary">
          Live snapshot across Website CMS, Catalogue, Reviews, and Bookings.
        </Text>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {statCards.map((s) => (
          <Card key={s.label} padding={4} variant="default" elevation="low">
            <div className="flex flex-col gap-1">
              <Text size="xsm" color="secondary">
                {s.label}
              </Text>
              <Text weight="bold" size="2xl">
                {s.value}
              </Text>
              <Text size="xsm" color="secondary">
                {s.hint}
              </Text>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card padding={5} variant="default" elevation="low">
          <div className="space-y-4">
            <Heading level={2} weight="semibold" className="!text-lg">
              Recent Bookings
            </Heading>
            {data.recentBookings.length === 0 ? (
              <Text size="sm" color="secondary">
                No bookings recorded yet.
              </Text>
            ) : (
              <div className="divide-y divide-stone-200">
                {data.recentBookings.map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-stone-900">
                        {b.reference} · {b.customer.fullName}
                      </p>
                      <p className="text-xs text-stone-500">
                        {b.experience.title} · {b.guests} guests
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">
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
            <div className="divide-y divide-stone-200">
              {data.recentLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start justify-between gap-3 py-2.5 text-sm"
                >
                  <div>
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
          </div>
        </Card>
      </div>
    </div>
  );
}
