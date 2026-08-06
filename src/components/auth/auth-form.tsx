"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams, unstable_rethrow } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Loader2,
  Mail,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/auth/password-input";
import {
  loginAction,
  registerAction,
  resetPasswordAction,
  updatePasswordAction,
} from "@/lib/actions/auth";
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
import { cn } from "@/lib/utils";

export type AuthMode = "login" | "register" | "reset" | "update-password";

const copy: Record<
  AuthMode,
  { title: string; subtitle: string; submit: string }
> = {
  login: {
    title: "Welcome back",
    subtitle: "Sign in to manage your finances with clarity.",
    submit: "Sign in",
  },
  register: {
    title: "Create your account",
    subtitle: "Start tracking money in under a minute.",
    submit: "Create account",
  },
  reset: {
    title: "Reset password",
    subtitle: "We'll send a secure link to your email.",
    submit: "Send reset link",
  },
  "update-password": {
    title: "Set a new password",
    subtitle: "Choose a strong password you haven't used before.",
    submit: "Update password",
  },
};

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <motion.p
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-start gap-1.5 text-xs text-destructive"
      role="alert"
    >
      <AlertCircle className="mt-0.5 size-3 shrink-0" />
      {message}
    </motion.p>
  );
}

function FormAlert({
  variant,
  children,
}: {
  variant: "error" | "success";
  children: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      role="alert"
      className={cn(
        "flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm",
        variant === "error" &&
          "border-destructive/30 bg-destructive/10 text-destructive",
        variant === "success" &&
          "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
      )}
    >
      {variant === "error" ? (
        <AlertCircle className="mt-0.5 size-4 shrink-0" />
      ) : (
        <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
      )}
      <div className="min-w-0 leading-snug">{children}</div>
    </motion.div>
  );
}

/* ───────────── Login ───────────── */

function LoginForm() {
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    if (searchParams.get("confirmed") === "1") {
      toast.success("Email confirmed. You can sign in now.");
    }
  }, [searchParams]);

  const onSubmit = (values: LoginInput) => {
    setServerError(null);
    startTransition(async () => {
      try {
        const result = await loginAction(values);
        if (result && !result.success) {
          setServerError(result.error ?? "Something went wrong");
        }
      } catch (error) {
        unstable_rethrow(error);
        setServerError("Something went wrong. Please try again.");
      }
    });
  };

  const canSubmit = form.formState.isValid && !isPending;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {serverError ? <FormAlert variant="error">{serverError}</FormAlert> : null}

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          className="h-10"
          aria-invalid={Boolean(form.formState.errors.email)}
          {...form.register("email")}
        />
        <FieldError message={form.formState.errors.email?.message} />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="password">Password</Label>
          <Link
            href="/reset-password"
            className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Forgot password?
          </Link>
        </div>
        <PasswordInput
          id="password"
          autoComplete="current-password"
          placeholder="Your password"
          className="h-10"
          invalid={Boolean(form.formState.errors.password)}
          {...form.register("password")}
        />
        <FieldError message={form.formState.errors.password?.message} />
      </div>

      <Button type="submit" className="h-10 w-full" size="lg" disabled={!canSubmit}>
        {isPending ? (
          <>
            <Loader2 className="animate-spin" />
            Signing in…
          </>
        ) : (
          copy.login.submit
        )}
      </Button>
    </form>
  );
}

/* ───────────── Register ───────────── */

function RegisterForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    mode: "onChange",
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const password = form.watch("password");
  const confirmPassword = form.watch("confirmPassword");

  // Live mismatch while typing (fields keep their values; button stays disabled)
  const mismatch =
    confirmPassword.length > 0 &&
    password.length > 0 &&
    password !== confirmPassword;

  const confirmError =
    form.formState.errors.confirmPassword?.message ??
    (mismatch ? "Passwords do not match" : undefined);

  const onSubmit = (values: RegisterInput) => {
    setServerError(null);
    startTransition(async () => {
      try {
        const result = await registerAction(values);

        if (!result.success) {
          setServerError(result.error ?? "Something went wrong");
          return;
        }

        if (result.data?.needsEmailConfirmation) {
          router.push(
            `/check-email?email=${encodeURIComponent(result.data.email)}`
          );
        }
      } catch (error) {
        // redirect() when email confirmation is disabled (session created)
        unstable_rethrow(error);
        setServerError("Something went wrong. Please try again.");
      }
    });
  };

  const canSubmit = form.formState.isValid && !mismatch && !isPending;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {serverError ? <FormAlert variant="error">{serverError}</FormAlert> : null}

      <div className="space-y-2">
        <Label htmlFor="fullName">Full name</Label>
        <Input
          id="fullName"
          type="text"
          autoComplete="name"
          placeholder="Jane Doe"
          className="h-10"
          aria-invalid={Boolean(form.formState.errors.fullName)}
          {...form.register("fullName")}
        />
        <FieldError message={form.formState.errors.fullName?.message} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          className="h-10"
          aria-invalid={Boolean(form.formState.errors.email)}
          {...form.register("email")}
        />
        <FieldError message={form.formState.errors.email?.message} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <PasswordInput
          id="password"
          autoComplete="new-password"
          placeholder="Min. 8 chars, letter + number"
          className="h-10"
          invalid={Boolean(form.formState.errors.password)}
          {...form.register("password")}
        />
        <FieldError message={form.formState.errors.password?.message} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirmPassword">Confirm password</Label>
        <PasswordInput
          id="confirmPassword"
          autoComplete="new-password"
          placeholder="Repeat your password"
          className="h-10"
          invalid={Boolean(confirmError)}
          {...form.register("confirmPassword")}
        />
        <FieldError message={confirmError} />
      </div>

      <Button type="submit" className="h-10 w-full" size="lg" disabled={!canSubmit}>
        {isPending ? (
          <>
            <Loader2 className="animate-spin" />
            Creating account…
          </>
        ) : (
          copy.register.submit
        )}
      </Button>
    </form>
  );
}

/* ───────────── Reset password ───────────── */

function ResetForm() {
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const form = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onChange",
    defaultValues: { email: "" },
  });

  const onSubmit = (values: ResetPasswordInput) => {
    setServerError(null);
    startTransition(async () => {
      const result = await resetPasswordAction(values);
      if (!result.success) {
        setServerError(result.error ?? "Something went wrong");
        return;
      }
      setSentTo(values.email);
    });
  };

  const canSubmit = form.formState.isValid && !isPending;

  if (sentTo) {
    return (
      <div className="space-y-5 text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
          <Mail className="size-6" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-semibold tracking-tight">Check your email</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            If an account exists for{" "}
            <span className="font-medium text-foreground">{sentTo}</span>, we
            sent a password reset link. Open it to choose a new password.
          </p>
        </div>
        <Button variant="outline" className="w-full" render={<Link href="/login" />}>
          <ArrowLeft data-icon="inline-start" />
          Back to sign in
        </Button>
        <button
          type="button"
          className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          onClick={() => {
            setSentTo(null);
            form.reset({ email: sentTo });
          }}
        >
          Use a different email
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {serverError ? <FormAlert variant="error">{serverError}</FormAlert> : null}

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          className="h-10"
          aria-invalid={Boolean(form.formState.errors.email)}
          {...form.register("email")}
        />
        <FieldError message={form.formState.errors.email?.message} />
      </div>

      <Button type="submit" className="h-10 w-full" size="lg" disabled={!canSubmit}>
        {isPending ? (
          <>
            <Loader2 className="animate-spin" />
            Sending…
          </>
        ) : (
          copy.reset.submit
        )}
      </Button>
    </form>
  );
}

/* ───────────── Update password ───────────── */

