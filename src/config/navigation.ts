export interface NavItem {
  key: "home" | "experiences" | "dayTours" | "nightTours" | "foodTours" | "faq";
  href: string;
}

export const primaryNavItems: NavItem[] = [
  { key: "experiences", href: "/experiences" },
  { key: "faq", href: "/#about" },
];