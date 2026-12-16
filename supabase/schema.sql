create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  make text not null,
  model text not null,
  variant text not null default '',
  year integer not null check (year between 1950 and 2100),
  mileage integer not null default 0 check (mileage >= 0),
  fuel text not null default '',
  transmission text not null default '',
  drive text not null default '',
  body_type text not null default '',
  seats integer not null default 5 check (seats > 0),
  engine text not null default '',
  location text not null default 'Mombasa',
  status text not null default 'available'
    check (status in ('available', 'new', 'reserved', 'sold')),
  tags text[] not null default '{}',
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.vehicle_images (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  cloudinary_public_id text unique,
  secure_url text not null,
  width integer,
  height integer,
  format text,
  alt_text text not null default '',
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists vehicles_published_status_idx
  on public.vehicles (is_published, status);
create index if not exists vehicle_images_vehicle_position_idx
  on public.vehicle_images (vehicle_id, position);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists vehicles_set_updated_at on public.vehicles;
create trigger vehicles_set_updated_at
before update on public.vehicles
for each row execute function public.set_updated_at();

alter table public.vehicles enable row level security;
alter table public.vehicle_images enable row level security;

drop policy if exists "Public can read published vehicles" on public.vehicles;
create policy "Public can read published vehicles"
on public.vehicles for select
to anon, authenticated
using (is_published = true);

drop policy if exists "Admins can manage vehicles" on public.vehicles;
create policy "Admins can manage vehicles"
on public.vehicles for all
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Public can read images of published vehicles" on public.vehicle_images;
create policy "Public can read images of published vehicles"
on public.vehicle_images for select
to anon, authenticated
using (
  exists (
    select 1
    from public.vehicles
    where vehicles.id = vehicle_images.vehicle_id
      and vehicles.is_published = true
  )
);

drop policy if exists "Admins can manage vehicle images" on public.vehicle_images;
create policy "Admins can manage vehicle images"
on public.vehicle_images for all
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

grant usage on schema public to anon, authenticated;
grant select on public.vehicles, public.vehicle_images to anon, authenticated;
grant insert, update, delete on public.vehicles, public.vehicle_images to authenticated;
