create extension if not exists pgcrypto;

create type public.client_status as enum ('Lead', 'Active', 'Inactive');

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 200),
  company text,
  email text,
  phone text,
  status public.client_status not null default 'Lead',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index clients_user_id_idx on public.clients(user_id);
create index clients_status_idx on public.clients(status);

alter table public.clients enable row level security;

create policy "Users can read their clients"
on public.clients for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can create their clients"
on public.clients for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users can update their clients"
on public.clients for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can delete their clients"
on public.clients for delete
to authenticated
using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.clients to authenticated;
