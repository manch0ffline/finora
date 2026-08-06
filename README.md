# Finora — Personal Finance Dashboard

> A calm, modern personal finance dashboard: track income and expenses, set category budgets, and see clear charts — so your money stays under control.

**Live demo:** [https://finora-rust.vercel.app](https://finora-rust.vercel.app/)

> Open the demo, register (or sign in), and try the dashboard, transactions, budgets, and settings.

**Finora** is a product-quality web app for personal finance — not a throwaway demo. Clean UI, light/dark themes, smooth motion, strong security defaults, and a mobile-first UX.

One place for balance, spending, budgets, and trends — without Excel spreadsheets or scattered notes.

[![Live Demo](https://img.shields.io/badge/demo-finora--rust.vercel.app-4f6bed?style=for-the-badge)](https://finora-rust.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth%20%2B%20Postgres-3FCF8E?logo=supabase)](https://supabase.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

---

## Why Finora

Without tracking, it’s easy to:

- spend more than you earn
- miss small but constant expenses
- “forget” the budget mid-month

Finora helps you:

| Goal | How |
| --- | --- |
| **See your balance** | Income minus expenses at a glance |
| **Control the month** | Current-period income and spending |
| **Hold budgets** | Category limits with live progress |
| **Spot trends** | Income vs expenses over recent months |
| **Stay organized** | Categories, filters, and transaction search |

**Result:** less chaos, more clarity and calm around money.

---

## Who it’s for

- Anyone who wants to understand where money goes
- People with salary, freelance, or multiple income sources
- Users who set monthly category limits (food, transport, housing…)
- Anyone who values privacy and good design — not “yet another boring tracker”

---

## Features

| Area | What you get |
| --- | --- |
| **Dashboard** | Balance, monthly income/expense, charts, budget progress |
| **Transactions** | Create / edit / delete, filters, search, pagination |
| **Categories** | Defaults + custom (icon, color, income/expense type) |
| **Budgets** | Monthly limit per category with visual progress |
| **Settings** | Theme (light / dark / system) and language (EN / PL / UK) |

Also included:

- Register, login, logout, password reset
- Protected routes (no dashboard without auth)
- Responsive layout (mobile-first)
- Toast notifications, skeleton loaders, smooth transitions
- SEO basics: sitemap, robots, metadata, JSON-LD

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Frontend | Next.js 15 (App Router), TypeScript, Tailwind CSS 4, shadcn/ui |
| Motion & charts | Framer Motion, Recharts |
| Forms | React Hook Form + Zod |
| State | Zustand (UI / locale) |
| Backend | Supabase (Auth + PostgreSQL + RLS) |
| Mutations | Server Actions (no service-role key on the client) |

---

## Quick start

### Prerequisites

- **Node.js** 20+ (recommended)
- A free [Supabase](https://supabase.com) project

### 1. Clone & install
