-- Product description blocks + curated home product lists
-- (owner notes 1 & 3, 2026-12-25).
--
-- product_description_blocks: up to 3 blocks per product (sort_order
-- 1..3), each a text (ar/en) followed by a banner image on the product
-- page, after the explanation video and before similar products.
-- Empty blocks (no text, no image) are hidden by the storefront.
--
-- home_product_lists: dashboard-curated product order for the home
-- "new arrivals" and "best sellers" rails. When a list has no active
-- rows the storefront falls back to its automatic selection (newest
-- products / is_best_seller flag), so applying this migration alone
-- changes nothing visible.
--
-- Same RLS/grants shape as 0017: public reads active rows only,
-- catalog managers (can_manage_catalog()) manage everything. The
-- insert/update/delete grant to authenticated (as in 0006) is what
-- lets the dashboard write with the admin's own session; RLS still
-- gates every row.

create table if not exists public.product_description_blocks (
  product_slug text not null,
  sort_order int not null check (sort_order between 1 and 3),
  body_ar text,
  body_en text,
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (product_slug, sort_order)
);
create index if not exists idx_product_description_blocks_slug
  on public.product_description_blocks (product_slug, sort_order)
  where is_active = true;

create table if not exists public.home_product_lists (
  list_key text not null check (list_key in ('new_arrivals', 'best_sellers')),
  product_slug text not null,
  sort_order int not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (list_key, product_slug),
  unique (list_key, sort_order)
);
create index if not exists idx_home_product_lists_key
  on public.home_product_lists (list_key, sort_order)
  where is_active = true;

alter table public.product_description_blocks enable row level security;
alter table public.home_product_lists enable row level security;

drop policy if exists "Public read active product description blocks"
  on public.product_description_blocks;
create policy "Public read active product description blocks"
  on public.product_description_blocks
  for select to anon, authenticated using (is_active);

drop policy if exists "Catalog managers manage product description blocks"
  on public.product_description_blocks;
create policy "Catalog managers manage product description blocks"
  on public.product_description_blocks
  for all to authenticated using (public.can_manage_catalog())
  with check (public.can_manage_catalog());

drop policy if exists "Public read active home product lists"
  on public.home_product_lists;
create policy "Public read active home product lists"
  on public.home_product_lists
  for select to anon, authenticated using (is_active);

drop policy if exists "Catalog managers manage home product lists"
  on public.home_product_lists;
create policy "Catalog managers manage home product lists"
  on public.home_product_lists
  for all to authenticated using (public.can_manage_catalog())
  with check (public.can_manage_catalog());

grant select on public.product_description_blocks to anon, authenticated;
grant insert, update, delete on public.product_description_blocks to authenticated;
grant all on public.product_description_blocks to service_role;
grant select on public.home_product_lists to anon, authenticated;
grant insert, update, delete on public.home_product_lists to authenticated;
grant all on public.home_product_lists to service_role;
