create table public.client_notes (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 5000),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.tags (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 50),
  created_at timestamptz not null default timezone('utc', now())
);

create table public.client_tags (
  client_id uuid not null references public.clients(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (client_id, tag_id)
);

create table public.client_activity (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id uuid,
  event_type text not null check (event_type in (
    'client.created',
    'client.updated',
    'client.deleted',
    'note.created',
    'note.updated',
    'note.deleted',
    'tag.created',
    'tag.updated',
    'tag.deleted',
    'tag.assigned',
    'tag.unassigned'
  )),
  entity_type text not null check (entity_type in ('client', 'note', 'tag')),
  entity_id uuid not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create unique index tags_user_name_unique
on public.tags (user_id, lower(name));

create index client_notes_client_id_idx on public.client_notes(client_id);
create index client_tags_tag_id_idx on public.client_tags(tag_id);
create index client_activity_user_created_at_idx
on public.client_activity(user_id, created_at desc);
create index client_activity_client_created_at_idx
on public.client_activity(client_id, created_at desc);

alter table public.client_notes enable row level security;
alter table public.tags enable row level security;
alter table public.client_tags enable row level security;
alter table public.client_activity enable row level security;

create policy "Users can read notes for their clients"
on public.client_notes for select
to authenticated
using (
  exists (
    select 1
    from public.clients
    where clients.id = client_notes.client_id
      and clients.user_id = (select auth.uid())
  )
);

create policy "Users can create notes for their clients"
on public.client_notes for insert
to authenticated
with check (
  exists (
    select 1
    from public.clients
    where clients.id = client_notes.client_id
      and clients.user_id = (select auth.uid())
  )
);

create policy "Users can update notes for their clients"
on public.client_notes for update
to authenticated
using (
  exists (
    select 1
    from public.clients
    where clients.id = client_notes.client_id
      and clients.user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.clients
    where clients.id = client_notes.client_id
      and clients.user_id = (select auth.uid())
  )
);

create policy "Users can delete notes for their clients"
on public.client_notes for delete
to authenticated
using (
  exists (
    select 1
    from public.clients
    where clients.id = client_notes.client_id
      and clients.user_id = (select auth.uid())
  )
);

create policy "Users can read their tags"
on public.tags for select
to authenticated
using (user_id = (select auth.uid()));

create policy "Users can create their tags"
on public.tags for insert
to authenticated
with check (user_id = (select auth.uid()));

create policy "Users can update their tags"
on public.tags for update
to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy "Users can delete their tags"
on public.tags for delete
to authenticated
using (user_id = (select auth.uid()));

create policy "Users can read tags assigned to their clients"
on public.client_tags for select
to authenticated
using (
  exists (
    select 1
    from public.clients
    join public.tags on tags.id = client_tags.tag_id
    where clients.id = client_tags.client_id
      and clients.user_id = (select auth.uid())
      and tags.user_id = (select auth.uid())
  )
);

create policy "Users can assign their tags to their clients"
on public.client_tags for insert
to authenticated
with check (
  exists (
    select 1
    from public.clients
    join public.tags on tags.id = client_tags.tag_id
    where clients.id = client_tags.client_id
      and clients.user_id = (select auth.uid())
      and tags.user_id = (select auth.uid())
  )
);

create policy "Users can unassign tags from their clients"
on public.client_tags for delete
to authenticated
using (
  exists (
    select 1
    from public.clients
    join public.tags on tags.id = client_tags.tag_id
    where clients.id = client_tags.client_id
      and clients.user_id = (select auth.uid())
      and tags.user_id = (select auth.uid())
  )
);

create policy "Users can read their activity"
on public.client_activity for select
to authenticated
using (user_id = (select auth.uid()));

grant select, insert, update, delete on public.client_notes to authenticated;
grant select, insert, update, delete on public.tags to authenticated;
grant select, insert, delete on public.client_tags to authenticated;
grant select on public.client_activity to authenticated;

create trigger client_notes_set_updated_at
before update on public.client_notes
for each row
execute function public.set_updated_at();

create or replace function public.write_client_activity(
  event_type text,
  entity_type text,
  entity_id uuid,
  client_id uuid,
  details jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  owner_id uuid := auth.uid();
begin
  if owner_id is null then
    raise exception 'Authentication required';
  end if;

  insert into public.client_activity (
    user_id,
    client_id,
    event_type,
    entity_type,
    entity_id,
    details
  )
  values (
    owner_id,
    client_id,
    event_type,
    entity_type,
    entity_id,
    details
  );
end;
$$;

revoke execute on function public.write_client_activity(text, text, uuid, uuid, jsonb) from public;
revoke execute on function public.write_client_activity(text, text, uuid, uuid, jsonb) from authenticated;

create or replace function public.log_client_activity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  owner_id uuid;
begin
  if tg_op = 'DELETE' then
    delete from public.client_activity
    where client_activity.user_id = auth.uid()
      and client_activity.client_id = old.id;
    return old;
  end if;

  owner_id := coalesce(
    (case when tg_op = 'DELETE' then old.user_id else new.user_id end),
    auth.uid()
  );

  if owner_id <> auth.uid() then
    raise exception 'Cannot log activity for another user';
  end if;

  perform public.write_client_activity(
    case
      when tg_op = 'INSERT' then 'client.created'
      else 'client.updated'
    end,
    'client',
    new.id,
    new.id,
    jsonb_build_object('old', to_jsonb(old), 'new', to_jsonb(new))
  );

  return coalesce(new, old);
end;
$$;

create or replace function public.log_note_activity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  owner_id uuid;
  record_id uuid;
begin
  select clients.user_id
  into owner_id
  from public.clients
  where clients.id = coalesce(
    (case when tg_op = 'DELETE' then old.client_id else new.client_id end),
    '00000000-0000-0000-0000-000000000000'
  );

  if owner_id is null and tg_op = 'DELETE' then
    return old;
  end if;

  if owner_id is distinct from auth.uid() then
    raise exception 'Cannot log activity for another user';
  end if;

  record_id := case when tg_op = 'DELETE' then old.id else new.id end;
  if tg_op = 'DELETE' then
    perform public.write_client_activity(
      'note.deleted',
      'note',
      record_id,
      (select clients.id from public.clients where clients.id = old.client_id),
      jsonb_build_object('old', to_jsonb(old))
    );
    return old;
  end if;

  perform public.write_client_activity(
    case
      when tg_op = 'INSERT' then 'note.created'
      when tg_op = 'UPDATE' then 'note.updated'
      else 'note.deleted'
    end,
    'note',
    record_id,
    new.client_id,
    jsonb_build_object('old', to_jsonb(old), 'new', to_jsonb(new))
  );

  return coalesce(new, old);
end;
$$;

create or replace function public.log_tag_activity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  owner_id uuid;
  record_id uuid;
begin
  owner_id := case when tg_op = 'DELETE' then old.user_id else new.user_id end;

  if owner_id <> auth.uid() then
    raise exception 'Cannot log activity for another user';
  end if;

  record_id := case when tg_op = 'DELETE' then old.id else new.id end;

  perform public.write_client_activity(
    case
      when tg_op = 'INSERT' then 'tag.created'
      when tg_op = 'UPDATE' then 'tag.updated'
      else 'tag.deleted'
    end,
    'tag',
    record_id,
    null,
    case
      when tg_op = 'DELETE' then jsonb_build_object('old', to_jsonb(old))
      else jsonb_build_object('old', to_jsonb(old), 'new', to_jsonb(new))
    end
  );

  return coalesce(new, old);
end;
$$;

create or replace function public.log_client_tag_activity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  owner_id uuid;
  record_id uuid;
begin
  select clients.user_id
  into owner_id
  from public.clients
  join public.tags on tags.id = coalesce(
    (case when tg_op = 'DELETE' then old.tag_id else new.tag_id end),
    '00000000-0000-0000-0000-000000000000'
  )
  where clients.id = coalesce(
    (case when tg_op = 'DELETE' then old.client_id else new.client_id end),
    '00000000-0000-0000-0000-000000000000'
  )
    and tags.user_id = clients.user_id;

  if owner_id is null and tg_op = 'DELETE' then
    return old;
  end if;

  if owner_id is distinct from auth.uid() then
    raise exception 'Cannot log activity for another user';
  end if;

  record_id := case
    when tg_op = 'DELETE' then old.tag_id
    else new.tag_id
  end;

  if tg_op = 'DELETE' then
    perform public.write_client_activity(
      'tag.unassigned',
      'tag',
      record_id,
      old.client_id,
      jsonb_build_object('client_id', old.client_id, 'tag_id', record_id)
    );
    return old;
  end if;

  perform public.write_client_activity(
    'tag.assigned',
    'tag',
    record_id,
    new.client_id,
    jsonb_build_object(
      'client_id',
      case when tg_op = 'DELETE' then old.client_id else new.client_id end,
      'tag_id',
      record_id
    )
  );

  return coalesce(new, old);
end;
$$;

revoke execute on function public.log_client_activity() from public;
revoke execute on function public.log_note_activity() from public;
revoke execute on function public.log_tag_activity() from public;
revoke execute on function public.log_client_tag_activity() from public;

create trigger clients_log_activity
after insert or update or delete on public.clients
for each row
execute function public.log_client_activity();

create trigger client_notes_log_activity
after insert or update or delete on public.client_notes
for each row
execute function public.log_note_activity();

create trigger tags_log_activity
after insert or update or delete on public.tags
for each row
execute function public.log_tag_activity();

create trigger client_tags_log_activity
after insert or delete on public.client_tags
for each row
execute function public.log_client_tag_activity();
