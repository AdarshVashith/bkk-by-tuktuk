export const LOCALES = ["en", "ja", "ko", "zh", "ar"] as const;
export type AppLocale = (typeof LOCALES)[number];

export const RTL_LOCALES: readonly AppLocale[] = ["ar"] as const;

export interface LocaleOption {
  code: AppLocale;
  label: string;
  nativeLabel: string;
  dir: "ltr" | "rtl";
}

export const LOCALE_OPTIONS: LocaleOption[] = [
  { code: "en", label: "English", nativeLabel: "English", dir: "ltr" },
  { code: "ja", label: "Japanese", nativeLabel: "日本語", dir: "ltr" },
  { code: "ko", label: "Korean", nativeLabel: "한국어", dir: "ltr" },
  { code: "zh", label: "Chinese", nativeLabel: "中文", dir: "ltr" },
  { code: "ar", label: "Arabic", nativeLabel: "العربية", dir: "rtl" },
];
