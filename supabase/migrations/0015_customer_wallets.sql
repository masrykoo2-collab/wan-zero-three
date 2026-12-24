-- One Zero Three — migration 0015 (customer wallet + one103 code)
-- Apply in Supabase SQL editor (dev first, then main on Ahmed's approval).
-- NOT applied by this change. Prereqs: 0005 (can_access_ops, orders),
-- 0007/0008 (direct order-insert policy tightened below), 0014 (column
-- grants on orders — the new wallet_discount_egp column is granted
-- explicitly here, select-only for authenticated).
--
-- Ahmed's decision: code "one103" (6 chars) credits 50 EGP, once per
-- account. Wallet money is spendable on orders through
-- place_order_with_wallet only; cancelling/returning such an order
-- refunds the wallet part exactly once (trigger + partial unique index).
--
-- Money safety:
--   * balances never go negative (check + row locks in every RPC),
--   * wallet_transactions is an append-only ledger (trigger + revoke),
--   * one redeem per (customer, code), one debit and one refund per
--     order (partial unique indexes),
--   * prices/shipping/discount are computed inside the RPC from DB
--     rows and the governorate/area — clients never send amounts,
--   * direct order inserts (0007/0008) must now carry zero discounts
--     and the exact shipping_rate_egp() for their governorate/area,
--     so nobody can invent a discount or understate shipping.

begin;

-- 1. Tables ----------------------------------------------------------------
create table if not exists public.customer_wallets (
  customer_id uuid primary key references auth.users(id) on delete cascade,
  balance_egp numeric(10,2) not null default 0 check (balance_egp >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.wallet_codes (
  code text primary key
    check (code = lower(btrim(code)) and char_length(code) = 6),
  amount_egp numeric(10,2) not null check (amount_egp > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.wallet_transactions (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade,
  amount_egp numeric(10,2) not null check (amount_egp <> 0),
  type text not null check (type in
    ('code_redeem', 'order_debit', 'order_refund', 'admin_adjust')),
  balance_after numeric(10,2) not null check (balance_after >= 0),
  code text references public.wallet_codes(code),
  order_id uuid references public.orders(id),
  reason text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  check (type <> 'code_redeem' or (code is not null and amount_egp > 0)),
  check (type <> 'order_debit' or (order_id is not null and amount_egp < 0)),
  check (type <> 'order_refund' or (order_id is not null and amount_egp > 0)),
  check (type <> 'admin_adjust'
    or (reason is not null and btrim(reason) <> ''))
);

create unique index if not exists wallet_tx_redeem_once
  on public.wallet_transactions (customer_id, code)
  where type = 'code_redeem';
create unique index if not exists wallet_tx_order_debit_once
  on public.wallet_transactions (order_id)
  where type = 'order_debit';
create unique index if not exists wallet_tx_order_refund_once
  on public.wallet_transactions (order_id)
  where type = 'order_refund';
create index if not exists idx_wallet_tx_customer_created
  on public.wallet_transactions (customer_id, created_at desc);

alter table public.orders
  add column if not exists wallet_discount_egp numeric(10,2)
    not null default 0;
alter table public.orders
  drop constraint if exists orders_wallet_discount_check;
alter table public.orders
  add constraint orders_wallet_discount_check
  check (wallet_discount_egp >= 0 and wallet_discount_egp <= discount_egp);

-- Seed Ahmed's code; re-running never overwrites a dashboard edit.
insert into public.wallet_codes (code, amount_egp, is_active)
values ('one103', 50, true)
on conflict (code) do nothing;

-- 2. Ledger immutability -----------------------------------------------------
create or replace function public.wallet_transactions_immutable()
returns trigger
language plpgsql
as $$
begin
  raise exception 'wallet_transactions is append-only';
end;
$$;

drop trigger if exists wallet_transactions_no_update
  on public.wallet_transactions;
create trigger wallet_transactions_no_update
  before update or delete on public.wallet_transactions
  for each row execute function public.wallet_transactions_immutable();

-- 3. RLS + grants --------------------------------------------------------------
-- Customers read only their own wallet/ledger; ops read everything and
-- see the codes. Nobody writes these tables directly — RPCs only.
alter table public.customer_wallets enable row level security;
alter table public.wallet_transactions enable row level security;
alter table public.wallet_codes enable row level security;

drop policy if exists "Customers view own wallet" on public.customer_wallets;
create policy "Customers view own wallet" on public.customer_wallets
  for select to authenticated
  using (customer_id = auth.uid() or public.can_access_ops());

drop policy if exists "Customers view own wallet transactions"
  on public.wallet_transactions;
create policy "Customers view own wallet transactions"
  on public.wallet_transactions
  for select to authenticated
  using (customer_id = auth.uid() or public.can_access_ops());

drop policy if exists "Ops view wallet codes" on public.wallet_codes;
create policy "Ops view wallet codes" on public.wallet_codes
  for select to authenticated
  using (public.can_access_ops());

revoke all on public.customer_wallets from public, anon, authenticated;
revoke all on public.wallet_transactions from public, anon, authenticated;
revoke all on public.wallet_codes from public, anon, authenticated;
grant select on public.customer_wallets to authenticated;
grant select on public.wallet_transactions to authenticated;
grant select on public.wallet_codes to authenticated;

-- 0014 replaced table grants on orders with column grants; the new
-- column needs its own grant. Select-only: clients can read their
-- wallet discount but can never write it (the RPC is security definer).
grant select (wallet_discount_egp) on public.orders to authenticated;

-- RN Express shipping rates (Ahmed, 2026-12-24): mirror of
-- src/lib/commerce/shipping.ts — edit both together. Returns null
-- for an unknown governorate or a missing area; callers must reject
-- the order instead of guessing a price. No free shipping, no
-- weight calculation. شمال سيناء/مطروح/الوادي الجديد = 150.
create or replace function public.shipping_rate_egp(
  p_governorate text,
  p_area text
)
returns numeric
language sql
immutable
as $$
  select case
    when btrim(coalesce(p_area, '')) = '' then null
    when btrim(p_governorate) = 'القاهرة'
      and btrim(p_area) = any (array[
        'مدينة نصر', 'مصر الجديدة', 'المعادي', 'شبرا',
        'السيدة زينب', 'الجمالية', 'الدرب الأحمر', 'الخليفة',
        'المقطم', 'البساتين', 'دار السلام', 'عين شمس',
        'المطرية', 'الزيتون', 'حدائق القبة', 'الوايلي',
        'باب الشعرية', 'الأزبكية', 'عابدين', 'قصر النيل',
        'الزمالك', 'بولاق', 'روض الفرج', 'الساحل',
        'الشرابية', 'الزاوية الحمراء', 'النزهة', 'منشأة ناصر',
        'وسط البلد'
      ]) then 70
    when btrim(p_governorate) = 'القاهرة' then 75
    when btrim(p_governorate) = 'الجيزة'
      and btrim(p_area) = any (array[
        'الجيزة', 'الدقي', 'المهندسين', 'العجوزة',
        'إمبابة', 'الوراق', 'بولاق الدكرور', 'العمرانية',
        'الطالبية', 'الهرم', 'فيصل', 'بشتيل',
        'أرض اللواء', 'المنيب'
      ]) then 70
    when btrim(p_governorate) = 'الجيزة' then 80
    when btrim(p_governorate) = 'السويس'
      and btrim(p_area) = 'العين السخنة' then 160
    when btrim(p_governorate) = 'البحر الأحمر'
      and btrim(p_area) = 'الغردقة' then 160
    when btrim(p_governorate) in (
      'الإسكندرية', 'القليوبية', 'الدقهلية', 'الغربية', 'الشرقية',
      'البحيرة', 'كفر الشيخ', 'المنوفية'
    ) then 95
    when btrim(p_governorate) in (
      'السويس', 'الإسماعيلية', 'بورسعيد', 'دمياط'
    ) then 100
    when btrim(p_governorate) in ('الفيوم', 'بني سويف', 'المنيا') then 110
    when btrim(p_governorate) in (
      'أسيوط', 'سوهاج', 'قنا', 'الأقصر', 'أسوان'
    ) then 115
    when btrim(p_governorate) in (
      'شمال سيناء', 'الوادي الجديد', 'مطروح'
    ) then 150
    when btrim(p_governorate) in ('البحر الأحمر', 'جنوب سيناء') then 160
    else null
  end;
$$;
revoke all on function public.shipping_rate_egp(text, text) from public;
grant execute on function public.shipping_rate_egp(text, text)
  to anon, authenticated;

-- Close the discount/shipping holes in the direct-insert policy
-- (0007/0008): recorded orders must carry zero discount (wallet
-- discounts exist only through place_order_with_wallet) and the
-- exact RN Express shipping rate for their governorate/area, so a
-- client can neither invent a discount nor understate shipping.
-- An unknown governorate makes shipping_rate_egp null and the
-- insert is rejected.
drop policy if exists "App can record pending orders" on public.orders;
create policy "App can record pending orders" on public.orders
  for insert to anon, authenticated
  with check (
    status = 'pending'
    and reserved_until is null
    and (customer_id is null or customer_id = auth.uid())
    and subtotal_egp >= 0 and shipping_egp >= 0 and total_egp >= 0
    and discount_egp = 0 and wallet_discount_egp = 0
    and shipping_egp = public.shipping_rate_egp(governorate_code, city)
    and total_egp = subtotal_egp + shipping_egp - discount_egp
  );

-- 4. redeem_wallet_code --------------------------------------------------------
create or replace function public.redeem_wallet_code(p_code text)
returns table (balance_egp numeric, credited_egp numeric)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_code text := lower(btrim(coalesce(p_code, '')));
  v_amount numeric(10,2);
  v_balance numeric(10,2);
begin
  if v_uid is null then
    raise exception 'wallet_auth_required';
  end if;

  -- Lock the wallet row first: concurrent redeems by the same customer
  -- serialize here, so the already-redeemed check below cannot race.
  insert into public.customer_wallets (customer_id) values (v_uid)
  on conflict (customer_id) do nothing;
  select w.balance_egp into v_balance
  from public.customer_wallets w
  where w.customer_id = v_uid
  for update;

  select c.amount_egp into v_amount
  from public.wallet_codes c
  where c.code = v_code and c.is_active;
  if v_amount is null then
    raise exception 'wallet_code_invalid';
  end if;

  if exists (
    select 1 from public.wallet_transactions t
    where t.customer_id = v_uid and t.code = v_code
      and t.type = 'code_redeem'
  ) then
    raise exception 'wallet_code_already_redeemed';
  end if;

  v_balance := v_balance + v_amount;
  update public.customer_wallets w
  set balance_egp = v_balance, updated_at = now()
  where w.customer_id = v_uid;
  insert into public.wallet_transactions
    (customer_id, amount_egp, type, balance_after, code, created_by)
  values (v_uid, v_amount, 'code_redeem', v_balance, v_code, v_uid);

  return query select v_balance, v_amount;
end;
$$;

-- 5. place_order_with_wallet ---------------------------------------------------
-- One transaction: DB prices -> shipping -> wallet discount -> order +
-- items -> debit + ledger. Any failure rolls everything back; the
-- caller must NOT fall back to a no-wallet order on failure.
create or replace function public.place_order_with_wallet(
  p_idempotency_key text,
  p_items jsonb,
  p_customer jsonb,
  p_locale text
)
returns table (
  order_id uuid,
  reference_id text,
  subtotal_egp numeric,
  shipping_egp numeric,
  wallet_discount_egp numeric,
  total_egp numeric,
  wallet_balance_egp numeric,
  replayed boolean
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_key text := btrim(coalesce(p_idempotency_key, ''));
  v_locale text := coalesce(nullif(btrim(coalesce(p_locale, '')), ''), 'ar');
  v_existing public.orders%rowtype;
  v_item jsonb;
  v_product public.products%rowtype;
  v_variant public.product_variants%rowtype;
  v_variant_count int;
  v_qty int;
  v_unit_price numeric(10,2);
  v_lines jsonb := '[]'::jsonb;
  v_subtotal numeric(10,2) := 0;
  v_shipping numeric(10,2);
  v_balance numeric(10,2);
  v_discount numeric(10,2);
  v_total numeric(10,2);
  v_order_id uuid;
  v_reference text;
  v_attempt int := 0;
  v_full_name text := btrim(coalesce(p_customer ->> 'full_name', ''));
  v_phone text := regexp_replace(coalesce(p_customer ->> 'phone', ''), '[^0-9]', '', 'g');
  v_alt_phone text := regexp_replace(coalesce(p_customer ->> 'alt_phone', ''), '[^0-9]', '', 'g');
  v_alphabet text := '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  v_suffix text;
  i int;
begin
  if v_uid is null then
    raise exception 'wallet_auth_required';
  end if;
  if v_key = '' or char_length(v_key) > 200 then
    raise exception 'validation: idempotency key is required';
  end if;
  if v_locale not in ('ar', 'en') then
    raise exception 'validation: locale must be ar or en';
  end if;

  -- Serialize retries of the same key by the same customer; the replay
  -- check below then always sees the first attempt's committed order.
  perform pg_advisory_xact_lock(
    hashtextextended(v_uid::text || ':' || v_key, 0));

  select o.* into v_existing
  from public.orders o
  where o.idempotency_key = v_key;
  if found then
    if v_existing.customer_id is distinct from v_uid then
      raise exception 'validation: idempotency key already used';
    end if;
    select coalesce(w.balance_egp, 0) into v_balance
    from public.customer_wallets w where w.customer_id = v_uid;
    return query select
      v_existing.id, v_existing.reference_id, v_existing.subtotal_egp,
      v_existing.shipping_egp, v_existing.wallet_discount_egp,
      v_existing.total_egp, coalesce(v_balance, 0), true;
    return;
  end if;

  -- Customer validation (canonical Egyptian mobile, like the website).
  if v_phone like '0020%' then v_phone := '0' || substr(v_phone, 5);
  elsif v_phone like '20%' and char_length(v_phone) = 12 then
    v_phone := '0' || substr(v_phone, 3);
  end if;
  if v_alt_phone like '0020%' then v_alt_phone := '0' || substr(v_alt_phone, 5);
  elsif v_alt_phone like '20%' and char_length(v_alt_phone) = 12 then
    v_alt_phone := '0' || substr(v_alt_phone, 3);
  end if;
  if char_length(v_full_name) < 2 or char_length(v_full_name) > 120 then
    raise exception 'validation: full_name is required';
  end if;
  if v_phone !~ '^01[0125][0-9]{8}$' then
    raise exception 'validation: phone must be an Egyptian mobile';
  end if;
  if v_alt_phone <> '' and v_alt_phone !~ '^01[0125][0-9]{8}$' then
    raise exception 'validation: alt_phone must be an Egyptian mobile';
  end if;

  -- Items: prices come from products/product_variants only.
  if p_items is null or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) < 1
     or jsonb_array_length(p_items) > 100 then
    raise exception 'validation: items must be a non-empty array';
  end if;

  for v_item in select value from jsonb_array_elements(p_items) loop
    if coalesce(v_item ->> 'quantity', '') !~ '^[0-9]{1,2}$' then
      raise exception 'validation: quantity must be an integer';
    end if;
    v_qty := (v_item ->> 'quantity')::int;
    if v_qty < 1 or v_qty > 99 then
      raise exception 'validation: quantity must be between 1 and 99';
    end if;

    select p.* into v_product
    from public.products p
    where p.id = v_item ->> 'product_id' and p.is_active;
    if not found then
      raise exception 'variant_not_found';
    end if;

    if nullif(btrim(coalesce(v_item ->> 'variant_id', '')), '') is not null then
      select v.* into v_variant
      from public.product_variants v
      where v.id = v_item ->> 'variant_id'
        and v.product_id = v_product.id and v.is_active;
      if not found then
        raise exception 'variant_not_found';
      end if;
    else
      -- No variant chosen: only unambiguous when exactly one active
      -- variant exists (same rule as the website checkout).
      select count(*) into v_variant_count
      from public.product_variants v
      where v.product_id = v_product.id and v.is_active;
      if v_variant_count <> 1 then
        raise exception 'variant_not_found';
      end if;
      select v.* into v_variant
      from public.product_variants v
      where v.product_id = v_product.id and v.is_active;
    end if;

    v_unit_price := coalesce(v_variant.price_override, v_product.price);
    v_subtotal := v_subtotal + v_unit_price * v_qty;
    v_lines := v_lines || jsonb_build_object(
      'product_id', v_product.id,
      'variant_id', v_variant.id,
      'product_name_ar', v_product.name_ar,
      'product_name_en', v_product.name_en,
      'variant_label_ar', v_variant.label_ar,
      'variant_label_en', v_variant.label_en,
      'sku', coalesce(v_variant.sku, v_product.sku),
      'unit_price_egp', v_unit_price,
      'quantity', v_qty
    );
  end loop;

  -- Shipping: RN Express rate from governorate/area, priced here
  -- in the server — never from the client. NO free shipping
  -- whatever the subtotal (Ahmed, 2026-12-24). Mirror of
  -- src/lib/commerce/shipping.ts via shipping_rate_egp() above.
  v_shipping := public.shipping_rate_egp(
    p_customer ->> 'governorate_code',
    p_customer ->> 'city'
  );
  if v_shipping is null then
    raise exception 'shipping_unavailable';
  end if;

  -- Lock the wallet before deciding the discount: a concurrent order
  -- or redeem for this customer waits, so the balance cannot be spent
  -- twice.
  insert into public.customer_wallets (customer_id) values (v_uid)
  on conflict (customer_id) do nothing;
  select w.balance_egp into v_balance
  from public.customer_wallets w
  where w.customer_id = v_uid
  for update;

  if v_balance <= 0 then
    raise exception 'wallet_insufficient_balance';
  end if;
  v_discount := least(v_balance, v_subtotal + v_shipping);
  v_total := v_subtotal + v_shipping - v_discount;

  -- Insert the order; retry only on a reference collision. A lost
  -- idempotency race (same key, another customer) surfaces as the
  -- unique violation handled here — the wallet is not debited yet.
  loop
    v_attempt := v_attempt + 1;
    v_suffix := '';
    for i in 1..8 loop
      v_suffix := v_suffix || substr(
        v_alphabet, 1 + floor(random() * char_length(v_alphabet))::int, 1);
    end loop;
    v_reference := 'OZT-' || to_char(now() at time zone 'utc', 'YYMMDD')
      || '-' || v_suffix;
    begin
      insert into public.orders (
        reference_id, idempotency_key, payload_hash, status, customer_id,
        customer_full_name, customer_phone, customer_alt_phone,
        governorate_code, city, address_line1, landmark, notes, locale,
        payment_method, subtotal_egp, shipping_egp, discount_egp,
        wallet_discount_egp, total_egp, reserved_until
      ) values (
        v_reference, v_key,
        'wallet:' || md5(coalesce(p_items::text, '') || coalesce(p_customer::text, '')
          || v_locale || v_uid::text),
        'pending', v_uid,
        v_full_name, v_phone, nullif(v_alt_phone, ''),
        nullif(btrim(coalesce(p_customer ->> 'governorate_code', '')), ''),
        nullif(btrim(coalesce(p_customer ->> 'city', '')), ''),
        nullif(btrim(coalesce(p_customer ->> 'address_line1', '')), ''),
        nullif(btrim(coalesce(p_customer ->> 'landmark', '')), ''),
        nullif(left(btrim(coalesce(p_customer ->> 'notes', '')), 500), ''),
        v_locale, 'cod', v_subtotal, v_shipping, v_discount,
        v_discount, v_total, null
      )
      returning id into v_order_id;
      exit;
    exception when unique_violation then
      select o.* into v_existing
      from public.orders o
      where o.idempotency_key = v_key;
      if found then
        if v_existing.customer_id is distinct from v_uid then
          raise exception 'validation: idempotency key already used';
        end if;
        return query select
          v_existing.id, v_existing.reference_id, v_existing.subtotal_egp,
          v_existing.shipping_egp, v_existing.wallet_discount_egp,
          v_existing.total_egp, v_balance, true;
        return;
      end if;
      if v_attempt >= 5 then
        raise;
      end if;
    end;
  end loop;

  insert into public.order_items (
    order_id, product_id, variant_id, product_name_ar, product_name_en,
    variant_label_ar, variant_label_en, sku, unit_price_egp, quantity
  )
  select
    v_order_id, line ->> 'product_id', line ->> 'variant_id',
    line ->> 'product_name_ar', line ->> 'product_name_en',
    line ->> 'variant_label_ar', line ->> 'variant_label_en',
    line ->> 'sku', (line ->> 'unit_price_egp')::numeric,
    (line ->> 'quantity')::int
  from jsonb_array_elements(v_lines) as line;

  v_balance := v_balance - v_discount;
  update public.customer_wallets w
  set balance_egp = v_balance, updated_at = now()
  where w.customer_id = v_uid;
  insert into public.wallet_transactions
    (customer_id, amount_egp, type, balance_after, order_id, created_by)
  values (v_uid, -v_discount, 'order_debit', v_balance, v_order_id, v_uid);

  return query select
    v_order_id, v_reference, v_subtotal, v_shipping, v_discount,
    v_total, v_balance, false;
end;
$$;

-- 6. Refund on cancel/return ---------------------------------------------------
-- Fires on every transition into cancelled/returned; the partial unique
-- index + ON CONFLICT make the refund happen exactly once even if the
-- status flips away and back. Runs in the status update's transaction.
create or replace function public.refund_wallet_on_order_close()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_balance numeric(10,2);
  v_tx_id uuid;
begin
  if new.wallet_discount_egp <= 0 or new.customer_id is null then
    return new;
  end if;

  insert into public.customer_wallets (customer_id) values (new.customer_id)
  on conflict (customer_id) do nothing;
  select w.balance_egp into v_balance
  from public.customer_wallets w
  where w.customer_id = new.customer_id
  for update;

  insert into public.wallet_transactions
    (customer_id, amount_egp, type, balance_after, order_id, created_by)
  values (
    new.customer_id, new.wallet_discount_egp, 'order_refund',
    v_balance + new.wallet_discount_egp, new.id, auth.uid()
  )
  on conflict (order_id) where type = 'order_refund' do nothing
  returning id into v_tx_id;

  if v_tx_id is not null then
    update public.customer_wallets w
    set balance_egp = v_balance + new.wallet_discount_egp,
        updated_at = now()
    where w.customer_id = new.customer_id;
  end if;

  return new;
end;
$$;

drop trigger if exists orders_wallet_refund_on_close on public.orders;
create trigger orders_wallet_refund_on_close
  after update of status on public.orders
  for each row
  when (new.status in ('cancelled', 'returned')
        and old.status is distinct from new.status)
  execute function public.refund_wallet_on_order_close();

-- 7. Admin RPCs ------------------------------------------------------------------
create or replace function public.admin_adjust_wallet(
  p_customer_id uuid,
  p_amount_egp numeric,
  p_reason text
)
returns numeric
language plpgsql
security definer
set search_path = public
as $$
declare
  v_reason text := btrim(coalesce(p_reason, ''));
  v_balance numeric(10,2);
begin
  if not public.can_access_ops() then
    raise exception 'not allowed';
  end if;
  if p_customer_id is null or p_amount_egp is null or p_amount_egp = 0 then
    raise exception 'validation: amount must be non-zero';
  end if;
  if v_reason = '' then
    raise exception 'validation: reason is required';
  end if;
  if not exists (select 1 from auth.users u where u.id = p_customer_id) then
    raise exception 'validation: customer not found';
  end if;

  insert into public.customer_wallets (customer_id) values (p_customer_id)
  on conflict (customer_id) do nothing;
  select w.balance_egp into v_balance
  from public.customer_wallets w
  where w.customer_id = p_customer_id
  for update;

  v_balance := v_balance + p_amount_egp;
  if v_balance < 0 then
    raise exception 'wallet_insufficient_balance';
  end if;

  update public.customer_wallets w
  set balance_egp = v_balance, updated_at = now()
  where w.customer_id = p_customer_id;
  insert into public.wallet_transactions
    (customer_id, amount_egp, type, balance_after, reason, created_by)
  values (p_customer_id, p_amount_egp, 'admin_adjust', v_balance,
          v_reason, auth.uid());

  return v_balance;
end;
$$;

create or replace function public.admin_set_wallet_code(
  p_code text,
  p_amount_egp numeric,
  p_is_active boolean
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code text := lower(btrim(coalesce(p_code, '')));
begin
  if not public.can_access_ops() then
    raise exception 'not allowed';
  end if;
  if v_code !~ '^[a-z0-9]{6}$' then
    raise exception 'validation: code must be 6 characters';
  end if;
  if p_amount_egp is null or p_amount_egp <= 0 then
    raise exception 'validation: amount must be positive';
  end if;

  insert into public.wallet_codes (code, amount_egp, is_active)
  values (v_code, p_amount_egp, coalesce(p_is_active, true))
  on conflict (code) do update
    set amount_egp = excluded.amount_egp,
        is_active = excluded.is_active,
        updated_at = now();
end;
$$;

revoke all on function public.redeem_wallet_code(text) from public;
revoke all on function public.place_order_with_wallet(text, jsonb, jsonb, text) from public;
revoke all on function public.admin_adjust_wallet(uuid, numeric, text) from public;
revoke all on function public.admin_set_wallet_code(text, numeric, boolean) from public;
grant execute on function public.redeem_wallet_code(text) to authenticated;
grant execute on function public.place_order_with_wallet(text, jsonb, jsonb, text) to authenticated;
grant execute on function public.admin_adjust_wallet(uuid, numeric, text) to authenticated;
grant execute on function public.admin_set_wallet_code(text, numeric, boolean) to authenticated;

commit;

-- Verification (run after commit):
--   select * from public.wallet_codes;
--   select redeem_wallet_code(' ONE103 ');  -- as a signed-in test user
