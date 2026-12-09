import { defineRouting } from "next-intl/routing";
import { LOCALES } from "@/types/global";

export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: "en",
  localePrefix: "as-needed",
});