function UpdatePasswordForm() {
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<UpdatePasswordInput>({
    resolver: zodResolver(updatePasswordSchema),
    mode: "onChange",
    defaultValues: { password: "", confirmPassword: "" },
  });

  const password = form.watch("password");
  const confirmPassword = form.watch("confirmPassword");
  const mismatch =
    confirmPassword.length > 0 &&
    password.length > 0 &&
    password !== confirmPassword;

  const confirmError =
    form.formState.errors.confirmPassword?.message ??
    (mismatch ? "Passwords do not match" : undefined);

  const onSubmit = (values: UpdatePasswordInput) => {
    setServerError(null);
    startTransition(async () => {
      try {
        const result = await updatePasswordAction(values);
        if (result && !result.success) {
          setServerError(result.error ?? "Something went wrong");
        }
      } catch (error) {
        unstable_rethrow(error);
        setServerError("Something went wrong. Please try again.");
      }
    });
  };

  const canSubmit = form.formState.isValid && !mismatch && !isPending;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {serverError ? <FormAlert variant="error">{serverError}</FormAlert> : null}

      <div className="space-y-2">
        <Label htmlFor="password">New password</Label>
        <PasswordInput
          id="password"
          autoComplete="new-password"
          placeholder="Min. 8 chars, letter + number"
          className="h-10"
          invalid={Boolean(form.formState.errors.password)}
          {...form.register("password")}
        />
        <FieldError message={form.formState.errors.password?.message} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirmPassword">Confirm password</Label>
        <PasswordInput
          id="confirmPassword"
          autoComplete="new-password"
          placeholder="Repeat your password"
          className="h-10"
          invalid={Boolean(confirmError)}
          {...form.register("confirmPassword")}
        />
        <FieldError message={confirmError} />
      </div>

      <Button type="submit" className="h-10 w-full" size="lg" disabled={!canSubmit}>
        {isPending ? (
          <>
            <Loader2 className="animate-spin" />
            Updating…
          </>
        ) : (
          copy["update-password"].submit
        )}
      </Button>
    </form>
  );
}

/* ───────────── Shell ───────────── */

const footerLinks: Record<AuthMode, React.ReactNode> = {
  login: (
    <>
      Don&apos;t have an account?{" "}
      <Link
        href="/register"
        className="font-medium text-foreground underline-offset-4 hover:underline"
      >
        Sign up
      </Link>
    </>
  ),
  register: (
    <>
      Already have an account?{" "}
      <Link
        href="/login"
        className="font-medium text-foreground underline-offset-4 hover:underline"
      >
        Sign in
      </Link>
    </>
  ),
  reset: (
    <>
      Remember your password?{" "}
      <Link
        href="/login"
        className="font-medium text-foreground underline-offset-4 hover:underline"
      >
        Sign in
      </Link>
    </>
  ),
  "update-password": (
    <Link
      href="/login"
      className="font-medium text-foreground underline-offset-4 hover:underline"
    >
      Back to sign in
    </Link>
  ),
};

export function AuthForm({ mode }: { mode: AuthMode }) {
  const { title, subtitle } = copy[mode];

  const formNode = useMemo(() => {
    switch (mode) {
      case "login":
        return <LoginForm />;
      case "register":
        return <RegisterForm />;
      case "reset":
        return <ResetForm />;
      case "update-password":
        return <UpdatePasswordForm />;
    }
  }, [mode]);

  return (
    <section className="space-y-6" aria-labelledby="auth-heading">
      <header className="space-y-2 text-center lg:text-left">
        <h1
          id="auth-heading"
          className="text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          {title}
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">{subtitle}</p>
      </header>

      <AnimatePresence mode="wait">
        <motion.div
          key={mode}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-3xl border border-border/60 bg-card/80 p-6 shadow-xl shadow-primary/5 ring-1 ring-foreground/5 backdrop-blur-xl sm:p-7"
        >
          {formNode}
        </motion.div>
      </AnimatePresence>

      <p className="text-center text-sm text-muted-foreground">{footerLinks[mode]}</p>
    </section>
  );
}
