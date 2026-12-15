create unique index clients_user_email_unique
on public.clients (user_id, lower(email))
where email is not null;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create trigger clients_set_updated_at
before update on public.clients
for each row
execute function public.set_updated_at();
