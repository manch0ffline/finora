"use client";

import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { BudgetProgressList } from "@/components/dashboard/budget-progress-list";
import { ExpensePieChart } from "@/components/charts/expense-pie-chart";
import { IncomeExpenseChart } from "@/components/charts/income-expense-chart";
import { useTranslations } from "@/hooks/use-translations";
import { formatCurrency } from "@/lib/utils";
import type { DashboardStats } from "@/types/database";

interface DashboardViewProps {
  stats: DashboardStats | null;
  error?: string;
  currency: string;
  firstName?: string | null;
}

export function DashboardView({
  stats,
  error,
  currency,
  firstName,
}: DashboardViewProps) {
  const { t } = useTranslations();

  const title = firstName
    ? t("dashboard.hello", { name: firstName })
    : t("dashboard.title");

  if (!stats) {
    return (
      <section aria-labelledby="page-title">
        <PageHeader title={title} description={t("dashboard.description")} />
        <p
          role="status"
          className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground"
        >
          {error ?? t("dashboard.loadError")}
        </p>
      </section>
    );
  }

  return (
    <section aria-labelledby="page-title" className="space-y-6">
      <PageHeader title={title} description={t("dashboard.description")} />

      <div className="space-y-6">
        <div
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          role="region"
          aria-label={t("dashboard.title")}
        >
          <StatCard
            title={t("dashboard.balance")}
            value={formatCurrency(stats.balance, currency)}
            description={t("dashboard.balanceDesc")}
            icon="wallet"
            trend={
              stats.balance > 0
                ? "positive"
                : stats.balance < 0
                  ? "negative"
                  : "neutral"
            }
            index={0}
          />
          <StatCard
            title={t("dashboard.incomeMonth")}
            value={formatCurrency(stats.monthlyIncome, currency)}
            description={t("dashboard.incomeDesc")}
            icon="trending-up"
            trend="positive"
            index={1}
          />
          <StatCard
            title={t("dashboard.expenseMonth")}
            value={formatCurrency(stats.monthlyExpense, currency)}
            description={t("dashboard.expenseDesc")}
            icon="trending-down"
            trend="negative"
            index={2}
          />
          <StatCard
            title={t("dashboard.netMonth")}
            value={formatCurrency(
              stats.monthlyIncome - stats.monthlyExpense,
              currency,
              { showSign: true }
            )}
            description={t("dashboard.netDesc")}
            icon="scale"
            trend={
              stats.monthlyIncome - stats.monthlyExpense >= 0
                ? "positive"
                : "negative"
            }
            index={3}
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <ExpensePieChart
            data={stats.expensesByCategory}
            currency={currency}
          />
          <IncomeExpenseChart data={stats.monthlyTrend} currency={currency} />
        </div>

        <BudgetProgressList budgets={stats.budgets} currency={currency} />
      </div>
    </section>
  );
}
