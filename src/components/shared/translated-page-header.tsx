"use client";

import type { ReactNode } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { useTranslations } from "@/hooks/use-translations";

interface TranslatedPageHeaderProps {
  titleKey: string;
  descriptionKey?: string;
  titleVars?: Record<string, string | number>;
  actions?: ReactNode;
}

export function TranslatedPageHeader({
  titleKey,
  descriptionKey,
  titleVars,
  actions,
}: TranslatedPageHeaderProps) {
  const { t } = useTranslations();

  return (
    <PageHeader
      title={t(titleKey, titleVars)}
      description={descriptionKey ? t(descriptionKey) : undefined}
      actions={actions}
    />
  );
}
