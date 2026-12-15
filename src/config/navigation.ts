export interface NavItem {
  key:
    | "home"
    | "experiences"
    | "shellShuanShim"
    | "dayTours"
    | "nightTours"
    | "foodTours"
    | "faq";
  href: string;
}

export const primaryNavItems: NavItem[] = [
  { key: "experiences", href: "/experiences" },
  { key: "shellShuanShim", href: "/shell-shuan-shim" },
  { key: "faq", href: "/#about" },
];