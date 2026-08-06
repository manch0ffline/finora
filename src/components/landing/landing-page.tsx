"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  motion,
  useScroll,
  useMotionValueEvent,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import {
  ArrowRight,
  Shield,
  Sparkles,
  BarChart3,
  Wallet,
  Moon,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Check,
  Zap,
  Lock,
  LineChart,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { cn } from "@/lib/utils";

const features = [
  {
    icon: Wallet,
    title: "Full money picture",
    description:
      "Balance, income, expenses and budgets on one calm, premium dashboard.",
    gradient: "from-violet-500/20 via-blue-500/10 to-transparent",
    iconBg: "bg-violet-500/15 text-violet-600 dark:text-violet-400",
  },
  {
    icon: BarChart3,
    title: "Clear insights",
    description:
      "Category spending and 6-month trends — charts that actually help decisions.",
    gradient: "from-emerald-500/20 via-teal-500/10 to-transparent",
    iconBg: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  },
  {
    icon: Shield,
    title: "Security first",
    description:
      "Supabase Auth, Row Level Security, and server-side mutations by default.",
    gradient: "from-sky-500/20 via-indigo-500/10 to-transparent",
    iconBg: "bg-sky-500/15 text-sky-600 dark:text-sky-400",
  },
  {
    icon: Moon,
    title: "Polished experience",
    description:
      "Dark mode, fluid motion, and a mobile-first layout that feels product-ready.",
    gradient: "from-fuchsia-500/20 via-pink-500/10 to-transparent",
    iconBg: "bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-400",
  },
];

const steps = [
  {
    step: "01",
    title: "Create your account",
    description: "Sign up in seconds. Default categories are ready from day one.",
  },
  {
    step: "02",
    title: "Log transactions",
    description: "Income and expenses with categories, dates, and payment methods.",
  },
  {
    step: "03",
    title: "Set budgets & grow",
    description: "Watch progress bars and charts keep you on track every month.",
  },
];

const perks = [
  "Unlimited transactions",
  "Custom categories",
  "Monthly budgets",
  "Dark & light theme",
  "Mobile-first design",
  "Bank-grade RLS security",
];

const floatingTx = [
  {
    name: "Salary",
    amount: "+$4,200",
    type: "income" as const,
    icon: TrendingUp,
    delay: 0.2,
    x: -8,
    y: 12,
  },
  {
    name: "Groceries",
    amount: "−$86.40",
    type: "expense" as const,
    icon: TrendingDown,
    delay: 0.45,
    x: 10,
    y: -6,
  },
  {
    name: "Housing",
    amount: "72% used",
    type: "budget" as const,
    icon: PiggyBank,
    delay: 0.65,
    x: -4,
    y: -14,
  },
];

const ease = [0.22, 1, 0.36, 1] as const;

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: i * 0.08, ease },
  }),
};

const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.92 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.8, ease },
  },
};

function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

