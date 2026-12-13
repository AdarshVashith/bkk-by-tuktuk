"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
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
import { adminApi, statusBadgeVariant, type PublicationStatus } from "../types";

const BANNER_LOCATIONS = [
  { value: "HOMEPAGE_HERO", label: "Homepage Hero (Top of homepage)" },
  { value: "HOMEPAGE_MID", label: "Homepage Mid-section" },
  { value: "DAY_TOUR_BANNER", label: "Day Tour Banner" },
  { value: "NIGHT_TOUR_BANNER", label: "Night Tour Banner" },
  { value: "FOOD_TOUR_BANNER", label: "Food Tour Banner" },
  { value: "SIGNATURE_SERVICE_BANNER", label: "Signature Service Banner" },
  { value: "PROMOTIONAL_BANNER", label: "Promotional Banner (Selected pages)" },
] as const;

type BannerRow = {
  id: string;
  title: string;
  heading: string;
  subheading: string | null;
  ctaText: string | null;
  ctaUrl: string | null;
  desktopImage: string;
  mobileImage: string | null;
  status: PublicationStatus;
  enabled: boolean;
  displayOrder: number;
  startsAt: string | null;
  endsAt: string | null;
  placements: Array<{ id: string; location: string }>;
};

type HomepageSectionRow = {
  id: string;
  key: string;
  heading: string;
  subheading: string | null;
  layout: string;
  enabled: boolean;
  displayOrder: number;
  status: PublicationStatus;
};

type FaqRow = {
  id: string;
  question: string;
  answer: string;
  category: string;
  displayOrder: number;
  status: PublicationStatus;
};

