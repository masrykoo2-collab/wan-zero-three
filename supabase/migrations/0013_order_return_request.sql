-- One Zero Three — migration 0013 (customer return from «طلباتي»)
-- Apply in Supabase SQL editor (dev first, then main on Ahmed's approval),
-- after 0012_account_self_service.sql. NOT APPLIED yet: until it runs,
-- the return button says returns are "not available yet" — no fake success.
--
-- request_order_return(order_id): the signed-in customer turns their own
-- DELIVERED order into a return (status delivered -> return_requested,
-- return_requested_at stamped (same as app path in 0012)), within the store's 14-day returns window.
-- Security definer because customers have no UPDATE policy on orders;
-- the function only ever touches a row owned by auth.uid().

begin;

create or replace function public.request_order_return(p_order_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_status public.order_status;
  v_delivered_at timestamptz;
begin
  if v_uid is null then
    raise exception 'not authenticated';
  end if;

  select status, delivered_at into v_status, v_delivered_at
  from public.orders
  where id = p_order_id and customer_id = v_uid
  for update;

  if not found then
    raise exception 'order not found';
  end if;

  if v_status <> 'delivered' then
    raise exception 'order is not delivered';
  end if;

  if v_delivered_at is not null
     and v_delivered_at < now() - interval '14 days' then
    raise exception 'return window expired';
  end if;

  update public.orders
  set status = 'return_requested', return_requested_at = now()
  where id = p_order_id and customer_id = v_uid;

  return 'return_requested';
end;
$$;

revoke all on function public.request_order_return(uuid) from public;
revoke all on function public.request_order_return(uuid) from anon;
grant execute on function public.request_order_return(uuid) to authenticated;

commit;
