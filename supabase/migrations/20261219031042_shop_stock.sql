-- The shop's stock (docs/plans/shop/stock.md; his word, 2026-12-19, relayed by the overseer: "build a stock system for
-- the shop, part of the whole system: what is in stock and what is on order; how much to order, the pieces in the shop
-- never ordered yet included; an order takes its unit from stock, assigned to the buyer; when a piece runs out it turns
-- from in stock to special order by itself").
--
-- A piece's count stays where the shop already reads it: shop_products.quantity_available, or its type's
-- (shop_product_variants.quantity_available). Four additions, nothing taken away:
--   1. A purchase from the supplier, on order until it is received (shop_stock_orders). On arrival its pieces join
--      the count; the admin's route does that and turns a special order back to ready to ship.
--   2. Every change to a count, and the order that took each unit (shop_stock_moves): a paid order's units are
--      written against it, so they are its buyer's.
--   3. The paid order's effect (shop_apply_paid_inventory, as 20261216194124_shop_variants.sql left it) with four
--      changes: the units it takes are written in (2); a piece in hand that reaches none turns to special order,
--      not out of stock (a piece he marks out of stock by hand stays so); two payments for the last piece at once
--      cannot both take it (the second waits for the first, then reads what is left); and a buyer who paid after
--      the piece ran out (another paid first, between this checkout and its payment) has the order moved from
--      pending to supplier_order_needed, with a line in its history, as a special order would be.
--   4. The EIKON Box joined: a box goods item can name its shop piece down to the type (eikon_stock_items.variant_id),
--      one item for each piece, so the box packs from the shop's own count.
--
-- Written to run twice: every statement checks before it acts, or replaces. Admin and the webhook only (the service
-- role); no policy of any kind, so the public key reads none of it.

set lock_timeout = '3s';
set statement_timeout = '30s';

create table if not exists public.shop_stock_orders (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.shop_products(id) on delete cascade,
  variant_id uuid references public.shop_product_variants(id) on delete set null,
  qty int not null check (qty > 0 and qty <= 100000),
  -- What was paid for all of them, in cents; null when he has not said.
  paid_cents int check (paid_cents is null or paid_cents >= 0),
  ordered_at timestamptz not null default now(),
  -- Null while on order.
  received_at timestamptz,
  note text check (note is null or char_length(note) <= 500)
);
create index if not exists shop_stock_orders_open_idx
  on public.shop_stock_orders (product_id) where received_at is null;
alter table public.shop_stock_orders enable row level security;

create table if not exists public.shop_stock_moves (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.shop_products(id) on delete cascade,
  variant_id uuid references public.shop_product_variants(id) on delete set null,
  delta int not null,
  reason text not null check (reason in ('receive', 'sale', 'set', 'box', 'unbox', 'return')),
  -- The order whose buyer the units are, for a sale.
  order_id uuid references public.shop_orders(id) on delete set null,
  stock_order_id uuid references public.shop_stock_orders(id) on delete set null,
  claim_id uuid references public.eikon_drop_claims(id) on delete set null,
  at timestamptz not null default now()
);
create index if not exists shop_stock_moves_piece_idx on public.shop_stock_moves (product_id, at desc);
create index if not exists shop_stock_moves_order_idx on public.shop_stock_moves (order_id) where order_id is not null;
alter table public.shop_stock_moves enable row level security;

-- The EIKON Box's goods that are the shop's own pieces: one count for both, the shop's. A box item names its piece by
-- product (and type, for a product with types); the packing route reads and writes the piece's count for it.
alter table public.eikon_stock_items
  add column if not exists variant_id uuid references public.shop_product_variants(id) on delete set null;
create unique index if not exists eikon_stock_items_piece_idx
  on public.eikon_stock_items (product_id, coalesce(variant_id, '00000000-0000-0000-0000-000000000000'::uuid))
  where product_id is not null and not archived;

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
  'One-time paid effects on one order: bump units_sold; take each counted piece''s units from its count and write them against the order in shop_stock_moves (the buyer''s); a ready_to_ship piece that reaches zero turns special_order; the order''s pieces are locked first, so two payments for the last one cannot both take it; an order whose counted piece the shelf can no longer cover moves from pending to supplier_order_needed, with a shop_order_events row (20261219031042_shop_stock.sql). NOT idempotent; settleCheckoutSession guarantees one call per order.';
