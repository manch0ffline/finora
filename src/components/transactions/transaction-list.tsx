"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import {
  MoreHorizontal,
  Pencil,
  Trash2,
  Search,
  Plus,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import {
  TransactionForm,
  useTransactionDialog,
} from "@/components/transactions/transaction-form";
import { deleteTransaction } from "@/lib/actions/transactions";
import type { Category, Transaction } from "@/types/database";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import { PAYMENT_METHODS } from "@/lib/constants";
import { ArrowLeftRight } from "lucide-react";
import { useTranslations } from "@/hooks/use-translations";
import { Spinner } from "@/components/shared/spinner";

interface TransactionListProps {
  transactions: Transaction[];
  categories: Category[];
  total: number;
  page: number;
  pageSize: number;
  currency?: string;
}

export function TransactionList({
  transactions,
  categories,
  total,
  page,
  pageSize,
  currency = "USD",
}: TransactionListProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const dialog = useTransactionDialog();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const { t } = useTranslations();

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const updateParams = (updates: Record<string, string | undefined>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (!value || value === "all" || value === "") params.delete(key);
      else params.set(key, value);
    });
    if (!("page" in updates)) params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
  };

  const paymentLabel = useMemo(() => {
    return (value: string) => {
      const key = `payment.${value}` as const;
      const translated = t(key);
      if (translated !== key) return translated;
      return PAYMENT_METHODS.find((m) => m.value === value)?.label ?? value;
    };
  }, [t]);

  const handleDelete = () => {
    if (!deleteId) return;
    startTransition(async () => {
      const result = await deleteTransaction(deleteId);
      if (!result.success) {
        toast.error(result.error ?? t("transactions.deleteFailed"));
        return;
      }
      toast.success(t("transactions.deleted"));
      setDeleteId(null);
    });
  };

  const typeFilter = searchParams.get("type") ?? "all";
  const categoryFilter = searchParams.get("category_id") ?? "all";
  const fromFilter = searchParams.get("from") ?? "";
  const toFilter = searchParams.get("to") ?? "";
  const categoryNameMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories]
  );

  const controlClass =
    "h-11 rounded-full border-0 bg-muted/70 px-4 text-sm shadow-none hover:bg-muted dark:bg-muted/50 dark:hover:bg-muted/70";
  const selectControlClass = cn(
    controlClass,
    "justify-between gap-2 pr-4 pl-4"
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative min-w-0 flex-1 lg:max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={t("transactions.search")}
            className={cn(
              controlClass,
              "w-full border-0 bg-muted/70 pl-11 dark:bg-muted/50"
            )}
            defaultValue={searchParams.get("search") ?? ""}
            onChange={(e) => {
              const value = e.target.value;
              window.clearTimeout(
                (window as unknown as { __txSearch?: number }).__txSearch
              );
              (window as unknown as { __txSearch?: number }).__txSearch =
                window.setTimeout(
                  () => updateParams({ search: value, page: "1" }),
                  350
                );
            }}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Select
            value={typeFilter}
            onValueChange={(v) => updateParams({ type: v ?? "all", page: "1" })}
          >
            <SelectTrigger className={cn(selectControlClass, "min-w-[9.5rem]")}>
              <SelectValue>
                {(value: string | null) => {
                  if (!value || value === "all") return t("transactions.allTypes");
                  if (value === "income") return t("transactions.income");
                  if (value === "expense") return t("transactions.expense");
                  return value;
                }}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("transactions.allTypes")}</SelectItem>
              <SelectItem value="income">{t("transactions.income")}</SelectItem>
              <SelectItem value="expense">{t("transactions.expense")}</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={categoryFilter}
            onValueChange={(v) =>
              updateParams({ category_id: v ?? "all", page: "1" })
            }
          >
            <SelectTrigger className={cn(selectControlClass, "min-w-[11rem]")}>
              <SelectValue>
                {(value: string | null) => {
                  if (!value || value === "all")
                    return t("transactions.allCategories");
                  return categoryNameMap.get(value) ?? value;
                }}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                {t("transactions.allCategories")}
              </SelectItem>
              {categories.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <DateFilterField
            value={fromFilter}
            placeholder={t("transactions.fromDate")}
            className={controlClass}
            onChange={(value) => updateParams({ from: value, page: "1" })}
          />
          <DateFilterField
            value={toFilter}
            placeholder={t("transactions.toDate")}
            className={controlClass}
            onChange={(value) => updateParams({ to: value, page: "1" })}
          />

          <Button
            size="lg"
            className="h-11 rounded-full px-5 shadow-sm"
            onClick={dialog.openCreate}
          >
            <Plus className="size-4" />
            {t("transactions.add")}
          </Button>
        </div>
      </div>

      {transactions.length === 0 ? (
        <EmptyState
          icon={ArrowLeftRight}
          title={t("transactions.emptyTitle")}
          description={t("transactions.emptyDesc")}
          action={
            <Button onClick={dialog.openCreate}>
              <Plus />
              {t("transactions.addTransaction")}
            </Button>
          }
        />
      ) : (
        <div className="space-y-2">
          {transactions.map((tx, index) => (
            <AnimatedCard key={tx.id} index={index}>
              <div className="flex items-center gap-3 rounded-xl border bg-card p-3 shadow-sm ring-1 ring-foreground/5 transition-shadow hover:shadow-md sm:p-4">
                <CategoryIcon
                  icon={tx.category?.icon ?? "more-horizontal"}
                  color={tx.category?.color ?? "#6366f1"}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate font-medium">
                      {tx.description ||
                        tx.category?.name ||
                        t("transactions.title")}
                    </p>
                    <Badge
                      variant="secondary"
                      className={cn(
                        tx.type === "income"
                          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                          : "bg-rose-500/10 text-rose-700 dark:text-rose-400"
                      )}
                    >
                      {t(`transactions.${tx.type}`)}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {tx.category?.name} · {formatDate(tx.date)} ·{" "}
                    {paymentLabel(tx.payment_method)}
                  </p>
                </div>
                <div
                  className={cn(
                    "shrink-0 text-right text-sm font-semibold tabular-nums sm:text-base",
                    tx.type === "income"
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-rose-600 dark:text-rose-400"
                  )}
                >
                  {tx.type === "income" ? "+" : "−"}
                  {formatCurrency(tx.amount, currency)}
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
                    <DropdownMenuItem onClick={() => dialog.openEdit(tx)}>
                      <Pencil />
                      {t("transactions.edit")}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={() => setDeleteId(tx.id)}
                    >
                      <Trash2 />
                      {t("transactions.delete")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </AnimatedCard>
          ))}
        </div>
      )}

      {totalPages > 1 ? (
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-muted-foreground">
            {t("transactions.pageOf", {
              page,
              totalPages,
              total,
            })}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => updateParams({ page: String(page - 1) })}
            >
              <ChevronLeft />
              {t("transactions.prev")}
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => updateParams({ page: String(page + 1) })}
            >
              {t("transactions.next")}
              <ChevronRight />
            </Button>
          </div>
        </div>
      ) : null}

      <TransactionForm
        open={dialog.open}
        onOpenChange={dialog.setOpen}
        categories={categories}
        transaction={dialog.editing}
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
            <AlertDialogTitle>{t("transactions.deleteTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("transactions.deleteDesc")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("transactions.cancel")}</AlertDialogCancel>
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
                t("transactions.delete")
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/** Date filter with visible placeholder when empty (native date inputs look blank on mobile). */
function DateFilterField({
  value,
  placeholder,
  className,
  onChange,
}: {
  value: string;
  placeholder: string;
  className?: string;
  onChange: (value: string) => void;
}) {
  const empty = !value;

  return (
    <div className="relative min-w-0 flex-1 basis-[calc(50%-0.35rem)] sm:flex-none sm:basis-auto">
      <Input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={placeholder}
        className={cn(
          className,
          "w-full min-w-0 sm:w-[10.75rem]",
          // Extra room so the native calendar icon is not glued to the edge
          "pr-3.5 pl-4",
          empty &&
            "text-transparent [&::-webkit-datetime-edit]:text-transparent [&::-webkit-datetime-edit-fields-wrapper]:opacity-0"
        )}
      />
      {empty ? (
        <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-sm text-muted-foreground">
          {placeholder}
        </span>
      ) : null}
    </div>
  );
}
