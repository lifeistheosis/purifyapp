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

## The drawing (2026-12-18)

At his word ("Draw it"). Built as `components/admin/shop/BundlePhoto.tsx` (the layout `lib/shop/bundlePhoto.ts`,
tested), drawn on the bracelet's own cut-out photos (Silver and Black) in `app/admin/bundle-photo-preview` by
`bundle-photo/mock.mjs`: `bundle-photo/img/phone.jpg` and `bundle-photo/img/three-layouts.png`. checkMock: every rule.
Walked: the three layouts each painted, a photo of Silver swapped, Save answered. Found on the way and mended: set at
one height, the black bracelet (shot at another angle) came out half the silver's size; each piece is now given
the same visual size (its area) before the layout.

Why each choice:
- **One photo of each item, tapped to choose:** the first is chosen; another of the same item swaps in.
- **Backgrounds removed by the remover already on every photo:** nothing new to fetch; a cut-out is used as it is.
- **Three layouts, each shown at once on the clear square:** Side by side, Stacked, Overlapping; wide things
  (bracelets) read best stacked or overlapping, round or tall things side by side.
- **The same visual size for each item:** a bundle of two shows two, not one large and one small.
- **Save as the bundle's photo:** stored with the product's photos and given to the bundle type, first.

Next, at his yes: on each bundle type's card ("Make the bundle's photo"), saving to the shop's photos.

## Built (2026-12-18)

At his word ("Yes build it"), on the branch: "Make the bundle's photo" on a bundle type's card once it holds two
or more types, opening the maker with each held type's own photos (all the product's, where a type has none); the
remover is the admin's own (`cutAndStore`); Save stores the picture through `/api/admin/shop/media` and gives it to
the bundle, before its other photos; the editor keeps a photo the cards made as a row of its own (saved with the
product's Save). Checked: `bundlePhotoBuild.test.ts`, 2,275 shop, admin and UI tests, typecheck, eslint, the web
build, and a walk in the Types preview (the button on the bundle card alone; the maker with Greek and Russian and
their 3 photos; Close). Not walked here: a cut that fetches the remover's model (about 110 MB, his browser does
it once), and the upload, which needs his sign-in.

Live: on main alone as `f7dd8947` (2026-12-18), at his word ("Push it live"). Checked before: each file the same
as the branch's, 3,748 tests on main, the web build, the guard with apps-compat. Live: the website serves `f7dd8947`,
`/shop` 200, the photo upload 403 and the preview 404 to a signed-out caller. Not yet seen with his sign-in. The way
back: `a4721573`.

## Fix, 2026-12-18: feathering, smaller, steadier

His word: "incorporate clean feathering to removed backgrounded images. also the remove background and image stacking system is buggy and too big".

- Feathering: every cut-out's edge is eased over a few pixels (`featherAlpha` in `lib/shop/cutterMath.ts`), inside the edge only, so no halo of the old background. The background remover and the bundle maker both use it.
- Steadier: a photo's background is now removed in the browser and kept there until Save (it used to store every cut), each photo is cut once however often the layout is switched, and a progress note sits over the preview while it works. Save waits for it.
- Smaller: the preview is at most 320px wide.
- Not fixable here: a supplier photo with printed text (the "4cm" mark) keeps that text; pick another photo of that kind.

Picture: `bundle-photo/img/fix-2026-12-18.png`. Live 2026-12-18 at his word ("Push fix live"), main 6bb5e0e98.
