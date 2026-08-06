-- ═══════════════════════════════════════════════════════════
-- Finora — seed demo data for ONE user
-- Run in Supabase → SQL Editor (as postgres / service role)
--
-- 1) Set your email below
-- 2) Run the whole script
-- ═══════════════════════════════════════════════════════════

do $$
declare
  -- ⬇️ CHANGE THIS to your registered email
  v_email text := 'you@example.com';

  v_user_id uuid;
  v_month int := extract(month from current_date)::int;
  v_year  int := extract(year from current_date)::int;

  -- category ids
  c_salary uuid;
  c_freelance uuid;
  c_invest uuid;
  c_housing uuid;
  c_food uuid;
  c_transport uuid;
  c_shopping uuid;
  c_health uuid;
  c_entertainment uuid;
  c_utilities uuid;
begin
  -- Resolve user
  select id into v_user_id
  from auth.users
  where email = v_email
  limit 1;

  if v_user_id is null then
    raise exception 'User with email % not found. Register first, then re-run.', v_email;
  end if;

  raise notice 'Seeding data for user % (%)', v_email, v_user_id;

  -- ── Profile ─────────────────────────────────────────────
  -- Keep the name from registration (auth metadata). Never overwrite full_name with demo text.
  insert into public.profiles (id, full_name, avatar_url, currency)
  values (
    v_user_id,
    coalesce(
      nullif(trim((select raw_user_meta_data->>'full_name' from auth.users where id = v_user_id)), ''),
      'User'
    ),
    null,
    'USD'
  )
  on conflict (id) do update
  set currency = excluded.currency;
  -- full_name is intentionally NOT updated here

  -- ── Categories (create if missing) ──────────────────────
  -- Income
  insert into public.categories (user_id, name, icon, color, type, is_default)
  select v_user_id, x.name, x.icon, x.color, x.type, true
  from (values
    ('Salary',        'briefcase',       '#10b981', 'income'),
    ('Freelance',     'trending-up',     '#3b82f6', 'income'),
    ('Investments',   'trending-up',     '#8b5cf6', 'income'),
    ('Gifts',         'gift',            '#ec4899', 'income'),
    ('Other Income',  'wallet',          '#06b6d4', 'income'),
    ('Housing',       'home',            '#6366f1', 'expense'),
    ('Food & Dining', 'utensils',        '#f59e0b', 'expense'),
    ('Transport',     'car',             '#3b82f6', 'expense'),
    ('Shopping',      'shopping-bag',    '#ec4899', 'expense'),
    ('Health',        'heart-pulse',     '#ef4444', 'expense'),
    ('Entertainment', 'film',            '#8b5cf6', 'expense'),
    ('Utilities',     'zap',             '#f97316', 'expense'),
    ('Education',     'graduation-cap',  '#14b8a6', 'expense'),
    ('Travel',        'plane',           '#06b6d4', 'expense'),
    ('Other Expense', 'more-horizontal', '#84cc16', 'expense')
  ) as x(name, icon, color, type)
  where not exists (
    select 1 from public.categories c
    where c.user_id = v_user_id and c.name = x.name and c.type = x.type
  );

  -- Pick category ids
  select id into c_salary        from public.categories where user_id = v_user_id and name = 'Salary' limit 1;
  select id into c_freelance     from public.categories where user_id = v_user_id and name = 'Freelance' limit 1;
  select id into c_invest        from public.categories where user_id = v_user_id and name = 'Investments' limit 1;
  select id into c_housing       from public.categories where user_id = v_user_id and name = 'Housing' limit 1;
  select id into c_food          from public.categories where user_id = v_user_id and name = 'Food & Dining' limit 1;
  select id into c_transport     from public.categories where user_id = v_user_id and name = 'Transport' limit 1;
  select id into c_shopping      from public.categories where user_id = v_user_id and name = 'Shopping' limit 1;
  select id into c_health        from public.categories where user_id = v_user_id and name = 'Health' limit 1;
  select id into c_entertainment from public.categories where user_id = v_user_id and name = 'Entertainment' limit 1;
  select id into c_utilities     from public.categories where user_id = v_user_id and name = 'Utilities' limit 1;

  -- Optional: wipe previous demo transactions/budgets for this user (comment out if you want to keep data)
  delete from public.transactions where user_id = v_user_id;
  delete from public.budgets where user_id = v_user_id;

  -- ── Transactions (last ~6 months) ───────────────────────
  insert into public.transactions
    (user_id, category_id, amount, type, description, date, payment_method)
  values
    -- Current month income
    (v_user_id, c_salary,    4200.00, 'income',  'Monthly salary',           date_trunc('month', current_date)::date + 1,  'bank_transfer'),
    (v_user_id, c_freelance,  850.00, 'income',  'Website redesign client',  current_date - 5,  'bank_transfer'),
    (v_user_id, c_invest,     120.50, 'income',  'Dividend payout',          current_date - 12, 'other'),

    -- Current month expenses
    (v_user_id, c_housing,   1400.00, 'expense', 'Rent',                     date_trunc('month', current_date)::date + 2,  'bank_transfer'),
    (v_user_id, c_utilities,  145.00, 'expense', 'Electricity & internet',   current_date - 3,  'card'),
    (v_user_id, c_food,        86.40, 'expense', 'Weekly groceries',         current_date - 1,  'card'),
    (v_user_id, c_food,        32.90, 'expense', 'Lunch with team',          current_date - 2,  'card'),
    (v_user_id, c_transport,   58.00, 'expense', 'Fuel',                     current_date - 4,  'card'),
    (v_user_id, c_shopping,   129.99, 'expense', 'Running shoes',            current_date - 7,  'card'),
    (v_user_id, c_entertainment, 24.99, 'expense', 'Streaming subscriptions', current_date - 8, 'card'),
    (v_user_id, c_health,      45.00, 'expense', 'Pharmacy',                 current_date - 10, 'cash'),
    (v_user_id, c_food,        54.20, 'expense', 'Dinner out',               current_date - 11, 'card'),

    -- Previous month
    (v_user_id, c_salary,    4200.00, 'income',  'Monthly salary',           (date_trunc('month', current_date) - interval '1 month')::date + 1, 'bank_transfer'),
    (v_user_id, c_freelance,  600.00, 'income',  'Logo package',             (date_trunc('month', current_date) - interval '1 month')::date + 12, 'bank_transfer'),
    (v_user_id, c_housing,   1400.00, 'expense', 'Rent',                     (date_trunc('month', current_date) - interval '1 month')::date + 2, 'bank_transfer'),
    (v_user_id, c_food,       310.00, 'expense', 'Groceries (month total)',  (date_trunc('month', current_date) - interval '1 month')::date + 15, 'card'),
    (v_user_id, c_transport,  120.00, 'expense', 'Transit & fuel',           (date_trunc('month', current_date) - interval '1 month')::date + 18, 'card'),
    (v_user_id, c_utilities,  138.00, 'expense', 'Utilities',                (date_trunc('month', current_date) - interval '1 month')::date + 8, 'card'),
    (v_user_id, c_shopping,   89.00,  'expense', 'Clothes',                  (date_trunc('month', current_date) - interval '1 month')::date + 20, 'card'),

    -- 2 months ago
    (v_user_id, c_salary,    4100.00, 'income',  'Monthly salary',           (date_trunc('month', current_date) - interval '2 month')::date + 1, 'bank_transfer'),
    (v_user_id, c_invest,     95.00,  'income',  'Interest',                 (date_trunc('month', current_date) - interval '2 month')::date + 14, 'other'),
    (v_user_id, c_housing,   1400.00, 'expense', 'Rent',                     (date_trunc('month', current_date) - interval '2 month')::date + 2, 'bank_transfer'),
    (v_user_id, c_food,       280.00, 'expense', 'Food & dining',            (date_trunc('month', current_date) - interval '2 month')::date + 16, 'card'),
    (v_user_id, c_entertainment, 65.00, 'expense', 'Cinema & apps',          (date_trunc('month', current_date) - interval '2 month')::date + 22, 'card'),
    (v_user_id, c_transport,  95.00,  'expense', 'Transport',                (date_trunc('month', current_date) - interval '2 month')::date + 10, 'card'),

    -- 3 months ago
    (v_user_id, c_salary,    4100.00, 'income',  'Monthly salary',           (date_trunc('month', current_date) - interval '3 month')::date + 1, 'bank_transfer'),
    (v_user_id, c_freelance, 1200.00, 'income',  'Consulting project',       (date_trunc('month', current_date) - interval '3 month')::date + 18, 'bank_transfer'),
    (v_user_id, c_housing,   1400.00, 'expense', 'Rent',                     (date_trunc('month', current_date) - interval '3 month')::date + 2, 'bank_transfer'),
    (v_user_id, c_food,       295.00, 'expense', 'Food',                     (date_trunc('month', current_date) - interval '3 month')::date + 12, 'card'),
    (v_user_id, c_shopping,   210.00, 'expense', 'Gadgets',                  (date_trunc('month', current_date) - interval '3 month')::date + 25, 'card'),
    (v_user_id, c_health,     80.00,  'expense', 'Dentist co-pay',           (date_trunc('month', current_date) - interval '3 month')::date + 9, 'card'),

    -- 4 months ago
    (v_user_id, c_salary,    4000.00, 'income',  'Monthly salary',           (date_trunc('month', current_date) - interval '4 month')::date + 1, 'bank_transfer'),
    (v_user_id, c_housing,   1350.00, 'expense', 'Rent',                     (date_trunc('month', current_date) - interval '4 month')::date + 2, 'bank_transfer'),
    (v_user_id, c_food,       270.00, 'expense', 'Food',                     (date_trunc('month', current_date) - interval '4 month')::date + 14, 'card'),
    (v_user_id, c_utilities,  130.00, 'expense', 'Utilities',                (date_trunc('month', current_date) - interval '4 month')::date + 7, 'card'),
    (v_user_id, c_transport,  110.00, 'expense', 'Transport',                (date_trunc('month', current_date) - interval '4 month')::date + 19, 'card'),

    -- 5 months ago
    (v_user_id, c_salary,    4000.00, 'income',  'Monthly salary',           (date_trunc('month', current_date) - interval '5 month')::date + 1, 'bank_transfer'),
    (v_user_id, c_freelance,  400.00, 'income',  'Small freelance job',      (date_trunc('month', current_date) - interval '5 month')::date + 20, 'bank_transfer'),
    (v_user_id, c_housing,   1350.00, 'expense', 'Rent',                     (date_trunc('month', current_date) - interval '5 month')::date + 2, 'bank_transfer'),
    (v_user_id, c_food,       260.00, 'expense', 'Food',                     (date_trunc('month', current_date) - interval '5 month')::date + 11, 'card'),
    (v_user_id, c_entertainment, 90.00, 'expense', 'Concert tickets',        (date_trunc('month', current_date) - interval '5 month')::date + 22, 'card'),
    (v_user_id, c_shopping,   75.00,  'expense', 'Home stuff',               (date_trunc('month', current_date) - interval '5 month')::date + 16, 'card');

  -- ── Budgets (current month) ─────────────────────────────
  insert into public.budgets (user_id, category_id, amount, month, year)
  values
    (v_user_id, c_food,          450.00, v_month, v_year),
    (v_user_id, c_transport,     200.00, v_month, v_year),
    (v_user_id, c_shopping,      250.00, v_month, v_year),
    (v_user_id, c_entertainment, 120.00, v_month, v_year),
    (v_user_id, c_utilities,     180.00, v_month, v_year),
    (v_user_id, c_health,        100.00, v_month, v_year)
  on conflict (user_id, category_id, month, year) do update
  set amount = excluded.amount;

  raise notice 'Done. Profile, categories, transactions and budgets seeded.';
end $$;

-- Quick check (optional)
-- select full_name, currency from public.profiles;
-- select count(*) from public.transactions;
-- select count(*) from public.budgets;
