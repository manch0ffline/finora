"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  updatePasswordSchema,
  type LoginInput,
  type RegisterInput,
  type ResetPasswordInput,
  type UpdatePasswordInput,
} from "@/lib/validations/auth";
import type { ActionResult } from "@/types/database";
import { DEFAULT_CATEGORIES } from "@/lib/constants";

function firstZodError(error: { errors: { message: string }[] }): string {
  return error.errors[0]?.message ?? "Invalid input";
}

function getOrigin(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000")
  );
}

export async function loginAction(input: LoginInput): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: firstZodError(parsed.error) };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    // Friendly message for common cases
    const message =
      error.message.toLowerCase().includes("email not confirmed")
        ? "Please confirm your email before signing in. Check your inbox."
        : error.message.toLowerCase().includes("invalid login")
          ? "Invalid email or password"
          : error.message;
    return { success: false, error: message };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function registerAction(
  input: RegisterInput
): Promise<ActionResult<{ needsEmailConfirmation: boolean; email: string }>> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: firstZodError(parsed.error) };
  }

  const supabase = await createClient();
  const origin = getOrigin();

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        full_name: parsed.data.fullName,
      },
      emailRedirectTo: `${origin}/login?confirmed=1`,
    },
  });

  if (error) {
    return { success: false, error: error.message };
  }

  // Supabase returns a user with empty identities when email already exists
  // (depending on project settings). Surface a clear message.
  if (
    data.user &&
    Array.isArray(data.user.identities) &&
    data.user.identities.length === 0
  ) {
    return {
      success: false,
      error: "An account with this email already exists. Try signing in instead.",
    };
  }

  // Seed fallback only when session is immediately available
  if (data.user && data.session) {
    const { count } = await supabase
      .from("categories")
      .select("id", { count: "exact", head: true })
      .eq("user_id", data.user.id);

    if ((count ?? 0) === 0) {
      const rows = DEFAULT_CATEGORIES.map((cat) => ({
        user_id: data.user!.id,
        name: cat.name,
        icon: cat.icon,
        color: cat.color,
        type: cat.type,
        is_default: true,
      }));
      await supabase.from("categories").insert(rows);
    }

    revalidatePath("/", "layout");
    redirect("/dashboard");
  }

  // Email confirmation required — no session yet
  return {
    success: true,
    data: {
      needsEmailConfirmation: true,
      email: parsed.data.email,
    },
  };
}

export async function logoutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}

export async function resetPasswordAction(
  input: ResetPasswordInput
): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: firstZodError(parsed.error) };
  }

  const supabase = await createClient();
  const origin = getOrigin();

  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${origin}/update-password`,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}

export async function updatePasswordAction(
  input: UpdatePasswordInput
): Promise<ActionResult> {
  const parsed = updatePasswordSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: firstZodError(parsed.error) };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}
