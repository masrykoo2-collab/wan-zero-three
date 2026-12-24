-- One Zero Three — migration 0016 (wallet account deletion via support)
-- Apply in Supabase SQL editor (dev first, then main on Ahmed's approval).
-- Prereqs: 0012 (delete_my_account), 0015 (customer wallets).
--
-- Ahmed's decision (2026-12-24): a customer who used the wallet asks
-- support to delete the account instead of deleting it themselves.
--
--   1. delete_my_account() refuses with
--      'wallet_account_deletion_requires_support' when the caller has
--      any wallet transaction. Customers who never used the wallet
--      delete exactly as before.
--   2. admin_delete_customer_account(customer_id) is the support path:
--      ops only (can_access_ops), refuses staff accounts, anonymizes
--      the wallet ledger (customer_id/created_by -> null) while keeping
--      every financial row, then deletes wallet, addresses, avatar,
--      profile and the auth user; orders stay unlinked as before.
--      Support steps: verify the requester owns the account (WhatsApp
--      from the registered number / email), then call this RPC as ops
--      (dashboard session or SQL editor):
--        select public.admin_delete_customer_account('<customer uuid>');
--      The customer can never call it: non-ops get 'not allowed'.
--   3. The append-only trigger now permits exactly one update shape:
--      anonymization (customer_id/created_by -> null, every other
--      column unchanged). Deletes and all other updates still raise.
--      This also unblocks FK ON DELETE SET NULL on created_by, which
--      the old trigger rejected during any auth-user deletion.
--   4. Avatar rows are deleted from storage.objects directly (pattern
--      inherited from 0012), which Supabase Storage rejects with 403
--      ("Direct deletion from storage tables is not allowed") unless
--      storage.allow_delete_query is enabled for the transaction.
--      Both RPCs set it transaction-locally (is_local = true) right
--      before the delete, and the delete stays scoped to the deleted
--      customer's own avatars folder only.

begin;

-- 1. Ledger can outlive the account, anonymized ---------------------------
alter table public.wallet_transactions
  alter column customer_id drop not null;

alter table public.wallet_transactions
  drop constraint if exists wallet_transactions_customer_id_fkey;
alter table public.wallet_transactions
  add constraint wallet_transactions_customer_id_fkey
  foreign key (customer_id) references auth.users(id) on delete set null;

create or replace function public.wallet_transactions_immutable()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'UPDATE'
     and new.id = old.id
     and new.amount_egp = old.amount_egp
     and new.type = old.type
     and new.balance_after = old.balance_after
     and new.code is not distinct from old.code
     and new.order_id is not distinct from old.order_id
     and new.reason is not distinct from old.reason
     and new.created_at = old.created_at
     and (new.customer_id is null or new.customer_id = old.customer_id)
     and (new.created_by is null or new.created_by = old.created_by)
  then
    return new;
  end if;
  raise exception 'wallet_transactions is append-only';
end;
$$;

-- 2. Self-deletion refuses wallet users ------------------------------------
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

  -- Ahmed's decision: wallet users go through support (see header).
  if exists (
    select 1 from public.wallet_transactions where customer_id = v_uid
  ) then
    raise exception 'wallet_account_deletion_requires_support';
  end if;

  -- Storage blocks direct deletes unless allowed for this transaction.
  perform set_config('storage.allow_delete_query', 'true', true);
  delete from storage.objects
  where bucket_id = 'avatars'
    and (storage.foldername(name))[1] = v_uid::text;

  update public.orders set customer_id = null where customer_id = v_uid;
  update public.orders set address_id = null
  where address_id in (
    select id from public.customer_addresses where customer_id = v_uid
  );

  delete from public.customer_addresses where customer_id = v_uid;
  delete from public.profiles where id = v_uid;
  delete from auth.users where id = v_uid;
end;
$$;

revoke all on function public.delete_my_account() from public;
grant execute on function public.delete_my_account() to authenticated;

-- 3. Support path (ops only) -------------------------------------------------
create or replace function public.admin_delete_customer_account(
  p_customer_id uuid
)
returns void
language plpgsql
security definer
set search_path = public, auth, storage
as $$
declare
  v_role text;
begin
  -- Ops session via API, or support running it in the SQL editor
  -- (session_user = postgres there; API calls arrive as authenticator).
  if session_user <> 'postgres' and not public.can_access_ops() then
    raise exception 'not allowed';
  end if;
  if p_customer_id is null then
    raise exception 'validation: customer is required';
  end if;

  select role into v_role from public.profiles where id = p_customer_id;
  if v_role is not null and v_role <> 'customer' then
    raise exception 'staff accounts cannot be deleted this way';
  end if;
  if not exists (select 1 from auth.users where id = p_customer_id) then
    raise exception 'validation: customer not found';
  end if;

  -- Keep the financial ledger, drop the identity from it.
  update public.wallet_transactions
  set customer_id = null
  where customer_id = p_customer_id;
  update public.wallet_transactions
  set created_by = null
  where created_by = p_customer_id;

  delete from public.customer_wallets where customer_id = p_customer_id;

  -- Storage blocks direct deletes unless allowed for this transaction.
  perform set_config('storage.allow_delete_query', 'true', true);
  delete from storage.objects
  where bucket_id = 'avatars'
    and (storage.foldername(name))[1] = p_customer_id::text;

  update public.orders set customer_id = null
  where customer_id = p_customer_id;
  update public.orders set address_id = null
  where address_id in (
    select id from public.customer_addresses
    where customer_id = p_customer_id
  );

  delete from public.customer_addresses where customer_id = p_customer_id;
  delete from public.profiles where id = p_customer_id;
  delete from auth.users where id = p_customer_id;
end;
$$;

revoke all on function public.admin_delete_customer_account(uuid) from public;
grant execute on function public.admin_delete_customer_account(uuid)
  to authenticated;

commit;
