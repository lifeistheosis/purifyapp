-- What a product is, specifically, under its section (docs/plans/shop/what-it-is.md).
--
-- His word, 2026-12-17: "this section should be the category, which is
-- jewelry. And the what it is should be the specific. In this scenario, it's
-- bracelet." His yes to build it, with this file: "Build what it is".
--
-- One column, may be empty. The kinds are a list in code (lib/shop/kinds.ts),
-- checked by the admin's save route, so a new kind needs no migration. The
-- broad classification stays and is set from the kind, so the store apps in
-- readers' hands keep reading a value they know.
--
-- Runs twice safely. Public reads are unchanged: the catalog's select * picks
-- the column up, and the shop_products policies are by row, not by column.

alter table public.shop_products
  add column if not exists kind text;
