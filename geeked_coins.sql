alter table public.geeked_plus add column if not exists expires_at timestamptz;

create table if not exists public.geeked_coin_spending (
  user_id uuid primary key references auth.users(id) on delete cascade,
  spent bigint not null default 0 check (spent >= 0)
);
alter table public.geeked_coin_spending enable row level security;
revoke all on public.geeked_coin_spending from anon, authenticated;

create or replace function public.geeked_has_plus()
returns boolean language sql security definer set search_path = public as $$
  select exists (
    select 1 from public.geeked_plus
    where user_id = auth.uid() and (expires_at is null or expires_at > now())
  ) or exists (
    select 1 from public.get_roles() r
    where r.user_id = auth.uid() and r.kind = 'owner'
  );
$$;

create or replace function public.geeked_coin_balance()
returns bigint language sql security definer set search_path = public as $$
  select greatest(0::bigint, floor(coalesce((select xp from public.account_xp where user_id = auth.uid()),0)::numeric / 5)::bigint
    - coalesce((select spent from public.geeked_coin_spending where user_id = auth.uid()),0));
$$;

create or replace function public.geeked_buy_plus_day()
returns boolean language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then return false; end if;
  if exists (select 1 from public.get_roles() r where r.user_id = uid and r.kind = 'owner') then return false; end if;
  insert into public.geeked_coin_spending(user_id, spent) values (uid, 0) on conflict do nothing;
  perform 1 from public.geeked_coin_spending where user_id = uid for update;
  if public.geeked_coin_balance() < 150 then return false; end if;
  if exists (select 1 from public.geeked_plus where user_id = uid and expires_at is null) then return false; end if;
  update public.geeked_coin_spending set spent = spent + 150 where user_id = uid;
  insert into public.geeked_plus(user_id, expires_at) values (uid, now() + interval '1 day')
  on conflict (user_id) do update set expires_at = greatest(now(), geeked_plus.expires_at) + interval '1 day';
  return true;
end;
$$;
revoke all on function public.geeked_coin_balance() from public;
revoke all on function public.geeked_buy_plus_day() from public;
grant execute on function public.geeked_coin_balance() to authenticated;
grant execute on function public.geeked_buy_plus_day() to authenticated;
