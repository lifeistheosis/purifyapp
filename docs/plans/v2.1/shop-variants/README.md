# The shop's variants: a product's choice on its page (drawn for his yes, 2026-12-16)

His word, 2026-12-15: "we will now add variants. variants is going to be a same product but different type. (i.e
colors, size, laminated etc)", with a picture of a shop's choice ("Color: Light Grey" over two pictures of a framed
icon); his yes to the plan's calls 1 to 3 the next day, "Yes to all three" (`../shop-variants.md`).

Drawn from the app's own product page on the native export by `mock.mjs` here, with the change then held in a patch
(applied for that one export, then taken back out). His answer: "love it puish it out" (2026-12-16), so the change is
built on the branch (`../shop-variants.md`, "Built"), and the patch is gone. The product is the shop's own two Christ flags, Greek and
Russian (one flag in two designs, sold today as two products), drawn as one product with two choices: their own
photos, price and rating, read from the main web at the shot. **The second size, 90 x 150 cm at $34.99, is a sample**
to show a size in words and a type with its own price: the shop sells 60 x 90 cm alone today.

Pictures: `img/1-phone.jpg` (the main type, Greek and 60 x 90 cm), `img/2-phone-chosen.jpg` (Russian and 90 x 150 cm
chosen), `img/3-computer.jpg` (Russian chosen on a computer: the gallery on its photo).

## Each choice, and why

- **The choice, as in his picture.** Under the title, each choice says its name and the type chosen ("Style: Greek"),
  then its values. Why: his picture, and one page for one thing: a product's types live on its page, never a page
  each. For the reader: the choice reads at a glance, and its name says what is picked without a tap.
- **Photos where each type has its own, words where not.** Style shows each flag's own photo; Size shows its sizes in
  words. Why: a colour or a design is seen, a size is read. The look: the photo tiles are drawn as the page's own
  thumbnails (64 px, rounded, the chosen one's edge in the ink); the words in the same rounded edges, 44 px tall, the
  chosen one filled a little.
- **A tap switches everything at once.** The photo, the price and the stock follow the type chosen; Add to cart and
  Buy now carry it. A mix that is not sold moves the other choice to one that is; a type sold out stays, quieter,
  and says so. For the reader: what is shown is what is bought.
- **The bar at the foot names the type (phone).** Under the price, "Greek · 60 x 90 cm", and a tap on it goes to the
  choice. Why: the shop's own pieces open on the EIKON story, so on a phone the choice sits below the first screen
  while the bar is always there; without it a buyer could buy the main type without knowing there was a choice.
  **The one place the type stands twice**, when the choice is on the screen too (as the player's bar, his named
  exception): his call.
- **On a computer, beside the price.** The choice stands in the purchase column, above the price and the buttons,
  and once on the screen (the phone's copy is not drawn there).
- **The price stands once**, in the bar or the purchase column, and follows the choice; the choice never repeats it.

## Checked

- `checkMock` on the five palettes and the two earned, on the choice and the bar (phone) and the purchase column
  (computer), at each shot: every rule passes (contrast, 44 px, glyph icons, palette tokens, no stripe, mirroring,
  no em dash, no rays, no sparkle).
- Typecheck and lint clean on the held change.

## What it costs

On a phone the bar is one short line taller on a product with types. Nothing changes on a product of one type.

## The editor's Types (pictures 4 and 5)

Drawn by `mock-editor.mjs` from the admin's own parts in its preview (`app/admin/types-preview`, made-up data).

- **Choices as words.** Each choice is a name and its values typed with commas ("Style": "Greek, Russian"). Why: the
  quickest way to say three choices, and the editor makes every mix a type by itself.
- **One card per type**, with its price (blank: the product's), availability, count, SKU and picture (one of the
  product's own photos, by number). The main type sells at the product's own price, and the 1.9 and 2.0 apps buy it.
- **What cannot be saved is said in one line under the types** ("Pick one main type."), and the save refuses it too.
- **The product's own availability and count step aside** for a product with types: "Each type has its own, under
  Types."
- **Checked**: every rule on a phone; on a computer every rule but 44 px, the admin's mouse-size controls there, its
  standard since the SSM board (as `docs/plans/v2.0/admin-calm.md`).
