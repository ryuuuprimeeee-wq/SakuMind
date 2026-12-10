-- Update SakuMind credit reset from monthly to 24-hour period.
-- Safe to run more than once.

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

  -- Normalize legacy monthly windows to 24-hour windows.
  if (v_row.period_end - v_row.period_start) > interval '24 hours' then
    update public.user_credits
    set period_start = v_now,
        period_end = v_now + interval '24 hours',
        updated_at = v_now
    where user_id = p_user_id
    returning * into v_row;
  end if;

  if v_row.period_end <= v_now then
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
      jsonb_build_object('previous_period_end', v_row.period_end, 'new_period_start', v_start, 'new_period_end', v_end, 'period_hours', 24)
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
    now(),
    now() + interval '24 hours'
  )
  on conflict (user_id) do nothing;
  return new;
end;
$$;

-- Normalize existing rows that still have monthly window.
update public.user_credits
set period_start = now(),
    period_end = now() + interval '24 hours',
    updated_at = now()
where (period_end - period_start) > interval '24 hours';
