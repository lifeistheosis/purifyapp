-- Two pieces into the categories they belong to (his word in the Shop chat, 2026-12-19: "you move them";
-- docs/plans/shop/addresses.md). The beanie stood under Crosses and the ring under Sets & Collections, asked of him
-- once already (2026-12-18). A piece's address follows its category (lib/shop/address.ts), so with this the beanie
-- stands at /shop/apparel/orthodox-cross-beanie and the ring at /shop/jewelry/eastern-orthodox-ring, and their old
-- addresses forward to them for good. Prices are untouched: the prayer corner set already left the beanie out
-- (lib/shop/sets.ts, roleOf), and nothing else reads a category for money.
--
-- Data only, and written to run twice: each piece moves only from where it stood, so a second run, or a move he makes
-- in the admin first, changes nothing.

update public.shop_products
   set category = 'apparel', updated_at = now()
 where slug = 'orthodox-cross-beanie' and category = 'crosses';

update public.shop_products
   set category = 'jewelry', updated_at = now()
 where slug = 'eastern-orthodox-ring' and category = 'sets';
