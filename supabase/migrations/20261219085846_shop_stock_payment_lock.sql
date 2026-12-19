-- The stock's payment step, tested hard (docs/plans/shop/stock.md; his word, relayed by the overseer, 2026-12-19: "test
-- the payment step hard"; his yes to this SQL in the Shop chat, 2026-12-19: "Yes to the changed stock SQL").
--
-- 20261219031042_shop_stock.sql reached main and production in the round of 2026-12-19 (main e236621a3, the Supabase
-- check green) before these two changes to its step after payment were written into it. A version once recorded never
-- runs again, so they come here, in a migration of their own, replacing that one function and nothing else (it was
-- held for his yes in docs/plans/shop/stock/payment-step.sql until then):
--   1. Two payments for the last piece at the same moment cannot both take it: the step first holds the order's pieces
--      (types, then products, each by id), so the second payment waits for the first, then reads what is left. Before,
--      the one unit could be written against both orders (shop_stock_moves), and the second order read "From stock"
--      with nothing on the shelf for it.
--   2. A buyer who paid after the piece ran out (another paid first, between this order's checkout and its payment) has
--      the order moved from pending to supplier_order_needed, with one line in its history (shop_order_events, which
--      stands on production with every column written here: probed 2026-12-19), as a special order would be. Before,
--      it stayed pending (ready to ship) with nothing to ship.
-- Everything else in the step is as 20261219031042 left it.
--
-- Written to run twice: it only replaces the function and restates its grants. Proved on a scratch Postgres on top of
-- 20261219031042, the step as it was shown with both gaps first (docs/plans/shop/stock/sqltest.mjs, 49 checks).

set lock_timeout = '3s';
set statement_timeout = '30s';

create or replace function public.shop_apply_paid_inventory(p_order_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  -- Two payments for the last piece at once: the second waits here until the first is done, and each statement below
  -- then reads what the first left, so a unit is written against one order only. Types before products, each by id,
  -- the order the updates below take them in, for every caller.
  perform 1 from public.shop_product_variants v
   where v.id in (select i.variant_id from public.shop_order_items i where i.order_id = p_order_id and i.variant_id is not null)
   order by v.id
     for update;
  perform 1 from public.shop_products p
   where p.id in (select i.product_id from public.shop_order_items i where i.order_id = p_order_id and i.product_id is not null)
   order by p.id
     for update;

  -- A counted piece the shelf can no longer cover in full (another buyer paid for the last one after this order's
  -- checkout): the order waits for the supplier, as a special order does, and its history says why. Only from pending:
  -- an order checkout already sent to the supplier stays as it is.
  if exists (
       select 1
         from (
           select variant_id, sum(quantity)::int as qty
             from public.shop_order_items
            where order_id = p_order_id and variant_id is not null
            group by variant_id
         ) s
         join public.shop_product_variants v on v.id = s.variant_id
        where v.quantity_available is not null and v.quantity_available < s.qty
     ) or exists (
       select 1
         from (
           select product_id, coalesce(sum(quantity) filter (where variant_id is null), 0)::int as plain
             from public.shop_order_items
            where order_id = p_order_id and product_id is not null
            group by product_id
         ) s
         join public.shop_products p on p.id = s.product_id
        where s.plain > 0 and p.quantity_available is not null and p.quantity_available < s.plain
     ) then
    with moved as (
      update public.shop_orders
         set fulfillment_status = 'supplier_order_needed',
             updated_at = now()
       where id = p_order_id and fulfillment_status = 'pending'
      returning id
    )
    insert into public.shop_order_events (order_id, from_status, to_status, note)
    select id, 'pending', 'supplier_order_needed', 'Its piece ran out before the payment came in, so it waits for the supplier.'
      from moved;
  end if;

  -- The units each type's shelf covers are taken for this order, and written against it.
  insert into public.shop_stock_moves (product_id, variant_id, delta, reason, order_id)
  select v.product_id, v.id, -least(v.quantity_available, s.qty), 'sale', p_order_id
    from (
      select variant_id, sum(quantity)::int as qty
        from public.shop_order_items
       where order_id = p_order_id and variant_id is not null
       group by variant_id
    ) s
    join public.shop_product_variants v on v.id = s.variant_id
   where v.quantity_available is not null and v.quantity_available > 0;

  -- And each product's own lines (those with no type).
  insert into public.shop_stock_moves (product_id, variant_id, delta, reason, order_id)
  select p.id, null, -least(p.quantity_available, s.plain), 'sale', p_order_id
    from (
      select product_id, coalesce(sum(quantity) filter (where variant_id is null), 0)::int as plain
        from public.shop_order_items
       where order_id = p_order_id and product_id is not null
       group by product_id
    ) s
    join public.shop_products p on p.id = s.product_id
   where s.plain > 0 and p.quantity_available is not null and p.quantity_available > 0;

  -- Each type sold: its own count lowered; one in hand that runs out turns to special order.
  with sold as (
    select variant_id, sum(quantity)::int as qty
      from public.shop_order_items
     where order_id = p_order_id and variant_id is not null
     group by variant_id
  )
  update public.shop_product_variants v
     set quantity_available = case
           when v.quantity_available is null then null
           else greatest(0, v.quantity_available - s.qty)
         end,
         inventory_status = case
           when v.inventory_status = 'ready_to_ship'
            and v.quantity_available is not null
            and v.quantity_available - s.qty <= 0
           then 'special_order'
           else v.inventory_status
         end,
         updated_at = now()
    from sold s
   where v.id = s.variant_id;

  -- Each product: every unit counted as sold; its own count lowered only by its lines with no type, as before; one in
  -- hand that runs out turns to special order.
  with sold as (
    select product_id,
           sum(quantity)::int as qty,
           coalesce(sum(quantity) filter (where variant_id is null), 0)::int as plain
      from public.shop_order_items
     where order_id = p_order_id and product_id is not null
     group by product_id
  )
  update public.shop_products p
     set units_sold = p.units_sold + s.qty,
         quantity_available = case
           when p.quantity_available is null or s.plain = 0 then p.quantity_available
           else greatest(0, p.quantity_available - s.plain)
         end,
         inventory_status = case
           when s.plain > 0
            and p.inventory_status = 'ready_to_ship'
            and p.quantity_available is not null
            and p.quantity_available - s.plain <= 0
           then 'special_order'
           else p.inventory_status
         end,
         updated_at = now()
    from sold s
   where p.id = s.product_id;

  -- A product with types is sold out only when every type it sells is (types he marked out of stock by hand).
  update public.shop_products p
     set inventory_status = 'out_of_stock',
         updated_at = now()
   where p.id in (
           select distinct i.product_id
             from public.shop_order_items i
            where i.order_id = p_order_id and i.variant_id is not null and i.product_id is not null
         )
     and p.inventory_status <> 'out_of_stock'
     and not exists (
           select 1 from public.shop_product_variants v
            where v.product_id = p.id and v.active and v.inventory_status <> 'out_of_stock'
         );
end;
$$;

-- Service role only, as before: the settlement webhook is the only caller.
revoke execute on function public.shop_apply_paid_inventory(uuid) from public;
revoke execute on function public.shop_apply_paid_inventory(uuid) from anon;
revoke execute on function public.shop_apply_paid_inventory(uuid) from authenticated;
grant execute on function public.shop_apply_paid_inventory(uuid) to service_role;

comment on function public.shop_apply_paid_inventory(uuid) is
  'One-time paid effects on one order: bump units_sold; take each counted piece''s units from its count and write them against the order in shop_stock_moves (the buyer''s); a ready_to_ship piece that reaches zero turns special_order; the order''s pieces are locked first, so two payments for the last one cannot both take it; an order whose counted piece the shelf can no longer cover moves from pending to supplier_order_needed, with a shop_order_events row (20261219031042_shop_stock.sql; the lock and the late payer, 20261219085846_shop_stock_payment_lock.sql). NOT idempotent; settleCheckoutSession guarantees one call per order.';
