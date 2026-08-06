# Finora — Personal Finance Dashboard

> A calm, modern personal finance dashboard: track income and expenses, set category budgets, and see clear charts — so your money stays under control.

**Finora** is a product-quality web app for personal finance — not a throwaway demo. Clean UI, light/dark themes, smooth motion, strong security defaults, and a mobile-first UX.

One place for balance, spending, budgets, and trends — without Excel spreadsheets or scattered notes.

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

```bash
git clone https://github.com/YOUR_USER/finora.git
cd finora
npm install
```

### 2. Configure Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run, in order:
   - [`supabase/migrations/001_initial_schema.sql`](./supabase/migrations/001_initial_schema.sql) — schema, RLS, profile trigger, default categories
   - Optional: [`supabase/seed_demo_data.sql`](./supabase/seed_demo_data.sql) — demo transactions/budgets (set your registered email first)
3. **Authentication → URL configuration**:

   | Setting | Local | Production |
   | --- | --- | --- |
   | Site URL | `http://localhost:3000` | `https://your-domain.com` |
   | Redirect URLs | `http://localhost:3000/**` | `https://your-domain.com/**` |

### 3. Environment variables

```bash
cp .env.local.example .env.local
```

Fill in values from **Supabase → Project Settings → API**:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-or-publishable-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

> **Never** put `SUPABASE_SERVICE_ROLE_KEY` in this app. It bypasses RLS. See [SECURITY.md](./SECURITY.md).

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build   # production build
npm run start   # production server
npm run lint    # ESLint
npm run format  # Prettier
```

---

## How it works (user journey)

1. Register and confirm email  
2. Get starter categories (salary, food, housing, …)  
3. Add transactions — income or expense  
4. Optionally set monthly category budgets  
5. Use the dashboard for the full picture: balance, charts, budget progress  

---

## Project structure

```
finora/
├── public/                 # Static assets
├── src/
│   ├── app/
│   │   ├── (auth)/         # login, register, reset / update password
│   │   ├── (dashboard)/    # dashboard, transactions, budgets, categories, settings
│   │   ├── layout.tsx
│   │   ├── page.tsx        # marketing landing
│   │   ├── robots.ts
│   │   └── sitemap.ts
│   ├── components/         # UI by domain + shadcn/ui
│   ├── hooks/
│   ├── i18n/               # EN / PL / UK dictionaries
│   ├── lib/
│   │   ├── actions/        # Server Actions
│   │   ├── supabase/       # browser / server / middleware clients
│   │   └── validations/    # Zod schemas
│   ├── stores/
│   ├── types/
│   └── middleware.ts       # session + route protection
└── supabase/
    ├── migrations/         # SQL schema + RLS
    └── seed_demo_data.sql  # optional demo seed for one user
```

---

## Database

| Table | Purpose |
| --- | --- |
| `profiles` | Display name, currency |
| `categories` | Income / expense categories |
| `transactions` | Money movements |
| `budgets` | Monthly category limits |

All tables use **Row Level Security** (`auth.uid() = user_id`).  
A trigger creates the profile and default categories on signup.

### Demo seed

After you register, you can load sample data via SQL Editor:

1. Open `supabase/seed_demo_data.sql`
2. Set `v_email` to your account email
3. Run the script (as postgres / service role in the SQL Editor)

It upserts profile currency, ensures categories exist, replaces transactions/budgets for that user, and seeds ~6 months of realistic data.

---

## Deploy

### Recommended: Vercel

1. Push this repo to GitHub  
2. Import the project in [vercel.com](https://vercel.com)  
3. Add the same env vars as `.env.local`, with production `NEXT_PUBLIC_SITE_URL`  
4. Deploy  
5. In Supabase Auth URLs, add your Vercel domain (Site URL + Redirect URLs)

### Post-deploy checklist

- [ ] `NEXT_PUBLIC_SITE_URL` = production URL (no trailing slash)
- [ ] Supabase redirect URLs include the production domain
- [ ] Email confirmation / password-reset flow tested
- [ ] SQL migration applied on the production Supabase project
- [ ] Second test user cannot see the first user’s data (RLS)

---

## Security

| Practice | Status |
| --- | --- |
| Supabase Auth only | ✅ |
| RLS on all tables | ✅ |
| Anon / publishable key only on client (no service role) | ✅ |
| Zod validation on client + Server Actions | ✅ |
| Sessions via `@supabase/ssr` cookies | ✅ |
| Middleware uses `getUser()` for protected routes | ✅ |
| `.env.local` git-ignored | ✅ |
| Security headers (frame deny, nosniff, …) | ✅ |

Details: [SECURITY.md](./SECURITY.md).

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | ESLint |
| `npm run format` | Format with Prettier |

---

## License

MIT — see [LICENSE](./LICENSE).

---

**Finora** — a calm and beautiful personal finance dashboard for people who want clarity without complexity.
# finora
