"use client";

import { useEffect, useMemo, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { budgetSchema, type BudgetInput } from "@/lib/validations/budget";
import { createBudget, updateBudget } from "@/lib/actions/budgets";
import type { BudgetProgress, Category } from "@/types/database";
import { CategoryIcon } from "@/components/shared/category-icon";
import { useTranslations } from "@/hooks/use-translations";

interface BudgetFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: Category[];
  budget?: BudgetProgress | null;
  defaultMonth?: number;
  defaultYear?: number;
}

export function BudgetForm({
  open,
  onOpenChange,
  categories,
  budget,
  defaultMonth,
  defaultYear,
}: BudgetFormProps) {
  const [isPending, startTransition] = useTransition();
  const isEdit = Boolean(budget);
  const { t } = useTranslations();
  const now = new Date();

  const form = useForm<BudgetInput>({
    resolver: zodResolver(budgetSchema),
    defaultValues: {
      category_id: "",
      amount: undefined as unknown as number,
      month: defaultMonth ?? now.getMonth() + 1,
      year: defaultYear ?? now.getFullYear(),
    },
  });

  useEffect(() => {
    if (budget) {
      form.reset({
        category_id: budget.categoryId,
        amount: budget.amount,
        month: defaultMonth ?? now.getMonth() + 1,
        year: defaultYear ?? now.getFullYear(),
      });
    } else if (open) {
      form.reset({
        category_id: "",
        amount: undefined as unknown as number,
        month: defaultMonth ?? now.getMonth() + 1,
        year: defaultYear ?? now.getFullYear(),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [budget, open, defaultMonth, defaultYear]);

  const expenseCategories = categories.filter((c) => c.type === "expense");
  const years = Array.from({ length: 5 }, (_, i) => now.getFullYear() - 1 + i);
  const categoryMap = useMemo(
    () => new Map(expenseCategories.map((c) => [c.id, c])),
    [expenseCategories]
  );

  const categoryId = form.watch("category_id");
  const month = form.watch("month");
  const year = form.watch("year");

  const onSubmit = (values: BudgetInput) => {
    startTransition(async () => {
      const result =
        isEdit && budget
          ? await updateBudget(budget.id, values)
          : await createBudget(values);

      if (!result.success) {
        toast.error(result.error ?? t("budgets.error"));
        return;
      }

      toast.success(isEdit ? t("budgets.updated") : t("budgets.created"));
      onOpenChange(false);
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (isPending) return;
        onOpenChange(next);
      }}
    >
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-[440px]">
        <div className="border-b border-border/60 bg-gradient-to-br from-primary/8 via-transparent to-transparent px-6 pt-6 pb-5">
          <DialogHeader className="gap-1.5 pr-8">
            <DialogTitle className="text-lg font-semibold tracking-tight">
              {isEdit ? t("budgets.editTitle") : t("budgets.newTitle")}
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed">
              {t("budgets.formDesc")}
            </DialogDescription>
          </DialogHeader>
        </div>

        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-5 px-6 py-5"
        >
          <div className="space-y-2">
            <Label className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {t("budgets.category")}
            </Label>
            <Select
              value={categoryId || null}
              onValueChange={(v) =>
                form.setValue("category_id", v ?? "", { shouldValidate: true })
              }
            >
              <SelectTrigger className="h-10 w-full min-w-0 rounded-xl px-3 pr-3.5">
                <SelectValue placeholder={t("budgets.selectCategory")}>
                  {(value: string | null) => {
                    if (!value) return null;
                    const cat = categoryMap.get(value);
                    if (!cat) return null;
                    return (
                      <span className="flex min-w-0 items-center gap-2">
                        <CategoryIcon
                          icon={cat.icon}
                          color={cat.color}
                          size="sm"
                        />
                        <span className="truncate">{cat.name}</span>
                      </span>
                    );
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {expenseCategories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    <span className="flex items-center gap-2">
                      <CategoryIcon
                        icon={cat.icon}
                        color={cat.color}
                        size="sm"
                      />
                      {cat.name}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.category_id ? (
              <p className="text-xs text-destructive">
                {form.formState.errors.category_id.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="budget-amount"
              className="text-xs font-medium tracking-wide text-muted-foreground uppercase"
            >
              {t("budgets.monthlyLimit")}
            </Label>
            <Input
              id="budget-amount"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              className="h-10 rounded-xl px-3 text-base font-semibold tabular-nums"
              {...form.register("amount")}
            />
            {form.formState.errors.amount ? (
              <p className="text-xs text-destructive">
                {form.formState.errors.amount.message}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {t("budgets.month")}
              </Label>
              <Select
                value={String(month)}
                onValueChange={(v) =>
                  form.setValue("month", Number(v), { shouldValidate: true })
                }
              >
                <SelectTrigger className="h-10 w-full min-w-0 rounded-xl px-3 pr-3.5">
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
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {t("budgets.year")}
              </Label>
              <Select
                value={String(year)}
                onValueChange={(v) =>
                  form.setValue("year", Number(v), { shouldValidate: true })
                }
              >
                <SelectTrigger className="h-10 w-full min-w-0 rounded-xl px-3 pr-3.5">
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
          </div>

          <DialogFooter className="-mx-6 -mb-5 mt-1 border-t border-border/60 bg-muted/30 px-6 py-4 sm:justify-between">
            <Button
              type="button"
              variant="ghost"
              className="h-10 rounded-xl"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              {t("budgets.cancel")}
            </Button>
            <Button
              type="submit"
              className="h-10 min-w-[120px] rounded-xl"
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="animate-spin" />
                  {t("budgets.saving")}
                </>
              ) : isEdit ? (
                t("budgets.save")
              ) : (
                t("budgets.createBtn")
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
