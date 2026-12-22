-- One Zero Three — migration 0007 (app record-only order insert)
-- NOT APPLIED yet. Apply in Supabase SQL editor (dev first, then main
-- on Ahmed's approval) to let the Flutter app record orders into the
-- same tables as the website with the publishable key.
--
-- Scope: anon/authenticated may INSERT a pending order + its items
-- only. No select/update/delete for anon (dashboard/ops unchanged).
-- Record-only: reserved_until must be null (no stock reservation from
-- the app until real quantities + full checkout are enabled).
-- Risk note: anyone with the publishable key could insert fake
-- pending orders; they cannot read or modify anything. Add rate
-- limiting / captcha before promoting the app publicly.

begin;

drop policy if exists "App can record pending orders" on public.orders;
create policy "App can record pending orders" on public.orders
  for insert to anon, authenticated
  with check (
    status = 'pending'
    and reserved_until is null
    and customer_id is null
    and subtotal_egp >= 0 and shipping_egp >= 0 and total_egp >= 0
    and total_egp = subtotal_egp + shipping_egp - discount_egp
  );

drop policy if exists "App can record order items" on public.order_items;
create policy "App can record order items" on public.order_items
  for insert to anon, authenticated
  with check (quantity between 1 and 99 and unit_price_egp >= 0);

grant insert on public.orders to anon, authenticated;
grant insert on public.order_items to anon, authenticated;

commit;
