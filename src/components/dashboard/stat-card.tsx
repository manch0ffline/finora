"use client";

import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Scale,
  type LucideIcon,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AnimatedCard } from "@/components/shared/animated-card";
import { cn } from "@/lib/utils";

const ICONS = {
  wallet: Wallet,
  "trending-up": TrendingUp,
  "trending-down": TrendingDown,
  scale: Scale,
} as const satisfies Record<string, LucideIcon>;

export type StatCardIcon = keyof typeof ICONS;

interface StatCardProps {
  title: string;
  value: string;
  description?: string;
  /** Icon name — serializable across Server → Client boundary */
  icon: StatCardIcon;
  trend?: "positive" | "negative" | "neutral";
  index?: number;
}

export function StatCard({
  title,
  value,
  description,
  icon,
  trend = "neutral",
  index = 0,
}: StatCardProps) {
  const Icon = ICONS[icon] ?? Wallet;

  return (
    <AnimatedCard index={index}>
      <Card className="h-full transition-shadow hover:shadow-md">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {title}
          </CardTitle>
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="size-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div
            className={cn(
              "text-2xl font-semibold tracking-tight",
              trend === "positive" && "text-emerald-600 dark:text-emerald-400",
              trend === "negative" && "text-rose-600 dark:text-rose-400"
            )}
          >
            {value}
          </div>
          {description ? (
            <p className="mt-1 text-xs text-muted-foreground">{description}</p>
          ) : null}
        </CardContent>
      </Card>
    </AnimatedCard>
  );
}
