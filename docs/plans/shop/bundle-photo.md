# A bundle's photo, made from its items' photos (plan, 2026-12-18)

His word (2026-12-18): "In the scenario that we make a bundle, but unfortunately, there's only one photo for the other,
and there isn't photos of both the items together, we should incorporate a system in which we can remove the
background for both items and stack them next to each other or on top of each other, so it shows it as a bundle with
the two products together." Plan first; drawn for his yes; built at his yes.

## What is there to build on

- The admin's background remover (`lib/shop/cutter.ts`): runs in his own browser, the first time fetches its model
  once (about 110 MB, then cached), each photo after in about ten seconds; it already sits on every photo as "Cut out".
- The shop's photo storage (`/api/admin/shop/media`), where a cut-out is saved today.
- A bundle type knows what it holds (the Bundle of buttons on its card, `components/admin/shop/TypeCards.tsx`) and a
  photo can be given to a type (`shop_product_media.option_value`).

## The plan

1. **"Make the bundle's photo"** on a bundle type's card, once it holds two or more types.
2. It takes one photo of each held type (its first; a tap on another of that type's photos swaps it).
3. Each photo's background is removed (the same remover; a photo already cut out is used as it is).
4. The pieces are set together on a clear square, 1000 by 1000 like every cover, in one of three layouts, tapped to
   choose, each shown at once:
   - **Side by side**: each the same height, a small gap.
   - **Stacked**: one above the other.
   - **Overlapping**: the second a little in front and to the side, as items laid together on a table.
5. **Save** stores the picture as a new photo of the product and gives it to the bundle type, first of its photos, so
   the bundle shows it on the product page; Undo takes it away.

## What it needs

No database change and nothing for readers or the apps until a photo is saved (then it is one more product photo, as
any other). Admin only. A medium change, easy to medium: the remover and the storage exist; new is the composing
on a canvas in the browser and the card's button.

## Its limits, named

- The remover works best on a product on a plain ground; a busy photo can lose an edge, so the result is shown before
  saving and he chooses to keep it or not.
- The picture shows the items as they are in their own photos: one photo lit differently from the other stays so.

## His call

Yes to draw it (the drawing on the bracelet's own Silver and Black photos), then the build at his yes.
