create table if not exists public.account_xp (
  user_id uuid primary key references auth.users(id) on delete cascade,
  xp bigint not null default 0 check (xp >= 0)
);
alter table public.account_xp enable row level security;
revoke all on public.account_xp from anon, authenticated;
grant select on public.account_xp to authenticated;
grant all on public.account_xp to service_role;
drop policy if exists account_xp_read_own on public.account_xp;
create policy account_xp_read_own on public.account_xp for select to authenticated using (auth.uid() = user_id);

create or replace function public.award_account_xp(target uuid, amount bigint)
returns bigint language plpgsql security definer set search_path = public, pg_temp as $$
declare total bigint;
begin
  if amount is null or amount <= 0 then raise exception 'XP must be positive'; end if;
  insert into public.account_xp(user_id,xp) values (target,amount)
  on conflict (user_id) do update set xp = account_xp.xp + excluded.xp
  returning xp into total;
  return total;
end;
$$;
revoke all on function public.award_account_xp(uuid,bigint) from public, anon, authenticated;
grant execute on function public.award_account_xp(uuid,bigint) to service_role;
