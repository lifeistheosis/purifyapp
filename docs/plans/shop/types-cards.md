# Types as cards, with their photos (drawing, 2026-12-17)

His word (2026-12-17), over the editor's Types: "One item, item 1, is one single name, right? Silver, which is a
variant. What sets it apart from the other, item, right? Whether it's the color, whether it's the shape, the size, it
should be apparent. And then I should be able to attach whatever photos is in the photo list to that specific type
... the design should be clean ... I don't like that there's, I pick add a choice and there's just choices and then
the values ... And then it just doesn't let me choose the photos to the type." Then: "Draw new Types".

Drawn from the admin's own parts (`components/admin/shop/TypeCards.tsx`, in `app/admin/type-cards-preview`, the
shop's two Christ flags as one), by `types-cards/mock.mjs`: `types-cards/img/phone.jpg`, 390 wide. checkMock: every
rule passes (contrast, 44px, palette, mirroring, stripes, sparkle, rays, em dashes...); the type names on the photos
are words on a picture, set on a dark band of their own.

## Why each choice

- **"What sets them apart", once, above the cards** (Color, Size, Shape, Material, Style): said once for the product,
  so every card reads the same way, and the product page says "Style: Greek / Russian". Replaces "Choice" and
  "Values, set apart by commas".
- **One card per type, its name first** ("Greek"), under the word the product chose ("Style"): one type, one name,
  as he described; no grid of every mix.
- **Photos inside the card:** the product's own photos as small tiles; a tap gives a photo to this type (a check in
  the corner and a bright edge), a tap again takes it back. A photo another type has is dimmed with that type's name
  on it, so it is clear at a glance which photos show what. The first photo given is the type's own picture.
  The line above says how many show it ("2 photos show Greek · tap to change").
- **Price, availability, quantity and SKU** in two columns, as today; the main type shows the product's price.
- **Main type, On sale, Remove** at the card's foot, 44px each; "Add a type" with the plus at the end.
- **No new column:** the choice is the product's one option, each name its value, and a photo given to a type
  carries `{choice: name}` in `shop_product_media.option_value` (live since 2026-12-17). Nothing changes for readers
  or the installed apps.

## What it leaves

Two choices at once (Style and Size, every mix a type) goes: one choice per product. No live product has types yet,
so nothing is lost. A product that needs both would name its types "Greek, large" and so on.

## His call

Yes to this drawing builds it into the editor (in place of today's Types), with the save message made exact.

## Built (2026-12-17)

At his yes ("Yes build it"): the editor shows `TypeCards` in place of `ProductTypes` (kept, with its preview, as
the record); the photo list carries no style picker (a photo is given inside its type's card, once on the screen);
the save message says exactly what is missing ("Pick \"What it is\", beside Section: Bracelet, Ring, ..."); the cards say
what cannot be saved (`cardsProblem`, `lib/shop/__tests__/cardsProblem.test.ts`). Checked: a walk with real taps in
the preview (a photo given, moved to another type, kept through a rename; a type added, named, removed; no page
error), checkMock on a phone, 2,280 shop and admin tests, typecheck, eslint, the web build. Not on the website.

## Live (2026-12-17)

At his word ("Push types live"): the six code files alone on main as `dccb96de` (the plan and drawing stay on the
branch). Checked: the files the same as the branch's, 810 shop and admin tests and the web build on main, the guard
with apps-compat; live: the website serves `dccb96de`, `/shop` 200, the admin and the cards preview 404 and the save
403 signed out; Supabase Preview success (no migration). Not yet seen with his sign-in. The way back: `48dffd51`.
