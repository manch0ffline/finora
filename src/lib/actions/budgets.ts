"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { budgetSchema, type BudgetInput } from "@/lib/validations/budget";
import type { ActionResult, Budget, BudgetProgress } from "@/types/database";
import { clampPercentage, toNumber } from "@/lib/utils";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

export async function getBudgets(
  month?: number,
  year?: number
): Promise<ActionResult<BudgetProgress[]>> {
  const { supabase, user } = await requireUser();
  if (!user) return { success: false, error: "Unauthorized" };

  const now = new Date();
  const m = month ?? now.getMonth() + 1;
  const y = year ?? now.getFullYear();

  const { data: budgets, error } = await supabase
    .from("budgets")
    .select("*, category:categories(*)")
    .eq("user_id", user.id)
    .eq("month", m)
    .eq("year", y);

  if (error) return { success: false, error: error.message };

  const start = `${y}-${String(m).padStart(2, "0")}-01`;
  const endDate = new Date(y, m, 0);
  const end = `${y}-${String(m).padStart(2, "0")}-${String(endDate.getDate()).padStart(2, "0")}`;

  const { data: expenses } = await supabase
    .from("transactions")
    .select("category_id, amount")
    .eq("user_id", user.id)
    .eq("type", "expense")
    .gte("date", start)
    .lte("date", end);

  const spentMap = new Map<string, number>();
  for (const tx of expenses ?? []) {
    const prev = spentMap.get(tx.category_id) ?? 0;
    spentMap.set(tx.category_id, prev + toNumber(tx.amount));
  }

  const progress: BudgetProgress[] = (budgets ?? []).map((b) => {
    const amount = toNumber(b.amount);
    const spent = spentMap.get(b.category_id) ?? 0;
    const remaining = amount - spent;
    return {
      id: b.id,
      categoryId: b.category_id,
      categoryName: b.category?.name ?? "Unknown",
      categoryColor: b.category?.color ?? "#6366f1",
      categoryIcon: b.category?.icon ?? "more-horizontal",
      amount,
      spent,
      remaining,
      percentage: clampPercentage((spent / amount) * 100),
    };
  });

  return { success: true, data: progress };
}

export async function createBudget(input: BudgetInput): Promise<ActionResult<Budget>> {
  const parsed = budgetSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0]?.message ?? "Invalid data" };
  }

  const { supabase, user } = await requireUser();
  if (!user) return { success: false, error: "Unauthorized" };

  const { data, error } = await supabase
    .from("budgets")
    .upsert(
      {
        user_id: user.id,
        category_id: parsed.data.category_id,
        amount: parsed.data.amount,
        month: parsed.data.month,
        year: parsed.data.year,
      },
      { onConflict: "user_id,category_id,month,year" }
    )
    .select("*, category:categories(*)")
    .single();

  if (error) return { success: false, error: error.message };

  revalidatePath("/budgets");
  revalidatePath("/dashboard");

  return { success: true, data: data as Budget };
}

export async function updateBudget(
  id: string,
  input: BudgetInput
): Promise<ActionResult<Budget>> {
  const parsed = budgetSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0]?.message ?? "Invalid data" };
  }

  const { supabase, user } = await requireUser();
  if (!user) return { success: false, error: "Unauthorized" };

  const { data, error } = await supabase
    .from("budgets")
    .update({
      category_id: parsed.data.category_id,
      amount: parsed.data.amount,
      month: parsed.data.month,
      year: parsed.data.year,
    })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("*, category:categories(*)")
    .single();

  if (error) return { success: false, error: error.message };

  revalidatePath("/budgets");
  revalidatePath("/dashboard");

  return { success: true, data: data as Budget };
}

export async function deleteBudget(id: string): Promise<ActionResult> {
  const { supabase, user } = await requireUser();
  if (!user) return { success: false, error: "Unauthorized" };

  const { error } = await supabase
    .from("budgets")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { success: false, error: error.message };

  revalidatePath("/budgets");
  revalidatePath("/dashboard");

  return { success: true };
}
