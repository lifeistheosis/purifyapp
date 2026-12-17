# The shop's variants: one product, several types

His word, 2026-12-15: "we will now add variants. variants is going to be a same product but different type. (i.e
colors, size, laminated etc)", with a picture of a choice as a shop shows it: "Color: Light Grey" over two pictures of
the same framed icon, each type shown by its own picture.

Nothing here is built. This page is the plan, his calls, and the order of the work after his yes.

## What it is

A product keeps one page, one link and one set of reviews. Its types (a "variant" each) are the ways it comes: a
colour, a size, laminated or not. Each type can have its own price, stock, picture and SKU. The buyer picks the type
on the product's page, and the cart, checkout, order, emails and packing slip carry it, so the right one is charged
and shipped.

## The shop as it is (mapped 2026-12-15)

- **A product is one of everything.** `shop_products` holds one `price_cents`, one stock (`inventory_status`,
  `quantity_available`, null meaning not counted) and one set of photos (`shop_product_media`)
  (`supabase/migrations/20260704000000_shop_phase1.sql`). Its `classification` is its kind (`printed_mounted`,
  `laminated`, `wooden`, ...), which sets read for their roles (`lib/shop/sets.ts`). Nothing anywhere knows a type.
- **The cart** is lines in the browser keyed by the product's slug alone (`lib/shop/cart.ts`), and the server's copy
  for reminders is the same (`shop_carts`, `lib/shop/cartSync.ts`).
- **Checkout** takes `{productSlug, quantity}` per line (`lib/security/schemas.ts`); the server reads each product again
  and prices it itself (`lib/shop/checkout.ts`); each order line copies the title, the unit price and the quantity
  (`shop_order_items`).
- **When it is paid** the webhook checks the money and the totals (F-01, F-03), and `shop_apply_paid_inventory` lowers
  each product's stock, sold out at zero (`lib/shop/webhookSettlement.ts`).
- **Where products are made:** the admin's product editor (`components/admin/tabs/ShopTab.tsx`, `ProductEditor`,
  through `app/api/admin/shop/products`), and the sellers' own form (`components/shop/seller/ListingForm.tsx`).
- **The apps in readers' hands** (1.9 and 2.0, `data/release/live-apps.json`) run the same cart and checkout code as
  today: they send a slug and a quantity, keep slug-keyed carts, and show no choice. Fields added to an answer are
  ignored by them; a field renamed or removed breaks them (CLAUDE.md, "The website runs 2.0 in silence").

## The plan, recommended

### The data: one migration, its SQL to him before anything runs

