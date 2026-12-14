"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge, Button, Drawer, Icon, Text } from "@/components/astryx";
import type { AdminRole } from "@/generated/prisma/client";
import type { AdminSectionKey, AdminUserInfo } from "../types";
import {
  AdminBannersModule,
  AdminFaqsModule,
  AdminHomepageSectionsModule,
} from "./AdminCmsModules";
import { SiteEditor as AdminExperiencesModule } from "./SiteEditor";
import { AdminDashboardOverview } from "./AdminDashboardOverview";
import { AdminSignatureServicesModule } from "./AdminExperiencesModule";
import {
  AdminBookingsModule,
  AdminSettingsModule,
  AdminUsersModule,
} from "./AdminOperationsModules";
import { AdminRestaurantsModule } from "./AdminRestaurantsModule";
import {
  AdminMediaLibraryModule,
  AdminReviewsModule,
} from "./AdminReviewsMediaModules";

type NavGroup = {
  heading: string;
  scope: string;
  items: Array<{ key: AdminSectionKey; label: string }>;
};

const SIDEBAR_GROUPS: NavGroup[] = [
  {
    heading: "Home Page",
    scope: "cms",
    items: [
      { key: "hero-carousel", label: "Hero Carousel" },
      { key: "top-tours", label: "Top Tours" },
      { key: "site-images", label: "Website Images" },
      { key: "cms-sections", label: "Homepage Sections" },
      { key: "cms-banners", label: "Banner Library" },
      { key: "cms-placements", label: "Banner Placements" },
      { key: "cms-faqs", label: "FAQs" },
      { key: "cms-navigation", label: "Navigation" },
      { key: "cms-footer", label: "Footer Management" },
    ],
  },
  {
    heading: "Experiences",
    scope: "experiences",
    items: [
      { key: "experiences-all", label: "All Experiences" },
      { key: "experiences-day", label: "Day Tours" },
      { key: "experiences-night", label: "Night Tours" },
      { key: "experiences-food", label: "Shell Shuan Shim" },
      { key: "experiences-michelin", label: "Michelin Food Tours" },
      { key: "services", label: "Signature Services" },
    ],
  },
  {
    heading: "Reviews",
    scope: "reviews",
    items: [
      { key: "reviews-all", label: "All Reviews" },
      { key: "reviews-pending", label: "Pending Reviews" },
      { key: "reviews-approved", label: "Approved Reviews" },
      { key: "reviews-featured", label: "Featured Reviews" },
    ],
  },
  {
    heading: "Restaurants",
    scope: "restaurants",
    items: [
      { key: "restaurants-catalogue", label: "Restaurant Catalogue" },
      { key: "restaurants-featured", label: "Featured Restaurants" },
    ],
  },
  {
    heading: "Media Library",
    scope: "media",
    items: [{ key: "media-images", label: "Images & Uploads" }],
  },
  {
    heading: "Bookings",
    scope: "bookings",
    items: [
      { key: "bookings-all", label: "All Bookings" },
      { key: "bookings-customers", label: "Customers" },
      { key: "bookings-payments", label: "Payments" },
    ],
  },
  {
    heading: "System",
    scope: "settings",
    items: [
      { key: "languages", label: "Languages" },
      { key: "settings", label: "Settings" },
    ],
  },
  {
    heading: "Security",
    scope: "users",
    items: [{ key: "users", label: "Admin Users" }],
  },
];

const ROLE_SCOPES: Record<AdminRole, readonly string[]> = {
  SUPER_ADMIN: ["*"],
  CONTENT_MANAGER: [
    "dashboard",
    "cms",
    "experiences",
    "restaurants",
    "media",
    "settings",
  ],
  BOOKING_MANAGER: ["dashboard", "bookings"],
  REVIEWER: ["dashboard", "reviews"],
};

function canSeeGroup(role: AdminRole, scope: string) {
  const allowed = ROLE_SCOPES[role] ?? [];
  return allowed.includes("*") || allowed.includes(scope);
}

