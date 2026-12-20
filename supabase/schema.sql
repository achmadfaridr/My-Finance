-- =============================================================================
-- MyFinance — Skema Database PostgreSQL untuk Supabase
-- Jalankan seluruh script ini di Supabase Dashboard -> SQL Editor -> Run
-- =============================================================================

create extension if not exists "pgcrypto";

-- Fungsi helper untuk memperbarui kolom updated_at secara otomatis
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 1. user_preferences (Preferensi pengguna per akun)
-- -----------------------------------------------------------------------------
create table if not exists public.user_preferences (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  masked boolean not null default false,
  streak_days integer not null default 0,
  theme text not null default 'dark' check (theme in ('dark', 'light')),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_user_preferences_updated_at on public.user_preferences;
create trigger trg_user_preferences_updated_at
  before update on public.user_preferences
  for each row execute function public.handle_updated_at();

alter table public.user_preferences enable row level security;
drop policy if exists "user_preferences_select_own" on public.user_preferences;
drop policy if exists "user_preferences_insert_own" on public.user_preferences;
drop policy if exists "user_preferences_update_own" on public.user_preferences;
drop policy if exists "user_preferences_delete_own" on public.user_preferences;

create policy "user_preferences_select_own" on public.user_preferences
  for select using (auth.uid() = user_id);
create policy "user_preferences_insert_own" on public.user_preferences
  for insert with check (auth.uid() = user_id);
create policy "user_preferences_update_own" on public.user_preferences
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "user_preferences_delete_own" on public.user_preferences
  for delete using (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 2. accounts (Rekening Bank, E-Wallet, Kas, Sekuritas, Kripto, Kartu Kredit)
-- -----------------------------------------------------------------------------
create table if not exists public.accounts (
  id text not null,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  type text not null check (type in ('BANK', 'SAVINGS', 'EWALLET', 'CASH', 'SECURITIES', 'CRYPTO', 'CREDIT')),
  opening_balance numeric(18, 2) not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, id)
);

create index if not exists idx_accounts_user_id on public.accounts(user_id);

drop trigger if exists trg_accounts_updated_at on public.accounts;
create trigger trg_accounts_updated_at
  before update on public.accounts
  for each row execute function public.handle_updated_at();

alter table public.accounts enable row level security;
drop policy if exists "accounts_select_own" on public.accounts;
drop policy if exists "accounts_insert_own" on public.accounts;
drop policy if exists "accounts_update_own" on public.accounts;
drop policy if exists "accounts_delete_own" on public.accounts;

create policy "accounts_select_own" on public.accounts
  for select using (auth.uid() = user_id);
create policy "accounts_insert_own" on public.accounts
  for insert with check (auth.uid() = user_id);
create policy "accounts_update_own" on public.accounts
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "accounts_delete_own" on public.accounts
  for delete using (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 3. debts (Cicilan, Utang & Kartu Kredit)
-- -----------------------------------------------------------------------------
create table if not exists public.debts (
  id text not null,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  original numeric(18, 2) not null default 0,
  remaining numeric(18, 2) not null default 0,
  monthly numeric(18, 2) not null default 0,
  tenor text not null default '',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, id)
);

create index if not exists idx_debts_user_id on public.debts(user_id);

drop trigger if exists trg_debts_updated_at on public.debts;
create trigger trg_debts_updated_at
  before update on public.debts
  for each row execute function public.handle_updated_at();

alter table public.debts enable row level security;
drop policy if exists "debts_select_own" on public.debts;
drop policy if exists "debts_insert_own" on public.debts;
drop policy if exists "debts_update_own" on public.debts;
drop policy if exists "debts_delete_own" on public.debts;

create policy "debts_select_own" on public.debts
  for select using (auth.uid() = user_id);
create policy "debts_insert_own" on public.debts
  for insert with check (auth.uid() = user_id);
create policy "debts_update_own" on public.debts
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "debts_delete_own" on public.debts
  for delete using (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 4. transactions (Mutasi Rekening & Buku Kas)
-- -----------------------------------------------------------------------------
create table if not exists public.transactions (
  id text not null,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  ref text not null default '',
  type text not null check (type in ('INCOME', 'EXPENSE', 'TRANSFER', 'DEBT_PAYMENT')),
  amount numeric(18, 2) not null check (amount > 0),
  account_id text not null,
  destination_account_id text null,
  debt_id text null,
  category text not null default 'Lainnya',
  tx_date date not null,
  description text not null,
  status text not null default 'Cleared' check (status in ('Cleared', 'Pending', 'Reconciled')),
  deleted_at timestamptz null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, id)
);

create index if not exists idx_transactions_user_date on public.transactions(user_id, tx_date desc);
create index if not exists idx_transactions_user_account on public.transactions(user_id, account_id);
create index if not exists idx_transactions_user_deleted on public.transactions(user_id, deleted_at);

drop trigger if exists trg_transactions_updated_at on public.transactions;
create trigger trg_transactions_updated_at
  before update on public.transactions
  for each row execute function public.handle_updated_at();

alter table public.transactions enable row level security;
drop policy if exists "transactions_select_own" on public.transactions;
drop policy if exists "transactions_insert_own" on public.transactions;
drop policy if exists "transactions_update_own" on public.transactions;
drop policy if exists "transactions_delete_own" on public.transactions;

create policy "transactions_select_own" on public.transactions
  for select using (auth.uid() = user_id);
create policy "transactions_insert_own" on public.transactions
  for insert with check (auth.uid() = user_id);
create policy "transactions_update_own" on public.transactions
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "transactions_delete_own" on public.transactions
  for delete using (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 5. budgets (Anggaran Bulanan per Kategori)
-- -----------------------------------------------------------------------------
create table if not exists public.budgets (
  id text not null,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  category text not null,
  monthly_limit numeric(18, 2) not null check (monthly_limit >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, id)
);

create index if not exists idx_budgets_user_id on public.budgets(user_id);

drop trigger if exists trg_budgets_updated_at on public.budgets;
create trigger trg_budgets_updated_at
  before update on public.budgets
  for each row execute function public.handle_updated_at();

alter table public.budgets enable row level security;
drop policy if exists "budgets_select_own" on public.budgets;
drop policy if exists "budgets_insert_own" on public.budgets;
drop policy if exists "budgets_update_own" on public.budgets;
drop policy if exists "budgets_delete_own" on public.budgets;

create policy "budgets_select_own" on public.budgets
  for select using (auth.uid() = user_id);
create policy "budgets_insert_own" on public.budgets
  for insert with check (auth.uid() = user_id);
create policy "budgets_update_own" on public.budgets
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "budgets_delete_own" on public.budgets
  for delete using (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 6. goals (Target Tabungan)
-- -----------------------------------------------------------------------------
create table if not exists public.goals (
  id text not null,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  target numeric(18, 2) not null check (target > 0),
  current numeric(18, 2) not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, id)
);

create index if not exists idx_goals_user_id on public.goals(user_id);

drop trigger if exists trg_goals_updated_at on public.goals;
create trigger trg_goals_updated_at
  before update on public.goals
  for each row execute function public.handle_updated_at();

alter table public.goals enable row level security;
drop policy if exists "goals_select_own" on public.goals;
drop policy if exists "goals_insert_own" on public.goals;
drop policy if exists "goals_update_own" on public.goals;
drop policy if exists "goals_delete_own" on public.goals;

create policy "goals_select_own" on public.goals
  for select using (auth.uid() = user_id);
create policy "goals_insert_own" on public.goals
  for insert with check (auth.uid() = user_id);
create policy "goals_update_own" on public.goals
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "goals_delete_own" on public.goals
  for delete using (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 7. holdings (Portofolio Investasi & Aset Riil)
-- -----------------------------------------------------------------------------
create table if not exists public.holdings (
  id text not null,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  ticker text not null,
  name text not null,
  asset_class text not null,
  units numeric(20, 6) not null default 0,
  avg_cost numeric(18, 2) not null default 0,
  current_price numeric(18, 2) not null default 0,
  yield_received numeric(18, 2) not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, id)
);

create index if not exists idx_holdings_user_id on public.holdings(user_id);

drop trigger if exists trg_holdings_updated_at on public.holdings;
create trigger trg_holdings_updated_at
  before update on public.holdings
  for each row execute function public.handle_updated_at();

alter table public.holdings enable row level security;
drop policy if exists "holdings_select_own" on public.holdings;
drop policy if exists "holdings_insert_own" on public.holdings;
drop policy if exists "holdings_update_own" on public.holdings;
drop policy if exists "holdings_delete_own" on public.holdings;

create policy "holdings_select_own" on public.holdings
  for select using (auth.uid() = user_id);
create policy "holdings_insert_own" on public.holdings
  for insert with check (auth.uid() = user_id);
create policy "holdings_update_own" on public.holdings
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "holdings_delete_own" on public.holdings
  for delete using (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 8. reconciliations (Riwayat Rekonsiliasi Saldo)
-- -----------------------------------------------------------------------------
create table if not exists public.reconciliations (
  id text not null,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  recon_date date not null,
  account_id text not null,
  diff numeric(18, 2) not null default 0,
  mode text not null check (mode in ('CREATE_TRANSACTION', 'UPDATE_OPENING_BALANCE')),
  created_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, id)
);

create index if not exists idx_reconciliations_user_date on public.reconciliations(user_id, recon_date desc);

alter table public.reconciliations enable row level security;
drop policy if exists "reconciliations_select_own" on public.reconciliations;
drop policy if exists "reconciliations_insert_own" on public.reconciliations;
drop policy if exists "reconciliations_delete_own" on public.reconciliations;

create policy "reconciliations_select_own" on public.reconciliations
  for select using (auth.uid() = user_id);
create policy "reconciliations_insert_own" on public.reconciliations
  for insert with check (auth.uid() = user_id);
create policy "reconciliations_delete_own" on public.reconciliations
  for delete using (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 9. activity_logs (Audit Trail)
-- -----------------------------------------------------------------------------
create table if not exists public.activity_logs (
  id text not null,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  log_time text not null,
  action text not null,
  entity text not null,
  summary text not null,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, id)
);

create index if not exists idx_activity_logs_user_created on public.activity_logs(user_id, created_at desc);

alter table public.activity_logs enable row level security;
drop policy if exists "activity_logs_select_own" on public.activity_logs;
drop policy if exists "activity_logs_insert_own" on public.activity_logs;
drop policy if exists "activity_logs_delete_own" on public.activity_logs;

create policy "activity_logs_select_own" on public.activity_logs
  for select using (auth.uid() = user_id);
create policy "activity_logs_insert_own" on public.activity_logs
  for insert with check (auth.uid() = user_id);
create policy "activity_logs_delete_own" on public.activity_logs
  for delete using (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 10. Hak Akses (Grants) untuk role authenticated
-- RLS tetap membatasi setiap pengguna hanya bisa mengakses datanya sendiri.
-- -----------------------------------------------------------------------------
grant usage on schema public to authenticated;

grant select, insert, update, delete on table
  public.user_preferences,
  public.accounts,
  public.debts,
  public.transactions,
  public.budgets,
  public.goals,
  public.holdings,
  public.reconciliations,
  public.activity_logs
to authenticated;

revoke all on table
  public.user_preferences,
  public.accounts,
  public.debts,
  public.transactions,
  public.budgets,
  public.goals,
  public.holdings,
  public.reconciliations,
  public.activity_logs
from anon;
