# "What it is": the specific thing, under its section (plan, 2026-12-17)

His word (2026-12-17, in the product editor, with a picture of "What it is" offering only "Jewelry" for a bracelet):
"you can't put the specific on what it is. So this section should be the category, which is jewelry. And the what it
is should be the specific. In this scenario, it's bracelet." Plan only; nothing built until his yes.

## Why it is not one line

- "What it is" is `shop_products.classification`, held by a database rule to 16 broad values (`jewelry`, `apparel`,
  `flag`...), most of which repeat the Section (`jewelry` under Jewelry). A new value needs a migration.
- The product page shows it to readers by a translation key (`shop.classification.<value>`,
  `components/shop/ProductDetailClient.tsx`), and a missing key prints the key itself (`lib/i18n/index.ts`). The store
  apps in readers' hands carry their own keys: a product saved as `bracelet` would read
  "shop.classification.bracelet" on its page in every installed app until the next store build. That breaks the
  apps rule (CLAUDE.md, "ensure it doesnt interfere with already existing mobile builds").

## The plan

1. **A new column, `shop_products.kind`** (text, may be empty): the specific thing. Migration, one line, runs twice
   safely: `alter table public.shop_products add column if not exists kind text;` His yes to the SQL first.
2. **The admin's "What it is"** lists the kinds of the chosen Section, so Jewelry offers Bracelet, Ring, Necklace,
   Pendant, Earrings. Choosing one also sets the old classification for it (Bracelet sets `jewelry`), so the
   installed apps keep reading a value they know and show "Jewelry" as today.
3. **The website's product page** shows the kind ("Bracelet") where it has one, and the classification where not.
4. **The catalog** answers `kind` as a new field. An added field is ignored by the installed apps (they read
   answers without strict checks), so nothing they read changes. The next store build shows the kind too.
5. **The first kinds**, by Section (his to change): Jewelry: Bracelet, Ring, Necklace, Pendant, Earrings. Apparel:
   Hat, Beanie, Shirt, Hoodie, Patch. Flags: Flag, Banner. Crosses: Wall cross, Hand cross, Standing cross, Neck
   cross. Prayer ropes: Prayer rope, Prayer beads. The icon sections keep today's list (printed, laminated, wooden...),
   which already names the specific thing.

Size: a small change, easy. Risk: safe for the installed apps (they keep their known value); the one step that touches
production's database is the migration, at his yes.

Until it is built, the bracelet can be saved with "What it is" = Jewelry, and given Bracelet when this lands.

## Built (2026-12-17)

At his word ("Build what it is"), on the branch: `lib/shop/kinds.ts` (the kinds, each with its section and the
classification it files under), `shop_products.kind` (`supabase/migrations/20261217194727_shop_product_kind.sql`),
the editor's "What it is" listing a section's kinds (and a save in such a section needing one), the save route
setting the classification from the kind and refusing a kind from another section, the product page showing the
kind (`whatItIsKey`), the English labels. Checked: 6 new tests, 2,659 in shop, i18n, security, admin and components,
typecheck, eslint, the Android export, the web build. Not on the website: the push to main runs the migration on
production, at his yes.

Found on the way: several live products carry a wrong "What it is" (the ring "Standard Reproduction", the wall
cross "Wooden Icon", the beanie "Woven Textile", the Russian flag "Standard Reproduction"); each is set right by
picking its kind once this is live.

## Live (2026-12-17)

At his word ("Push what it is live"): on main alone as `48dffd51` (the plan stays on the branch). The migration ran
on production (Supabase Preview: success; `shop_products.kind` answers). Checked live: `/shop` and a product page
200, the catalog carries `kind` on all 9 products, the admin save refuses a signed-out caller (403), apps-compat
passed. Not yet seen with his sign-in. The way back: `7ea66727` (code; the column only adds).
