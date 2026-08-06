"use client";

import { useCallback } from "react";
import { translate } from "@/i18n";
import { useLocaleStore } from "@/stores/locale-store";

export function useTranslations() {
  const locale = useLocaleStore((s) => s.locale);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) =>
      translate(locale, key, vars),
    [locale]
  );

  return { t, locale };
}
