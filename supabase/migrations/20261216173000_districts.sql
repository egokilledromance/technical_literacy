-- Только для отдельного проекта HooD. Выполнять после проверки.
begin;
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default 'Пользователь' check (name ~ '[^[:space:]]' and length(name) <= 80),
  role text not null default 'mover' check (role in ('mover', 'moderator'))
);

create table public.districts (
  id uuid primary key default gen_random_uuid(),
  name text not null check (name ~ '[^[:space:]]' and name = btrim(name) and length(name) <= 80),
  city text not null default 'Санкт-Петербург' check (city = 'Санкт-Петербург'),
  description text not null check (description ~ '[^[:space:]]' and length(description) <= 1000),
  rent integer not null check (rent between 1 and 1000000),
  transport smallint not null check (transport between 1 and 5),
  safety smallint not null check (safety between 1 and 5),
  prices smallint not null check (prices between 1 and 5),
  greenery smallint not null check (greenery between 1 and 5),
  infrastructure smallint not null check (infrastructure between 1 and 5),
  pros text not null check (pros ~ '[^[:space:]]' and length(pros) <= 500),
  cons text not null check (cons ~ '[^[:space:]]' and length(cons) <= 500),
  search_url text not null check (length(search_url) <= 2048 and
    search_url ~ '^https://(www\.|spb\.)?(avito|cian)\.ru/[^[:space:]]*$')
);
create unique index districts_name on public.districts (city, lower(name));

create table public.favorites (
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  district_id uuid not null references public.districts(id) on delete restrict,
  created_at timestamptz not null default now(),
  primary key (user_id, district_id)
);
create index favorites_district on public.favorites (district_id);

-- Роль выдаёт владелец проекта. Данные регистрации не определяют права.
create function public.hood_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;
revoke all on function public.hood_profile() from public, anon, authenticated;
create trigger hood_signup after insert on auth.users
  for each row execute function public.hood_profile();
insert into public.profiles (id) select id from auth.users;

alter table public.profiles enable row level security;
alter table public.districts enable row level security;
alter table public.favorites enable row level security;
revoke all on public.profiles, public.districts, public.favorites from public, anon, authenticated;
grant select, update(name) on public.profiles to authenticated;
grant select, delete, insert(district_id) on public.favorites to authenticated;
grant select, delete, insert(name,description,rent,transport,safety,prices,greenery,infrastructure,pros,cons,search_url),
  update(name,description,rent,transport,safety,prices,greenery,infrastructure,pros,cons,search_url)
  on public.districts to authenticated;

create policy own_profile on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy own_name on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy own_favorites on public.favorites for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy catalog on public.districts for select to authenticated
  using ((select auth.uid()) is not null);
create policy maintain_catalog on public.districts for all to authenticated
  using (exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'moderator'))
  with check (exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'moderator'));
commit;