- **`shop_product_variants`**: its product, its place in the list, its choices (`{"Color": "Light Grey"}`), its name
  as shown ("Light Grey", "8 x 10 in · Laminated"), its price (none means the product's), its stock (as products
  have it), its SKU, its picture (one of the product's own photos), which one is the main type, on or off. Read by
  anyone where its product is public; written by the server's service role alone, as products are.
- **`shop_products.options`**: the choices in their order with their values (Color: Light Grey, Dark Brown).
- **`shop_order_items`**: the type sold (`variant_id`, kept if the type is deleted later as a null) and its name
  copied at the sale (`variant_label`), as the title is.
- **`shop_apply_paid_inventory`**: a line with a type lowers that type's stock (sold out at zero); the product is
  sold out only when all its types are. Lines with no type do what they do now.
- Written to run twice, named by the folder's rule, and nothing reaches production until main moves at his word.

### The money path, each step with its test

- Checkout takes an optional type per line. **The server prices the type itself**, never the buyer's page: a type
  that is not the product's, or is off, is refused; a sold-out type is refused as a sold-out product is.
- A product with types bought with no type named (the 1.9 and 2.0 apps) **buys its main type**, at the product's own
  price, which is always the main type's. So what those apps show is what they charge.
- The Stripe line reads "Title · Light Grey" with the type's picture; the webhook's totals check is unchanged.
- Tests: priced from the type; a wrong or switched-off type refused; the old request buys the main type at the price
  it showed; stock lowered on the type sold and on no other; the paid totals still match.

### The pages

- **The product page**, as in his picture: under the title, each choice with its chosen value ("Color: Light Grey"),
  then the types: their pictures where each has its own, else their words (sizes, laminated or not). A choice
  switches the picture, the price and the stock shown; Add to cart and Buy now carry it; the page's link keeps it, so
  a shared link opens that type. The price stands once, where it stands now (each thing once on a screen).
- **The type after the title** wherever a sold line is shown: the cart, the order page, the confirmation email, the
  seller's order and, above all, the packing slip, so the right one is packed.
- **The shop's cards**: a product with types shows its main type's price and has no quick add: its type is chosen
  on its page. ("From $X" where types cost different amounts waits: its words in the app's 21 languages first.)
- **The admin's product editor**: a Types section: the choices and their values, then one row per type with its
  price, stock, SKU, picture, on or off, and which is the main one.

### Not in the first step (each later at his word)

- The sellers' own form (the admin first).
- "Tell me when it's back" for one type (it stays per product: it fires when the product as a whole is back).
- Importing a listing's types (the import takes the first type, as now).
- Deals and sets priced per type: a type's line counts as its product for sets and deals, at the type's own price,
  and a test proves no deal prices a type wrong.

### The apps

The 1.9 and 2.0 apps keep working as they are: they show a product with types at its main type's picture and price,
and buy the main type. The choice reaches the apps with their next store build.

## Size, difficulty, risk

A major change; hard in places (the money path and the migration). Some risk, and its reason: a mistake there could
charge or ship the wrong type. It is held by a test on every money step, by his yes on the SQL, and by the main web
moving only at his word (the migration runs in production when main moves).

## His calls

His answer to 1 to 3, 2026-12-16: "Yes to all three".

1. **Several choices together, up to three** (say Size and Laminated on one print), each mix its own type with its
   own price, stock and picture. His yes.
2. **The 1.9 and 2.0 apps buy the main type** until their next update. His yes.
3. **The admin first, the sellers' form later.** His yes.
4. **The first product to get types** (the framed icon in his picture?), so the drawings show a real one. Not yet
   answered: the first drawing uses one of the shop's own products.

## Built (2026-12-16, his word: "love it puish it out")

His yes to the SQL and the push the same day ("Settings and variants"): the change went to main alone as `abe57df44`
(code, migration and tests; these docs stay on the branch), past the push guard (typecheck, eslint, the related unit
tests, and `apps-compat`: the 1.9 and 2.0 store builds still served). The migration ran on production with it (the
Supabase Preview check: success, 21:19 UTC), and the live database answers for `shop_product_variants`,
`shop_products.options` and `shop_order_items.variant_id`. Render's first build failed (it could not fetch Google
Fonts at build time; his log), though the same commit builds clean here; his redeploy put it live at 22:28:49 UTC.
Checked live: the catalog gives `options` on every product (none has types yet), a product's API and page answer
200, and the Types preview is a 404 to a visitor.

What was built:

- **The SQL**: `supabase/migrations/20261216194124_shop_variants.sql` (written to run twice; nothing dropped or
  rewritten, no row changed).
- **The money path**: the catalog gives each product with choices its types, read apart so a missing table or a
  failed read never breaks the shop (`lib/shop/catalog.ts`); checkout prices the type from the database, buys the
  main type where a line names none, refuses a wrong type, a sold-out one or a product whose types could not be read,
  and saves the type in each sold line's title so the email, the order pages, the packing slip and the label say it
  (`lib/shop/checkout.ts`); stock is lowered per type when an order is paid (the SQL's function).
- **The pages**: the product page's choice as drawn (`components/shop/VariantPicker.tsx`, the bar's name in
  `components/shop/BuyBar.tsx`); the cart keeps each type its own line (`lib/shop/cart.ts`); sets and add-ons put the
  main type in the cart by name (`cartLineOf`, `lib/shop/variants.ts`).
- **The admin**: the product editor's Types section (`components/admin/shop/ProductTypes.tsx`, its rules in
  `lib/shop/typeEditor.ts`, the save in `app/api/admin/shop/products/route.ts`); drawn in `shop-variants/` (pictures
  4 and 5) from its preview, `app/admin/types-preview`.
