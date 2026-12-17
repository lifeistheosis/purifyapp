-- A bundle's retail: the price its items come to on their own, shown struck through beside the bundle's own price
-- (docs/plans/shop/bundle-discount.md). His word, 2026-12-17: "allow a automatic discounter for bundles also. i.e
-- you put the "retail" and then the % discount presets"; his yes to build it with this file: "Both yes".
--
-- Shown, never charged: the checkout charges the type's price_cents, as before. Empty for every type that is not a
-- bundle. The admin's save checks it is above the type's price. Runs twice safely.

alter table public.shop_product_variants
  add column if not exists compare_at_cents int;
