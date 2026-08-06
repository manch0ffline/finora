-- Finora — Personal Finance Dashboard
-- Run this in the Supabase SQL Editor (or via CLI migration).
-- Requires: Auth enabled on the project.

-- Extensions
create extension if not exists "pgcrypto";

-- ─────────────────────────────────────────────
-- Profiles
-- ─────────────────────────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  avatar_url text,
  currency text not null default 'USD',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- ─────────────────────────────────────────────
-- Categories
-- ─────────────────────────────────────────────
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  icon text not null default 'wallet',
  color text not null default '#6366f1',
  type text not null check (type in ('income', 'expense')),
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists categories_user_id_idx on public.categories (user_id);
create index if not exists categories_user_type_idx on public.categories (user_id, type);

alter table public.categories enable row level security;

create policy "Users can view own categories"
  on public.categories for select
  using (auth.uid() = user_id);

create policy "Users can insert own categories"
  on public.categories for insert
  with check (auth.uid() = user_id);

create policy "Users can update own categories"
  on public.categories for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own categories"
  on public.categories for delete
  using (auth.uid() = user_id);

-- ─────────────────────────────────────────────
-- Transactions
-- ─────────────────────────────────────────────
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  category_id uuid not null references public.categories (id) on delete restrict,
  amount numeric(14, 2) not null check (amount > 0),
  type text not null check (type in ('income', 'expense')),
  description text,
  date date not null default current_date,
  payment_method text not null default 'card'
    check (payment_method in ('cash', 'card', 'bank_transfer', 'other')),
  created_at timestamptz not null default now()
);

create index if not exists transactions_user_id_idx on public.transactions (user_id);
create index if not exists transactions_user_date_idx on public.transactions (user_id, date desc);
create index if not exists transactions_user_category_idx on public.transactions (user_id, category_id);
create index if not exists transactions_user_type_idx on public.transactions (user_id, type);

alter table public.transactions enable row level security;

create policy "Users can view own transactions"
  on public.transactions for select
  using (auth.uid() = user_id);

create policy "Users can insert own transactions"
  on public.transactions for insert
  with check (auth.uid() = user_id);

create policy "Users can update own transactions"
  on public.transactions for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own transactions"
  on public.transactions for delete
  using (auth.uid() = user_id);

-- ─────────────────────────────────────────────
-- Budgets
-- ─────────────────────────────────────────────
create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  category_id uuid not null references public.categories (id) on delete cascade,
  amount numeric(14, 2) not null check (amount > 0),
  month int not null check (month between 1 and 12),
  year int not null check (year between 2000 and 2100),
  created_at timestamptz not null default now(),
  unique (user_id, category_id, month, year)
);

create index if not exists budgets_user_period_idx
  on public.budgets (user_id, year, month);

alter table public.budgets enable row level security;

create policy "Users can view own budgets"
  on public.budgets for select
  using (auth.uid() = user_id);

create policy "Users can insert own budgets"
  on public.budgets for insert
  with check (auth.uid() = user_id);

create policy "Users can update own budgets"
  on public.budgets for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own budgets"
  on public.budgets for delete
  using (auth.uid() = user_id);

-- ─────────────────────────────────────────────
-- Auto-create profile on signup
-- ─────────────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, currency)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    'USD'
  );

  -- Seed default categories for the new user (bypasses RLS via security definer)
  insert into public.categories (user_id, name, icon, color, type, is_default)
  values
    (new.id, 'Salary', 'briefcase', '#10b981', 'income', true),
    (new.id, 'Freelance', 'trending-up', '#3b82f6', 'income', true),
    (new.id, 'Investments', 'trending-up', '#8b5cf6', 'income', true),
    (new.id, 'Gifts', 'gift', '#ec4899', 'income', true),
    (new.id, 'Other Income', 'wallet', '#06b6d4', 'income', true),
    (new.id, 'Housing', 'home', '#6366f1', 'expense', true),
    (new.id, 'Food & Dining', 'utensils', '#f59e0b', 'expense', true),
    (new.id, 'Transport', 'car', '#3b82f6', 'expense', true),
    (new.id, 'Shopping', 'shopping-bag', '#ec4899', 'expense', true),
    (new.id, 'Health', 'heart-pulse', '#ef4444', 'expense', true),
    (new.id, 'Entertainment', 'film', '#8b5cf6', 'expense', true),
    (new.id, 'Utilities', 'zap', '#f97316', 'expense', true),
    (new.id, 'Education', 'graduation-cap', '#14b8a6', 'expense', true),
    (new.id, 'Travel', 'plane', '#06b6d4', 'expense', true),
    (new.id, 'Other Expense', 'more-horizontal', '#84cc16', 'expense', true);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ─────────────────────────────────────────────
-- Optional: seed default categories for a user
-- Call from app after signup (also done in registerAction).
-- ─────────────────────────────────────────────
create or replace function public.seed_default_categories(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is distinct from p_user_id then
    raise exception 'Not authorized';
  end if;

  insert into public.categories (user_id, name, icon, color, type, is_default)
  values
    (p_user_id, 'Salary', 'briefcase', '#10b981', 'income', true),
    (p_user_id, 'Freelance', 'trending-up', '#3b82f6', 'income', true),
    (p_user_id, 'Investments', 'trending-up', '#8b5cf6', 'income', true),
    (p_user_id, 'Gifts', 'gift', '#ec4899', 'income', true),
    (p_user_id, 'Other Income', 'wallet', '#06b6d4', 'income', true),
    (p_user_id, 'Housing', 'home', '#6366f1', 'expense', true),
    (p_user_id, 'Food & Dining', 'utensils', '#f59e0b', 'expense', true),
    (p_user_id, 'Transport', 'car', '#3b82f6', 'expense', true),
    (p_user_id, 'Shopping', 'shopping-bag', '#ec4899', 'expense', true),
    (p_user_id, 'Health', 'heart-pulse', '#ef4444', 'expense', true),
    (p_user_id, 'Entertainment', 'film', '#8b5cf6', 'expense', true),
    (p_user_id, 'Utilities', 'zap', '#f97316', 'expense', true),
    (p_user_id, 'Education', 'graduation-cap', '#14b8a6', 'expense', true),
    (p_user_id, 'Travel', 'plane', '#06b6d4', 'expense', true),
    (p_user_id, 'Other Expense', 'more-horizontal', '#84cc16', 'expense', true);
end;
$$;

-- Grant execute on seed function to authenticated users
grant execute on function public.seed_default_categories(uuid) to authenticated;
