-- Tacalepau Racing: initial schema.
-- The SPA talks to Postgres directly with supabase-js; Row Level Security restricts writes to admins.

-- ---------------------------------------------------------------------------
-- Profiles and roles
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  phone text not null default '',
  avatar_url text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
	select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
	new.id,
	coalesce(new.raw_user_meta_data ->> 'full_name', ''),
	coalesce(new.raw_user_meta_data ->> 'phone', '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Championship
-- ---------------------------------------------------------------------------
create table public.seasons (
  id bigint generated always as identity primary key,
  year integer not null unique check (year between 2000 and 2100),
  name text not null,
  is_current boolean not null default false,
  discard_enabled boolean not null default false,
  created_at timestamptz not null default now()
);

-- Only one season can be the current one.
create unique index seasons_single_current on public.seasons (is_current) where is_current;

create table public.categories (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  sort_order integer not null default 0
);

insert into public.categories (slug, name, sort_order) values
  ('pro', 'Pro', 1),
  ('light', 'Light', 2),
  ('pesados', 'Pesados', 3),
  ('rookie', 'Rookie', 4);

create table public.drivers (
  id bigint generated always as identity primary key,
  full_name text not null check (length(trim(full_name)) > 0),
  nickname text,
  created_at timestamptz not null default now()
);

-- A driver races in one category per season.
create table public.season_entries (
  id bigint generated always as identity primary key,
  season_id bigint not null references public.seasons (id) on delete cascade,
  category_id bigint not null references public.categories (id) on delete restrict,
  driver_id bigint not null references public.drivers (id) on delete cascade,
  kart_number integer check (kart_number is null or kart_number >= 0),
  created_at timestamptz not null default now(),
  unique (season_id, driver_id)
);

create table public.stages (
  id bigint generated always as identity primary key,
  season_id bigint not null references public.seasons (id) on delete cascade,
  stage_number integer not null check (stage_number > 0),
  name text not null,
  track text not null default '',
  starts_at timestamptz,
  notes text not null default '',
  created_at timestamptz not null default now(),
  unique (season_id, stage_number)
);

-- Points awarded by finishing position, per season.
create table public.points_table (
  season_id bigint not null references public.seasons (id) on delete cascade,
  position integer not null check (position > 0),
  points integer not null check (points >= 0),
  primary key (season_id, position)
);

-- Pole and fastest lap are worth +1 point each (fixed rule, applied by the app).
create table public.stage_results (
  id bigint generated always as identity primary key,
  stage_id bigint not null references public.stages (id) on delete cascade,
  entry_id bigint not null references public.season_entries (id) on delete cascade,
  position integer check (position is null or position > 0),
  position_points integer not null default 0 check (position_points >= 0),
  pole boolean not null default false,
  fastest_lap boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (stage_id, entry_id)
);

-- ---------------------------------------------------------------------------
-- Site content managed by admins
-- ---------------------------------------------------------------------------
create table public.sponsors (
  id bigint generated always as identity primary key,
  name text not null,
  logo_path text,
  website_url text,
  description text not null default '',
  sort_order integer not null default 0,
  show_on_home boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.broadcasts (
  id bigint generated always as identity primary key,
  season_id bigint references public.seasons (id) on delete set null,
  stage_id bigint references public.stages (id) on delete set null,
  title text not null,
  url text not null,
  broadcast_date date,
  created_at timestamptz not null default now()
);

create table public.photo_albums (
  id bigint generated always as identity primary key,
  season_id bigint not null references public.seasons (id) on delete cascade,
  stage_id bigint references public.stages (id) on delete set null,
  title text not null,
  url text not null,
  created_at timestamptz not null default now()
);

create table public.regulations (
  id bigint generated always as identity primary key,
  season_id bigint references public.seasons (id) on delete set null,
  title text not null,
  file_path text not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Grants (new projects may not expose tables automatically)
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;

grant select on
  public.seasons, public.categories, public.drivers, public.season_entries, public.stages,
  public.points_table, public.stage_results, public.sponsors, public.broadcasts,
  public.photo_albums, public.regulations
to anon, authenticated;

grant insert, update, delete on
  public.seasons, public.categories, public.drivers, public.season_entries, public.stages,
  public.points_table, public.stage_results, public.sponsors, public.broadcasts,
  public.photo_albums, public.regulations
to authenticated;

grant usage, select on all sequences in schema public to authenticated;

-- Users may only change their own name, phone and photo (never the role).
grant select on public.profiles to authenticated;
grant update (full_name, phone, avatar_url, updated_at) on public.profiles to authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;

create policy "Users read own profile, admins read all"
  on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());

create policy "Users update own profile"
  on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
	'seasons', 'categories', 'drivers', 'season_entries', 'stages', 'points_table',
	'stage_results', 'sponsors', 'broadcasts', 'photo_albums', 'regulations'
  ]
  loop
	execute format('alter table public.%I enable row level security', table_name);
	execute format(
	  'create policy "Public read" on public.%I for select to anon, authenticated using (true)',
	  table_name
	);
	execute format(
	  'create policy "Admins insert" on public.%I for insert to authenticated with check (public.is_admin())',
	  table_name
	);
	execute format(
	  'create policy "Admins update" on public.%I for update to authenticated using (public.is_admin()) with check (public.is_admin())',
	  table_name
	);
	execute format(
	  'create policy "Admins delete" on public.%I for delete to authenticated using (public.is_admin())',
	  table_name
	);
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- Storage: public bucket for sponsor logos, regulation PDFs and avatars
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('public-assets', 'public-assets', true)
on conflict (id) do nothing;

create policy "Public assets are readable"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'public-assets');

create policy "Admins manage public assets"
  on storage.objects for all to authenticated
  using (bucket_id = 'public-assets' and public.is_admin())
  with check (bucket_id = 'public-assets' and public.is_admin());

-- Avatars live in avatars/<user id>/...
create policy "Users manage own avatar"
  on storage.objects for all to authenticated
  using (
	bucket_id = 'public-assets'
	and (storage.foldername(name))[1] = 'avatars'
	and (storage.foldername(name))[2] = auth.uid()::text
  )
  with check (
	bucket_id = 'public-assets'
	and (storage.foldername(name))[1] = 'avatars'
	and (storage.foldername(name))[2] = auth.uid()::text
  );
