"use client";

import { useEffect } from "react";
import { useLocaleStore } from "@/stores/locale-store";

/**
 * Syncs <html lang> after Zustand rehydrates locale from localStorage.
 */
export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const locale = useLocaleStore((s) => s.locale);
  const hydrated = useLocaleStore((s) => s.hydrated);
  const setHydrated = useLocaleStore((s) => s.setHydrated);

  useEffect(() => {
    // In case persist finished before mount listener
    const unsub = useLocaleStore.persist.onFinishHydration(() => {
      setHydrated(true);
    });
    if (useLocaleStore.persist.hasHydrated()) {
      setHydrated(true);
    }
    return unsub;
  }, [setHydrated]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale, hydrated]);

  return <>{children}</>;
}
