create table if not exists public.proxy_extensions (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  code text not null check (char_length(code) between 1 and 100000),
  created_at timestamptz not null default now()
);
alter table public.proxy_extensions enable row level security;
revoke all on public.proxy_extensions from anon, authenticated;
grant select, insert, delete on public.proxy_extensions to authenticated;
create policy "Members read extensions" on public.proxy_extensions for select to authenticated using (true);
create policy "Members publish own extensions" on public.proxy_extensions for insert to authenticated with check (auth.uid() = author_id);
create policy "Members delete own extensions" on public.proxy_extensions for delete to authenticated using (auth.uid() = author_id);
