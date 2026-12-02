create table if not exists public.appiar_trips (
  code_hash text primary key check (code_hash ~ '^[0-9a-f]{64}$'),
  trip_data jsonb not null check (jsonb_typeof(trip_data) = 'object'),
  updated_at timestamptz not null default now()
);

alter table public.appiar_trips enable row level security;
revoke all on table public.appiar_trips from anon, authenticated;

grant usage on schema public to anon, authenticated;

create or replace function public.appiar_create_trip(p_code_hash text, p_trip_data jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_code_hash !~ '^[0-9a-f]{64}$'
    or jsonb_typeof(p_trip_data) <> 'object'
    or pg_catalog.octet_length(p_trip_data::text) > 262144 then
    raise exception 'Invalid trip data';
  end if;

  insert into public.appiar_trips (code_hash, trip_data)
  values (p_code_hash, p_trip_data)
  on conflict (code_hash) do nothing;

  return found;
end;
$$;

create or replace function public.appiar_load_trip(p_code_hash text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  stored_trip jsonb;
begin
  if p_code_hash !~ '^[0-9a-f]{64}$' then
    return null;
  end if;

  select trip_data into stored_trip
  from public.appiar_trips
  where code_hash = p_code_hash;

  return stored_trip;
end;
$$;

create or replace function public.appiar_save_trip(p_code_hash text, p_trip_data jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_code_hash !~ '^[0-9a-f]{64}$'
    or jsonb_typeof(p_trip_data) <> 'object'
    or pg_catalog.octet_length(p_trip_data::text) > 262144 then
    raise exception 'Invalid trip data';
  end if;

  update public.appiar_trips
  set trip_data = p_trip_data,
      updated_at = pg_catalog.now()
  where code_hash = p_code_hash;

  return found;
end;
$$;

revoke all on function public.appiar_create_trip(text, jsonb) from public;
revoke all on function public.appiar_load_trip(text) from public;
revoke all on function public.appiar_save_trip(text, jsonb) from public;
grant execute on function public.appiar_create_trip(text, jsonb) to anon, authenticated;
grant execute on function public.appiar_load_trip(text) to anon, authenticated;
grant execute on function public.appiar_save_trip(text, jsonb) to anon, authenticated;
