"use client";

import { useState, useTransition } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { MoreHorizontal, Pencil, PiggyBank, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { CategoryIcon } from "@/components/shared/category-icon";
import { EmptyState } from "@/components/shared/empty-state";
import { AnimatedCard } from "@/components/shared/animated-card";
import { BudgetForm } from "@/components/budgets/budget-form";
import { deleteBudget } from "@/lib/actions/budgets";
import type { BudgetProgress, Category } from "@/types/database";
import { formatCurrency, cn } from "@/lib/utils";
import { useTranslations } from "@/hooks/use-translations";
import { Spinner } from "@/components/shared/spinner";

interface BudgetListProps {
  budgets: BudgetProgress[];
  categories: Category[];
  month: number;
  year: number;
  currency?: string;
}

export function BudgetList({
  budgets,
  categories,
  month,
  year,
  currency = "USD",
}: BudgetListProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<BudgetProgress | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const { t } = useTranslations();
  const now = new Date();
  const years = Array.from({ length: 5 }, (_, i) => now.getFullYear() - 1 + i);
  const monthName = t(`months.${month}`);

  const updatePeriod = (m: number, y: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("month", String(m));
    params.set("year", String(y));
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleDelete = () => {
    if (!deleteId) return;
    startTransition(async () => {
      const result = await deleteBudget(deleteId);
      if (!result.success) {
        toast.error(result.error ?? t("budgets.deleteFailed"));
        return;
      }
      toast.success(t("budgets.deleted"));
      setDeleteId(null);
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2.5">
          <Select
            value={String(month)}
            onValueChange={(v) => updatePeriod(Number(v), year)}
          >
            <SelectTrigger className="h-11 min-w-[10rem] justify-between gap-2 rounded-full border-0 bg-muted/70 px-4 pr-4 shadow-none hover:bg-muted dark:bg-muted/50">
              <SelectValue>
                {(value: string | null) =>
                  value ? t(`months.${value}`) : null
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 12 }, (_, idx) => (
                <SelectItem key={idx + 1} value={String(idx + 1)}>
                  {t(`months.${idx + 1}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={String(year)}
            onValueChange={(v) => updatePeriod(month, Number(v))}
          >
            <SelectTrigger className="h-11 min-w-[6.5rem] justify-between gap-2 rounded-full border-0 bg-muted/70 px-4 pr-4 shadow-none hover:bg-muted dark:bg-muted/50">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {years.map((y) => (
                <SelectItem key={y} value={String(y)}>
                  {y}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button
          size="lg"
          className="h-11 rounded-full px-5 shadow-sm"
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
        >
          <Plus className="size-4" />
          {t("budgets.add")}
        </Button>
      </div>

      {budgets.length === 0 ? (
        <EmptyState
          icon={PiggyBank}
          title={t("budgets.emptyTitle")}
          description={t("budgets.emptyDesc")}
          action={
            <Button
              onClick={() => {
                setEditing(null);
                setOpen(true);
              }}
            >
              <Plus />
              {t("budgets.create")}
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {budgets.map((budget, index) => {
            const over = budget.spent > budget.amount;
            return (
              <AnimatedCard key={budget.id} index={index}>
                <Card className="h-full transition-shadow hover:shadow-md">
                  <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0">
                    <div className="flex items-center gap-2.5">
                      <CategoryIcon
                        icon={budget.categoryIcon}
                        color={budget.categoryColor}
                      />
                      <div>
                        <CardTitle className="text-base">
                          {budget.categoryName}
                        </CardTitle>
                        <p className="text-xs text-muted-foreground">
                          {monthName} {year}
                        </p>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={t("common.actions")}
                          />
                        }
                      >
                        <MoreHorizontal />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => {
                            setEditing(budget);
                            setOpen(true);
                          }}
                        >
                          <Pencil />
                          {t("budgets.edit")}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          variant="destructive"
                          onClick={() => setDeleteId(budget.id)}
                        >
                          <Trash2 />
                          {t("budgets.delete")}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-end justify-between gap-2">
                      <div>
                        <p className="text-xs text-muted-foreground">
                          {t("budgets.spent")}
                        </p>
                        <p
                          className={cn(
                            "text-xl font-semibold tabular-nums",
                            over && "text-rose-600 dark:text-rose-400"
                          )}
                        >
                          {formatCurrency(budget.spent, currency)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">
                          {t("budgets.limit")}
                        </p>
                        <p className="text-sm font-medium tabular-nums">
                          {formatCurrency(budget.amount, currency)}
                        </p>
                      </div>
                    </div>
                    <Progress value={Math.min(budget.percentage, 100)} />
                    <p
                      className={cn(
                        "text-xs",
                        over
                          ? "font-medium text-rose-600 dark:text-rose-400"
                          : "text-muted-foreground"
                      )}
                    >
                      {over
                        ? t("budgets.overBy", {
                            amount: formatCurrency(
                              Math.abs(budget.remaining),
                              currency
                            ),
                          })
                        : t("budgets.remaining", {
                            amount: formatCurrency(budget.remaining, currency),
                            pct: Math.round(budget.percentage),
                          })}
                    </p>
                  </CardContent>
                </Card>
              </AnimatedCard>
            );
          })}
        </div>
      )}

      <BudgetForm
        open={open}
        onOpenChange={setOpen}
        categories={categories}
        budget={editing}
        defaultMonth={month}
        defaultYear={year}
      />

      <AlertDialog
        open={Boolean(deleteId)}
        onOpenChange={(o) => {
          if (isPending) return;
          if (!o) setDeleteId(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("budgets.deleteTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("budgets.deleteDesc")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("budgets.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={handleDelete}
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Spinner size="sm" className="text-current [&_svg]:text-current" />
                  {t("common.loading")}
                </>
              ) : (
                t("budgets.delete")
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
