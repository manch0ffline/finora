"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  DEFAULT_LOCALE,
  isLocale,
  type Locale,
} from "@/i18n/types";

interface LocaleState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  hydrated: boolean;
  setHydrated: (value: boolean) => void;
}

export const useLocaleStore = create<LocaleState>()(
  persist(
    (set) => ({
      locale: DEFAULT_LOCALE,
      hydrated: false,
      setLocale: (locale) => {
        if (!isLocale(locale)) return;
        set({ locale });
        if (typeof document !== "undefined") {
          document.documentElement.lang = locale;
        }
      },
      setHydrated: (value) => set({ hydrated: value }),
    }),
    {
      name: "finora-locale",
      partialize: (state) => ({ locale: state.locale }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
        if (state?.locale && typeof document !== "undefined") {
          document.documentElement.lang = state.locale;
        }
      },
    }
  )
);
