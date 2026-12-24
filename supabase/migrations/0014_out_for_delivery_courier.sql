-- One Zero Three — migration 0014 (out for delivery + courier contact)
-- Apply in Supabase SQL editor (dev first, then main on Ahmed's approval).
-- HOW TO RUN: the SQL editor wraps a whole run in one transaction, and
-- Postgres will not let a new enum value be added inside a transaction
-- block that also uses it. So run this file in two steps:
--   1. Run ONLY the `alter type ... add value 'out_for_delivery'` line
--      below, on its own, and wait for it to succeed.
--   2. Then run the rest of the file, starting from `begin;`.
-- NOT applied by this change; code that reads the new columns/RPCs must
-- only deploy after this migration (and 0010, whose shipping columns are
-- re-added idempotently below because the admin API now lists columns
-- explicitly instead of select *).
--
-- Adds:
--   1. order_status value 'out_for_delivery' («في الطريق إليك») +
--      orders.out_for_delivery_at
--   2. orders.courier_name / orders.courier_phone (Egyptian mobile)
--   3. Privacy: courier columns are NOT granted to anon/authenticated at
--      column level, so no customer API query can read them directly at
--      any status. Access is only through security-definer RPCs:
--        get_order_courier_contact(order)  — ops anytime; the owning
--          customer only while status = 'out_for_delivery'
--        list_order_courier_contacts()     — ops only (dashboard list)
--        set_order_courier_contact(...)    — ops only (dashboard save)
--      NOTE: column grants below cover columns existing today. A future
--      migration adding an orders column must grant it explicitly to
--      anon/authenticated if clients need it.

-- STEP 1 — run this line alone first (see header): enum values cannot
-- be added and used in the same transaction, and the SQL editor wraps
-- each run in one.
alter type public.order_status add value if not exists 'out_for_delivery';

-- STEP 2 — after step 1 succeeds, run everything from here down.
begin;

alter table public.orders
  add column if not exists out_for_delivery_at timestamptz,
  add column if not exists courier_name text,
  add column if not exists courier_phone text,
  -- 0010 columns, idempotent (see header).
  add column if not exists shipping_waybill text,
  add column if not exists shipping_qr text,
  add column if not exists shipping_sector_id text,
  add column if not exists shipping_status_id text,
  add column if not exists shipping_status_ar text,
  add column if not exists shipping_cost_egp numeric,
  add column if not exists shipment_created_at timestamptz,
  add column if not exists shipment_error text;

create unique index if not exists orders_shipping_waybill_unique
  on public.orders (shipping_waybill) where shipping_waybill is not null;

alter table public.orders
  drop constraint if exists orders_courier_phone_check;
alter table public.orders
  add constraint orders_courier_phone_check
  check (courier_phone is null or courier_phone ~ '^01[0125][0-9]{8}$');

-- Column-level grants: table-level grants would cover courier columns,
-- so replace them with grants on every column except the courier ones.
-- RLS policies are unchanged and still govern which rows are visible.
do $$
declare
  cols text;
begin
  select string_agg(quote_ident(column_name), ', ' order by ordinal_position)
    into cols
  from information_schema.columns
  where table_schema = 'public' and table_name = 'orders'
    and column_name not in ('courier_name', 'courier_phone');

  revoke select, insert, update on public.orders from anon, authenticated;
  execute format('grant select (%s) on public.orders to authenticated', cols);
  execute format('grant insert (%s) on public.orders to anon, authenticated', cols);
  execute format('grant update (%s) on public.orders to authenticated', cols);
end $$;

-- Courier contact RPCs ------------------------------------------------------
create or replace function public.get_order_courier_contact(p_order_id uuid)
returns table (courier_name text, courier_phone text)
language sql
security definer
set search_path = public
stable
as $$
  select o.courier_name, o.courier_phone
  from public.orders o
  where o.id = p_order_id
    and (
      public.can_access_ops()
      or (o.customer_id = auth.uid() and o.status = 'out_for_delivery')
    );
$$;

create or replace function public.list_order_courier_contacts()
returns table (order_id uuid, courier_name text, courier_phone text)
language sql
security definer
set search_path = public
stable
as $$
  select o.id, o.courier_name, o.courier_phone
  from public.orders o
  where public.can_access_ops()
    and (o.courier_name is not null or o.courier_phone is not null);
$$;

create or replace function public.set_order_courier_contact(
  p_order_id uuid,
  p_courier_name text,
  p_courier_phone text
)
returns table (courier_name text, courier_phone text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_phone text := nullif(regexp_replace(coalesce(p_courier_phone, ''), '[^0-9]', '', 'g'), '');
begin
  if not public.can_access_ops() then
    raise exception 'not allowed';
  end if;
  if v_phone is not null and v_phone !~ '^01[0125][0-9]{8}$' then
    raise exception 'courier phone must be an Egyptian mobile';
  end if;
  update public.orders o
  set courier_name = nullif(trim(coalesce(p_courier_name, '')), ''),
      courier_phone = v_phone,
      updated_at = now()
  where o.id = p_order_id;
  if not found then
    raise exception 'order not found';
  end if;
  return query
    select o.courier_name, o.courier_phone
    from public.orders o
    where o.id = p_order_id;
end;
$$;

revoke all on function public.get_order_courier_contact(uuid) from public;
revoke all on function public.list_order_courier_contacts() from public;
revoke all on function public.set_order_courier_contact(uuid, text, text) from public;
grant execute on function public.get_order_courier_contact(uuid) to authenticated;
grant execute on function public.list_order_courier_contacts() to authenticated;
grant execute on function public.set_order_courier_contact(uuid, text, text) to authenticated;

commit;
