"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Badge,
  Button,
  Card,
  Drawer,
  Heading,
  Selector,
  Text,
  TextInput,
} from "@/components/astryx";
import type { AdminRole } from "@/generated/prisma/client";
import { formatThb } from "@/lib/utils";
import { adminApi, statusBadgeVariant } from "../types";

type BookingRow = {
  id: string;
  reference: string;
  guests: number;
  totalMinor: number;
  status: string;
  createdAt: string;
  customer: { fullName: string; email: string; phone: string };
  experience: { title: string };
  availability: { startsAt: string };
  payments: Array<{ id: string; status: string; provider: string | null }>;
};

type CustomerRow = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  _count: { bookings: number };
};

type PaymentRow = {
  id: string;
  amountMinor: number;
  status: string;
  provider: string | null;
  transactionReference: string | null;
  createdAt: string;
  booking: { reference: string; customer: { fullName: string; email: string } };
};

export function AdminBookingsModule({
  tab = "bookings",
}: {
  tab?: "bookings" | "customers" | "payments";
}) {
  const [data, setData] = useState<{
    bookings: BookingRow[];
    customers: CustomerRow[];
    payments: PaymentRow[];
  } | null>(null);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("ALL");

  const load = useCallback(() => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (status !== "ALL") params.set("status", status);
    return adminApi<{
      bookings: BookingRow[];
      customers: CustomerRow[];
      payments: PaymentRow[];
    }>(`/api/admin/bookings?${params}`)
      .then(setData)
      .catch(() => {});
  }, [q, status]);

  useEffect(() => {
    load();
  }, [load]);

  if (!data) return <Text color="secondary">Loading records…</Text>;

  return (
    <div className="space-y-6">
      <div>
        <Heading level={1} weight="bold" className="!text-2xl">
          {tab === "customers"
            ? "Customers"
            : tab === "payments"
              ? "Payments"
              : "All Bookings"}
        </Heading>
        <Text size="sm" color="secondary">
          Manage reservations, customer contact details, and payment records.
        </Text>
      </div>

      {tab === "bookings" && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <TextInput
              label="Search"
              isLabelHidden
              placeholder="Search reference, guest name, or email…"
              value={q}
              onChange={setQ}
            />
            <Selector
              label="Status"
              isLabelHidden
              value={status}
              onChange={(v) => setStatus(v ?? "ALL")}
              options={[
                { value: "ALL", label: "All Statuses" },
                { value: "PENDING_PAYMENT", label: "Pending Payment" },
                { value: "CONFIRMED", label: "Confirmed" },
                { value: "COMPLETED", label: "Completed" },
                { value: "CANCELLED", label: "Cancelled" },
              ]}
            />
          </div>

          <div className="space-y-3">
            {data.bookings.map((b) => (
              <Card key={b.id} padding={4} variant="default" elevation="low">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge label={b.reference} variant="info" />
                      <Badge
                        label={b.status}
                        variant={statusBadgeVariant(b.status)}
                      />
                    </div>
                    <Heading level={3} weight="semibold" className="!text-base">
                      {b.experience.title} · {b.guests} guests
                    </Heading>
                    <Text size="xsm" color="secondary">
                      {b.customer.fullName} ({b.customer.email} · {b.customer.phone}) ·{" "}
                      {formatThb(b.totalMinor / 100)}
                    </Text>
                  </div>
                  <div className="w-44">
                    <Selector
                      label="Update status"
                      isLabelHidden
                      size="sm"
                      value={b.status}
                      onChange={async (next) => {
                        if (!next) return;
                        await adminApi("/api/admin/bookings", {
                          method: "PATCH",
                          body: JSON.stringify({ id: b.id, status: next }),
                        });
                        await load();
                      }}
                      options={[
                        { value: "PENDING_PAYMENT", label: "Pending Payment" },
                        { value: "CONFIRMED", label: "Confirmed" },
                        { value: "COMPLETED", label: "Completed" },
                        { value: "CANCELLED", label: "Cancelled" },
                      ]}
                    />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      {tab === "customers" && (
        <div className="grid gap-3 md:grid-cols-2">
          {data.customers.map((c) => (
            <Card key={c.id} padding={4} variant="default" elevation="low">
              <div className="flex items-center justify-between">
                <div>
                  <Heading level={3} weight="semibold" className="!text-base">
                    {c.fullName}
                  </Heading>
                  <Text size="sm" color="secondary">
                    {c.email} · {c.phone}
                  </Text>
                </div>
                <Badge label={`${c._count.bookings} booking(s)`} variant="info" />
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === "payments" && (
        <div className="space-y-3">
          {data.payments.map((p) => (
            <Card key={p.id} padding={4} variant="default" elevation="low">
              <div className="flex items-center justify-between">
                <div>
                  <Heading level={3} weight="semibold" className="!text-base">
                    {p.booking.reference} · {p.booking.customer.fullName}
                  </Heading>
                  <Text size="xsm" color="secondary">
                    {p.provider ?? "manual"} · {p.transactionReference ?? "Pending"}
                  </Text>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold">
                    {formatThb(p.amountMinor / 100)}
                  </span>
                  <Badge
                    label={p.status}
                    variant={statusBadgeVariant(p.status)}
                  />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminUsersModule() {
  const [users, setUsers] = useState<
    Array<{
      id: string;
      email: string;
      name: string;
      role: AdminRole;
      active: boolean;
    }>
  >([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "CONTENT_MANAGER" as AdminRole,
  });
  const [msg, setMsg] = useState("");

  const load = useCallback(() => {
    return adminApi<typeof users>("/api/admin/users")
      .then(setUsers)
      .catch((e) => setMsg(e.message));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Heading level={1} weight="bold" className="!text-2xl">
            Admin Users &amp; Roles
          </Heading>
          <Text size="sm" color="secondary">
            Role-based access control: Super Admin, Content Manager, Booking Manager, Reviewer.
          </Text>
        </div>
        <Button
          label="+ Add Admin User"
          variant="primary"
          onClick={() => setOpen(true)}
        />
      </div>

      {msg && (
        <div className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm">
          {msg}
        </div>
      )}

      <div className="space-y-3">
        {users.map((u) => (
          <Card key={u.id} padding={4} variant="default" elevation="low">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <Heading level={3} weight="semibold" className="!text-base">
                  {u.name}
                </Heading>
                <Text size="sm" color="secondary">
                  {u.email}
                </Text>
              </div>
              <div className="flex items-center gap-2">
                <Badge label={u.role} variant="info" />
                <Badge
                  label={u.active ? "Active" : "Disabled"}
                  variant={u.active ? "success" : "neutral"}
                />
                <Button
                  label={u.active ? "Disable" : "Enable"}
                  size="sm"
                  variant="secondary"
                  onClick={async () => {
                    await adminApi(`/api/admin/users/${u.id}`, {
                      method: "PATCH",
                      body: JSON.stringify({ active: !u.active }),
                    });
                    await load();
                  }}
                />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Drawer
        isOpen={open}
        onOpenChange={setOpen}
        label="Add Admin User"
        side="end"
        width={440}
        padding={4}
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await adminApi("/api/admin/users", {
              method: "POST",
              body: JSON.stringify(form),
            });
            setOpen(false);
            await load();
          }}
          className="space-y-4"
        >
          <Heading level={2} weight="bold" className="!text-xl">
            Create Admin User
          </Heading>
          <TextInput
            label="Full Name"
            size="md"
            width="100%"
            isRequired
            value={form.name}
            onChange={(v) => setForm({ ...form, name: v })}
          />
          <TextInput
            label="Email"
            type="email"
            size="md"
            width="100%"
            isRequired
            value={form.email}
            onChange={(v) => setForm({ ...form, email: v })}
          />
          <TextInput
            label="Password (min 8 chars)"
            type="password"
            size="md"
            width="100%"
            isRequired
            value={form.password}
            onChange={(v) => setForm({ ...form, password: v })}
          />
          <Selector
            label="Role"
            size="md"
            width="100%"
            value={form.role}
            onChange={(v) =>
              setForm({ ...form, role: (v ?? "CONTENT_MANAGER") as AdminRole })
            }
            options={[
              { value: "SUPER_ADMIN", label: "Super Admin" },
              { value: "CONTENT_MANAGER", label: "Content Manager" },
              { value: "BOOKING_MANAGER", label: "Booking Manager" },
              { value: "REVIEWER", label: "Reviewer" },
            ]}
          />
          <div className="flex justify-end gap-2">
            <Button
              label="Cancel"
              variant="ghost"
              onClick={() => setOpen(false)}
            />
            <Button label="Create User" type="submit" variant="primary" />
          </div>
        </form>
      </Drawer>
    </div>
  );
}

export function AdminSettingsModule({
  focus = "settings",
}: {
  focus?: "settings" | "navigation" | "footer" | "languages";
}) {
  const [general, setGeneral] = useState<Record<string, string>>({
    siteName: "BKK by TukTuk",
    tagline: "Private Curated Bangkok TukTuk & Culinary Tours",
    email: "hello@bkkbytuktuk.com",
    phone: "+66 81 234 5678",
    whatsappNumber: "66812345678",
    location: "Old Town (Phra Nakhon), Bangkok, Thailand",
    operatingHours: "Daily · 08:00 – 23:30 ICT",
  });
  const [translations, setTranslations] = useState<
    Array<{ id: string; locale: string; namespace: string; key: string; value: string }>
  >([]);
  const [newTr, setNewTr] = useState({
    locale: "en",
    namespace: "hero",
    key: "title",
    value: "",
  });
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (focus === "languages") {
      adminApi<typeof translations>("/api/admin/translations")
        .then(setTranslations)
        .catch(() => {});
    } else {
      adminApi<Array<{ key: string; value: Record<string, string> }>>(
        "/api/admin/settings",
      )
        .then((rows) => {
          const found = rows.find((r) => r.key === "general");
          if (found) setGeneral(found.value);
        })
        .catch(() => {});
    }
  }, [focus]);

  if (focus === "languages") {
    return (
      <div className="space-y-6">
        <div>
          <Heading level={1} weight="bold" className="!text-2xl">
            Languages &amp; Translations
          </Heading>
          <Text size="sm" color="secondary">
            Manage localized overrides for EN, JA, KO, ZH, and AR.
          </Text>
        </div>
        {msg && (
          <div className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm">
            {msg}
          </div>
        )}
        <Card padding={4} variant="default" elevation="low">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await adminApi("/api/admin/translations", {
                method: "POST",
                body: JSON.stringify(newTr),
              });
              setNewTr({ ...newTr, value: "" });
              const rows = await adminApi<typeof translations>(
                "/api/admin/translations",
              );
              setTranslations(rows);
              setMsg("Translation saved.");
            }}
            className="grid gap-3 sm:grid-cols-4"
          >
            <Selector
              label="Locale"
              value={newTr.locale}
              onChange={(v) => setNewTr({ ...newTr, locale: v ?? "en" })}
              options={[
                { value: "en", label: "English (en)" },
                { value: "ja", label: "Japanese (ja)" },
                { value: "ko", label: "Korean (ko)" },
                { value: "zh", label: "Chinese (zh)" },
                { value: "ar", label: "Arabic (ar)" },
              ]}
            />
            <TextInput
              label="Namespace"
              value={newTr.namespace}
              onChange={(v) => setNewTr({ ...newTr, namespace: v })}
            />
            <TextInput
              label="Key"
              value={newTr.key}
              onChange={(v) => setNewTr({ ...newTr, key: v })}
            />
            <TextInput
              label="Value"
              isRequired
              value={newTr.value}
              onChange={(v) => setNewTr({ ...newTr, value: v })}
            />
            <div className="sm:col-span-4 flex justify-end">
              <Button label="Save Translation" type="submit" variant="primary" />
            </div>
          </form>
        </Card>
        <div className="space-y-2">
          {translations.map((tr) => (
            <Card key={tr.id} padding={3} variant="default" elevation="none">
              <div className="flex items-center justify-between text-sm">
                <span>
                  <Badge label={tr.locale} variant="info" />{" "}
                  <strong>
                    {tr.namespace}.{tr.key}
                  </strong>
                </span>
                <span className="text-stone-700">{tr.value}</span>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Heading level={1} weight="bold" className="!text-2xl">
          {focus === "footer"
            ? "Footer Management"
            : focus === "navigation"
              ? "Navigation & Brand"
              : "Global Site Settings"}
        </Heading>
        <Text size="sm" color="secondary">
          Configure global contact info, footer details, WhatsApp concierge, and operating hours.
        </Text>
      </div>
      {msg && (
        <div className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm">
          {msg}
        </div>
      )}
      <Card padding={5} variant="default" elevation="low">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await adminApi("/api/admin/settings", {
              method: "PATCH",
              body: JSON.stringify({ key: "general", value: general }),
            });
            setMsg("Settings saved.");
          }}
          className="grid gap-4 sm:grid-cols-2"
        >
          <TextInput
            label="Site Name"
            value={general.siteName ?? ""}
            onChange={(v) => setGeneral({ ...general, siteName: v })}
          />
          <TextInput
            label="Tagline"
            value={general.tagline ?? ""}
            onChange={(v) => setGeneral({ ...general, tagline: v })}
          />
          <TextInput
            label="Contact Email"
            value={general.email ?? ""}
            onChange={(v) => setGeneral({ ...general, email: v })}
          />
          <TextInput
            label="Phone"
            value={general.phone ?? ""}
            onChange={(v) => setGeneral({ ...general, phone: v })}
          />
          <TextInput
            label="WhatsApp Number"
            value={general.whatsappNumber ?? ""}
            onChange={(v) => setGeneral({ ...general, whatsappNumber: v })}
          />
          <TextInput
            label="Operating Hours"
            value={general.operatingHours ?? ""}
            onChange={(v) => setGeneral({ ...general, operatingHours: v })}
          />
          <div className="sm:col-span-2">
            <TextInput
              label="Location"
              width="100%"
              value={general.location ?? ""}
              onChange={(v) => setGeneral({ ...general, location: v })}
            />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <Button label="Save Settings" type="submit" variant="primary" />
          </div>
        </form>
      </Card>
    </div>
  );
}
