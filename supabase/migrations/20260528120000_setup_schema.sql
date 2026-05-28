-- Schema: Finanças da Família (Small Business)
create extension if not exists "uuid-ossp";

-- Roles
do $$ begin
  create type public.app_role as enum ('admin','user');
exception when duplicate_object then null;
end $$;

-- Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- user_roles (papéis nunca em profiles)
create table if not exists public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);

-- has_role
create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles ur
    where ur.user_id = _user_id and ur.role = _role
  );
$$;

-- updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Entidades (com user_id por usuário; RLS estrita por user_id + has_role)
create table if not exists public.family_members (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  role text not null check (role in ('parent','child','spouse','other')),
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, name)
);

create table if not exists public.financial_accounts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  type text not null check (type in ('checking','savings','credit_card','cash')),
  initial_balance numeric not null default 0 check (initial_balance >= 0),
  current_balance numeric not null default 0 check (current_balance >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, name)
);

create table if not exists public.categories (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  kind text not null check (kind in ('income','expense')),
  color text not null default '#64748B',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, kind, name)
);

create table if not exists public.transactions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  account_id uuid not null references public.financial_accounts(id) on delete restrict,
  category_id uuid not null references public.categories(id) on delete restrict,
  member_id uuid references public.family_members(id) on delete set null,
  type text not null check (type in ('income','expense','transfer')),
  amount numeric not null check (amount > 0),
  occurred_at timestamptz not null,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.budgets (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete restrict,
  reference_month date not null,
  planned_amount numeric not null default 0 check (planned_amount >= 0),
  actual_amount numeric not null default 0 check (actual_amount >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, category_id, reference_month)
);

-- Triggers
drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists trg_family_members_updated_at on public.family_members;
create trigger trg_family_members_updated_at before update on public.family_members
for each row execute function public.set_updated_at();

drop trigger if exists trg_financial_accounts_updated_at on public.financial_accounts;
create trigger trg_financial_accounts_updated_at before update on public.financial_accounts
for each row execute function public.set_updated_at();

drop trigger if exists trg_categories_updated_at on public.categories;
create trigger trg_categories_updated_at before update on public.categories
for each row execute function public.set_updated_at();

drop trigger if exists trg_transactions_updated_at on public.transactions;
create trigger trg_transactions_updated_at before update on public.transactions
for each row execute function public.set_updated_at();

drop trigger if exists trg_budgets_updated_at on public.budgets;
create trigger trg_budgets_updated_at before update on public.budgets
for each row execute function public.set_updated_at();

-- RLS
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.family_members enable row level security;
alter table public.financial_accounts enable row level security;
alter table public.categories enable row level security;
alter table public.transactions enable row level security;
alter table public.budgets enable row level security;

-- Policies profiles
drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles
for select to authenticated
using (id = auth.uid());

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
for update to authenticated
using (id = auth.uid())
with check (id = auth.uid());

-- Policies user_roles
drop policy if exists user_roles_select_own on public.user_roles;
create policy user_roles_select_own on public.user_roles
for select to authenticated
using (user_id = auth.uid());

drop policy if exists user_roles_admin_write on public.user_roles;
create policy user_roles_admin_write on public.user_roles
for insert to authenticated
with check (public.has_role(auth.uid(), 'admin'));

drop policy if exists user_roles_admin_update on public.user_roles;
create policy user_roles_admin_update on public.user_roles
for update to authenticated
using (public.has_role(auth.uid(), 'admin'))
with check (public.has_role(auth.uid(), 'admin'));

drop policy if exists user_roles_admin_delete on public.user_roles;
create policy user_roles_admin_delete on public.user_roles
for delete to authenticated
using (public.has_role(auth.uid(), 'admin'));

-- Shared helper policies for business entities
-- Read: admin OR user, always scoped to user_id = auth.uid()
-- (MVP: single-tenant por usuário)
create policy family_members_read on public.family_members
for select to authenticated
using (user_id = auth.uid() and (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'user')));

create policy family_members_write on public.family_members
for insert to authenticated
with check (user_id = auth.uid() and (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'user')));

create policy family_members_update on public.family_members
for update to authenticated
using (user_id = auth.uid() and (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'user')))
with check (user_id = auth.uid() and (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'user')));

create policy family_members_delete on public.family_members
for delete to authenticated
using (user_id = auth.uid() and (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'user')));

create policy financial_accounts_read on public.financial_accounts
for select to authenticated
using (user_id = auth.uid() and (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'user')));

create policy financial_accounts_write on public.financial_accounts
for insert to authenticated
with check (user_id = auth.uid() and (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'user')));

create policy financial_accounts_update on public.financial_accounts
for update to authenticated
using (user_id = auth.uid() and (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'user')))
with check (user_id = auth.uid() and (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'user')));

create policy financial_accounts_delete on public.financial_accounts
for delete to authenticated
using (user_id = auth.uid() and (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'user')));

create policy categories_read on public.categories
for select to authenticated
using (user_id = auth.uid() and (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'user')));

create policy categories_write on public.categories
for insert to authenticated
with check (user_id = auth.uid() and (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'user')));

create policy categories_update on public.categories
for update to authenticated
using (user_id = auth.uid() and (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'user')))
with check (user_id = auth.uid() and (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'user')));

create policy categories_delete on public.categories
for delete to authenticated
using (user_id = auth.uid() and (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'user')));

create policy transactions_read on public.transactions
for select to authenticated
using (user_id = auth.uid() and (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'user')));

create policy transactions_write on public.transactions
for insert to authenticated
with check (user_id = auth.uid() and (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'user')));

create policy transactions_update on public.transactions
for update to authenticated
using (user_id = auth.uid() and (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'user')))
with check (user_id = auth.uid() and (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'user')));

create policy transactions_delete on public.transactions
for delete to authenticated
using (user_id = auth.uid() and (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'user')));

create policy budgets_read on public.budgets
for select to authenticated
using (user_id = auth.uid() and (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'user')));

create policy budgets_write on public.budgets
for insert to authenticated
with check (user_id = auth.uid() and (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'user')));

create policy budgets_update on public.budgets
for update to authenticated
using (user_id = auth.uid() and (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'user')))
with check (user_id = auth.uid() and (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'user')));

create policy budgets_delete on public.budgets
for delete to authenticated
using (user_id = auth.uid() and (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'user')));