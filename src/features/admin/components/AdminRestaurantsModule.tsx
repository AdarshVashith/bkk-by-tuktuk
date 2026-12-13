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
  TextArea,
  TextInput,
} from "@/components/astryx";
import { adminApi, statusBadgeVariant, type PublicationStatus } from "../types";

type RestaurantRow = {
  id: string;
  slug: string;
  nameEnglish: string;
  nameThai: string;
  province: string | null;
  venueType: string;
  cuisines: string[];
  dishesEnglish: string[];
  address: string | null;
  phone: string | null;
  openingHours: string | null;
  priceRange: string | null;
  description: string | null;
  googleMapsUrl: string | null;
  image: string | null;
  featured: boolean;
  status: PublicationStatus;
};

type ImportPreview = {
  preview: boolean;
  totalRows?: number;
  newCount?: number;
  updateCount?: number;
  duplicateInFileCount?: number;
  sampleNew?: string[];
  sampleUpdates?: string[];
  created?: number;
  updated?: number;
  skippedDuplicates?: number;
};

export function AdminRestaurantsModule({
  featuredOnly = false,
}: {
  featuredOnly?: boolean;
}) {
  const [items, setItems] = useState<RestaurantRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [editing, setEditing] = useState<Partial<RestaurantRow> | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [importRows, setImportRows] = useState<unknown[]>([]);
  const [importPreview, setImportPreview] = useState<ImportPreview | null>(null);
  const [msg, setMsg] = useState("");

  const load = useCallback(() => {
    const params = new URLSearchParams({
      page: String(page),
      pageSize: "15",
    });
    if (q) params.set("q", q);
    if (statusFilter) params.set("status", statusFilter);
    return adminApi<{ items: RestaurantRow[]; total: number }>(
      `/api/admin/restaurants?${params}`,
    )
      .then((res) => {
        setItems(
          featuredOnly ? res.items.filter((r) => r.featured) : res.items,
        );
        setTotal(res.total);
      })
      .catch((e) => setMsg(e.message));
  }, [page, q, statusFilter, featuredOnly]);

  useEffect(() => {
    load();
  }, [load]);

  async function saveRestaurant(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    if (editing.id) {
      await adminApi(`/api/admin/restaurants/${editing.id}`, {
        method: "PATCH",
        body: JSON.stringify(editing),
      });
    } else {
      await adminApi("/api/admin/restaurants", {
        method: "POST",
        body: JSON.stringify(editing),
      });
    }
    setEditing(null);
    await load();
    setMsg("Restaurant saved.");
  }

  async function handleImportFile(file: File) {
    setMsg("");
    const text = await file.text();
    const parsed = JSON.parse(text);
    const rows = Array.isArray(parsed) ? parsed : (parsed.restaurants ?? parsed.rows ?? []);
    setImportRows(rows);
    const preview = await adminApi<ImportPreview>("/api/admin/catalogue/import", {
      method: "POST",
      body: JSON.stringify({ confirm: false, rows }),
    });
    setImportPreview(preview);
  }

  async function confirmImport() {
    const res = await adminApi<ImportPreview>("/api/admin/catalogue/import", {
      method: "POST",
      body: JSON.stringify({ confirm: true, rows: importRows }),
    });
    setImportPreview(res);
    setImportOpen(false);
    await load();
    setMsg(
      `Imported ${res.created ?? 0} new and updated ${res.updated ?? 0} existing restaurants (skipped ${res.skippedDuplicates ?? 0} in-file duplicates).`,
    );
  }

  function exportCatalogue() {
    const blob = new Blob([JSON.stringify(items, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `shell-shuan-shim-page-${page}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Heading level={1} weight="bold" className="!text-2xl">
            {featuredOnly
              ? "Featured Shell Shuan Shim Restaurants"
              : "Shell Shuan Shim Catalogue"}
          </Heading>
          <Text size="sm" color="secondary">
            {total.toLocaleString("en-US")} restaurants in PostgreSQL · Create, edit, feature, import, and export.
          </Text>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            label="Import Catalogue"
            variant="secondary"
            onClick={() => {
              setImportPreview(null);
              setImportRows([]);
              setImportOpen(true);
            }}
          />
          <Button label="Export JSON" variant="ghost" onClick={exportCatalogue} />
          <Button
            label="+ Add Restaurant"
            variant="primary"
            onClick={() =>
              setEditing({
                nameEnglish: "",
                nameThai: "",
                slug: "",
                province: "Bangkok",
                venueType: "Restaurant",
                cuisines: ["Thai"],
                dishesEnglish: [],
                featured: featuredOnly,
                status: "DRAFT",
              })
            }
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <TextInput
          label="Search"
          isLabelHidden
          placeholder="Search restaurant name or slug…"
          value={q}
          onChange={(v) => {
            setQ(v);
            setPage(1);
          }}
        />
        <Selector
          label="Status"
          isLabelHidden
          value={statusFilter || "all"}
          onChange={(v) => {
            setStatusFilter(v === "all" || !v ? "" : v);
            setPage(1);
          }}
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

      <div className="space-y-3">
        {items.map((r) => (
          <Card key={r.id} padding={4} variant="default" elevation="low">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge label={r.province ?? "Thailand"} variant="info" />
                  <Badge label={r.status} variant={statusBadgeVariant(r.status)} />
                  {r.featured && <Badge label="Featured" variant="orange" />}
                </div>
                <Heading level={3} weight="semibold" className="!text-base">
                  {r.nameEnglish} {r.nameThai ? `(${r.nameThai})` : ""}
                </Heading>
                <Text size="xsm" color="secondary">
                  {r.cuisines.join(", ")} · {r.openingHours ?? "Hours not set"}
                </Text>
              </div>
              <div className="flex gap-2">
                <Button
                  label={r.featured ? "Unfeature" : "Feature"}
                  size="sm"
                  variant="secondary"
                  onClick={async () => {
                    await adminApi(`/api/admin/restaurants/${r.id}`, {
                      method: "PATCH",
                      body: JSON.stringify({ featured: !r.featured }),
                    });
                    await load();
                  }}
                />
                <Button
                  label="Edit"
                  size="sm"
                  variant="primary"
                  onClick={() => setEditing(r)}
                />
                <Button
                  label="Delete"
                  size="sm"
                  variant="ghost"
                  onClick={async () => {
                    await adminApi(`/api/admin/restaurants/${r.id}`, {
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

      <div className="flex items-center justify-between pt-2 text-sm">
        <Text size="sm" color="secondary">
          Page {page} · Showing {items.length} of {total.toLocaleString("en-US")}
        </Text>
        <div className="flex gap-2">
          <Button
            label="Previous"
            size="sm"
            variant="secondary"
            isDisabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          />
          <Button
            label="Next"
            size="sm"
            variant="secondary"
            isDisabled={page * 15 >= total}
            onClick={() => setPage((p) => p + 1)}
          />
        </div>
      </div>

      {/* Edit Drawer */}
      <Drawer
        isOpen={Boolean(editing)}
        onOpenChange={(open) => !open && setEditing(null)}
        label="Edit Restaurant"
        side="end"
        width={520}
        padding={4}
      >
        {editing && (
          <form onSubmit={saveRestaurant} className="space-y-4 pb-8">
            <Heading level={2} weight="bold" className="!text-xl">
              {editing.id ? "Edit Restaurant" : "New Restaurant"}
            </Heading>
            <TextInput
              label="English Name"
              size="md"
              width="100%"
              isRequired
              value={editing.nameEnglish ?? ""}
              onChange={(v) => setEditing({ ...editing, nameEnglish: v })}
            />
            <TextInput
              label="Thai Name"
              size="md"
              width="100%"
              isRequired
              value={editing.nameThai ?? ""}
              onChange={(v) => setEditing({ ...editing, nameThai: v })}
            />
            {!editing.id && (
              <TextInput
                label="Slug"
                size="md"
                width="100%"
                isRequired
                value={editing.slug ?? ""}
                onChange={(v) => setEditing({ ...editing, slug: v })}
              />
            )}
            <div className="grid grid-cols-2 gap-3">
              <TextInput
                label="Province"
                size="md"
                width="100%"
                value={editing.province ?? "Bangkok"}
                onChange={(v) => setEditing({ ...editing, province: v })}
              />
              <TextInput
                label="Opening Hours"
                size="md"
                width="100%"
                value={editing.openingHours ?? ""}
                onChange={(v) => setEditing({ ...editing, openingHours: v })}
              />
            </div>
            <TextArea
              label="Description"
              rows={3}
              value={editing.description ?? ""}
              onChange={(v) => setEditing({ ...editing, description: v })}
            />
            <TextInput
              label="Google Maps URL"
              size="md"
              width="100%"
              value={editing.googleMapsUrl ?? ""}
              onChange={(v) => setEditing({ ...editing, googleMapsUrl: v })}
            />
            <TextInput
              label="Cover Image URL"
              size="md"
              width="100%"
              value={editing.image ?? ""}
              onChange={(v) => setEditing({ ...editing, image: v })}
            />
            <Selector
              label="Publication Status"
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
              <Button label="Save Restaurant" type="submit" variant="primary" />
            </div>
          </form>
        )}
      </Drawer>

      {/* Bulk Import Drawer */}
      <Drawer
        isOpen={importOpen}
        onOpenChange={setImportOpen}
        label="Bulk Import Restaurants"
        side="end"
        width={520}
        padding={4}
      >
        <div className="space-y-4">
          <Heading level={2} weight="bold" className="!text-xl">
            Import Shell Shuan Shim Catalogue
          </Heading>
          <Text size="sm" color="secondary">
            Upload a JSON catalogue file. Existing slugs are matched automatically so duplicate records are never created.
          </Text>
          <input
            type="file"
            accept=".json,application/json"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleImportFile(f);
            }}
            className="block w-full rounded-xl border border-stone-300 bg-white p-3 text-sm"
          />
          {importPreview && importPreview.preview && (
            <Card padding={4} variant="muted" elevation="none">
              <div className="space-y-2 text-sm">
                <p className="font-semibold">Import Preview</p>
                <p>Total rows in file: {importPreview.totalRows}</p>
                <p>New restaurants to create: {importPreview.newCount}</p>
                <p>Existing slugs to update: {importPreview.updateCount}</p>
                <p>
                  In-file duplicates skipped:{" "}
                  {importPreview.duplicateInFileCount}
                </p>
              </div>
            </Card>
          )}
          <div className="flex justify-end gap-2">
            <Button
              label="Cancel"
              variant="ghost"
              onClick={() => setImportOpen(false)}
            />
            <Button
              label="Confirm Import"
              variant="primary"
              isDisabled={!importPreview || !importRows.length}
              onClick={confirmImport}
            />
          </div>
        </div>
      </Drawer>
    </div>
  );
}
