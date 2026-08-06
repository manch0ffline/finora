"use client";

import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type TxType = "income" | "expense";

interface FormTypeToggleProps {
  value: TxType;
  onChange: (value: TxType) => void;
  incomeLabel: string;
  expenseLabel: string;
  className?: string;
}

export function FormTypeToggle({
  value,
  onChange,
  incomeLabel,
  expenseLabel,
  className,
}: FormTypeToggleProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-1 rounded-xl border border-border/80 bg-muted/40 p-1",
        className
      )}
      role="group"
    >
      <button
        type="button"
        onClick={() => onChange("expense")}
        className={cn(
          "inline-flex h-10 items-center justify-center gap-2 rounded-lg text-sm font-medium transition-all",
          value === "expense"
            ? "bg-rose-500/15 text-rose-600 shadow-sm ring-1 ring-rose-500/25 dark:text-rose-400"
            : "text-muted-foreground hover:bg-background/60 hover:text-foreground"
        )}
      >
        <ArrowDownLeft className="size-4" aria-hidden />
        {expenseLabel}
      </button>
      <button
        type="button"
        onClick={() => onChange("income")}
        className={cn(
          "inline-flex h-10 items-center justify-center gap-2 rounded-lg text-sm font-medium transition-all",
          value === "income"
            ? "bg-emerald-500/15 text-emerald-600 shadow-sm ring-1 ring-emerald-500/25 dark:text-emerald-400"
            : "text-muted-foreground hover:bg-background/60 hover:text-foreground"
        )}
      >
        <ArrowUpRight className="size-4" aria-hidden />
        {incomeLabel}
      </button>
    </div>
  );
}
