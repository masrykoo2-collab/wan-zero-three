-- One Zero Three — migration 0006 (dashboard completion)
-- Prereq: 0003 (banners/store_policies/seo_settings) + 0005 (main live
-- switch: can_manage_catalog(), can_access_ops(), store_settings, orders).
-- Apply in the Supabase SQL editor (dev first, then main on approval).
-- Idempotent / re-runnable: every policy is dropped if it exists first,
-- column adds use IF NOT EXISTS, seeds use ON CONFLICT DO NOTHING (an
-- existing dashboard-edited value is never overwritten by re-running).
--
-- What this adds:
--   1. banners.placement — which slot a banner belongs to ('hero' default,
--      matching the current home slider; other slots e.g. 'offers').
--   2. store_settings: the storefront (anon) may read ONLY the allowlisted
--      public keys below; catalog managers (admin+aal2 / manager, via
--      can_manage_catalog()) may insert/update/delete any key. The existing
--      "Ops can view settings" policy from 0005 stays, so ops still see
--      non-public keys too. Any key NOT in the allowlist stays private.
--   3. orders: ops (can_access_ops()) may UPDATE orders (status changes
--      from the dashboard). Insert/delete stay server-only, as in 0005.
--      NOTE: RLS is row-level, so this grants update on all columns of
--      any order to ops roles; column-level restriction would need a
--      trigger/RPC if that ever matters.
--   4. Seed of the current live setting values (only keys with a known
--      current value; logo_url / primary_color / accent_color have no
--      current DB value and are left unset so storefront fallbacks apply
--      until the dashboard sets them).

begin;

-- ---------------------------------------------------------------------------
-- 1. banners.placement
-- ---------------------------------------------------------------------------
alter table public.banners
  add column if not exists placement text not null default 'hero';
create index if not exists idx_banners_placement
  on public.banners(placement, sort_order) where is_active = true;

-- ---------------------------------------------------------------------------
-- 2. store_settings: public read (allowlist) + catalog-manager write
-- ---------------------------------------------------------------------------
alter table public.store_settings enable row level security;

drop policy if exists "Public can view public settings" on public.store_settings;
create policy "Public can view public settings" on public.store_settings
  for select to anon, authenticated
  using (key in (
    'whatsapp_number', 'youtube_url', 'instagram_url', 'facebook_url',
    'tiktok_url', 'logo_url', 'store_name', 'primary_color', 'accent_color',
    'shipping_cost', 'free_shipping_threshold', 'reservation_ttl_hours'
  ));

drop policy if exists "Catalog managers manage settings" on public.store_settings;
create policy "Catalog managers manage settings" on public.store_settings
  for all to authenticated
  using (public.can_manage_catalog())
  with check (public.can_manage_catalog());

grant select on public.store_settings to anon, authenticated;
grant insert, update, delete on public.store_settings to authenticated;

-- ---------------------------------------------------------------------------
-- 3. orders: ops update (dashboard status changes)
-- ---------------------------------------------------------------------------
drop policy if exists "Ops can update orders" on public.orders;
create policy "Ops can update orders" on public.orders
  for update to authenticated
  using (public.can_access_ops())
  with check (public.can_access_ops());

grant update on public.orders to authenticated;

-- ---------------------------------------------------------------------------
-- 4. Seed current values (text column; numbers stored as plain text,
--    matching src/lib/backend/orders.ts which parses them)
-- ---------------------------------------------------------------------------
insert into public.store_settings (key, value) values
  ('whatsapp_number', '201094885643'),
  ('youtube_url', 'https://www.youtube.com/@oneoth'),
  ('instagram_url', 'https://www.instagram.com/oneoth3'),
  ('facebook_url', 'https://web.facebook.com/oneoth3/'),
  ('tiktok_url', 'https://www.tiktok.com/@oneoth3'),
  ('store_name', 'One Zero Three'),
  ('shipping_cost', '75'),
  ('free_shipping_threshold', '3000'),
  ('reservation_ttl_hours', '48')
on conflict (key) do nothing;

commit;

-- Verification (run after commit):
--   select key, value from public.store_settings order by key;
--   select placement, count(*) from public.banners group by placement;
