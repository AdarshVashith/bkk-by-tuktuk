"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import {
  Badge,
  Button,
  Card,
  Drawer,
  Heading,
  Selector,
  Text,
  TextArea,
  TextInput,
} from "@/components/astryx";
import { formatThb } from "@/lib/utils";
import { adminApi, statusBadgeVariant, type PublicationStatus } from "../types";

type ExpContent = {
  gallery?: string[];
  highlights?: string[];
  itinerary?: Array<{ title: string; description: string }>;
  included?: string[];
  excluded?: string[];
  meetingPoint?: string;
  pickup?: string;
};

type ExperienceRow = {
  id: string;
  slug: string;
  title: string;
  description: string;
  priceMinor: number;
  durationHours: number;
  image: string;
  categoryId: string;
  capacity: number;
  featured: boolean;
  displayOrder: number;
  status: PublicationStatus;
  content: ExpContent;
};

type ServiceRow = {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  image: string;
  accentColor: string;
  displayOrder: number;
  featured: boolean;
  status: PublicationStatus;
};

export function AdminExperiencesModule({
  initialCategory = "",
}: {
  initialCategory?: string;
}) {
  const [items, setItems] = useState<ExperienceRow[]>([]);
  const [q, setQ] = useState("");
  const [categoryId, setCategoryId] = useState(initialCategory);
  const [statusFilter, setStatusFilter] = useState("");
  const [editing, setEditing] = useState<{
    id?: string;
    title: string;
    slug: string;
    categoryId: string;
    description: string;
    priceThb: number;
    durationHours: number;
    image: string;
    capacity: number;
    featured: boolean;
    displayOrder: number;
    status: PublicationStatus;
    highlightsText: string;
    includedText: string;
    excludedText: string;
    meetingPoint: string;
    pickup: string;
  } | null>(null);
  const [msg, setMsg] = useState("");

  const [prevInitialCategory, setPrevInitialCategory] = useState(initialCategory);
  if (initialCategory !== prevInitialCategory) {
    setPrevInitialCategory(initialCategory);
    setCategoryId(initialCategory);
  }

  const load = useCallback(() => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (categoryId) params.set("categoryId", categoryId);
    if (statusFilter) params.set("status", statusFilter);
    return adminApi<ExperienceRow[]>(`/api/admin/experiences?${params}`)
      .then(setItems)
      .catch((e) => setMsg(e.message));
  }, [q, categoryId, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  async function saveExperience(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setMsg("");
    try {
      const payload = {
        title: editing.title,
        slug: editing.slug,
        categoryId: editing.categoryId,
        description: editing.description,
        priceThb: Number(editing.priceThb),
        durationHours: Number(editing.durationHours),
        image: editing.image,
        capacity: Number(editing.capacity),
        featured: editing.featured,
        displayOrder: Number(editing.displayOrder),
        status: editing.status,
        content: {
          gallery: [editing.image],
          highlights: editing.highlightsText
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
          included: editing.includedText
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
          excluded: editing.excludedText
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
          itinerary: [],
          meetingPoint: editing.meetingPoint,
          pickup: editing.pickup,
          faqs: [],
        },
      };

      if (editing.id) {
        await adminApi(`/api/admin/experiences/${editing.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await adminApi("/api/admin/experiences", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      setEditing(null);
      await load();
      setMsg("Experience saved.");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Failed to save experience");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Heading level={1} weight="bold" className="!text-2xl">
            Experiences Management
          </Heading>
          <Text size="sm" color="secondary">
            Create, edit, preview, publish, or archive Bangkok TukTuk tours.
          </Text>
        </div>
        <Button
          label="+ New Experience"
          variant="primary"
          onClick={() =>
            setEditing({
              title: "",
              slug: "",
              categoryId: categoryId || "day-tour",
              description: "",
              priceThb: 1950,
              durationHours: 3.5,
              image: "/images/experiences/day-tour.jpg",
              capacity: 12,
              featured: false,
              displayOrder: items.length + 1,
              status: "DRAFT",
              highlightsText: "",
              includedText: "Private TukTuk & driver\nEnglish-speaking guide\nBottled drinking water",
              excludedText: "Personal expenses\nGratuities (optional)",
              meetingPoint: "Old Town Bangkok",
              pickup: "Central Bangkok hotel pickup available",
            })
          }
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <TextInput
          label="Search"
          isLabelHidden
          placeholder="Search experiences…"
          value={q}
          onChange={setQ}
        />
        <Selector
          label="Category"
          isLabelHidden
          value={categoryId || "all"}
          onChange={(v) => setCategoryId(v === "all" || !v ? "" : v)}
          options={[
            { value: "all", label: "All Categories" },
            { value: "day-tour", label: "Day Tours" },
            { value: "night-tour", label: "Night Tours" },
            { value: "shell-shuan-shim", label: "Shell Shuan Shim" },
            { value: "michelin-food", label: "Michelin Food Tours" },
          ]}
        />
        <Selector
          label="Status"
          isLabelHidden
          value={statusFilter || "all"}
          onChange={(v) => setStatusFilter(v === "all" || !v ? "" : v)}
          options={[
            { value: "all", label: "All Statuses" },
            { value: "PUBLISHED", label: "Published" },
            { value: "DRAFT", label: "Draft" },
            { value: "ARCHIVED", label: "Archived" },
          ]}
        />
      </div>

      {msg && (
        <div className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm">
          {msg}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((exp) => (
          <Card key={exp.id} padding={4} variant="default" elevation="low">
            <div className="flex gap-4">
              <div className="relative h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-stone-100">
                <Image
                  src={exp.image}
                  alt={exp.title}
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge label={exp.categoryId} variant="info" />
                    <Badge
                      label={exp.status}
                      variant={statusBadgeVariant(exp.status)}
                    />
                    {exp.featured && <Badge label="Featured" variant="orange" />}
                  </div>
                  <Heading level={3} weight="semibold" className="mt-1 !text-base">
                    {exp.title}
                  </Heading>
                  <Text size="xsm" color="secondary">
                    {formatThb(exp.priceMinor / 100)} · {exp.durationHours}h · Cap{" "}
                    {exp.capacity}
                  </Text>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    label="Edit"
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      setEditing({
                        id: exp.id,
                        title: exp.title,
                        slug: exp.slug,
                        categoryId: exp.categoryId,
                        description: exp.description,
                        priceThb: Math.round(exp.priceMinor / 100),
                        durationHours: exp.durationHours,
                        image: exp.image,
                        capacity: exp.capacity,
                        featured: exp.featured,
                        displayOrder: exp.displayOrder,
                        status: exp.status,
                        highlightsText: (exp.content?.highlights ?? []).join("\n"),
                        includedText: (exp.content?.included ?? []).join("\n"),
                        excludedText: (exp.content?.excluded ?? []).join("\n"),
                        meetingPoint: exp.content?.meetingPoint ?? "",
                        pickup: exp.content?.pickup ?? "",
                      })
                    }
                  />
                  <Button
                    label="Preview"
                    size="sm"
                    variant="ghost"
                    href={`/experiences/${exp.slug}`}
                    target="_blank"
                  />
                  {exp.status !== "PUBLISHED" && (
                    <Button
                      label="Publish"
                      size="sm"
                      variant="primary"
                      onClick={async () => {
                        await adminApi(`/api/admin/experiences/${exp.id}`, {
                          method: "PATCH",
                          body: JSON.stringify({ status: "PUBLISHED" }),
                        });
                        await load();
                      }}
                    />
                  )}
                  <Button
                    label="Delete"
                    size="sm"
                    variant="ghost"
                    onClick={async () => {
                      await adminApi(`/api/admin/experiences/${exp.id}`, {
                        method: "DELETE",
                      });
                      await load();
                    }}
                  />
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Drawer
        isOpen={Boolean(editing)}
        onOpenChange={(open) => !open && setEditing(null)}
        label="Edit Experience"
        side="end"
        width={560}
        padding={4}
      >
        {editing && (
          <form onSubmit={saveExperience} className="space-y-4 pb-8">
            <Heading level={2} weight="bold" className="!text-xl">
              {editing.id ? "Edit Experience" : "New Experience"}
            </Heading>
            <TextInput
              label="Title"
              size="md"
              width="100%"
              isRequired
              value={editing.title}
              onChange={(v) => setEditing({ ...editing, title: v })}
            />
            <div className="grid grid-cols-2 gap-3">
              <TextInput
                label="Slug"
                size="md"
                width="100%"
                isRequired
                value={editing.slug}
                onChange={(v) => setEditing({ ...editing, slug: v })}
              />
              <Selector
                label="Category"
                size="md"
                width="100%"
                value={editing.categoryId}
                onChange={(v) =>
                  setEditing({ ...editing, categoryId: v ?? "day-tour" })
                }
                options={[
                  { value: "day-tour", label: "Day Tours" },
                  { value: "night-tour", label: "Night Tours" },
                  { value: "shell-shuan-shim", label: "Shell Shuan Shim" },
                  { value: "michelin-food", label: "Michelin Food Tours" },
                ]}
              />
            </div>
            <TextArea
              label="Description"
              rows={3}
              isRequired
              value={editing.description}
              onChange={(v) => setEditing({ ...editing, description: v })}
            />
            <div className="grid grid-cols-3 gap-3">
              <TextInput
                label="Price (THB)"
                size="md"
                width="100%"
                value={String(editing.priceThb)}
                onChange={(v) =>
                  setEditing({ ...editing, priceThb: Number(v) || 0 })
                }
              />
              <TextInput
                label="Duration (hrs)"
                size="md"
                width="100%"
                value={String(editing.durationHours)}
                onChange={(v) =>
                  setEditing({ ...editing, durationHours: Number(v) || 1 })
                }
              />
              <TextInput
                label="Capacity"
                size="md"
                width="100%"
                value={String(editing.capacity)}
                onChange={(v) =>
                  setEditing({ ...editing, capacity: Number(v) || 1 })
                }
              />
            </div>
            <TextInput
              label="Main Image URL"
              size="md"
              width="100%"
              isRequired
              value={editing.image}
              onChange={(v) => setEditing({ ...editing, image: v })}
            />
            <TextArea
              label="Highlights (one per line)"
              rows={2}
              value={editing.highlightsText}
              onChange={(v) => setEditing({ ...editing, highlightsText: v })}
            />
            <div className="grid grid-cols-2 gap-3">
              <TextArea
                label="What's Included (lines)"
                rows={2}
                value={editing.includedText}
                onChange={(v) => setEditing({ ...editing, includedText: v })}
              />
              <TextArea
                label="What's Excluded (lines)"
                rows={2}
                value={editing.excludedText}
                onChange={(v) => setEditing({ ...editing, excludedText: v })}
              />
            </div>
            <TextInput
              label="Meeting Point"
              size="md"
              width="100%"
              value={editing.meetingPoint}
              onChange={(v) => setEditing({ ...editing, meetingPoint: v })}
            />
            <div className="grid grid-cols-2 gap-3">
              <Selector
                label="Status"
                size="md"
                width="100%"
                value={editing.status}
                onChange={(v) =>
                  setEditing({
                    ...editing,
                    status: (v ?? "DRAFT") as PublicationStatus,
                  })
                }
                options={[
                  { value: "DRAFT", label: "Draft" },
                  { value: "PUBLISHED", label: "Published" },
                  { value: "ARCHIVED", label: "Archived" },
                ]}
              />
              <TextInput
                label="Display Order"
                size="md"
                width="100%"
                value={String(editing.displayOrder)}
                onChange={(v) =>
                  setEditing({ ...editing, displayOrder: Number(v) || 0 })
                }
              />
            </div>
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={editing.featured}
                onChange={(e) =>
                  setEditing({ ...editing, featured: e.target.checked })
                }
              />
              Featured on Homepage
            </label>
            <div className="flex justify-end gap-2 border-t border-stone-200 pt-3">
              <Button
                label="Cancel"
                variant="ghost"
                onClick={() => setEditing(null)}
              />
              <Button label="Save Experience" type="submit" variant="primary" />
            </div>
          </form>
        )}
      </Drawer>
    </div>
  );
}

export function AdminSignatureServicesModule() {
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [editing, setEditing] = useState<Partial<ServiceRow> | null>(null);

  const load = () =>
    adminApi<ServiceRow[]>("/api/admin/services")
      .then(setServices)
      .catch(() => {});

  useEffect(() => {
    load();
  }, []);

  async function saveService(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    if (editing.id) {
      await adminApi(`/api/admin/services/${editing.id}`, {
        method: "PATCH",
        body: JSON.stringify(editing),
      });
    } else {
      await adminApi("/api/admin/services", {
        method: "POST",
        body: JSON.stringify(editing),
      });
    }
    setEditing(null);
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Heading level={1} weight="bold" className="!text-2xl">
            Signature Services
          </Heading>
          <Text size="sm" color="secondary">
            Manage the signature BKK service cards displayed on the homepage.
          </Text>
        </div>
        <Button
          label="+ Add Signature Service"
          variant="primary"
          onClick={() =>
            setEditing({
              slug: "",
              title: "",
              tagline: "",
              description: "",
              image: "/images/experiences/day-tour.jpg",
              accentColor: "#4E5A3E",
              displayOrder: services.length + 1,
              featured: true,
              status: "DRAFT",
            })
          }
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {services.map((s) => (
          <Card key={s.id} padding={4} variant="default" elevation="low">
            <div className="flex gap-4">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl">
                <Image
                  src={s.image}
                  alt={s.title}
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: s.accentColor }}
                    />
                    <Badge label={s.status} variant={statusBadgeVariant(s.status)} />
                    {s.featured && <Badge label="Featured" variant="orange" />}
                  </div>
                  <Heading level={3} weight="semibold" className="mt-1 !text-base">
                    {s.title}
                  </Heading>
                  <Text size="xsm" color="secondary" maxLines={2}>
                    {s.tagline}
                  </Text>
                </div>
                <div className="flex gap-2">
                  <Button
                    label="Edit"
                    size="sm"
                    variant="secondary"
                    onClick={() => setEditing(s)}
                  />
                  <Button
                    label="Delete"
                    size="sm"
                    variant="ghost"
                    onClick={async () => {
                      await adminApi(`/api/admin/services/${s.id}`, {
                        method: "DELETE",
                      });
                      await load();
                    }}
                  />
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Drawer
        isOpen={Boolean(editing)}
        onOpenChange={(open) => !open && setEditing(null)}
        label="Edit Signature Service"
        side="end"
        width={480}
        padding={4}
      >
        {editing && (
          <form onSubmit={saveService} className="space-y-4">
            <Heading level={2} weight="bold" className="!text-xl">
              {editing.id ? "Edit Signature Service" : "New Signature Service"}
            </Heading>
            <TextInput
              label="Title"
              size="md"
              width="100%"
              isRequired
              value={editing.title ?? ""}
              onChange={(v) => setEditing({ ...editing, title: v })}
            />
            <TextInput
              label="Slug"
              size="md"
              width="100%"
              isRequired
              value={editing.slug ?? ""}
              onChange={(v) => setEditing({ ...editing, slug: v })}
            />
            <TextArea
              label="Card Tagline"
              rows={2}
              isRequired
              value={editing.tagline ?? ""}
              onChange={(v) => setEditing({ ...editing, tagline: v })}
            />
            <TextArea
              label="Full Description"
              rows={3}
              isRequired
              value={editing.description ?? ""}
              onChange={(v) => setEditing({ ...editing, description: v })}
            />
            <TextInput
              label="Image URL"
              size="md"
              width="100%"
              isRequired
              value={editing.image ?? ""}
              onChange={(v) => setEditing({ ...editing, image: v })}
            />
            <div className="grid grid-cols-2 gap-3">
              <TextInput
                label="Accent Hex Color"
                size="md"
                width="100%"
                value={editing.accentColor ?? "#4E5A3E"}
                onChange={(v) => setEditing({ ...editing, accentColor: v })}
              />
              <Selector
                label="Status"
                size="md"
                width="100%"
                value={editing.status ?? "DRAFT"}
                onChange={(v) =>
                  setEditing({
                    ...editing,
                    status: (v ?? "DRAFT") as PublicationStatus,
                  })
                }
                options={[
                  { value: "DRAFT", label: "Draft" },
                  { value: "PUBLISHED", label: "Published" },
                  { value: "ARCHIVED", label: "Archived" },
                ]}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                label="Cancel"
                variant="ghost"
                onClick={() => setEditing(null)}
              />
              <Button label="Save Service" type="submit" variant="primary" />
            </div>
          </form>
        )}
      </Drawer>
    </div>
  );
}
