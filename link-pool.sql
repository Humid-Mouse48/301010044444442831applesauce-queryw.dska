create table if not exists public.geeked_link_pool (
 id uuid primary key default gen_random_uuid(),
 url text not null unique check (url ~* '^https?://[^[:space:]]+$' and char_length(url) <= 2048),
 created_at timestamptz not null default now()
);
alter table public.geeked_link_pool enable row level security;
create or replace function public.is_geeked_link_owner()
returns boolean language sql stable security definer set search_path = public as $$
 select exists(select 1 from public.get_roles() r where r.user_id = auth.uid() and r.kind = 'owner');
$$;
revoke all on function public.is_geeked_link_owner() from public;
grant execute on function public.is_geeked_link_owner() to authenticated;
grant select on public.geeked_link_pool to anon, authenticated;
grant insert, delete on public.geeked_link_pool to authenticated;
drop policy if exists pool_read on public.geeked_link_pool;
create policy pool_read on public.geeked_link_pool for select using (true);
drop policy if exists pool_add on public.geeked_link_pool;
create policy pool_add on public.geeked_link_pool for insert to authenticated with check (public.is_geeked_link_owner());
drop policy if exists pool_remove on public.geeked_link_pool;
create policy pool_remove on public.geeked_link_pool for delete to authenticated using (public.is_geeked_link_owner());
