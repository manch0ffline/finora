export const LOCALES = ["en", "pl", "uk"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_LABELS: Record<
  Locale,
  { name: string; nativeName: string; flag: string }
> = {
  en: { name: "English", nativeName: "English", flag: "🇬🇧" },
  pl: { name: "Polish", nativeName: "Polski", flag: "🇵🇱" },
  uk: { name: "Ukrainian", nativeName: "Українська", flag: "🇺🇦" },
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && LOCALES.includes(value as Locale);
}
