"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { motion } from "framer-motion";
import { Check, Languages, Monitor, Moon, Sun, Palette } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useTranslations } from "@/hooks/use-translations";
import { useLocaleStore } from "@/stores/locale-store";
import { LOCALES, LOCALE_LABELS, type Locale } from "@/i18n";

const ease = [0.22, 1, 0.36, 1] as const;

export function SettingsPanel() {
  const { t } = useTranslations();
  const locale = useLocaleStore((s) => s.locale);
  const setLocale = useLocaleStore((s) => s.setLocale);
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const themes = [
    {
      id: "light" as const,
      label: t("settings.themeLight"),
      icon: Sun,
      preview: "bg-white border-border text-zinc-900",
    },
    {
      id: "dark" as const,
      label: t("settings.themeDark"),
      icon: Moon,
      preview: "bg-zinc-900 border-zinc-700 text-zinc-50",
    },
    {
      id: "system" as const,
      label: t("settings.themeSystem"),
      icon: Monitor,
      preview: "bg-gradient-to-br from-white to-zinc-900 border-border text-foreground",
    },
  ];

  const activeTheme = mounted ? theme ?? "system" : "system";

  return (
    <div className="mx-auto w-full max-w-2xl">
      <div className="mb-6 sm:mb-8">
        <PageHeader
          title={t("settings.title")}
          description={t("settings.description")}
          align="center"
        />
      </div>

      <div className="grid gap-6">
        {/* Theme */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease }}
        >
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2.5">
                <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Palette className="size-4" />
                </div>
                <div>
                  <CardTitle>{t("settings.appearance")}</CardTitle>
                  <CardDescription>{t("settings.appearanceDesc")}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <Label className="text-xs text-muted-foreground">
                {t("settings.theme")}
              </Label>
              <div className="grid gap-3 sm:grid-cols-3">
                {themes.map((item) => {
                  const Icon = item.icon;
                  const selected = activeTheme === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTheme(item.id)}
                      className={cn(
                        "relative flex flex-col items-start gap-3 rounded-2xl border p-4 text-left transition-all",
                        selected
                          ? "border-primary bg-primary/5 ring-2 ring-primary/30"
                          : "border-border bg-card hover:bg-muted/50"
                      )}
                    >
                      {selected ? (
                        <span className="absolute top-3 right-3 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                          <Check className="size-3" />
                        </span>
                      ) : null}
                      <div
                        className={cn(
                          "flex size-10 items-center justify-center rounded-xl border shadow-sm",
                          item.preview
                        )}
                      >
                        <Icon className="size-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{item.label}</p>
                        {item.id === "system" ? (
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {t("settings.themeSystemHint")}
                            {mounted && resolvedTheme
                              ? ` · ${resolvedTheme}`
                              : null}
                          </p>
                        ) : null}
                      </div>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Language */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.06, ease }}
        >
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2.5">
                <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Languages className="size-4" />
                </div>
                <div>
                  <CardTitle>{t("settings.language")}</CardTitle>
                  <CardDescription>{t("settings.languageDesc")}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid gap-2">
                {LOCALES.map((code) => {
                  const meta = LOCALE_LABELS[code as Locale];
                  const selected = locale === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setLocale(code)}
                      className={cn(
                        "flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all",
                        selected
                          ? "border-primary bg-primary/5 ring-2 ring-primary/30"
                          : "border-border hover:bg-muted/50"
                      )}
                    >
                      <span className="text-xl leading-none" aria-hidden>
                        {meta.flag}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">{meta.nativeName}</p>
                        <p className="text-xs text-muted-foreground">{meta.name}</p>
                      </div>
                      {selected ? (
                        <span className="flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                          <Check className="size-3.5" />
                        </span>
                      ) : (
                        <span className="size-6 rounded-full border border-border" />
                      )}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-muted-foreground">
                {t("settings.languageHint")}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <p className="text-center text-xs text-muted-foreground">
          {t("settings.savedLocally")}
        </p>
      </div>
    </div>
  );
}
