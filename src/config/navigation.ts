export interface NavItem {
  key: "home" | "experiences" | "dayTours" | "nightTours" | "foodTours" | "faq";
  href: string;
}

export const primaryNavItems: NavItem[] = [
  { key: "home", href: "/" },
  { key: "experiences", href: "/experiences" },
  { key: "dayTours", href: "/#day-tours" },
  { key: "nightTours", href: "/#night-tours" },
  { key: "foodTours", href: "/#food-tours" },
  { key: "faq", href: "/#faq" },
];
