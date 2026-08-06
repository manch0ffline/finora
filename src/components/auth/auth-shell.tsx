"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  Shield,
  BarChart3,
  Wallet,
  Sparkles,
  Check,
} from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";

const highlights = [
  { icon: Wallet, text: "Balance, budgets & transactions in one place" },
  { icon: BarChart3, text: "Clear charts for spending and trends" },
  { icon: Shield, text: "Your data is isolated with Row Level Security" },
];

const ease = [0.22, 1, 0.36, 1] as const;

export function AuthShell({ children }: { children: React.ReactNode }) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative flex min-h-svh overflow-hidden">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_20%_-10%,oklch(0.72_0.14_250/0.22),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_90%_80%,oklch(0.75_0.12_160/0.12),transparent)]" />
        {!reduceMotion ? (
          <>
            <motion.div
              className="absolute -top-20 left-1/4 size-[380px] rounded-full bg-primary/15 blur-[100px]"
              animate={{ x: [0, 30, 0], y: [0, 20, 0] }}
              transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="absolute bottom-0 right-0 size-[320px] rounded-full bg-emerald-400/10 blur-[90px]"
              animate={{ x: [0, -25, 0], y: [0, -15, 0] }}
              transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
            />
          </>
        ) : null}
      </div>

      {/* Desktop brand panel */}
      <aside className="relative hidden w-[46%] flex-col justify-between overflow-hidden border-r border-border/50 bg-card/40 p-10 backdrop-blur-xl lg:flex xl:w-[42%]">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-emerald-500/10" />
        <div className="relative">
          <Logo />
        </div>

        <div className="relative space-y-8">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-background/60 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
              <Sparkles className="size-3.5 text-primary" />
              Personal finance, product-grade
            </div>
            <h2 className="max-w-sm text-3xl font-semibold tracking-tight xl:text-4xl">
              Money clarity that feels{" "}
              <span className="bg-gradient-to-r from-primary via-sky-500 to-emerald-500 bg-clip-text text-transparent">
                effortless
              </span>
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Track income, expenses and budgets with a calm dashboard designed
              for real daily use.
            </p>
          </div>

          <ul className="space-y-3">
            {highlights.map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.li
                  key={item.text}
                  initial={reduceMotion ? false : { opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 + i * 0.08, duration: 0.5, ease }}
                  className="flex items-start gap-3 rounded-2xl border border-border/60 bg-background/50 p-3.5 backdrop-blur"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-4" />
                  </span>
                  <span className="pt-1.5 text-sm text-foreground/90">{item.text}</span>
                </motion.li>
              );
            })}
          </ul>
        </div>

        <div className="relative flex items-center gap-2 text-xs text-muted-foreground">
          <Check className="size-3.5 text-emerald-500" />
          Secured with Supabase Auth & RLS
        </div>
      </aside>

      {/* Form side */}
      <div className="relative flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between px-4 py-4 sm:px-6 lg:justify-end">
          <div className="lg:hidden">
            <Logo />
          </div>
          <ThemeToggle />
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="flex flex-1 items-center justify-center px-4 pb-12 sm:px-6"
        >
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease }}
            className="w-full max-w-[420px]"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
