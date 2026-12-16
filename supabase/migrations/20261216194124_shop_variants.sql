-- The shop's variants: one product in several types (docs/plans/v2.1/shop-variants.md).
--
-- His word, 2026-12-15: "we will now add variants. variants is going to be a same product but different type. (i.e
-- colors, size, laminated etc)"; his yes to the plan's calls on 2026-12-16 ("Yes to all three": up to three choices
-- on a product, each mix its own type; the 1.9 and 2.0 apps buy the main type; the admin first), and to the
-- product page as drawn ("love it").
--
-- What it adds, and nothing else:
--   1. shop_product_variants: a product's types. Each is one value of each of the product's choices
--      ({"Style": "Greek", "Size": "60 x 90 cm"}), with its own price (null: the product's own), its own stock (as a
--      product's), its SKU, its picture (one of the product's own photos), which one is the main type, on or off.
--      Read by anyone where its product is public (as a product's photos are); written by the service role alone.
--   2. shop_products.options: the product's choices in their order, with their values
--      ([{"name": "Style", "values": ["Greek", "Russian"]}]). Null for a product of one type, which is every product
--      today: nothing a reader sees changes until a product is given types.
--   3. shop_order_items.variant_id and variant_label: the type sold on a line, and its name copied at the sale as the
--      title is (the id goes null if the type is deleted later; the name stays).
--   4. shop_apply_paid_inventory: a paid line with a type lowers that type's stock (sold out at zero), and its
--      product is sold out only when every type it sells is. A line with no type does exactly what it did.
--
-- Written to run twice: every create is "if not exists", every policy is dropped first, the function is replaced.
-- Nothing existing is dropped or rewritten, and no row is changed.

set lock_timeout = '3s';
set statement_timeout = '30s';

-- 1. The types ---------------------------------------------------------------------------------------------------
create table if not exists public.shop_product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.shop_products(id) on delete cascade,
  position int not null default 0,
  options jsonb not null default '{}'::jsonb,
  label text not null check (char_length(label) between 1 and 120),
  price_cents int check (price_cents is null or price_cents >= 100),
  inventory_status text not null default 'special_order'
    check (inventory_status in ('ready_to_ship', 'special_order', 'coming_soon', 'out_of_stock')),
  quantity_available int check (quantity_available is null or quantity_available >= 0),
  sku text check (sku is null or char_length(sku) <= 120),
  media_id uuid references public.shop_product_media(id) on delete set null,
  is_default boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists shop_product_variants_product_idx
  on public.shop_product_variants (product_id, position);

-- One main type per product at most.
create unique index if not exists shop_product_variants_one_main
  on public.shop_product_variants (product_id) where is_default;

alter table public.shop_product_variants enable row level security;

drop policy if exists "shop_product_variants_public_select" on public.shop_product_variants;
create policy "shop_product_variants_public_select" on public.shop_product_variants
  for select using (active and exists (
    select 1 from public.shop_products p
    where p.id = product_id and p.status = 'published' and p.deleted_at is null
  ));

-- 2. A product's choices -----------------------------------------------------------------------------------------
alter table public.shop_products
  add column if not exists options jsonb;

-- 3. The type sold on an order line --------------------------------------------------------------------------------
alter table public.shop_order_items
  add column if not exists variant_id uuid references public.shop_product_variants(id) on delete set null;
alter table public.shop_order_items
  add column if not exists variant_label text;

-- 4. Stock on a paid order, per type -------------------------------------------------------------------------------
create or replace function public.shop_apply_paid_inventory(p_order_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  -- Each type sold: its own stock lowered, sold out at zero.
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
           then 'out_of_stock'
           else v.inventory_status
         end,
         updated_at = now()
    from sold s
   where v.id = s.variant_id;

  -- Each product: every unit counted as sold; its own stock lowered only by its lines with no type, as before.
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
           then 'out_of_stock'
           else p.inventory_status
         end,
         updated_at = now()
    from sold s
   where p.id = s.product_id;

  -- A product with types is sold out only when every type it sells is.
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

-- Service role only, exactly as before: the settlement webhook is its one caller.
revoke execute on function public.shop_apply_paid_inventory(uuid) from public;
revoke execute on function public.shop_apply_paid_inventory(uuid) from anon;
revoke execute on function public.shop_apply_paid_inventory(uuid) from authenticated;
grant execute on function public.shop_apply_paid_inventory(uuid) to service_role;
