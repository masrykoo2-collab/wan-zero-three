-- One Zero Three — migration 0010 (RN Express shipping)
-- Apply in Supabase SQL editor (dev first, then main).
begin;
alter table public.orders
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
commit;
