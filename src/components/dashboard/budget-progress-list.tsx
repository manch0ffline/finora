"use client";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { CategoryIcon } from "@/components/shared/category-icon";
import { AnimatedCard } from "@/components/shared/animated-card";
import type { BudgetProgress } from "@/types/database";
import { formatCurrency, cn } from "@/lib/utils";
import { useTranslations } from "@/hooks/use-translations";

interface BudgetProgressListProps {
  budgets: BudgetProgress[];
  currency?: string;
}

export function BudgetProgressList({
  budgets,
  currency = "USD",
}: BudgetProgressListProps) {
  const { t } = useTranslations();

  return (
    <AnimatedCard index={6}>
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div>
            <CardTitle>{t("dashboard.budgetProgress")}</CardTitle>
            <CardDescription>{t("dashboard.budgetProgressDesc")}</CardDescription>
          </div>
          <Button variant="outline" size="sm" render={<Link href="/budgets" />}>
            {t("dashboard.manage")}
          </Button>
        </CardHeader>
        <CardContent className="space-y-5">
          {budgets.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              {t("dashboard.noBudgets")}{" "}
              <Link href="/budgets" className="font-medium text-foreground underline-offset-4 hover:underline">
                {t("dashboard.createOne")}
              </Link>
            </p>
          ) : (
            budgets.slice(0, 5).map((budget) => {
              const over = budget.spent > budget.amount;
              return (
                <div key={budget.id} className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <CategoryIcon
                        icon={budget.categoryIcon}
                        color={budget.categoryColor}
                        size="sm"
                      />
                      <span className="truncate text-sm font-medium">
                        {budget.categoryName}
                      </span>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 text-xs tabular-nums text-muted-foreground",
                        over && "font-medium text-rose-600 dark:text-rose-400"
                      )}
                    >
                      {formatCurrency(budget.spent, currency)} /{" "}
                      {formatCurrency(budget.amount, currency)}
                    </span>
                  </div>
                  <Progress
                    value={Math.min(budget.percentage, 100)}
                    className={cn(over && "*:data-[slot=progress-indicator]:bg-rose-500")}
                  />
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </AnimatedCard>
  );
}
