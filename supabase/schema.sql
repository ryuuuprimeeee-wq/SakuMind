-- SakuMind AI â€” Supabase schema
-- Run this in Supabase Dashboard â†’ SQL Editor â†’ New query â†’ Run.
-- Safe to run more than once.

-- ---------------------------------------------------------------------------
-- profiles: one row per auth user, created automatically on signup
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text,
  username    text unique,
  avatar_url  text,
  job_title   text,
  bio         text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

-- ---------------------------------------------------------------------------
-- Keep updated_at honest
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Create a profile row whenever a user signs up
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, username)
  values (
    new.id,
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    split_part(new.email, '@', 1) || '_' || substr(new.id::text, 1, 4)
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
-- SakuMind AI credit system
-- Safe to run more than once where practical.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- user_credits: one balance row per user
-- ---------------------------------------------------------------------------
create table if not exists public.user_credits (
  user_id uuid primary key references auth.users (id) on delete cascade,
  plan text not null default 'free',
  balance integer not null default 2000 check (balance >= 0),
  monthly_allowance integer not null default 2000 check (monthly_allowance >= 0),
  period_start timestamptz not null default date_trunc('month', now()),
  period_end timestamptz not null default (date_trunc('month', now()) + interval '1 month'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_credits enable row level security;

drop policy if exists "user_credits_select_own" on public.user_credits;
create policy "user_credits_select_own"
  on public.user_credits for select
  using (auth.uid() = user_id);

-- No direct insert/update/delete from client. Mutations go through server-side
-- service role operations / SQL functions.

drop trigger if exists user_credits_set_updated_at on public.user_credits;
create trigger user_credits_set_updated_at
  before update on public.user_credits
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- credit_transactions: ledger
-- ---------------------------------------------------------------------------
create table if not exists public.credit_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  type text not null check (type in ('chat', 'image', 'reset', 'refund', 'adjustment')),
  feature text not null,
  model text,
  amount integer not null default 0 check (amount >= 0),
  balance_before integer not null check (balance_before >= 0),
  balance_after integer not null check (balance_after >= 0),
  status text not null default 'completed' check (status in ('pending', 'completed', 'failed', 'refunded')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists credit_transactions_user_created_idx
  on public.credit_transactions (user_id, created_at desc);

alter table public.credit_transactions enable row level security;

drop policy if exists "credit_transactions_select_own" on public.credit_transactions;
create policy "credit_transactions_select_own"
  on public.credit_transactions for select
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- credit_usage: detailed usage records
-- ---------------------------------------------------------------------------
create table if not exists public.credit_usage (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  transaction_id uuid references public.credit_transactions (id) on delete set null,
  feature text not null,
  model text,
  prompt_tokens integer,
  completion_tokens integer,
  total_tokens integer,
  credits_used integer not null default 0 check (credits_used >= 0),
  status text not null default 'completed' check (status in ('pending', 'completed', 'failed', 'refunded')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists credit_usage_user_created_idx
  on public.credit_usage (user_id, created_at desc);

alter table public.credit_usage enable row level security;

drop policy if exists "credit_usage_select_own" on public.credit_usage;
create policy "credit_usage_select_own"
  on public.credit_usage for select
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.credit_period_start(ts timestamptz default now())
returns timestamptz
language sql
immutable
as $$
  select ts;
$$;

create or replace function public.credit_period_end(ts timestamptz default now())
returns timestamptz
language sql
immutable
as $$
  select ts + interval '24 hours';
$$;

-- Ensure account exists and reset if the monthly period has passed.
create or replace function public.ensure_user_credits(p_user_id uuid)
returns public.user_credits
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.user_credits;
  v_now timestamptz := now();
  v_start timestamptz := public.credit_period_start(v_now);
  v_end timestamptz := public.credit_period_end(v_now);
begin
  insert into public.user_credits (user_id, plan, balance, monthly_allowance, period_start, period_end)
  values (p_user_id, 'free', 2000, 2000, v_start, v_end)
  on conflict (user_id) do nothing;

  select * into v_row
  from public.user_credits
  where user_id = p_user_id
  for update;

  if v_row.period_end <= v_now then
    -- Record the reset. Balance is set to the plan allowance for the new period.
    insert into public.credit_transactions (
      user_id, type, feature, model, amount, balance_before, balance_after, status, metadata
    ) values (
      p_user_id,
      'reset',
      'period_reset',
      null,
      0,
      v_row.balance,
      v_row.monthly_allowance,
      'completed',
      jsonb_build_object('previous_period_end', v_row.period_end, 'new_period_start', v_start, 'new_period_end', v_end)
    );

    update public.user_credits
    set balance = v_row.monthly_allowance,
        period_start = v_start,
        period_end = v_end,
        updated_at = v_now
    where user_id = p_user_id
    returning * into v_row;
  end if;

  return v_row;
end;
$$;

-- Atomically reserve credits before an AI request starts.
create or replace function public.reserve_credits(
  p_user_id uuid,
  p_amount integer,
  p_type text,
  p_feature text,
  p_model text default null,
  p_metadata jsonb default '{}'::jsonb
)
returns table (
  transaction_id uuid,
  balance_before integer,
  balance_after integer,
  period_end timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_account public.user_credits;
  v_tx_id uuid;
begin
  if p_amount < 0 then
    raise exception 'INVALID_AMOUNT';
  end if;

  v_account := public.ensure_user_credits(p_user_id);

  if v_account.balance < p_amount then
    raise exception 'INSUFFICIENT_CREDITS';
  end if;

  insert into public.credit_transactions (
    user_id, type, feature, model, amount, balance_before, balance_after, status, metadata
  ) values (
    p_user_id,
    p_type,
    p_feature,
    p_model,
    p_amount,
    v_account.balance,
    v_account.balance - p_amount,
    'pending',
    coalesce(p_metadata, '{}'::jsonb)
  )
  returning id into v_tx_id;

  insert into public.credit_usage (
    user_id, transaction_id, feature, model, credits_used, status, metadata
  ) values (
    p_user_id,
    v_tx_id,
    p_feature,
    p_model,
    p_amount,
    'pending',
    coalesce(p_metadata, '{}'::jsonb)
  );

  update public.user_credits
  set balance = v_account.balance - p_amount,
      updated_at = now()
  where user_id = p_user_id;

  return query
  select v_tx_id, v_account.balance, (v_account.balance - p_amount), v_account.period_end;
end;
$$;

-- Finalize a pending reservation using the actual usage.
create or replace function public.finalize_credit_usage(
  p_transaction_id uuid,
  p_user_id uuid,
  p_actual_amount integer,
  p_model text default null,
  p_prompt_tokens integer default null,
  p_completion_tokens integer default null,
  p_total_tokens integer default null,
  p_metadata jsonb default '{}'::jsonb
)
returns table (
  balance integer,
  charged integer,
  refunded integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tx public.credit_transactions;
  v_account public.user_credits;
  v_actual integer := greatest(0, coalesce(p_actual_amount, 0));
  v_reserved integer;
  v_refund integer;
  v_new_balance integer;
begin
  select * into v_tx
  from public.credit_transactions
  where id = p_transaction_id and user_id = p_user_id
  for update;

  if not found then
    raise exception 'TRANSACTION_NOT_FOUND';
  end if;

  if v_tx.status <> 'pending' then
    -- Idempotent: return current state.
    select * into v_account from public.user_credits where user_id = p_user_id;
    return query select coalesce(v_account.balance, 0), v_tx.amount, 0;
    return;
  end if;

  v_reserved := v_tx.amount;
  -- Never charge more than was reserved; reservation should be sized to max.
  v_actual := least(v_actual, v_reserved);
  v_refund := v_reserved - v_actual;

  select * into v_account
  from public.user_credits
  where user_id = p_user_id
  for update;

  if not found then
    raise exception 'ACCOUNT_NOT_FOUND';
  end if;

  v_new_balance := v_account.balance + v_refund;

  update public.user_credits
  set balance = v_new_balance,
      updated_at = now()
  where user_id = p_user_id;

  update public.credit_transactions
  set amount = v_actual,
      balance_after = v_tx.balance_before - v_actual,
      status = 'completed',
      model = coalesce(p_model, model),
      metadata = coalesce(metadata, '{}'::jsonb) || coalesce(p_metadata, '{}'::jsonb) || jsonb_build_object('reserved', v_reserved, 'actual', v_actual, 'refunded', v_refund)
  where id = p_transaction_id;

  update public.credit_usage
  set credits_used = v_actual,
      status = 'completed',
      model = coalesce(p_model, model),
      prompt_tokens = p_prompt_tokens,
      completion_tokens = p_completion_tokens,
      total_tokens = p_total_tokens,
      metadata = coalesce(metadata, '{}'::jsonb) || coalesce(p_metadata, '{}'::jsonb)
  where transaction_id = p_transaction_id;

  -- If there was a refund, record it as a ledger event for clarity.
  if v_refund > 0 then
    insert into public.credit_transactions (
      user_id, type, feature, model, amount, balance_before, balance_after, status, metadata
    ) values (
      p_user_id,
      'refund',
      v_tx.feature,
      coalesce(p_model, v_tx.model),
      v_refund,
      v_account.balance,
      v_new_balance,
      'completed',
      jsonb_build_object('reservation_transaction_id', p_transaction_id, 'reserved', v_reserved, 'actual', v_actual)
    );
  end if;

  return query select v_new_balance, v_actual, v_refund;
end;
$$;

-- Refund a pending reservation fully (request failed/cancelled before output).
create or replace function public.refund_credit_reservation(
  p_transaction_id uuid,
  p_user_id uuid,
  p_reason text default 'failed'
)
returns table (balance integer, refunded integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tx public.credit_transactions;
  v_account public.user_credits;
  v_new_balance integer;
begin
  select * into v_tx
  from public.credit_transactions
  where id = p_transaction_id and user_id = p_user_id
  for update;

  if not found then
    raise exception 'TRANSACTION_NOT_FOUND';
  end if;

  if v_tx.status <> 'pending' then
    select * into v_account from public.user_credits where user_id = p_user_id;
    return query select coalesce(v_account.balance, 0), 0;
    return;
  end if;

  select * into v_account
  from public.user_credits
  where user_id = p_user_id
  for update;

  if not found then
    raise exception 'ACCOUNT_NOT_FOUND';
  end if;

  v_new_balance := v_account.balance + v_tx.amount;

  update public.user_credits
  set balance = v_new_balance,
      updated_at = now()
  where user_id = p_user_id;

  update public.credit_transactions
  set status = 'refunded',
      balance_after = v_tx.balance_before,
      metadata = coalesce(metadata, '{}'::jsonb) || jsonb_build_object('refund_reason', p_reason, 'refunded_amount', v_tx.amount)
  where id = p_transaction_id;

  update public.credit_usage
  set status = 'refunded',
      credits_used = 0,
      metadata = coalesce(metadata, '{}'::jsonb) || jsonb_build_object('refund_reason', p_reason)
  where transaction_id = p_transaction_id;

  insert into public.credit_transactions (
    user_id, type, feature, model, amount, balance_before, balance_after, status, metadata
  ) values (
    p_user_id,
    'refund',
    v_tx.feature,
    v_tx.model,
    v_tx.amount,
    v_account.balance,
    v_new_balance,
    'completed',
    jsonb_build_object('reservation_transaction_id', p_transaction_id, 'reason', p_reason)
  );

  return query select v_new_balance, v_tx.amount;
end;
$$;

-- ---------------------------------------------------------------------------
-- New user gets a credit account automatically
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user_credits()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.user_credits (user_id, plan, balance, monthly_allowance, period_start, period_end)
  values (
    new.id,
    'free',
    2000,
    2000,
    public.credit_period_start(now()),
    public.credit_period_end(now())
  )
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_credits on auth.users;
create trigger on_auth_user_created_credits
  after insert on auth.users
  for each row execute function public.handle_new_user_credits();

-- ---------------------------------------------------------------------------
-- Backfill for existing users
-- ---------------------------------------------------------------------------
insert into public.user_credits (user_id, plan, balance, monthly_allowance, period_start, period_end)
select
  u.id,
  'free',
  2000,
  2000,
  public.credit_period_start(now()),
  public.credit_period_end(now())
from auth.users u
on conflict (user_id) do nothing;

-- Restrict credit RPCs to service_role only (server-side).
revoke all on function public.ensure_user_credits(uuid) from public, anon, authenticated;
revoke all on function public.reserve_credits(uuid, integer, text, text, text, jsonb) from public, anon, authenticated;
revoke all on function public.finalize_credit_usage(uuid, uuid, integer, text, integer, integer, integer, jsonb) from public, anon, authenticated;
revoke all on function public.refund_credit_reservation(uuid, uuid, text) from public, anon, authenticated;

grant execute on function public.ensure_user_credits(uuid) to service_role;
grant execute on function public.reserve_credits(uuid, integer, text, text, text, jsonb) to service_role;
grant execute on function public.finalize_credit_usage(uuid, uuid, integer, text, integer, integer, integer, jsonb) to service_role;
grant execute on function public.refund_credit_reservation(uuid, uuid, text) to service_role;

-- SakuMind AI chat history (persistent conversations/messages)
-- Safe to run more than once where practical.

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null default 'Percakapan baru',
  kind text not null default 'chat' check (kind in ('chat', 'tool')),
  tool_id text,
  model text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists conversations_user_updated_idx
  on public.conversations (user_id, updated_at desc);

alter table public.conversations enable row level security;

drop policy if exists "conversations_select_own" on public.conversations;
create policy "conversations_select_own"
  on public.conversations for select
  using (auth.uid() = user_id);

drop policy if exists "conversations_insert_own" on public.conversations;
create policy "conversations_insert_own"
  on public.conversations for insert
  with check (auth.uid() = user_id);

drop policy if exists "conversations_update_own" on public.conversations;
create policy "conversations_update_own"
  on public.conversations for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "conversations_delete_own" on public.conversations;
create policy "conversations_delete_own"
  on public.conversations for delete
  using (auth.uid() = user_id);

drop trigger if exists conversations_set_updated_at on public.conversations;
create trigger conversations_set_updated_at
  before update on public.conversations
  for each row execute function public.set_updated_at();

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null default '',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists messages_conversation_created_idx
  on public.messages (conversation_id, created_at asc);

create index if not exists messages_user_created_idx
  on public.messages (user_id, created_at desc);

alter table public.messages enable row level security;

drop policy if exists "messages_select_own" on public.messages;
create policy "messages_select_own"
  on public.messages for select
  using (auth.uid() = user_id);

drop policy if exists "messages_insert_own" on public.messages;
create policy "messages_insert_own"
  on public.messages for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.conversations c
      where c.id = conversation_id and c.user_id = auth.uid()
    )
  );

drop policy if exists "messages_update_own" on public.messages;
create policy "messages_update_own"
  on public.messages for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "messages_delete_own" on public.messages;
create policy "messages_delete_own"
  on public.messages for delete
  using (auth.uid() = user_id);


-- Grants (required in addition to RLS)
grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.conversations to authenticated;
grant select, insert, update, delete on table public.messages to authenticated;
