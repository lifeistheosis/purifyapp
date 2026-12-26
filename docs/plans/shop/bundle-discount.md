# Bundles: a retail price and a discount preset (plan, 2026-12-17)

His word (2026-12-17), with the product page's "Bundle (Silver + Black)" at $54.99: "allow a automatic discounter for
bundles also. i.e you put the "retail" and then the % discount presets". Plan only; nothing built until his yes.

## The plan

1. **A type can be a bundle:** a switch on its card ("Bundle"). On, the card asks which types it holds (taps on the
   other types' names: Silver, Black).
2. **Retail fills itself** from what it holds, each at its own price ($29.99 + $29.99 = $59.98), and can be typed
   over.
3. **Discount presets:** 10% · 15% · 20% · 25%, a tap each; the price is worked out at once ($59.98 less 15% =
   $50.98) and shown as "You save $9.00 · 15%". The price stays editable.
4. **A floor:** if the price falls below what the items cost plus card fees and the shop's margin floor (the cart
   deal's own rule, `lib/shop/cartDeals.ts`), the card says so before saving.
5. **The product page** shows the bundle's price with its retail struck through and "Save 15%".
6. **Money stays the server's:** the checkout charges the type's own price from the database, as today; the retail
   is shown, never charged.

## What it needs

- One column, `shop_product_variants.compare_at_cents` (int, may be empty, above the price), its migration runnable
  twice; his yes to the SQL. The catalog answers it as a new field: the installed apps ignore it and show the bundle
  at its price, as now; the website and the next store build show the struck retail.

## Size and risk

A medium change, easy. Safe for the apps and for money (the charge is the stored price). One risk named: a struck
"retail" must be a real price, the items' own prices on this shop; a typed retail above that reads as a made-up
discount (the FTC's rule on former prices). Filled from the items, it is true.

## Built (2026-12-17)

At his yes ("Both yes"), on the branch: `shop_product_variants.compare_at_cents`
(`supabase/migrations/20261217230316_shop_variant_compare_at.sql`); `lib/shop/bundles.ts` (retail from the items,
the presets 10, 15, 20, 25, the saving); the type card's Bundle (Bundle of, Retail, Discount, "You save", the floor
below cost and card fees); the save carries the retail only when the card has it and refuses a retail not above
the price; the catalog reads it, and without its column reads the types as before; the product page's buy bar shows
the retail struck through and "Save 15%". Checked: a walk with real taps (items in and out, presets, Bundle off and
on; no page error), checkMock on a phone (`bundle-discount-phone.jpg`), 2,671 tests, typecheck, eslint, the
Android export, the web build. Not on the website: the push runs the migration, at his word.
