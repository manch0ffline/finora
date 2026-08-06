"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  transactionSchema,
  transactionFilterSchema,
  type TransactionInput,
} from "@/lib/validations/transaction";
import type { ActionResult, Transaction } from "@/types/database";
import { toNumber } from "@/lib/utils";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { supabase, user: null as null };
  }

  return { supabase, user };
}

export async function createTransaction(
  input: TransactionInput
): Promise<ActionResult<Transaction>> {
  const parsed = transactionSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0]?.message ?? "Invalid data" };
  }

  const { supabase, user } = await requireUser();
  if (!user) return { success: false, error: "Unauthorized" };

  const { data, error } = await supabase
    .from("transactions")
    .insert({
      user_id: user.id,
      category_id: parsed.data.category_id,
      amount: parsed.data.amount,
      type: parsed.data.type,
      description: parsed.data.description || null,
      date: parsed.data.date,
      payment_method: parsed.data.payment_method,
    })
    .select("*, category:categories(*)")
    .single();

  if (error) return { success: false, error: error.message };

  revalidatePath("/dashboard");
  revalidatePath("/transactions");
  revalidatePath("/budgets");

  return { success: true, data: data as Transaction };
}

export async function updateTransaction(
  id: string,
  input: TransactionInput
): Promise<ActionResult<Transaction>> {
  const parsed = transactionSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0]?.message ?? "Invalid data" };
  }

  const { supabase, user } = await requireUser();
  if (!user) return { success: false, error: "Unauthorized" };

  const { data, error } = await supabase
    .from("transactions")
    .update({
      category_id: parsed.data.category_id,
      amount: parsed.data.amount,
      type: parsed.data.type,
      description: parsed.data.description || null,
      date: parsed.data.date,
      payment_method: parsed.data.payment_method,
    })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("*, category:categories(*)")
    .single();

  if (error) return { success: false, error: error.message };

  revalidatePath("/dashboard");
  revalidatePath("/transactions");
  revalidatePath("/budgets");

  return { success: true, data: data as Transaction };
}

export async function deleteTransaction(id: string): Promise<ActionResult> {
  const { supabase, user } = await requireUser();
  if (!user) return { success: false, error: "Unauthorized" };

  const { error } = await supabase
    .from("transactions")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { success: false, error: error.message };

  revalidatePath("/dashboard");
  revalidatePath("/transactions");
  revalidatePath("/budgets");

  return { success: true };
}

export async function getTransactions(filters: unknown): Promise<
  ActionResult<{
    items: Transaction[];
    total: number;
    page: number;
    pageSize: number;
  }>
> {
  const parsed = transactionFilterSchema.safeParse(filters);
  if (!parsed.success) {
    return { success: false, error: "Invalid filters" };
  }

  const { supabase, user } = await requireUser();
  if (!user) return { success: false, error: "Unauthorized" };

  const { type, category_id, search, from, to, page, pageSize } = parsed.data;
  const fromIdx = (page - 1) * pageSize;
  const toIdx = fromIdx + pageSize - 1;

  let query = supabase
    .from("transactions")
    .select("*, category:categories(*)", { count: "exact" })
    .eq("user_id", user.id)
    .order("date", { ascending: false })
    .order("created_at", { ascending: false });

  if (type && type !== "all") {
    query = query.eq("type", type);
  }

  if (category_id && category_id !== "all") {
    query = query.eq("category_id", category_id);
  }

  if (search) {
    query = query.ilike("description", `%${search}%`);
  }

  if (from) {
    query = query.gte("date", from);
  }

  if (to) {
    query = query.lte("date", to);
  }

  const { data, error, count } = await query.range(fromIdx, toIdx);

  if (error) return { success: false, error: error.message };

  return {
    success: true,
    data: {
      items: (data ?? []).map((row) => ({
        ...row,
        amount: toNumber(row.amount),
      })) as Transaction[],
      total: count ?? 0,
      page,
      pageSize,
    },
  };
}