export function LandingPage() {
  const reduceMotion = useReducedMotion();
  const mounted = useMounted();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    setScrolled(y > 24);
  });

  const motionSafe = !reduceMotion;

  return (
    <div className="relative min-h-svh overflow-x-hidden bg-background">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_60%_at_50%_-15%,oklch(0.72_0.14_250/0.22),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_90%_20%,oklch(0.75_0.12_160/0.12),transparent)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_40%_35%_at_10%_60%,oklch(0.7_0.14_300/0.1),transparent)]" />

        {/* Soft grid */}
        <div
          className="absolute inset-0 opacity-[0.35] dark:opacity-[0.15]"
          style={{
            backgroundImage:
              "linear-gradient(to right, color-mix(in oklch, var(--foreground) 6%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklch, var(--foreground) 6%, transparent) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            maskImage:
              "radial-gradient(ellipse 70% 60% at 50% 30%, black 20%, transparent 75%)",
          }}
        />

        {motionSafe && mounted ? (
          <>
            <motion.div
              className="absolute -top-24 left-1/4 size-[420px] rounded-full bg-primary/20 blur-[100px]"
              animate={{
                x: [0, 40, -20, 0],
                y: [0, 30, 10, 0],
                scale: [1, 1.08, 0.96, 1],
              }}
              transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="absolute top-1/3 -right-20 size-[380px] rounded-full bg-emerald-400/15 blur-[110px]"
              animate={{
                x: [0, -30, 20, 0],
                y: [0, 40, -15, 0],
                scale: [1, 0.94, 1.1, 1],
              }}
              transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="absolute bottom-0 left-[-10%] size-[320px] rounded-full bg-fuchsia-400/12 blur-[100px]"
              animate={{
                x: [0, 50, 10, 0],
                y: [0, -25, 15, 0],
              }}
              transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
            />
          </>
        ) : null}
      </div>

      {/* Header */}
      <motion.header
        className={cn(
          "sticky top-0 z-50 border-b backdrop-blur-xl transition-colors duration-300",
          scrolled
            ? "border-border/60 bg-background/75 shadow-sm"
            : "border-transparent bg-transparent"
        )}
        initial={motionSafe ? { y: -24, opacity: 0 } : false}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Logo />
          <nav
            className="hidden items-center gap-1 md:flex"
            aria-label="Primary"
          >
            {[
              { href: "#features", label: "Features" },
              { href: "#preview", label: "Preview" },
              { href: "#how", label: "How it works" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-lg px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <ThemeToggle />
            <Button
              variant="ghost"
              className="hidden sm:inline-flex"
              render={<Link href="/login" />}
            >
              Sign in
            </Button>
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Button className="gap-2 px-4" render={<Link href="/register" />}>
                <span>Get started</span>
                <ArrowRight className="size-4 shrink-0" aria-hidden />
              </Button>
            </motion.div>
          </div>
        </div>
      </motion.header>

      <main id="main-content" tabIndex={-1}>
        {/* Hero */}
        <section
          aria-labelledby="hero-heading"
          className="relative mx-auto max-w-6xl px-4 pb-12 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:pt-20"
        >
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
            <div className="text-center lg:text-left">
              <motion.div
                custom={0}
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-card/70 px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur-md"
              >
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                </span>
                <Sparkles className="size-3.5 text-primary" />
                Personal finance, product-grade
              </motion.div>

              <motion.h1
                id="hero-heading"
                custom={1}
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl lg:text-[3.5rem] lg:leading-[1.08]"
              >
                Master your money with{" "}
                <span className="relative inline-block">
                  <span className="bg-gradient-to-r from-primary via-sky-500 to-emerald-500 bg-clip-text text-transparent">
                    Finora
                  </span>
                  {motionSafe ? (
                    <motion.span
                      className="absolute -bottom-1 left-0 h-[3px] w-full rounded-full bg-gradient-to-r from-primary via-sky-500 to-emerald-500"
                      initial={{ scaleX: 0, originX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ delay: 0.7, duration: 0.8, ease }}
                    />
                  ) : null}
                </span>
              </motion.h1>

              <motion.p
                custom={2}
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                className="mx-auto mt-5 max-w-xl text-pretty text-base text-muted-foreground sm:text-lg lg:mx-0"
              >
                A calm, beautiful finance dashboard for transactions, budgets,
                and trends — secure by design, delightful to use every day.
              </motion.p>

              <motion.div
                custom={3}
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start"
              >
                <motion.div whileHover={{ scale: 1.04, y: -1 }} whileTap={{ scale: 0.97 }}>
                  <Button
                    size="lg"
                    className="h-11 gap-2 px-6 shadow-lg shadow-primary/20"
                    render={<Link href="/register" />}
                  >
                    <span>Start free</span>
                    <ArrowRight className="size-4 shrink-0" aria-hidden />
                  </Button>
                </motion.div>
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-11 px-6 bg-card/50 backdrop-blur"
                    render={<Link href="/login" />}
                  >
                    Sign in
                  </Button>
                </motion.div>
              </motion.div>

              <motion.div
                custom={4}
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground lg:justify-start"
              >
                {[
                  { icon: Lock, label: "RLS secured" },
                  { icon: Zap, label: "Instant setup" },
                  { icon: LineChart, label: "Live charts" },
                ].map((item) => (
                  <span key={item.label} className="inline-flex items-center gap-1.5">
                    <item.icon className="size-3.5 text-primary/80" />
                    {item.label}
                  </span>
                ))}
              </motion.div>
            </div>

            {/* Floating dashboard mock */}
            <motion.div
              variants={scaleIn}
              initial="hidden"
              animate="visible"
              className="relative mx-auto w-full max-w-md lg:max-w-none"
            >
              <div className="relative">
                {/* Glow behind card */}
                <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-primary/25 via-emerald-400/10 to-fuchsia-400/15 blur-2xl" />

                <motion.div
                  className="relative overflow-hidden rounded-3xl border border-white/20 bg-card/80 p-5 shadow-2xl shadow-primary/10 ring-1 ring-foreground/5 backdrop-blur-xl dark:border-white/10 sm:p-6"
                  animate={
                    motionSafe
                      ? { y: [0, -8, 0] }
                      : undefined
                  }
                  transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                >
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">Total balance</p>
                      <p className="text-2xl font-semibold tracking-tight sm:text-3xl">
                        $12,480.50
                      </p>
                    </div>
                    <div className="rounded-xl bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      +12.4%
                    </div>
                  </div>

                  <div className="mb-5 grid grid-cols-2 gap-3">
                    <div className="rounded-2xl border bg-background/60 p-3.5">
                      <div className="mb-2 flex size-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                        <TrendingUp className="size-4" />
                      </div>
                      <p className="text-[11px] text-muted-foreground">Income</p>
                      <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                        +$5,240
                      </p>
                    </div>
                    <div className="rounded-2xl border bg-background/60 p-3.5">
                      <div className="mb-2 flex size-8 items-center justify-center rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400">
                        <TrendingDown className="size-4" />
                      </div>
                      <p className="text-[11px] text-muted-foreground">Expenses</p>
                      <p className="text-sm font-semibold text-rose-600 dark:text-rose-400">
                        −$2,180
                      </p>
                    </div>
                  </div>

                  {/* Mock 7-day activity chart */}
                  <div className="rounded-2xl border border-border/60 bg-background/60 p-3.5">
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-[11px] font-medium text-muted-foreground">
                        Last 7 days activity
                      </p>
                      <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <span className="size-1.5 rounded-full bg-emerald-500" />
                          In
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="size-1.5 rounded-full bg-rose-400" />
                          Out
                        </span>
                      </div>
                    </div>
                    <div className="flex h-[120px] items-end justify-between gap-1.5 sm:gap-2">
                      {(
                        [
                          { day: "Mon", income: 42, expense: 28 },
                          { day: "Tue", income: 58, expense: 36 },
                          { day: "Wed", income: 35, expense: 48 },
                          { day: "Thu", income: 72, expense: 40 },
                          { day: "Fri", income: 55, expense: 62 },
                          { day: "Sat", income: 88, expense: 44 },
                          { day: "Sun", income: 64, expense: 38 },
                        ] as const
                      ).map((col, i) => (
                        <div
                          key={col.day}
                          className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
                        >
                          <div className="flex w-full flex-1 items-end justify-center gap-0.5 sm:gap-1">
                            <motion.div
                              className="w-[42%] max-w-3 rounded-t-md bg-gradient-to-t from-emerald-600 to-emerald-400 shadow-sm shadow-emerald-500/20"
                              initial={
                                motionSafe ? { height: 0, opacity: 0.4 } : false
                              }
                              animate={{
                                height: `${col.income}%`,
                                opacity: 1,
                              }}
                              transition={{
                                delay: 0.35 + i * 0.06,
                                duration: 0.55,
                                ease,
                              }}
                              style={{ minHeight: 6 }}
                            />
                            <motion.div
                              className="w-[42%] max-w-3 rounded-t-md bg-gradient-to-t from-rose-600 to-rose-400 shadow-sm shadow-rose-500/20"
                              initial={
                                motionSafe ? { height: 0, opacity: 0.4 } : false
                              }
                              animate={{
                                height: `${col.expense}%`,
                                opacity: 1,
                              }}
                              transition={{
                                delay: 0.4 + i * 0.06,
                                duration: 0.55,
                                ease,
                              }}
                              style={{ minHeight: 6 }}
                            />
                          </div>
                          <span className="text-[9px] font-medium text-muted-foreground sm:text-[10px]">
                            {col.day}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>

                {/* Floating chips */}
                {floatingTx.map((item) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={item.name}
                      className={cn(
                        "absolute z-10 hidden items-center gap-2.5 rounded-2xl border bg-card/95 px-3 py-2.5 shadow-xl ring-1 ring-foreground/5 backdrop-blur-md sm:flex",
                        item.type === "income" && "left-[-8%] top-[18%]",
                        item.type === "expense" && "right-[-6%] top-[42%]",
                        item.type === "budget" && "bottom-[8%] left-[4%]"
                      )}
                      initial={
                        motionSafe
                          ? { opacity: 0, scale: 0.8, y: 12 }
                          : false
                      }
                      animate={
                        motionSafe
                          ? {
                              opacity: 1,
                              scale: 1,
                              y: [0, item.y / 3, 0],
                              x: [0, item.x / 4, 0],
                            }
                          : { opacity: 1, scale: 1 }
                      }
                      transition={{
                        opacity: { delay: item.delay, duration: 0.5 },
                        scale: { delay: item.delay, duration: 0.5 },
                        y: {
                          delay: item.delay + 0.5,
                          duration: 4 + item.delay,
                          repeat: Infinity,
                          ease: "easeInOut",
                        },
                        x: {
                          delay: item.delay + 0.5,
                          duration: 5 + item.delay,
                          repeat: Infinity,
                          ease: "easeInOut",
                        },
                      }}
                    >
                      <div
                        className={cn(
                          "flex size-8 items-center justify-center rounded-full",
                          item.type === "income" &&
                            "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
                          item.type === "expense" &&
                            "bg-rose-500/15 text-rose-600 dark:text-rose-400",
                          item.type === "budget" &&
                            "bg-violet-500/15 text-violet-600 dark:text-violet-400"
                        )}
                      >
                        <Icon className="size-3.5" />
                      </div>
                      <div>
                        <p className="text-xs font-medium leading-none">{item.name}</p>
                        <p
                          className={cn(
                            "mt-1 text-[11px] font-semibold tabular-nums",
                            item.type === "income" &&
                              "text-emerald-600 dark:text-emerald-400",
                            item.type === "expense" &&
                              "text-rose-600 dark:text-rose-400",
                            item.type === "budget" && "text-muted-foreground"
                          )}
                        >
                          {item.amount}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Marquee stats strip */}
        <section className="relative border-y border-border/60 bg-card/30 py-4 backdrop-blur-sm">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-10 gap-y-3 px-4 text-sm sm:justify-between sm:px-6">
            {[
              { value: "15+", label: "Default categories" },
              { value: "6 mo", label: "Trend history" },
              { value: "RLS", label: "Data isolation" },
              { value: "0 $", label: "To start" },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={motionSafe ? { opacity: 0, y: 12 } : false}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ delay: i * 0.08, duration: 0.5, ease }}
                className="flex items-baseline gap-2"
              >
                <span className="text-lg font-semibold tracking-tight text-foreground">
                  {stat.value}
                </span>
                <span className="text-muted-foreground">{stat.label}</span>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Features */}
        <section
          id="features"
          aria-labelledby="features-heading"
          className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28"
        >
          <motion.div
            initial={motionSafe ? { opacity: 0, y: 24 } : false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, ease }}
            className="mx-auto mb-12 max-w-2xl text-center"
          >
            <p className="mb-3 text-sm font-medium text-primary">Features</p>
            <h2
              id="features-heading"
              className="text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              Designed to feel effortless
            </h2>
            <p className="mt-3 text-muted-foreground">
              Everything you need for personal finance — nothing you don&apos;t.
              Clean, fast, and intentionally beautiful.
            </p>
          </motion.div>

          <ul className="grid list-none gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.li
                  key={feature.title}
                  initial={motionSafe ? { opacity: 0, y: 32 } : false}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ delay: index * 0.1, duration: 0.55, ease }}
                  whileHover={
                    motionSafe
                      ? { y: -8, transition: { duration: 0.25 } }
                      : undefined
                  }
                  className="group relative overflow-hidden rounded-3xl border bg-card/70 p-6 shadow-sm ring-1 ring-foreground/5 backdrop-blur-md"
                >
                  <div
                    className={cn(
                      "pointer-events-none absolute inset-0 bg-gradient-to-br opacity-0 transition-opacity duration-500 group-hover:opacity-100",
                      feature.gradient
                    )}
                  />
                  <div className="relative">
                    <motion.div
                      className={cn(
                        "mb-4 flex size-11 items-center justify-center rounded-2xl",
                        feature.iconBg
                      )}
                      whileHover={motionSafe ? { rotate: [0, -8, 8, 0] } : undefined}
                      transition={{ duration: 0.5 }}
                    >
                      <Icon className="size-5" />
                    </motion.div>
                    <h3 className="text-base font-semibold tracking-tight">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {feature.description}
                    </p>
                  </div>
                </motion.li>
              );
            })}
          </ul>
        </section>

        {/* Preview bento */}
        <section
          id="preview"
          aria-labelledby="preview-heading"
          className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-8 sm:px-6 sm:pb-12"
        >
          <motion.div
            initial={motionSafe ? { opacity: 0, y: 24 } : false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, ease }}
            className="mx-auto mb-12 max-w-2xl text-center"
          >
            <p className="mb-3 text-sm font-medium text-primary">Product preview</p>
            <h2
              id="preview-heading"
              className="text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              A dashboard you&apos;ll actually open daily
            </h2>
          </motion.div>

          <div className="grid gap-4 md:grid-cols-3 md:grid-rows-2 md:auto-rows-fr">
            <motion.div
              initial={motionSafe ? { opacity: 0, scale: 0.96 } : false}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease }}
              whileHover={{ scale: 1.01 }}
              className="relative flex min-h-[420px] flex-col overflow-hidden rounded-3xl border bg-gradient-to-br from-primary/15 via-card to-card p-6 shadow-lg ring-1 ring-foreground/5 md:col-span-2 md:row-span-2 md:min-h-0"
            >
              <div className="absolute right-0 top-0 size-48 rounded-full bg-primary/20 blur-3xl" />
              <div className="relative flex min-h-0 flex-1 flex-col">
                <p className="text-sm font-medium text-primary">Dashboard</p>
                <h3 className="mt-2 text-2xl font-semibold tracking-tight">
                  Balance, budgets & charts
                </h3>
                <p className="mt-2 max-w-md text-sm text-muted-foreground">
                  See the full month at a glance — net balance, spending by
                  category, and six-month trends with soft motion.
                </p>
                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  {[
                    { label: "Balance", value: "$12.4k", tone: "text-foreground" },
                    { label: "Income", value: "+$5.2k", tone: "text-emerald-600 dark:text-emerald-400" },
                    { label: "Spent", value: "−$2.1k", tone: "text-rose-600 dark:text-rose-400" },
                  ].map((card, i) => (
                    <motion.div
                      key={card.label}
                      initial={motionSafe ? { opacity: 0, y: 16 } : false}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.15 + i * 0.1, duration: 0.5 }}
                      className="rounded-2xl border bg-background/70 p-4 backdrop-blur"
                    >
                      <p className="text-xs text-muted-foreground">{card.label}</p>
                      <p className={cn("mt-1 text-xl font-semibold tabular-nums", card.tone)}>
                        {card.value}
                      </p>
                    </motion.div>
                  ))}
                </div>

                <div className="mt-4 flex min-h-0 flex-1 flex-col rounded-2xl border border-border/60 bg-background/55 p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-muted-foreground">
                      Monthly cashflow
                    </p>
                    <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <span className="size-1.5 rounded-full bg-sky-400" />
                        Net flow
                      </span>
                    </div>
                  </div>
                  <div className="flex min-h-[140px] flex-1 items-end gap-1.5 sm:min-h-[160px]">
                    {(
                      [
                        { m: "J", h: 34 },
                        { m: "F", h: 48 },
                        { m: "M", h: 40 },
                        { m: "A", h: 68 },
                        { m: "M", h: 52 },
                        { m: "J", h: 82 },
                        { m: "J", h: 58 },
                        { m: "A", h: 74 },
                        { m: "S", h: 44 },
                        { m: "O", h: 88 },
                        { m: "N", h: 62 },
                        { m: "D", h: 78 },
                      ] as const
                    ).map((col, i) => (
                      <div
                        key={`${col.m}-${i}`}
                        className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
                      >
                        <motion.div
                          className="w-full max-w-7 rounded-t-md bg-gradient-to-t from-primary via-sky-500 to-sky-300/90 shadow-sm shadow-primary/20"
                          initial={
                            motionSafe ? { height: 0, opacity: 0.4 } : false
                          }
                          whileInView={{ height: `${col.h}%`, opacity: 1 }}
                          viewport={{ once: true }}
                          transition={{
                            delay: 0.15 + i * 0.04,
                            duration: 0.5,
                            ease,
                          }}
                          style={{ minHeight: 10 }}
                        />
                        <span className="text-[9px] font-medium text-muted-foreground sm:text-[10px]">
                          {col.m}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  {[
                    { name: "Salary", amount: "+$4,200", tone: "text-emerald-500" },
                    { name: "Rent", amount: "−$1,400", tone: "text-rose-400" },
                    { name: "Groceries", amount: "−$86", tone: "text-rose-400" },
                  ].map((row) => (
                    <div
                      key={row.name}
                      className="flex items-center justify-between rounded-xl border border-border/50 bg-background/40 px-3 py-2"
                    >
                      <span className="text-xs text-muted-foreground">
                        {row.name}
                      </span>
                      <span
                        className={cn(
                          "text-xs font-semibold tabular-nums",
                          row.tone
                        )}
                      >
                        {row.amount}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={motionSafe ? { opacity: 0, y: 24 } : false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1, duration: 0.55 }}
              whileHover={{ y: -4 }}
              className="rounded-3xl border bg-card/80 p-6 shadow-sm ring-1 ring-foreground/5 backdrop-blur"
            >
              <div className="mb-4 flex size-10 items-center justify-center rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-400">
                <PiggyBank className="size-5" />
              </div>
              <h3 className="font-semibold">Smart budgets</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Monthly limits per category with live progress and overspend alerts.
              </p>
              <div className="mt-5 space-y-3">
                {[
                  { name: "Food", pct: 68, color: "bg-amber-500" },
                  { name: "Transport", pct: 42, color: "bg-sky-500" },
                  { name: "Shopping", pct: 91, color: "bg-rose-500" },
                ].map((b) => (
                  <div key={b.name}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span>{b.name}</span>
                      <span className="text-muted-foreground">{b.pct}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                      <motion.div
                        className={cn("h-full rounded-full", b.color)}
                        initial={motionSafe ? { width: 0 } : { width: `${b.pct}%` }}
                        whileInView={{ width: `${b.pct}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.9, ease }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={motionSafe ? { opacity: 0, y: 24 } : false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2, duration: 0.55 }}
              whileHover={{ y: -4 }}
              className="rounded-3xl border bg-card/80 p-6 shadow-sm ring-1 ring-foreground/5 backdrop-blur"
            >
              <div className="mb-4 flex size-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                <Shield className="size-5" />
              </div>
              <h3 className="font-semibold">Private by default</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Every row is scoped to you with PostgreSQL Row Level Security.
              </p>
              <ul className="mt-5 space-y-2.5">
                {perks.slice(0, 4).map((perk) => (
                  <li key={perk} className="flex items-center gap-2 text-sm">
                    <span className="flex size-5 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                      <Check className="size-3" />
                    </span>
                    {perk}
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </section>

        {/* How it works */}
        <section
          id="how"
          aria-labelledby="how-heading"
          className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28"
        >
          <motion.div
            initial={motionSafe ? { opacity: 0, y: 24 } : false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, ease }}
            className="mx-auto mb-14 max-w-2xl text-center"
          >
            <p className="mb-3 text-sm font-medium text-primary">How it works</p>
            <h2
              id="how-heading"
              className="text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              Three steps to clarity
            </h2>
          </motion.div>

          <ol className="relative grid list-none gap-6 md:grid-cols-3">
            {/* Connector line */}
            <div
              className="pointer-events-none absolute left-[16%] right-[16%] top-10 hidden h-px bg-gradient-to-r from-transparent via-border to-transparent md:block"
              aria-hidden
            />

            {steps.map((step, index) => (
              <motion.li
                key={step.step}
                initial={motionSafe ? { opacity: 0, y: 28 } : false}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.12, duration: 0.55, ease }}
                className="relative rounded-3xl border bg-card/60 p-6 text-center shadow-sm ring-1 ring-foreground/5 backdrop-blur"
              >
                <motion.div
                  className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary text-lg font-semibold text-primary-foreground shadow-lg shadow-primary/25"
                  whileHover={motionSafe ? { scale: 1.08, rotate: 3 } : undefined}
                  aria-hidden
                >
                  {step.step}
                </motion.div>
                <h3 className="text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </motion.li>
            ))}
          </ol>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
          <motion.div
            initial={motionSafe ? { opacity: 0, y: 32, scale: 0.98 } : false}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.7, ease }}
            className="relative overflow-hidden rounded-[2rem] border px-6 py-14 text-center shadow-2xl ring-1 ring-foreground/5 sm:px-12 sm:py-16"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-sky-500/10 to-emerald-500/15" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,oklch(0.8_0.1_250/0.25),transparent_60%)]" />
            {motionSafe ? (
              <motion.div
                className="absolute -left-10 top-0 size-56 rounded-full bg-primary/30 blur-3xl"
                animate={{ x: [0, 30, 0], opacity: [0.4, 0.7, 0.4] }}
                transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
              />
            ) : null}

            <div className="relative">
              <motion.div
                animate={motionSafe ? { rotate: [0, 8, -8, 0] } : undefined}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="mx-auto mb-5 flex size-12 items-center justify-center rounded-2xl bg-card/80 shadow-md ring-1 ring-foreground/10"
              >
                <Sparkles className="size-5 text-primary" />
              </motion.div>
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Ready to feel in control?
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-muted-foreground">
                Create your free Finora account and start tracking with a
                dashboard that looks as good as it works.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
                  <Button
                    size="lg"
                    className="h-11 gap-2 px-7 shadow-xl shadow-primary/25"
                    render={<Link href="/register" />}
                  >
                    <span>Create free account</span>
                    <ArrowRight className="size-4 shrink-0" aria-hidden />
                  </Button>
                </motion.div>
                <Button
                  size="lg"
                  variant="outline"
                  className="h-11 px-6 bg-card/50 backdrop-blur"
                  render={<Link href="/login" />}
                >
                  I already have an account
                </Button>
              </div>
            </div>
          </motion.div>
        </section>
      </main>

      <footer
        role="contentinfo"
        className="border-t border-border/60 bg-card/20 py-10 backdrop-blur-sm"
      >
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <Logo />
          <p className="text-center text-xs text-muted-foreground">
            <small>
              © {new Date().getFullYear()} Finora. Built with Next.js &amp;
              Supabase.
            </small>
          </p>
          <nav aria-label="Footer" className="flex items-center gap-3 text-xs text-muted-foreground">
            <Link href="/login" className="transition-colors hover:text-foreground">
              Sign in
            </Link>
            <span className="opacity-40" aria-hidden>
              ·
            </span>
            <Link href="/register" className="transition-colors hover:text-foreground">
              Register
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
