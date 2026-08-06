import type { Dictionary } from "@/i18n/dictionaries/en";
import { en } from "@/i18n/dictionaries/en";
import { pl } from "@/i18n/dictionaries/pl";
import { uk } from "@/i18n/dictionaries/uk";
import type { Locale } from "@/i18n/types";
import { DEFAULT_LOCALE } from "@/i18n/types";

export const dictionaries: Record<Locale, Dictionary> = {
  en,
  pl,
  uk,
};

export type TranslationKey = Leaves<Dictionary>;

type Leaves<T, P extends string = ""> = T extends object
  ? {
      [K in keyof T & string]: Leaves<
        T[K],
        P extends "" ? K : `${P}.${K}`
      >;
    }[keyof T & string]
  : P;

function getByPath(obj: unknown, path: string): string | undefined {
  const parts = path.split(".");
  let current: unknown = obj;
  for (const part of parts) {
    if (current == null || typeof current !== "object") return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return typeof current === "string" ? current : undefined;
}

export function translate(
  locale: Locale,
  key: string,
  vars?: Record<string, string | number>
): string {
  const dict = dictionaries[locale] ?? dictionaries[DEFAULT_LOCALE];
  let text =
    getByPath(dict, key) ??
    getByPath(dictionaries[DEFAULT_LOCALE], key) ??
    key;

  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.replaceAll(`{${name}}`, String(value));
    }
  }

  return text;
}

export { LOCALES, DEFAULT_LOCALE, LOCALE_LABELS, isLocale } from "@/i18n/types";
export type { Locale } from "@/i18n/types";
