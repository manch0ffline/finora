"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { categorySchema, type CategoryInput } from "@/lib/validations/category";
import type { ActionResult, Category } from "@/types/database";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

export async function getCategories(
  type?: "income" | "expense"
): Promise<ActionResult<Category[]>> {
  const { supabase, user } = await requireUser();
  if (!user) return { success: false, error: "Unauthorized" };

  let query = supabase
    .from("categories")
    .select("*")
    .eq("user_id", user.id)
    .order("name");

  if (type) {
    query = query.eq("type", type);
  }

  const { data, error } = await query;
  if (error) return { success: false, error: error.message };

  return { success: true, data: (data ?? []) as Category[] };
}

export async function createCategory(
  input: CategoryInput
): Promise<ActionResult<Category>> {
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0]?.message ?? "Invalid data" };
  }

  const { supabase, user } = await requireUser();
  if (!user) return { success: false, error: "Unauthorized" };

  const { data, error } = await supabase
    .from("categories")
    .insert({
      user_id: user.id,
      name: parsed.data.name,
      icon: parsed.data.icon,
      color: parsed.data.color,
      type: parsed.data.type,
      is_default: false,
    })
    .select("*")
    .single();

  if (error) return { success: false, error: error.message };

  revalidatePath("/categories");
  revalidatePath("/transactions");
  revalidatePath("/budgets");
  revalidatePath("/dashboard");

  return { success: true, data: data as Category };
}

export async function updateCategory(
  id: string,
  input: CategoryInput
): Promise<ActionResult<Category>> {
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0]?.message ?? "Invalid data" };
  }

  const { supabase, user } = await requireUser();
  if (!user) return { success: false, error: "Unauthorized" };

  const { data, error } = await supabase
    .from("categories")
    .update({
      name: parsed.data.name,
      icon: parsed.data.icon,
      color: parsed.data.color,
      type: parsed.data.type,
    })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("*")
    .single();

  if (error) return { success: false, error: error.message };

  revalidatePath("/categories");
  revalidatePath("/transactions");
  revalidatePath("/budgets");
  revalidatePath("/dashboard");

  return { success: true, data: data as Category };
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  const { supabase, user } = await requireUser();
  if (!user) return { success: false, error: "Unauthorized" };

  // Prevent delete if transactions exist
  const { count } = await supabase
    .from("transactions")
    .select("id", { count: "exact", head: true })
    .eq("category_id", id)
    .eq("user_id", user.id);

  if ((count ?? 0) > 0) {
    return {
      success: false,
      error: "Cannot delete a category that has transactions. Reassign or delete them first.",
    };
  }

  const { error } = await supabase
    .from("categories")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { success: false, error: error.message };

  revalidatePath("/categories");
  revalidatePath("/transactions");
  revalidatePath("/budgets");
  revalidatePath("/dashboard");

  return { success: true };
}
