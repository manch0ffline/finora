"use client";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AnimatedCard } from "@/components/shared/animated-card";
import { ChartTooltipCard } from "@/components/charts/chart-tooltip";
import type { CategoryExpense } from "@/types/database";
import { formatCurrency } from "@/lib/utils";
import { useTranslations } from "@/hooks/use-translations";

interface ExpensePieChartProps {
  data: CategoryExpense[];
  currency?: string;
}

interface PieTooltipProps {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number;
    color?: string;
    payload?: { color?: string; name?: string };
  }>;
  currency: string;
  amountLabel: string;
}

function PieTooltip({
  active,
  payload,
  currency,
  amountLabel,
}: PieTooltipProps) {
  if (!active || !payload?.length) return null;
  const row = payload[0];
  const name = String(row.name ?? row.payload?.name ?? "");
  const value = Number(row.value ?? 0);
  const color = String(row.payload?.color ?? row.color ?? "#6366f1");

  return (
    <ChartTooltipCard
      active
      label={name}
      items={[
        {
          name: amountLabel,
          value: formatCurrency(value, currency),
          color,
        },
      ]}
    />
  );
}

export function ExpensePieChart({ data, currency = "USD" }: ExpensePieChartProps) {
  const { t } = useTranslations();
  const hasData = data.length > 0 && data.some((d) => d.value > 0);

  return (
    <AnimatedCard index={4} className="h-full">
      <Card className="h-full">
        <CardHeader>
          <CardTitle>{t("dashboard.expensesByCategory")}</CardTitle>
          <CardDescription>{t("dashboard.expensesByCategoryDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
          {!hasData ? (
            <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
              {t("dashboard.noExpenses")}
            </div>
          ) : (
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={90}
                    paddingAngle={3}
                    strokeWidth={0}
                  >
                    {data.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    content={
                      <PieTooltip
                        currency={currency}
                        amountLabel={t("charts.amount")}
                      />
                    }
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={40}
                    formatter={(value) => (
                      <span className="text-xs font-medium text-foreground/80">
                        {value}
                      </span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </AnimatedCard>
  );
}
