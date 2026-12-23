-- One Zero Three — migration 0008 (link recorded orders to the customer)
-- Apply in Supabase SQL editor (dev first, then main on Ahmed's approval).
--
-- 0007 only allowed pending-order inserts with customer_id null, so a
-- signed-in customer's recorded order could not attach to their
-- account and never showed under "طلباتي". This widens the insert
-- check to also allow customer_id = auth.uid() (own orders only;
-- nobody can attach an order to someone else). Guest inserts
-- (customer_id null) keep working exactly as before.

begin;

drop policy if exists "App can record pending orders" on public.orders;
create policy "App can record pending orders" on public.orders
  for insert to anon, authenticated
  with check (
    status = 'pending'
    and reserved_until is null
    and (customer_id is null or customer_id = auth.uid())
    and subtotal_egp >= 0 and shipping_egp >= 0 and total_egp >= 0
    and total_egp = subtotal_egp + shipping_egp - discount_egp
  );

commit;
