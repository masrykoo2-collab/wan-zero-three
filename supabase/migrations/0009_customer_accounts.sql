-- One Zero Three — migration 0009 (customer accounts)
-- Apply in Supabase SQL editor (dev first, then main on Ahmed's approval).
-- NOTE: 0008 was already taken by 0008_customer_order_link.sql, so this
-- is 0009. The storefront works before this runs (name/phone/governorate/
-- area live in auth user_metadata); this migration adds the profiles
-- columns, phone uniqueness, auto-profile creation, own-profile
-- insert/update, and the email_for_phone RPC that phone sign-in needs.
--
-- Before running, check for duplicate phones (the unique index below
-- will fail the whole transaction if any exist — fix them first):
--   select phone, count(*) from public.profiles
--   where phone is not null and phone <> ''
--   group by phone having count(*) > 1;

begin;

-- 1. New profile columns -------------------------------------------------
alter table public.profiles
  add column if not exists governorate text,
  add column if not exists area text,
  add column if not exists email text;

-- 2. Backfill from auth.users (metadata written at sign-up) --------------
insert into public.profiles (id, full_name, phone, governorate, area, email)
select
  u.id,
  coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name'),
  u.raw_user_meta_data ->> 'phone',
  u.raw_user_meta_data ->> 'governorate',
  u.raw_user_meta_data ->> 'area',
  u.email
from auth.users u
on conflict (id) do nothing;

update public.profiles p
set
  email = coalesce(p.email, u.email),
  full_name = coalesce(
    p.full_name,
    u.raw_user_meta_data ->> 'full_name',
    u.raw_user_meta_data ->> 'name'
  ),
  phone = coalesce(p.phone, u.raw_user_meta_data ->> 'phone'),
  governorate = coalesce(p.governorate, u.raw_user_meta_data ->> 'governorate'),
  area = coalesce(p.area, u.raw_user_meta_data ->> 'area')
from auth.users u
where u.id = p.id;

-- 3. One account per mobile number ---------------------------------------
create unique index if not exists profiles_phone_unique
  on public.profiles (phone)
  where phone is not null and phone <> '';

-- 4. Auto-create/refresh the profile when an auth user is created --------
create or replace function public.handle_new_customer()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone, governorate, area, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'phone',
    new.raw_user_meta_data ->> 'governorate',
    new.raw_user_meta_data ->> 'area',
    new.email
  )
  on conflict (id) do update set
    full_name = coalesce(excluded.full_name, public.profiles.full_name),
    phone = coalesce(excluded.phone, public.profiles.phone),
    governorate = coalesce(excluded.governorate, public.profiles.governorate),
    area = coalesce(excluded.area, public.profiles.area),
    email = coalesce(excluded.email, public.profiles.email),
    updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_customer on auth.users;
create trigger on_auth_user_created_customer
  after insert on auth.users
  for each row execute function public.handle_new_customer();

-- 5. Keep updated_at fresh ------------------------------------------------
create or replace function public.touch_profile_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists oneth_profiles_updated_at on public.profiles;
create trigger oneth_profiles_updated_at
  before update on public.profiles
  for each row execute function public.touch_profile_updated_at();

-- 6. Own-profile insert/update (role can never be written by customers:
--    column-level grants simply do not include it) ------------------------
drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile" on public.profiles
  for insert to authenticated
  with check (id = auth.uid());

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

grant insert (id, full_name, phone, governorate, area, email)
  on public.profiles to authenticated;
grant update (full_name, phone, governorate, area, email)
  on public.profiles to authenticated;

-- 7. Phone sign-in: resolve a mobile number to its account email ---------
-- Security definer so anon can call it before sign-in; returns ONLY the
-- email for an exact canonical phone match (01[0125]xxxxxxxx), nothing
-- else. The client then does a normal email+password sign-in, so a
-- wrong password still fails exactly as email sign-in does.
create or replace function public.email_for_phone(p_phone text)
returns text
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_email text;
begin
  if p_phone is null or p_phone !~ '^01[0125][0-9]{8}$' then
    return null;
  end if;

  select coalesce(p.email, u.email) into v_email
  from public.profiles p
  join auth.users u on u.id = p.id
  where p.phone = p_phone
  limit 1;

  if v_email is null then
    select u.email into v_email
    from auth.users u
    where u.raw_user_meta_data ->> 'phone' = p_phone
    limit 1;
  end if;

  return v_email;
end;
$$;

revoke all on function public.email_for_phone(text) from public;
grant execute on function public.email_for_phone(text) to anon, authenticated;

commit;
