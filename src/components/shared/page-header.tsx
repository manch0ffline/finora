"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  align?: "start" | "center";
  /** Use only one h1 per page — default true */
  asH1?: boolean;
}

export function PageHeader({
  title,
  description,
  actions,
  align = "start",
  asH1 = true,
}: PageHeaderProps) {
  const HeadingTag = asH1 ? "h1" : "h2";

  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={cn(
        align === "center"
          ? "mb-0 flex flex-col items-center gap-4 text-center"
          : "mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between"
      )}
    >
      <div className="space-y-1">
        <HeadingTag
          id={asH1 ? "page-title" : undefined}
          className="text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          {title}
        </HeadingTag>
        {description ? (
          <p className="text-sm text-muted-foreground sm:text-base">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </motion.header>
  );
}
