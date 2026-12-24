-- One Zero Three — migration 0012 (account self-service)
-- Apply in Supabase SQL editor (dev first, then main on Ahmed's approval).
-- NOT applied yet (2026-12-24): the app already calls these and shows a
-- clear "not enabled yet" error until this runs — no fake success.
--
-- Adds:
--   1. profiles.avatar_url (+ own-row update grant for the column)
--   2. Storage bucket "avatars" (public read; each customer writes only
--      inside their own <uid>/ folder) for profile photos from the app
--   3. delete_my_account() RPC: a signed-in customer deletes their own
--      account for real. Orders keep their snapshot rows with
--      customer_id set null (existing FK behaviour), so store records
--      survive; addresses/profile/avatar/auth user are removed.
--   4. Customer returns: new order_status value 'return_requested' +
--      orders.return_requested_at + request_order_return(reference) RPC
--      (own delivered order only, within the 14-day return window).
--      The dashboard then moves it to 'returned' when the item arrives.

-- Enum values cannot be added and used in the same transaction, so this
-- runs first, outside the begin/commit below.
alter type public.order_status add value if not exists 'return_requested';

begin;

-- 1. Profile photo column --------------------------------------------------
alter table public.profiles
  add column if not exists avatar_url text;

grant update (avatar_url) on public.profiles to authenticated;

-- 2. Avatars storage bucket + policies -------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars', 'avatars', true, 5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Avatar photos are public" on storage.objects;
create policy "Avatar photos are public" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'avatars');

drop policy if exists "Customers upload own avatar" on storage.objects;
create policy "Customers upload own avatar" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Customers update own avatar" on storage.objects;
create policy "Customers update own avatar" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Customers delete own avatar" on storage.objects;
create policy "Customers delete own avatar" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- 3. Delete my account ------------------------------------------------------
-- Security definer: deleting from auth.users needs owner rights, but the
-- function only ever touches the caller's own uid (auth.uid()), never a
-- parameter, so nobody can delete someone else. Admin/staff profiles are
-- refused so the store owner can never wipe the dashboard account from
-- the app by mistake.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public, auth, storage
as $$
declare
  v_uid uuid := auth.uid();
  v_role text;
begin
  if v_uid is null then
    raise exception 'not authenticated';
  end if;

  select role into v_role from public.profiles where id = v_uid;
  if v_role is not null and v_role <> 'customer' then
    raise exception 'staff accounts cannot be deleted from the app';
  end if;

  -- Avatar files (best-effort if the bucket was never created).
  delete from storage.objects
  where bucket_id = 'avatars'
    and (storage.foldername(name))[1] = v_uid::text;

  -- Saved addresses (also cascade from auth.users, explicit for clarity).
  delete from public.customer_addresses where customer_id = v_uid;

  -- Keep order history for the store; just unlink it from the account.
  -- (orders.customer_id FK is already ON DELETE SET NULL; explicit so
  -- the intent survives any future FK change.)
  update public.orders set customer_id = null where customer_id = v_uid;
  update public.orders set address_id = null
  where address_id in (
    select id from public.customer_addresses where customer_id = v_uid
  );

  delete from public.profiles where id = v_uid;

  -- The auth user itself: identities/sessions/refresh tokens cascade.
  delete from auth.users where id = v_uid;
end;
$$;

revoke all on function public.delete_my_account() from public;
grant execute on function public.delete_my_account() to authenticated;

-- 4. Customer return request ------------------------------------------------
alter table public.orders
  add column if not exists return_requested_at timestamptz;

-- Security definer because customers have no UPDATE policy on orders
-- (and must not get one — they could rewrite totals/status freely).
-- The function only ever touches the caller's own delivered order,
-- inside the store's 14-day return window, and only moves it to
-- 'return_requested'. Staff confirm receipt in the dashboard and set
-- 'returned' + returned_at there.
create or replace function public.request_order_return(p_reference text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_order public.orders%rowtype;
begin
  if v_uid is null then
    raise exception 'not authenticated';
  end if;

  select * into v_order
  from public.orders
  where reference_id = p_reference and customer_id = v_uid
  for update;

  if not found then
    raise exception 'order not found';
  end if;

  if v_order.status = 'return_requested' then
    return 'return_requested';
  end if;

  if v_order.status <> 'delivered' then
    raise exception 'order is not delivered';
  end if;

  if coalesce(v_order.delivered_at, v_order.created_at)
       < now() - interval '14 days' then
    raise exception 'return window expired';
  end if;

  update public.orders
  set status = 'return_requested',
      return_requested_at = now(),
      updated_at = now()
  where id = v_order.id;

  return 'return_requested';
end;
$$;

revoke all on function public.request_order_return(text) from public;
grant execute on function public.request_order_return(text) to authenticated;

commit;