export function AdminWorkspace({
  admin,
  initialPreview,
}: {
  admin: AdminUserInfo;
  initialPreview: boolean;
}) {
  const router = useRouter();
  const [active, setActive] = useState<AdminSectionKey>("dashboard");
  const [preview, setPreview] = useState(initialPreview);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  async function togglePreview() {
    const next = !preview;
    await fetch("/api/admin/preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enabled: next }),
    });
    setPreview(next);
  }

  async function logout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const [expanded, setExpanded] = useState<string | null>("Home Page");
  const activeGroup = SIDEBAR_GROUPS.find((g) =>
    g.items.some((item) => item.key === active),
  );
  const activeItemLabel =
    active === "dashboard"
      ? "Dashboard"
      : (activeGroup?.items.find((i) => i.key === active)?.label ?? "Admin");

  const sidebarNav = (
    <nav aria-label="BKK Admin navigation" className="space-y-1 p-3">
      {canSeeGroup(admin.role, "dashboard") && (
        <div className="mb-3 border-b border-stone-200 pb-3">
          <button
            type="button"
            aria-current={active === "dashboard" ? "page" : undefined}
            onClick={() => {
              setActive("dashboard");
              setMobileMenuOpen(false);
              window.scrollTo({ top: 0, behavior: "instant" });
            }}
            className={`block w-full cursor-pointer rounded-xl px-4 py-2.5 text-start text-sm font-semibold transition-colors ${active === "dashboard" ? "bg-[#004c9e] text-white shadow-xs" : "text-[#112c4a] hover:bg-stone-100"}`}
          >
            Dashboard
          </button>
        </div>
      )}
      {SIDEBAR_GROUPS.filter((group) =>
        canSeeGroup(admin.role, group.scope),
      ).map((group) => {
        const open = expanded === group.heading;
        const current = group.items.some((item) => item.key === active);
        return (
          <div key={group.heading}>
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setExpanded(open ? null : group.heading)}
              className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-4 py-2.5 text-start text-sm font-semibold transition-colors ${open || current ? "bg-[#eef5fc] text-[#004c9e]" : "text-[#112c4a] hover:bg-stone-100"}`}
            >
              {group.heading}
              <span
                aria-hidden="true"
                className={`transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
              >
                <Icon icon="chevronDown" size="xsm" />
              </span>
            </button>
            {open && (
              <div className="my-1.5 ms-4 space-y-0.5 border-s-2 border-blue-100 ps-2">
                {group.items.map((item) => {
                  const isCurrent = active === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      aria-current={isCurrent ? "page" : undefined}
                      onClick={() => {
                        setActive(item.key);
                        setMobileMenuOpen(false);
                        window.scrollTo({ top: 0, behavior: "instant" });
                      }}
                      className={`block w-full cursor-pointer rounded-lg px-3 py-2 text-start text-sm font-medium transition-colors ${isCurrent ? "bg-[#004c9e] text-white" : "text-stone-700 hover:bg-[#fff0df] hover:text-[#112c4a]"}`}
                    >
                      {item.label}
                    </button>
                  );
                })}
                {group.scope === "bookings" && (
                  <Link
                    href="/admin/enquiries"
                    className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-[#004c9e] transition-colors hover:bg-[#fff0df]"
                  >
                    <span>Tour Enquiries &amp; Schedule</span>
                    <Icon icon="chevronRight" size="xsm" />
                  </Link>
                )}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#f6f8fb] lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 overflow-y-auto overscroll-contain border-e border-stone-200 bg-white lg:block">
        <div className="flex items-center gap-2.5 border-b border-stone-200 px-5 py-4">
          <Image
            src="/logos/bkk-logo.svg"
            alt="BKK Admin"
            width={32}
            height={32}
            className="h-8 w-8 rounded-lg"
          />
          <div>
            <p className="text-sm font-bold tracking-wider text-[#112c4a]">
              BKK ADMIN
            </p>
            <p className="text-[11px] text-stone-500">CMS &amp; Operations</p>
          </div>
        </div>
        {sidebarNav}
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 bg-white/95 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="lg:hidden">
              <Button
                label="Menu"
                size="sm"
                variant="secondary"
                isIconOnly
                icon={<Icon icon="menu" size="sm" />}
                onClick={() => setMobileMenuOpen(true)}
              />
            </div>
            <div className="flex items-center gap-1.5 text-sm">
              <span className="font-semibold text-stone-400">Admin</span>
              {activeGroup && (
                <>
                  <span className="text-stone-300">/</span>
                  <span className="hidden text-stone-500 sm:inline">
                    {activeGroup.heading}
                  </span>
                </>
              )}
              <span className="text-stone-300">/</span>
              <span className="font-semibold text-[#112c4a]">
                {activeItemLabel}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge label={admin.role} variant="info" />
            <Text size="xsm" color="secondary" className="hidden md:inline">
              {admin.name}
            </Text>
            <Button
              label={preview ? "Draft Preview: ON" : "Draft Preview: OFF"}
              size="sm"
              variant={preview ? "primary" : "secondary"}
              onClick={togglePreview}
            />
            <Button
              label="Public Site"
              size="sm"
              variant="ghost"
              href="/"
              target="_blank"
              endContent={<Icon icon="externalLink" size="xsm" />}
            />
            <Button
              label="Sign out"
              size="sm"
              variant="ghost"
              onClick={logout}
            />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          {(active === "top-tours" || active === "hero-carousel") && (
            <AdminExperiencesModule key={active} homeSection={active} />
          )}
          {active === "site-images" && (
            <AdminExperiencesModule preview={preview} imagesOnly />
          )}
          {active === "dashboard" && (
            <AdminDashboardOverview
              onNavigate={(target) => {
                setActive(target);
                const targetGroup = SIDEBAR_GROUPS.find((g) =>
                  g.items.some((i) => i.key === target),
                );
                if (targetGroup) setExpanded(targetGroup.heading);
                window.scrollTo({ top: 0, behavior: "instant" });
              }}
            />
          )}
          {active === "cms-sections" && <AdminHomepageSectionsModule />}
          {active === "cms-banners" && <AdminBannersModule />}
          {active === "cms-placements" && (
            <AdminBannersModule focusPlacements />
          )}
          {active === "cms-faqs" && <AdminFaqsModule />}
          {active === "cms-navigation" && (
            <AdminSettingsModule focus="navigation" />
          )}
          {active === "cms-footer" && <AdminSettingsModule focus="footer" />}

          {active === "experiences-all" && (
            <AdminExperiencesModule preview={preview} />
          )}
          {active === "experiences-day" && (
            <AdminExperiencesModule
              preview={preview}
              initialCategory="day-tour"
            />
          )}
          {active === "experiences-night" && (
            <AdminExperiencesModule
              preview={preview}
              initialCategory="night-tour"
            />
          )}
          {active === "experiences-food" && (
            <AdminExperiencesModule
              preview={preview}
              initialCategory="shell-shuan-shim"
            />
          )}
          {active === "experiences-michelin" && (
            <AdminExperiencesModule
              preview={preview}
              initialCategory="michelin-food"
            />
          )}
          {active === "services" && <AdminSignatureServicesModule />}

          {active === "restaurants-catalogue" && <AdminRestaurantsModule />}
          {active === "restaurants-featured" && (
            <AdminRestaurantsModule featuredOnly />
          )}

          {active === "media-images" && <AdminMediaLibraryModule />}

          {active === "reviews-all" && <AdminReviewsModule filter="all" />}
          {active === "reviews-pending" && (
            <AdminReviewsModule filter="pending" />
          )}
          {active === "reviews-approved" && (
            <AdminReviewsModule filter="approved" />
          )}
          {active === "reviews-featured" && (
            <AdminReviewsModule filter="featured" />
          )}

          {active === "bookings-all" && <AdminBookingsModule tab="bookings" />}
          {active === "bookings-customers" && (
            <AdminBookingsModule tab="customers" />
          )}
          {active === "bookings-payments" && (
            <AdminBookingsModule tab="payments" />
          )}

          {active === "languages" && <AdminSettingsModule focus="languages" />}
          {active === "settings" && <AdminSettingsModule focus="settings" />}
          {active === "users" && <AdminUsersModule />}
        </main>
      </div>

      <Drawer
        isOpen={mobileMenuOpen}
        onOpenChange={setMobileMenuOpen}
        label="BKK Admin Navigation"
        side="start"
        width={280}
        padding={2}
      >
        <div className="max-h-[90dvh] overflow-y-auto">{sidebarNav}</div>
      </Drawer>
    </div>
  );
}
