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
import { adminApi, statusBadgeVariant, type PublicationStatus } from "../types";

type ReviewRow = {
  id: string;
  customerName: string;
  origin: string | null;
  rating: number;
  reviewText: string;
  source: string;
  sourceUrl: string | null;
  experienceId: string | null;
  approved: boolean;
  featured: boolean;
  status: PublicationStatus;
  displayOrder: number;
  experience?: { title: string } | null;
};

type MediaRow = {
  id: string;
  title: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  folder: string;
  altText: string | null;
  description: string | null;
};

export function AdminReviewsModule({
  filter = "all",
}: {
  filter?: "all" | "pending" | "approved" | "featured";
}) {
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [editing, setEditing] = useState<Partial<ReviewRow> | null>(null);

  const load = useCallback(() => {
    const q = filter === "all" ? "" : `?filter=${filter}`;
    return adminApi<ReviewRow[]>(`/api/admin/reviews${q}`)
      .then(setReviews)
      .catch(() => {});
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  async function saveReview(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    if (editing.id) {
      await adminApi(`/api/admin/reviews/${editing.id}`, {
        method: "PATCH",
        body: JSON.stringify(editing),
      });
    } else {
      await adminApi("/api/admin/reviews", {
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
            Reviews &amp; Testimonials
          </Heading>
          <Text size="sm" color="secondary">
            Approve reviews, feature selected testimonials on the homepage, or archive/delete entries.
          </Text>
        </div>
        <Button
          label="+ Add Review"
          variant="primary"
          onClick={() =>
            setEditing({
              customerName: "",
              origin: "",
              rating: 5,
              reviewText: "",
              source: "Google Reviews",
              approved: false,
              featured: false,
              status: "DRAFT",
              displayOrder: reviews.length + 1,
            })
          }
        />
      </div>

      <div className="space-y-3">
        {reviews.map((r) => (
          <Card key={r.id} padding={4} variant="default" elevation="low">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-2xl space-y-1.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge label={`${"★".repeat(r.rating)}`} variant="yellow" />
                  <Badge label={r.source} variant="info" />
                  <Badge
                    label={r.approved ? "Approved" : "Pending"}
                    variant={r.approved ? "success" : "warning"}
                  />
                  {r.featured && <Badge label="Homepage Featured" variant="orange" />}
                  <Badge label={r.status} variant={statusBadgeVariant(r.status)} />
                </div>
                <Text as="p" size="sm">
                  “{r.reviewText}”
                </Text>
                <Text size="xsm" color="secondary">
                  {r.customerName} {r.origin ? `· ${r.origin}` : ""}{" "}
                  {r.experience ? `· ${r.experience.title}` : ""}
                </Text>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  label={r.approved ? "Unapprove" : "Approve"}
                  size="sm"
                  variant="secondary"
                  onClick={async () => {
                    await adminApi(`/api/admin/reviews/${r.id}`, {
                      method: "PATCH",
                      body: JSON.stringify({
                        approved: !r.approved,
                        status: !r.approved ? "PUBLISHED" : "DRAFT",
                      }),
                    });
                    await load();
                  }}
                />
                <Button
                  label={r.featured ? "Unfeature" : "Feature"}
                  size="sm"
                  variant="primary"
                  onClick={async () => {
                    await adminApi(`/api/admin/reviews/${r.id}`, {
                      method: "PATCH",
                      body: JSON.stringify({ featured: !r.featured }),
                    });
                    await load();
                  }}
                />
                <Button
                  label="Edit"
                  size="sm"
                  variant="ghost"
                  onClick={() => setEditing(r)}
                />
                <Button
                  label="Delete"
                  size="sm"
                  variant="ghost"
                  onClick={async () => {
                    await adminApi(`/api/admin/reviews/${r.id}`, {
                      method: "DELETE",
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
        isOpen={Boolean(editing)}
        onOpenChange={(open) => !open && setEditing(null)}
        label="Edit Review"
        side="end"
        width={480}
        padding={4}
      >
        {editing && (
          <form onSubmit={saveReview} className="space-y-4">
            <Heading level={2} weight="bold" className="!text-xl">
              {editing.id ? "Edit Review" : "Add Review"}
            </Heading>
            <TextInput
              label="Customer Name"
              size="md"
              width="100%"
              isRequired
              value={editing.customerName ?? ""}
              onChange={(v) => setEditing({ ...editing, customerName: v })}
            />
            <div className="grid grid-cols-2 gap-3">
              <TextInput
                label="Origin"
                size="md"
                width="100%"
                value={editing.origin ?? ""}
                onChange={(v) => setEditing({ ...editing, origin: v })}
              />
              <TextInput
                label="Source"
                size="md"
                width="100%"
                value={editing.source ?? "Direct"}
                onChange={(v) => setEditing({ ...editing, source: v })}
              />
            </div>
            <TextArea
              label="Review Text"
              rows={4}
              isRequired
              value={editing.reviewText ?? ""}
              onChange={(v) => setEditing({ ...editing, reviewText: v })}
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
            <div className="flex justify-end gap-2">
              <Button
                label="Cancel"
                variant="ghost"
                onClick={() => setEditing(null)}
              />
              <Button label="Save Review" type="submit" variant="primary" />
            </div>
          </form>
        )}
      </Drawer>
    </div>
  );
}

export function AdminMediaLibraryModule() {
  const [assets, setAssets] = useState<MediaRow[]>([]);
  const [folder, setFolder] = useState("all");
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<MediaRow | null>(null);
  const [msg, setMsg] = useState("");

  const load = useCallback(() => {
    const params = new URLSearchParams();
    if (folder !== "all") params.set("folder", folder);
    if (q) params.set("q", q);
    return adminApi<MediaRow[]>(`/api/admin/media?${params}`)
      .then(setAssets)
      .catch((e) => setMsg(e.message));
  }, [folder, q]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleUpload(files: FileList | null) {
    if (!files?.length) return;
    setMsg("");
    try {
      const form = new FormData();
      form.set("folder", folder === "all" ? "general" : folder);
      Array.from(files).forEach((f) => form.append("files", f));
      await adminApi<MediaRow[]>("/api/admin/media", {
        method: "POST",
        body: form,
      });
      await load();
      setMsg(`Uploaded ${files.length} image(s).`);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Upload failed");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Heading level={1} weight="bold" className="!text-2xl">
            Media Library
          </Heading>
          <Text size="sm" color="secondary">
            Upload images (JPG, PNG, WebP, AVIF, SVG up to 5MB), organize folders, edit alt text, and copy URLs.
          </Text>
        </div>
        <label className="cursor-pointer rounded-full bg-[#ff8600] px-4 py-2 text-sm font-semibold text-[#112c4a] shadow-sm hover:opacity-90">
          + Upload Images
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/avif,image/svg+xml"
            className="hidden"
            onChange={(e) => handleUpload(e.target.files)}
          />
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <TextInput
          label="Search media"
          isLabelHidden
          placeholder="Search title or alt text…"
          value={q}
          onChange={setQ}
        />
        <Selector
          label="Folder"
          isLabelHidden
          value={folder}
          onChange={(v) => setFolder(v ?? "all")}
          options={[
            { value: "all", label: "All Folders" },
            { value: "banners", label: "Banners" },
            { value: "experiences", label: "Experiences" },
            { value: "restaurants", label: "Restaurants" },
            { value: "general", label: "General" },
          ]}
        />
      </div>

      {msg && (
        <div className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm">
          {msg}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {assets.map((m) => (
          <Card key={m.id} padding={3} variant="default" elevation="low">
            <div className="space-y-3">
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-stone-100">
                <Image
                  src={m.url}
                  alt={m.altText ?? m.title}
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Heading level={3} weight="semibold" maxLines={1} className="!text-sm">
                    {m.title}
                  </Heading>
                  <Badge label={m.folder} variant="neutral" />
                </div>
                <Text size="xsm" color="secondary" maxLines={1}>
                  {m.url}
                </Text>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Button
                  label="Copy URL"
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    navigator.clipboard?.writeText(m.url);
                    setMsg(`Copied ${m.url}`);
                  }}
                />
                <Button
                  label="Edit"
                  size="sm"
                  variant="ghost"
                  onClick={() => setEditing(m)}
                />
                <Button
                  label="Delete"
                  size="sm"
                  variant="ghost"
                  onClick={async () => {
                    await adminApi(`/api/admin/media/${m.id}`, {
                      method: "DELETE",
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
        isOpen={Boolean(editing)}
        onOpenChange={(open) => !open && setEditing(null)}
        label="Edit Media"
        side="end"
        width={440}
        padding={4}
      >
        {editing && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await adminApi(`/api/admin/media/${editing.id}`, {
                method: "PATCH",
                body: JSON.stringify({
                  title: editing.title,
                  folder: editing.folder,
                  altText: editing.altText,
                  description: editing.description,
                }),
              });
              setEditing(null);
              await load();
            }}
            className="space-y-4"
          >
            <Heading level={2} weight="bold" className="!text-xl">
              Edit Media Metadata
            </Heading>
            <TextInput
              label="Title"
              size="md"
              width="100%"
              isRequired
              value={editing.title}
              onChange={(v) => setEditing({ ...editing, title: v })}
            />
            <TextInput
              label="Folder"
              size="md"
              width="100%"
              value={editing.folder}
              onChange={(v) => setEditing({ ...editing, folder: v })}
            />
            <TextInput
              label="Alt Text"
              size="md"
              width="100%"
              value={editing.altText ?? ""}
              onChange={(v) => setEditing({ ...editing, altText: v })}
            />
            <TextArea
              label="Description"
              rows={2}
              value={editing.description ?? ""}
              onChange={(v) => setEditing({ ...editing, description: v })}
            />
            <div className="flex justify-end gap-2">
              <Button
                label="Cancel"
                variant="ghost"
                onClick={() => setEditing(null)}
              />
              <Button label="Save Metadata" type="submit" variant="primary" />
            </div>
          </form>
        )}
      </Drawer>
    </div>
  );
}