export function AdminBannersModule({
  focusPlacements = false,
}: {
  focusPlacements?: boolean;
}) {
  const [banners, setBanners] = useState<BannerRow[]>([]);
  const [editing, setEditing] = useState<Partial<BannerRow> & { placementList?: string[] } | null>(null);
  const [previewBanner, setPreviewBanner] = useState<BannerRow | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const load = () =>
    adminApi<BannerRow[]>("/api/admin/banners")
      .then(setBanners)
      .catch((e) => setMsg(e.message));

  useEffect(() => {
    load();
  }, []);

  async function saveBanner(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    setMsg("");
    try {
      const payload = {
        title: editing.title ?? "",
        heading: editing.heading ?? "",
        subheading: editing.subheading ?? "",
        ctaText: editing.ctaText ?? "",
        ctaUrl: editing.ctaUrl ?? "",
        desktopImage: editing.desktopImage ?? "/images/hero/bangkok-poster-banner.jpg",
        mobileImage: editing.mobileImage ?? null,
        status: editing.status ?? "DRAFT",
        enabled: editing.enabled ?? true,
        displayOrder: Number(editing.displayOrder ?? 1),
        startsAt: editing.startsAt ? new Date(editing.startsAt).toISOString() : null,
        endsAt: editing.endsAt ? new Date(editing.endsAt).toISOString() : null,
        placements: editing.placementList?.length
          ? editing.placementList
          : ["HOMEPAGE_HERO"],
      };

      if (editing.id) {
        await adminApi(`/api/admin/banners/${editing.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await adminApi("/api/admin/banners", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      setEditing(null);
      await load();
      setMsg("Banner saved.");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Failed to save banner");
    } finally {
      setBusy(false);
    }
  }

  async function deleteBanner(id: string) {
    await adminApi(`/api/admin/banners/${id}`, { method: "DELETE" });
    await load();
  }

  async function quickToggleStatus(b: BannerRow, status: PublicationStatus) {
    await adminApi(`/api/admin/banners/${b.id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Heading level={1} weight="bold" className="!text-2xl">
            {focusPlacements ? "Banner Placements" : "Hero & Promotional Banners"}
          </Heading>
          <Text size="sm" color="secondary">
            Upload desktop/mobile banners, assign placements, schedule dates, preview, and publish.
          </Text>
        </div>
        <Button
          label="+ Create Banner"
          variant="primary"
          size="md"
          onClick={() =>
            setEditing({
              title: "",
              heading: "",
              subheading: "",
              ctaText: "Explore Experiences",
              ctaUrl: "/experiences",
              desktopImage: "/images/hero/bangkok-poster-banner.jpg",
              mobileImage: "",
              status: "DRAFT",
              enabled: true,
              displayOrder: banners.length + 1,
              placementList: ["HOMEPAGE_HERO"],
            })
          }
        />
      </div>

      {msg && (
        <div className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm text-stone-800">
          {msg}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {banners.map((b) => (
          <Card key={b.id} padding={4} variant="default" elevation="low">
            <div className="space-y-3">
              <div className="relative aspect-[16/7] overflow-hidden rounded-xl bg-stone-100">
                <Image
                  src={b.desktopImage}
                  alt={b.title}
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Heading level={3} weight="semibold" className="!text-base">
                    {b.title}
                  </Heading>
                  <Text size="sm" color="secondary">
                    {b.heading}
                  </Text>
                </div>
                <Badge label={b.status} variant={statusBadgeVariant(b.status)} />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {b.placements.map((p) => (
                  <Badge key={p.id} label={p.location} variant="info" />
                ))}
                {!b.enabled && <Badge label="Disabled" variant="neutral" />}
              </div>
              <div className="flex flex-wrap gap-2 border-t border-stone-100 pt-3">
                <Button
                  label="Edit"
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    setEditing({
                      ...b,
                      placementList: b.placements.map((p) => p.location),
                    })
                  }
                />
                <Button
                  label="Preview"
                  size="sm"
                  variant="ghost"
                  onClick={() => setPreviewBanner(b)}
                />
                {b.status !== "PUBLISHED" && (
                  <Button
                    label="Publish"
                    size="sm"
                    variant="primary"
                    onClick={() => quickToggleStatus(b, "PUBLISHED")}
                  />
                )}
                <Button
                  label="Delete"
                  size="sm"
                  variant="ghost"
                  onClick={() => deleteBanner(b.id)}
                />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Edit / Create Drawer */}
      <Drawer
        isOpen={Boolean(editing)}
        onOpenChange={(open) => !open && setEditing(null)}
        label="Edit Banner"
        side="end"
        width={520}
        padding={4}
      >
        {editing && (
          <form onSubmit={saveBanner} className="space-y-4">
            <Heading level={2} weight="bold" className="!text-xl">
              {editing.id ? "Edit Banner" : "New Banner"}
            </Heading>
            <TextInput
              label="Internal Title"
              size="md"
              width="100%"
              isRequired
              value={editing.title ?? ""}
              onChange={(v) => setEditing({ ...editing, title: v })}
            />
            <TextInput
              label="Hero Heading"
              size="md"
              width="100%"
              isRequired
              value={editing.heading ?? ""}
              onChange={(v) => setEditing({ ...editing, heading: v })}
            />
            <TextArea
              label="Subheading"
              rows={2}
              value={editing.subheading ?? ""}
              onChange={(v) => setEditing({ ...editing, subheading: v })}
            />
            <div className="grid grid-cols-2 gap-3">
              <TextInput
                label="CTA Text"
                size="md"
                width="100%"
                value={editing.ctaText ?? ""}
                onChange={(v) => setEditing({ ...editing, ctaText: v })}
              />
              <TextInput
                label="CTA URL"
                size="md"
                width="100%"
                value={editing.ctaUrl ?? ""}
                onChange={(v) => setEditing({ ...editing, ctaUrl: v })}
              />
            </div>
            <TextInput
              label="Desktop Image URL"
              size="md"
              width="100%"
              isRequired
              value={editing.desktopImage ?? ""}
              onChange={(v) => setEditing({ ...editing, desktopImage: v })}
            />
            <TextInput
              label="Mobile Image URL (optional)"
              size="md"
              width="100%"
              value={editing.mobileImage ?? ""}
              onChange={(v) => setEditing({ ...editing, mobileImage: v })}
            />
            <div className="space-y-1.5">
              <Text weight="semibold" size="sm">
                Banner Placements
              </Text>
              <div className="grid grid-cols-1 gap-1.5 rounded-xl border border-stone-200 p-3">
                {BANNER_LOCATIONS.map((loc) => {
                  const checked = editing.placementList?.includes(loc.value) ?? false;
                  return (
                    <label
                      key={loc.value}
                      className="flex cursor-pointer items-center gap-2 text-sm"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          const prev = editing.placementList ?? [];
                          setEditing({
                            ...editing,
                            placementList: e.target.checked
                              ? [...prev, loc.value]
                              : prev.filter((x) => x !== loc.value),
                          });
                        }}
                      />
                      <span>{loc.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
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
              <TextInput
                label="Display Order"
                size="md"
                width="100%"
                value={String(editing.displayOrder ?? 1)}
                onChange={(v) =>
                  setEditing({ ...editing, displayOrder: Number(v) || 0 })
                }
              />
            </div>
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={editing.enabled ?? true}
                onChange={(e) =>
                  setEditing({ ...editing, enabled: e.target.checked })
                }
              />
              Banner Enabled
            </label>
            <div className="flex justify-end gap-2 border-t border-stone-200 pt-3">
              <Button
                label="Cancel"
                variant="ghost"
                onClick={() => setEditing(null)}
              />
              <Button
                label={busy ? "Saving…" : "Save Banner"}
                type="submit"
                variant="primary"
                isLoading={busy}
              />
            </div>
          </form>
        )}
      </Drawer>

      {/* Banner Preview Drawer */}
      <Drawer
        isOpen={Boolean(previewBanner)}
        onOpenChange={(open) => !open && setPreviewBanner(null)}
        label="Banner Preview"
        side="end"
        width={620}
        padding={4}
      >
        {previewBanner && (
          <div className="space-y-4">
            <Heading level={2} weight="bold" className="!text-xl">
              Preview: {previewBanner.title}
            </Heading>
            <div className="relative flex min-h-[280px] flex-col justify-end overflow-hidden rounded-2xl bg-stone-900 p-6 text-white">
              <Image
                src={previewBanner.desktopImage}
                alt={previewBanner.heading}
                fill
                unoptimized
                className="object-cover opacity-80"
              />
              <div className="relative z-10 space-y-2 bg-gradient-to-t from-black/70 p-4 rounded-xl">
                <h3 className="text-2xl font-bold">{previewBanner.heading}</h3>
                {previewBanner.subheading && (
                  <p className="text-sm text-stone-200">
                    {previewBanner.subheading}
                  </p>
                )}
                {previewBanner.ctaText && (
                  <span className="inline-block rounded-full bg-amber-500 px-4 py-1.5 text-xs font-bold text-stone-950">
                    {previewBanner.ctaText}
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}

export function AdminHomepageSectionsModule() {
  const [sections, setSections] = useState<HomepageSectionRow[]>([]);
  const [editing, setEditing] = useState<HomepageSectionRow | null>(null);
  const [msg, setMsg] = useState("");

  const load = () =>
    adminApi<HomepageSectionRow[]>("/api/admin/homepage-sections")
      .then(setSections)
      .catch((e) => setMsg(e.message));

  useEffect(() => {
    load();
  }, []);

  async function saveSection(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    await adminApi("/api/admin/homepage-sections", {
      method: "POST",
      body: JSON.stringify(editing),
    });
    setEditing(null);
    await load();
    setMsg("Homepage section updated.");
  }

  async function toggleEnabled(sec: HomepageSectionRow) {
    await adminApi("/api/admin/homepage-sections", {
      method: "POST",
      body: JSON.stringify({ ...sec, enabled: !sec.enabled }),
    });
    await load();
  }

  return (
    <div className="space-y-6">
      <div>
        <Heading level={1} weight="bold" className="!text-2xl">
          Homepage Sections CMS
        </Heading>
        <Text size="sm" color="secondary">
          Enable/disable sections, edit headings and descriptions, and control layout and display order.
        </Text>
      </div>
      {msg && (
        <div className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm">
          {msg}
        </div>
      )}
      <div className="space-y-3">
        {sections.map((s) => (
          <Card key={s.id} padding={4} variant="default" elevation="low">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge label={`#${s.displayOrder}`} variant="neutral" />
                  <Badge label={s.key} variant="info" />
                  <Badge label={s.status} variant={statusBadgeVariant(s.status)} />
                  {!s.enabled && <Badge label="Hidden" variant="warning" />}
                </div>
                <Heading level={3} weight="semibold" className="!text-base">
                  {s.heading}
                </Heading>
                {s.subheading && (
                  <Text size="sm" color="secondary">
                    {s.subheading}
                  </Text>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  label={s.enabled ? "Disable" : "Enable"}
                  size="sm"
                  variant="secondary"
                  onClick={() => toggleEnabled(s)}
                />
                <Button
                  label="Edit"
                  size="sm"
                  variant="primary"
                  onClick={() => setEditing(s)}
                />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Drawer
        isOpen={Boolean(editing)}
        onOpenChange={(open) => !open && setEditing(null)}
        label="Edit Homepage Section"
        side="end"
        width={480}
        padding={4}
      >
        {editing && (
          <form onSubmit={saveSection} className="space-y-4">
            <Heading level={2} weight="bold" className="!text-xl">
              Edit Section: {editing.key}
            </Heading>
            <TextInput
              label="Section Heading"
              size="md"
              width="100%"
              isRequired
              value={editing.heading}
              onChange={(v) => setEditing({ ...editing, heading: v })}
            />
            <TextArea
              label="Subheading / Description"
              rows={3}
              value={editing.subheading ?? ""}
              onChange={(v) => setEditing({ ...editing, subheading: v })}
            />
            <div className="grid grid-cols-2 gap-3">
              <TextInput
                label="Layout Preset"
                size="md"
                width="100%"
                value={editing.layout}
                onChange={(v) => setEditing({ ...editing, layout: v })}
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
            <Selector
              label="Status"
              size="md"
              width="100%"
              value={editing.status}
              onChange={(v) =>
                setEditing({
                  ...editing,
                  status: (v ?? "PUBLISHED") as PublicationStatus,
                })
              }
              options={[
                { value: "DRAFT", label: "Draft" },
                { value: "PUBLISHED", label: "Published" },
                { value: "ARCHIVED", label: "Archived" },
              ]}
            />
            <div className="flex justify-end gap-2 pt-2">
              <Button
                label="Cancel"
                variant="ghost"
                onClick={() => setEditing(null)}
              />
              <Button label="Save Section" type="submit" variant="primary" />
            </div>
          </form>
        )}
      </Drawer>
    </div>
  );
}

export function AdminFaqsModule() {
  const [faqs, setFaqs] = useState<FaqRow[]>([]);
  const [editing, setEditing] = useState<Partial<FaqRow> | null>(null);

  const load = () =>
    adminApi<FaqRow[]>("/api/admin/faqs").then(setFaqs).catch(() => {});

  useEffect(() => {
    load();
  }, []);

  async function saveFaq(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    if (editing.id) {
      await adminApi(`/api/admin/faqs/${editing.id}`, {
        method: "PATCH",
        body: JSON.stringify(editing),
      });
    } else {
      await adminApi("/api/admin/faqs", {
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
            FAQs Management
          </Heading>
          <Text size="sm" color="secondary">
            Manage frequently asked questions displayed on the public website.
          </Text>
        </div>
        <Button
          label="+ Add FAQ"
          variant="primary"
          onClick={() =>
            setEditing({
              question: "",
              answer: "",
              category: "general",
              displayOrder: faqs.length + 1,
              status: "PUBLISHED",
            })
          }
        />
      </div>

      <div className="space-y-3">
        {faqs.map((f) => (
          <Card key={f.id} padding={4} variant="default" elevation="low">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge label={`#${f.displayOrder}`} variant="neutral" />
                  <Badge label={f.status} variant={statusBadgeVariant(f.status)} />
                </div>
                <Heading level={3} weight="semibold" className="!text-base">
                  {f.question}
                </Heading>
                <Text size="sm" color="secondary">
                  {f.answer}
                </Text>
              </div>
              <div className="flex gap-2">
                <Button
                  label="Edit"
                  size="sm"
                  variant="secondary"
                  onClick={() => setEditing(f)}
                />
                <Button
                  label="Delete"
                  size="sm"
                  variant="ghost"
                  onClick={async () => {
                    await adminApi(`/api/admin/faqs/${f.id}`, { method: "DELETE" });
                    await load();
                  }}
                />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Drawer
        isOpen={Boolean(editing)}
        onOpenChange={(open) => !open && setEditing(null)}
        label="Edit FAQ"
        side="end"
        width={480}
        padding={4}
      >
        {editing && (
          <form onSubmit={saveFaq} className="space-y-4">
            <Heading level={2} weight="bold" className="!text-xl">
              {editing.id ? "Edit FAQ" : "Add FAQ"}
            </Heading>
            <TextInput
              label="Question"
              size="md"
              width="100%"
              isRequired
              value={editing.question ?? ""}
              onChange={(v) => setEditing({ ...editing, question: v })}
            />
            <TextArea
              label="Answer"
              rows={4}
              isRequired
              value={editing.answer ?? ""}
              onChange={(v) => setEditing({ ...editing, answer: v })}
            />
            <Selector
              label="Status"
              size="md"
              width="100%"
              value={editing.status ?? "PUBLISHED"}
              onChange={(v) =>
                setEditing({
                  ...editing,
                  status: (v ?? "PUBLISHED") as PublicationStatus,
                })
              }
              options={[
                { value: "DRAFT", label: "Draft" },
                { value: "PUBLISHED", label: "Published" },
                { value: "ARCHIVED", label: "Archived" },
              ]}
            />
            <div className="flex justify-end gap-2">
              <Button
                label="Cancel"
                variant="ghost"
                onClick={() => setEditing(null)}
              />
              <Button label="Save FAQ" type="submit" variant="primary" />
            </div>
          </form>
        )}
      </Drawer>
    </div>
  );
}
