export interface NavItem {
  key: "home" | "experiences" | "dayTours" | "nightTours" | "foodTours" | "faq";
  href: string;
}

export const primaryNavItems: NavItem[] = [
  { key: "home", href: "/" },
  { key: "experiences", href: "/experiences" },
  { key: "dayTours", href: "/experiences?category=day-tour" },
  { key: "nightTours", href: "/experiences?category=night-tour" },
  { key: "foodTours", href: "/experiences?category=shell-shuan-shim" },
  { key: "faq", href: "/#faq" },
];
