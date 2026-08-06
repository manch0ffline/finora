"use server";

import {
  startOfMonth,
  endOfMonth,
  subMonths,
  format,
  parseISO,
} from "date-fns";
import { createClient } from "@/lib/supabase/server";
import type {
  ActionResult,
  BudgetProgress,
  CategoryExpense,
  DashboardStats,
  MonthlyTrend,
  Profile,
} from "@/types/database";
import { clampPercentage, toNumber } from "@/lib/utils";

export async function getDashboardStats(): Promise<ActionResult<DashboardStats>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { success: false, error: "Unauthorized" };

  const now = new Date();
  const monthStart = format(startOfMonth(now), "yyyy-MM-dd");
  const monthEnd = format(endOfMonth(now), "yyyy-MM-dd");
  const sixMonthsAgo = format(startOfMonth(subMonths(now, 5)), "yyyy-MM-dd");

  const [allTxRes, monthTxRes, budgetsRes, categoriesRes] = await Promise.all([
    supabase
      .from("transactions")
      .select("amount, type")
      .eq("user_id", user.id),
    supabase
      .from("transactions")
      .select("amount, type, category_id, date, category:categories(name, color, icon)")
      .eq("user_id", user.id)
      .gte("date", sixMonthsAgo)
      .lte("date", monthEnd),
    supabase
      .from("budgets")
      .select("*, category:categories(*)")
      .eq("user_id", user.id)
      .eq("month", now.getMonth() + 1)
      .eq("year", now.getFullYear()),
    supabase.from("categories").select("id, name, color, icon").eq("user_id", user.id),
  ]);

  if (allTxRes.error) return { success: false, error: allTxRes.error.message };
  if (monthTxRes.error) return { success: false, error: monthTxRes.error.message };

  let balance = 0;
  for (const tx of allTxRes.data ?? []) {
    const amount = toNumber(tx.amount);
    balance += tx.type === "income" ? amount : -amount;
  }

  let monthlyIncome = 0;
  let monthlyExpense = 0;
  const expenseByCat = new Map<string, { name: string; color: string; icon: string; value: number }>();
  const trendMap = new Map<string, { income: number; expense: number }>();

  // Initialize last 6 months
  for (let i = 5; i >= 0; i--) {
    const d = subMonths(now, i);
    const key = format(d, "yyyy-MM");
    trendMap.set(key, { income: 0, expense: 0 });
  }

  for (const tx of monthTxRes.data ?? []) {
    const amount = toNumber(tx.amount);
    const dateStr = tx.date as string;
    const monthKey = format(parseISO(dateStr), "yyyy-MM");

    if (trendMap.has(monthKey)) {
      const bucket = trendMap.get(monthKey)!;
      if (tx.type === "income") bucket.income += amount;
      else bucket.expense += amount;
    }

    if (dateStr >= monthStart && dateStr <= monthEnd) {
      if (tx.type === "income") {
        monthlyIncome += amount;
      } else {
        monthlyExpense += amount;
        const cat = Array.isArray(tx.category) ? tx.category[0] : tx.category;
        const key = tx.category_id as string;
        const existing = expenseByCat.get(key);
        if (existing) {
          existing.value += amount;
        } else {
          expenseByCat.set(key, {
            name: cat?.name ?? "Other",
            color: cat?.color ?? "#6366f1",
            icon: cat?.icon ?? "more-horizontal",
            value: amount,
          });
        }
      }
    }
  }

  const expensesByCategory: CategoryExpense[] = Array.from(expenseByCat.values())
    .sort((a, b) => b.value - a.value)
    .map((c) => ({
      name: c.name,
      value: c.value,
      color: c.color,
      icon: c.icon,
    }));

  const monthlyTrend: MonthlyTrend[] = Array.from(trendMap.entries()).map(
    ([key, value]) => {
      const d = parseISO(`${key}-01`);
      return {
        month: format(d, "MMM"),
        monthIndex: d.getMonth() + 1,
        income: value.income,
        expense: value.expense,
      };
    }
  );

  // Budget progress for current month
  const spentMap = new Map<string, number>();
  for (const tx of monthTxRes.data ?? []) {
    if (tx.type !== "expense") continue;
    const dateStr = tx.date as string;
    if (dateStr < monthStart || dateStr > monthEnd) continue;
    const prev = spentMap.get(tx.category_id) ?? 0;
    spentMap.set(tx.category_id, prev + toNumber(tx.amount));
  }

  const budgets: BudgetProgress[] = (budgetsRes.data ?? []).map((b) => {
    const amount = toNumber(b.amount);
    const spent = spentMap.get(b.category_id) ?? 0;
    return {
      id: b.id,
      categoryId: b.category_id,
      categoryName: b.category?.name ?? "Unknown",
      categoryColor: b.category?.color ?? "#6366f1",
      categoryIcon: b.category?.icon ?? "more-horizontal",
      amount,
      spent,
      remaining: amount - spent,
      percentage: clampPercentage((spent / amount) * 100),
    };
  });

  void categoriesRes;

  return {
    success: true,
    data: {
      balance,
      monthlyIncome,
      monthlyExpense,
      budgets,
      expensesByCategory,
      monthlyTrend,
    },
  };
}

export async function getProfile(): Promise<ActionResult<Profile>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { success: false, error: "Unauthorized" };

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const metaName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name.trim()
      : "";

  if (error || !data) {
    return {
      success: true,
      data: {
        id: user.id,
        full_name: metaName || null,
        avatar_url: null,
        currency: "USD",
        created_at: user.created_at,
      },
    };
  }

  const profile = data as Profile;
  // Prefer profile name; fall back to auth metadata (registration)
  const fullName =
    profile.full_name?.trim() || metaName || null;

  return {
    success: true,
    data: {
      ...profile,
      full_name: fullName,
    },
  };
}
