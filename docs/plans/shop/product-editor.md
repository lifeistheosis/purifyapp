# The product editor, calm (drawn 2026-12-18, waiting for his yes)

His word, 2026-12-18, on the Christ Flag's editor and the size chart open in it: "clean up the design when inputting ... data about the listing. The overall design just looks messy. There's massive gaps and there's unoptimization ... make sure the UI and UX experience is high quality and everything's just kept together ... Full permission to revamp the design."

## What it is
The admin's product sheet, Edit, redrawn on the admin's calm rules (`docs/plans/v2.0/admin-calm.md`), the ones Release notes is built on. The same fields, saved the same way; only how they are set out, labelled and reached changes.

## Why each choice
- **Two columns on a computer.** On the left what a reader sees (the listing's words, its photos, its types, its details, its linked pages); on the right what sets it out (status, price, section, stock, sourcing). The old form was one grid of equal halves, so a short figure took half the sheet and Dispatch sat beside Availability; now nothing stretches, and the sheet is 34% shorter (4,079 to 2,704 px).
- **On a phone, one column in the order a listing is made:** words, photos, price, status, section, stock, types, details, linked pages, sourcing. The price is the third thing, not the fifteenth.
- **Every field a line, not a box.** The calm rule 5. Boxes stacked forty deep were most of the clutter; a line under the words reads as a form without drawing a frame round each answer. A tapped field darkens its line, never rings (his rule of 2026-11-10).
- **Each section one short heading, labels short nouns, the unit beside the figure.** The text standard (rule 10): "Ships in 14 to 28 days" in place of "Dispatch min (days)" and "Dispatch max (days)"; "$ 55.99" in place of a price label and a box; "Made in", "Maker", "Production" in place of "Country of origin", "Maker (public attribution)", "Production method".
- **Save comes up only when something changed, and Discard undoes it in place.** Rule 7. A sheet opened to look at has no bar; one change brings it up from the foot with the price beside it and "Not saved yet". Discard puts the form back as it opened, without closing. A new listing keeps its bar from the start (nothing of it is saved yet), with its draft time, as before.
- **The size chart opens in the editor's place, with Back to the listing,** two panes on a computer: the chart as it will be saved on the left, kept in view while the sizes are typed beside it; on a phone the chart, then the sizes. Width, height and weight on one line with their units; Around as its small choice. Saved, it goes back to the listing with the chart in the photo it replaces and Save up. Rule 3, one thing open at a time.
- **A type is a compact card:** its name, price and availability on one line, its photos under them, then its count, SKU and what can be done to it as quiet words (Main type, On sale, Bundle, Remove). Three types take about half the height they did.
- **The picked photo's tools as quiet words,** with its alt text labelled on its own line under them (it read as stray words beside four buttons), and Size chart as the Photos heading's action.
- **The web address once:** a field of the listing, "/shop/" beside it; the sheet's header no longer repeats it under the title (each thing once on a screen).
- **The supplier's cost in dollars, as the price beside it** (it was asked in cents), kept in cents; its profit, ROI and margin as one line of facts.
- **Sourcing as a plain section, "Only you see this":** the red-tinted box was a warning colour on a page with nothing wrong.
- **Two faults found and fixed on the way:** a new line in Linked pages vanished as it was made (a second page could not be added at the end), and the size chart's Material showed "Stainless steel" on a flag as its hint.

## Checks
- checkMock on the real sheet in its preview (`app/admin/product-editor-preview`, the Hodegetria & Pantocrator Icon's public listing, saves answered in the browser): every rule on a phone at 390, the editor and the size chart open in it; every rule but `target` on a computer at 1280 (the admin's mouse-sized controls, its standard since the SSM board), on the dark theme and the light. `node docs/plans/shop/product-editor/mock.mjs after`.
- A walk with real touch on a phone and a mouse on a computer, 36 checks, three runs in a row all passing (`walk.mjs`): no Save before a change, Save on a change, Discard in place, the price's note, a new line kept in Linked pages, cost driving the profit line, Ships in, Status opened and changed, a picked photo moved, a type's On sale off and on, Representative photos, the size chart opened in place, saved into the third photo's place and back, Back to the listing, the video taken off, no sideways scroll, Save with no error, no page errors. The harness's instant `fill` on a number field drops the next text box's keys in Chromium's touch emulation (a person cannot do it; typed key by key it never does), so the walk types the price as a person does (`walk-variants.mjs` shows the four cases).
- `lib/shop/__tests__/productEditorCalm.test.ts`, 8 tests, every one failing on the old editor: every field still bound, lines and sections in a listing's order, Save only on a change and Discard in place, cost in dollars, Linked pages keeping a new line, the size chart in place and back, the web address once, the compact type card. The shop, admin and UI suites (3,779 tests), typecheck and lint pass.
- Pictures: `product-editor/img/before-*.jpg` (the editor as it is) and `after-*.jpg` (computer, phone, the size chart open, the light theme).

## Not walked
The sheet inside the signed-in admin: no admin session on a dev machine. The preview draws the admin's own ProductSheet, so the first open in the admin is the real check.

## At his yes
Push to the website: `components/admin/tabs/ShopTab.tsx`, `components/admin/shop/{editorParts,TypeCards,SizeChart,SizeChartPreview,TypesPreview,TypeCardsPreview,ProductEditorPreview}.tsx`, `components/admin/ProductMediaManager.tsx`, `components/admin/Select.tsx` (its "line" look), `app/admin/admin-theme.css`, `app/admin/product-editor-preview/page.tsx` and the tests. The admin alone: no reader's page, no app build and no route changes.

## His notes on the drawing, folded in (2026-12-18, relayed by the overseer)
"1) a new design for the photos and video part; it floats (the video tile with "Video" and "Remove the video" loose beside it, the Representative photos line), and nothing in the sheet should float. 2) Dimensions entered as fields with units, not typed as text. 3) Presets for production, material and dimensions; the maker can stay typed."
- **The video is one more square among the photos,** the same size, a play mark and "Video" on its band; picked, its tools (Watch, Remove the video) stand where a photo's would (`ProductMediaManager`, `video`). Nothing stands beside the grid.
- **Representative photos is a line of the section,** as its fields are: the box and the words at the start, "not the exact piece" quiet at the end.
- **Dimensions as fields:** width × height × depth, cm or in, the common sizes for the kind of piece one tap away (`DimsField`). No column is new: the fields are written into the listing's one line in a house form, "12.4 × 9.4 cm (4.9 × 3.7 in)", which the store builds already read; a line already there is read back into the fields when it holds a size, and shown as it is ("Now: ...") when it does not (a weight typed there).
- **Presets** for materials, production and sizes by the kind of piece (`lib/shop/presets.ts`: icons, textiles and flags, metal, ropes); the maker and where it is made stay typed.
- Checks again: checkMock on both sizes (every rule on a phone, every rule but `target` on a computer), the walk 44 of 44 twice (the video picked, watched and removed; a size preset; the unit switched; a material preset), `presets.test.ts` (4) and two more in `productEditorCalm.test.ts`.
- Pictures: `product-editor/img/revised-photos.jpg`, `revised-details.jpg`.

## Live (2026-12-19)

At his yes ("Yes, all five"), with the shop's round: `4aa78b589` (the calm editor and his notes; its field parts,
`components/admin/shop/editorParts.tsx`, had reached main with the EIKON Box costs, `e5a4e4432`). The checks are in
`round-7.md`, "Live". Link: https://purifyapp.net/admin#tab=shop (open a product).