- **Tests**: `lib/shop/__tests__/variantsCheckout.test.ts` (8), `variants.test.ts` (6), `typeEditor.test.ts` (5),
  `catalogTypes.test.ts` (3), `cartTypes.test.ts` (2), `adminTypesSave.test.ts` (4); the buyer's walk on the export,
  `shop-variants/walk.mjs`.

## The order, after his yes

1. Drawn for his yes, phone first, from the app's own components and passing `checkMock`: the product page's choice
   (**drawn 2026-12-16**: `shop-variants/README.md`, its pictures and reasons), and the editor's Types section
   (**drawn 2026-12-16**, pictures 4 and 5). **Done.**
2. The migration's SQL, for his yes. **Done** (his yes, 2026-12-16; run on production with `abe57df44`).
3. Built with its tests: the server and the money path first, then the pages. **Done.**
4. Walked on the website build; the main web at his word (**live 2026-12-16**, 22:28 UTC); the apps in their next
   batch.

## Photos per style (proposed 2026-12-17; his yes the same day: "Yes, build it")

His word, 2026-12-17, with a picture of the editor's Photos section holding a black and a silver bracelet: "allow me to
assign certain photo to a certain style (if there are multiple styles enabled)". Today each type has one picture and
the product page's gallery moves to it, but every photo of every style stays in the gallery: choose Black and the
silver ones are still there to swipe to.

What it would do:

- **The editor's Photos section**, only on a product with types: under each photo, one small choice, named after the
  product's own choice ("Style"): "All" (where every photo starts) or one of its values ("Black", "Silver"). On a
  product with two choices (Style and Size), the values of each, by name ("Style: Black", "Size: 60 x 90 cm").
- **The product page**: choosing a type shows the photos given to its values, then the photos for "All", in his
  order, the type's own picture first. A product with no photo given to a style shows every photo, as now.
- **A type with no picture of its own** takes the first photo given to its style.
- **The apps in readers' hands** (1.9 and 2.0) show every photo, as now: the new field is one they do not read.

The SQL, for his yes (one column, written to run twice, nothing dropped, no row changed):

```sql
alter table public.shop_product_media
  add column if not exists option_value jsonb;
-- {"Style": "Silver"}: the photo shows only for the types with that value. Null: for every type.
```

The size: a medium change, and an easy one: the column, the editor's choice under each photo, the product page's
gallery, the catalog's read and their tests, drawn from the real editor in its preview for his yes before it goes
live. The risk is small: checkout, prices and stock do not read photos; the gallery is the one buyer-facing part
that changes, and it falls back to every photo when nothing is given to a style.

### Built (2026-12-17), drawn for his yes, live the same day at his word ("Put it live", main `23dbd56e`)

- The column: `supabase/migrations/20261217175238_shop_media_option_value.sql`, the SQL above, written to run twice.
  It reaches production with main, at his word, as every migration does.
- The catalog reads the styles apart from the photos (`lib/shop/catalog.ts`, `withPhotoStyles`), so a read that fails
  keeps the product, its types and its photos; the product page takes its set from `photosFor`
  (`lib/shop/variants.ts`), and a type with no picture of its own takes the first photo given to its style.
- The editor: the style under each photo, and one Style list for the photo picked (two changes from the words above,
  each with its reason in `shop-variants/README.md`, "Photos per style"). The save keeps only a style the product
  still has.
- Tests: `lib/shop/__tests__/photoStyles.test.ts`, and the save's and the catalog's own.
- The drawings: `shop-variants/img/6` to `10`, their reasons and checks in `shop-variants/README.md`.

