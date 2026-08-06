"use client";

import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AnimatedCard } from "@/components/shared/animated-card";
import { ChartTooltipCard } from "@/components/charts/chart-tooltip";
import type { MonthlyTrend } from "@/types/database";
import { formatCurrency } from "@/lib/utils";
import { useTranslations } from "@/hooks/use-translations";

interface IncomeExpenseChartProps {
  data: MonthlyTrend[];
  currency?: string;
}

interface BarTooltipProps {
  active?: boolean;
  label?: string;
  payload?: Array<{
    dataKey?: string | number;
    name?: string;
    value?: number;
    color?: string;
  }>;
  currency: string;
  incomeLabel: string;
  expenseLabel: string;
}

function BarTooltip({
  active,
  label,
  payload,
  currency,
  incomeLabel,
  expenseLabel,
}: BarTooltipProps) {
  if (!active || !payload?.length) return null;

  const items = payload.map((entry) => {
    const key = String(entry.dataKey ?? entry.name ?? "");
    const name =
      key === "income" ? incomeLabel : key === "expense" ? expenseLabel : key;
    return {
      name,
      value: formatCurrency(Number(entry.value ?? 0), currency),
      color: String(entry.color ?? "#888"),
    };
  });

  return <ChartTooltipCard active label={label} items={items} />;
}

export function IncomeExpenseChart({
  data,
  currency = "USD",
}: IncomeExpenseChartProps) {
  const { t } = useTranslations();
  const hasData = data.some((d) => d.income > 0 || d.expense > 0);

  const chartData = useMemo(
    () =>
      data.map((row) => ({
        ...row,
        monthLabel: t(`monthsShort.${row.monthIndex || 1}`),
      })),
    [data, t]
  );

  const incomeLabel = t("charts.income");
  const expenseLabel = t("charts.expense");

  return (
    <AnimatedCard index={5} className="h-full">
      <Card className="h-full">
        <CardHeader>
          <CardTitle>{t("dashboard.incomeVsExpense")}</CardTitle>
          <CardDescription>{t("dashboard.incomeVsExpenseDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
          {!hasData ? (
            <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
              {t("dashboard.noTrendData")}
            </div>
          ) : (
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} barGap={4}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    className="stroke-border"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="monthLabel"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                    tickFormatter={(v) =>
                      new Intl.NumberFormat("en", {
                        notation: "compact",
                        maximumFractionDigits: 1,
                      }).format(v)
                    }
                  />
                  <Tooltip
                    cursor={{ fill: "var(--muted)", opacity: 0.35 }}
                    content={
                      <BarTooltip
                        currency={currency}
                        incomeLabel={incomeLabel}
                        expenseLabel={expenseLabel}
                      />
                    }
                  />
                  <Legend
                    formatter={(value) => (
                      <span className="text-xs font-medium text-foreground/80">
                        {value === "income"
                          ? incomeLabel
                          : value === "expense"
                            ? expenseLabel
                            : value}
                      </span>
                    )}
                  />
                  <Bar
                    dataKey="income"
                    name="income"
                    fill="#10b981"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                  />
                  <Bar
                    dataKey="expense"
                    name="expense"
                    fill="#f43f5e"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </AnimatedCard>
  );
}
