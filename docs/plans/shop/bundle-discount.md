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
