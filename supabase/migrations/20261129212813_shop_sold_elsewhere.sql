-- Sales made outside the website, kept per product (2.0; the owner's word of
-- 2026-11-29: "allow us to put custom bought # on product items (admin panel)").
--
-- The shop shows "N sold" from units_sold, which the Stripe webhook counts
-- from paid orders and nothing else writes. sold_elsewhere is the number the
-- admin keeps for real sales made off the site (in person, at a parish table,
-- at an event, through another shop), set in the admin panel's Shop tab
-- (app/api/admin/shop/products/sold-elsewhere/route.ts, every change in
-- admin_activity_log with its prior value). The public catalog shows the two
-- added together (lib/shop/catalog.ts); the admin sees them apart.
--
-- Runs twice as nothing: the column and its check are each added only where
-- they are not there.

alter table public.shop_products
  add column if not exists sold_elsewhere int not null default 0;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'shop_products_sold_elsewhere_range'
  ) then
    alter table public.shop_products
      add constraint shop_products_sold_elsewhere_range
      check (sold_elsewhere >= 0 and sold_elsewhere <= 1000000);
  end if;
end $$;
