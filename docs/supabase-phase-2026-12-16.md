# Supabase phase — DEV first (2026-12-16)

Ahmed chose: continue current site + Supabase (not WordPress).
DEV project: `vtxrizsqcrvkbiuobqyq`. Live DB switch needs later approval.

## Already in code (phases 4–5)
- Drizzle schema + RLS: profiles/roles, brands, categories, products,
  variants/stock, images, brand_categories, addresses, store_settings,
  orders/order_items (server-only insert), inventory movements, audit log.
- Order recording before WhatsApp behind `NEXT_PUBLIC_CHECKOUT_BACKEND=db`
  (default = WhatsApp-only, unchanged). 48h reservation expiry, shipping
  75 EGP free from 3,000, returns 14 days.
- Admin auth + TOTP design in `src/lib/backend/authz.ts` / accounts.ts:
  admin role in profiles is source of truth; MFA (TOTP) required for admin.

## Added this phase
- `supabase/migrations/0003_dashboard_content.sql`: policies, SEO settings,
  banners, dashboard_drafts + RLS (public read published/active; writes only
  catalog managers) + product best-seller/suggested/video-cover columns.
- `scripts/seed-catalog-to-supabase.ts`: idempotent SQL seed from catalog
  (verified counts: 13 categories, 99 brands, 1,386 products; `--sample`
  for 3). Generates SQL only — run it in DEV SQL editor after review.
- Dashboard persistence behind `NEXT_PUBLIC_DASHBOARD_BACKEND=supabase`
  (default off = localStorage only, live behaviour unchanged).

## Needs Ahmed (in Supabase DEV dashboard)
1. Run migrations 0001/0002 (if not already on DEV) then 0003 in SQL editor.
2. Auth → URL configuration: add redirect URLs for localhost + preview
   (`/auth/callback`); enable Google provider for customers.
3. Create admin user, set profiles.role='admin', enroll TOTP authenticator,
   save recovery codes; second authenticator still needed (sole admin).
4. Provide DEV publishable key via secure entry / env (never chat) so
   `NEXT_PUBLIC_SUPABASE_URL` + key + flags can be set on preview only.
5. Approve seed run on DEV, verify counts, then decide live switch phase.

## Verified 2026-12-16 night (DEV only, no deploy)
- Migration 0003 applied on DEV; seed verified 1,386 catalog products
  (+21 old = 1,407), 13,508 images, zero duplicates.
- Product read with publishable key: 200 (anon RLS read works).
- Dashboard draft: anon read/write 401 (RLS correct); secret-key
  save/load/restore round-trip OK. Remote load now wired in dashboard
  behind NEXT_PUBLIC_DASHBOARD_BACKEND=supabase (default off).
- Order recording: test order insert/read/delete via Data API OK
  (315 EGP). Full Drizzle checkout path still needs real DATABASE_URL
  (local .env.local placeholder) — blocker, do not put in chat.
- Auth: Google + Email enabled. Admin exists, TOTP enabled at project
  level but Ahmed has not enrolled a factor yet — blocker for aal2.
- Redirect URLs: localhost only; add preview/live URLs before switch.
- Defaults remain off: CATALOG_SOURCE=files,
  NEXT_PUBLIC_CHECKOUT_BACKEND=legacy, dashboard backend off.

## Admin security / TOTP enrollment (local, no deploy)
- `/admin/security` (ar) and `/en/admin/security`: Google/email sign-in,
  TOTP enroll (QR + manual secret), verify code, recovery guidance
  (Supabase TOTP has no recovery codes — store secret offline + second
  authenticator), AAL status. Unverified factors are cleaned before
  re-enroll.
- Behind `NEXT_PUBLIC_DASHBOARD_BACKEND=supabase` + DEV Supabase URL /
  publishable key. Flag off (live) = dashboard unchanged.
- With flag on, `/admin` redirects: signed-out → `/admin/login`,
  admin without aal2 → `/admin/security`, non-admin → forbidden.
  Role read from profiles (DB connection, or own-profile RLS fallback
  when DATABASE_URL is absent on preview).
- Ahmed access: needs a preview deployment with the flag + DEV keys,
  and its `/auth/callback` added to DEV Supabase redirect URLs
  (currently localhost only) — decision needed before preview. Local
  alternative: `npm run dev` with DEV env in `.env.local`, open
  http://localhost:3000/admin/security (localhost redirect already set).

## Dashboard permanent saving + instant storefront (DEV/preview, 2026-12-22)
- Ahmed approved: secure dashboard, edits reflect on the site immediately;
  trial on preview first, live switch only after separate approval.
- `CATALOG_SOURCE=supabase` (server env, preview branch only): product and
  category pages read active products server-side as anon via Data API
  (publishable key, RLS; variants via public_product_variants — review in
  migration 0004). Per-request rendering via `connection()` so edits show
  without redeploy. Default file catalog unchanged.
- `/api/admin/products` (POST upsert / DELETE soft-hide): server-side with
  admin session cookies; getAdminGate (role=admin + aal2) + RLS
  can_manage_catalog. No DATABASE_URL/secret key needed. Dashboard save/
  delete call it when gate is ok and show save status.
- `/api/admin/upload`: original-bytes image upload to R2 via SigV4 when
  R2_ACCOUNT_ID/R2_ACCESS_KEY_ID/R2_SECRET_ACCESS_KEY/R2_BUCKET/
  R2_PUBLIC_BASE_URL server env exist; otherwise 501 listing missing names.
  Data-URL images from the form are never inlined/compressed; skipped count
  is reported until R2 env is supplied via secure entry.
- Anon checks on DEV: active read 200, inactive hidden, write 401,
  stock table 401, dashboard_drafts 401.
