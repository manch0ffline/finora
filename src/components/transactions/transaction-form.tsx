"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { format } from "date-fns";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  transactionSchema,
  type TransactionInput,
} from "@/lib/validations/transaction";
import {
  createTransaction,
  updateTransaction,
} from "@/lib/actions/transactions";
import type { Category, Transaction } from "@/types/database";
import { PAYMENT_METHODS } from "@/lib/constants";
import { CategoryIcon } from "@/components/shared/category-icon";
import { FormTypeToggle } from "@/components/shared/form-type-toggle";
import { useTranslations } from "@/hooks/use-translations";
import { cn } from "@/lib/utils";

interface TransactionFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: Category[];
  transaction?: Transaction | null;
}

const fieldClass = "h-10 w-full rounded-xl px-3";
const selectTriggerClass = "h-10 w-full min-w-0 rounded-xl px-3 pr-3.5";

export function TransactionForm({
  open,
  onOpenChange,
  categories,
  transaction,
}: TransactionFormProps) {
  const [isPending, startTransition] = useTransition();
  const isEdit = Boolean(transaction);
  const { t } = useTranslations();

  const form = useForm<TransactionInput>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: "expense",
      amount: 0,
      category_id: "",
      description: "",
      date: format(new Date(), "yyyy-MM-dd"),
      payment_method: "card",
    },
  });

  const type = form.watch("type");
  const categoryId = form.watch("category_id");
  const paymentMethod = form.watch("payment_method");

  const filteredCategories = useMemo(
    () => categories.filter((c) => c.type === type),
    [categories, type]
  );

  const categoryMap = useMemo(
    () => new Map(filteredCategories.map((c) => [c.id, c])),
    [filteredCategories]
  );

  useEffect(() => {
    if (transaction) {
      form.reset({
        type: transaction.type,
        amount: transaction.amount,
        category_id: transaction.category_id,
        description: transaction.description ?? "",
        date: transaction.date,
        payment_method: transaction.payment_method,
      });
    } else if (open) {
      form.reset({
        type: "expense",
        amount: undefined as unknown as number,
        category_id: "",
        description: "",
        date: format(new Date(), "yyyy-MM-dd"),
        payment_method: "card",
      });
    }
  }, [transaction, open, form]);

  useEffect(() => {
    const current = form.getValues("category_id");
    if (current && !filteredCategories.some((c) => c.id === current)) {
      form.setValue("category_id", "");
    }
  }, [type, filteredCategories, form]);

  const onSubmit = (values: TransactionInput) => {
    startTransition(async () => {
      const result =
        isEdit && transaction
          ? await updateTransaction(transaction.id, values)
          : await createTransaction(values);

      if (!result.success) {
        toast.error(result.error ?? t("transactions.error"));
        return;
      }

      toast.success(
        isEdit ? t("transactions.updated") : t("transactions.created")
      );
      onOpenChange(false);
      form.reset();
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
              {isEdit
                ? t("transactions.editTitle")
                : t("transactions.newTitle")}
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed">
              {isEdit
                ? t("transactions.editDesc")
                : t("transactions.newDesc")}
            </DialogDescription>
          </DialogHeader>
        </div>

        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-5 px-6 py-5"
        >
          <div className="space-y-2">
            <Label className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {t("transactions.type")}
            </Label>
            <FormTypeToggle
              value={type}
              onChange={(v) =>
                form.setValue("type", v, { shouldValidate: true })
              }
              incomeLabel={t("transactions.income")}
              expenseLabel={t("transactions.expense")}
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="amount"
              className="text-xs font-medium tracking-wide text-muted-foreground uppercase"
            >
              {t("transactions.amount")}
            </Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              className={cn(fieldClass, "text-base font-semibold tabular-nums")}
              {...form.register("amount")}
            />
            {form.formState.errors.amount ? (
              <p className="text-xs text-destructive">
                {form.formState.errors.amount.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {t("transactions.category")}
            </Label>
            <Select
              value={categoryId || null}
              onValueChange={(value) =>
                form.setValue("category_id", value ?? "", {
                  shouldValidate: true,
                })
              }
            >
              <SelectTrigger className={selectTriggerClass}>
                <SelectValue placeholder={t("transactions.selectCategory")}>
                  {(value: string | null) => {
                    if (!value) return null;
                    const cat = categoryMap.get(value);
                    if (!cat) return null;
                    return (
                      <span className="flex items-center gap-2">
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
                {filteredCategories.map((cat) => (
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

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label
                htmlFor="date"
                className="text-xs font-medium tracking-wide text-muted-foreground uppercase"
              >
                {t("transactions.date")}
              </Label>
              <Input
                id="date"
                type="date"
                className={fieldClass}
                {...form.register("date")}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {t("transactions.paymentMethod")}
              </Label>
              <Select
                value={paymentMethod}
                onValueChange={(value) =>
                  form.setValue(
                    "payment_method",
                    (value as TransactionInput["payment_method"]) ?? "card",
                    { shouldValidate: true }
                  )
                }
              >
                <SelectTrigger className={selectTriggerClass}>
                  <SelectValue placeholder={t("transactions.selectMethod")}>
                    {(value: string | null) =>
                      value ? t(`payment.${value}`) : null
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {PAYMENT_METHODS.map((m) => (
                    <SelectItem key={m.value} value={m.value}>
                      {t(`payment.${m.value}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="description"
              className="text-xs font-medium tracking-wide text-muted-foreground uppercase"
            >
              {t("transactions.descriptionLabel")}
            </Label>
            <Textarea
              id="description"
              rows={2}
              placeholder={t("transactions.optionalNote")}
              className="min-h-[72px] rounded-xl px-3 py-2.5"
              {...form.register("description")}
            />
          </div>

          <DialogFooter className="-mx-6 -mb-5 mt-2 border-t border-border/60 bg-muted/30 px-6 py-4 sm:justify-between">
            <Button
              type="button"
              variant="ghost"
              className="h-10 rounded-xl"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              {t("transactions.cancel")}
            </Button>
            <Button
              type="submit"
              className="h-10 min-w-[120px] rounded-xl"
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="animate-spin" />
                  {t("transactions.saving")}
                </>
              ) : isEdit ? (
                t("transactions.save")
              ) : (
                t("transactions.create")
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function useTransactionDialog() {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);

  const openCreate = () => {
    setEditing(null);
    setOpen(true);
  };

  const openEdit = (tx: Transaction) => {
    setEditing(tx);
    setOpen(true);
  };

  return { open, setOpen, editing, openCreate, openEdit };
}
