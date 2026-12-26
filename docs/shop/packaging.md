# EIKON packaging system

The owner's ask, 2026-12-15: audit the shop's catalog and build one standard, modular packaging system matched to each item's size, weight and fragility, from the data on file only. Nothing here is a measurement made up to fill a gap: where the data has none, the product is marked to measure, and the box sets the window it must fit.

**His yes, 2026-12-15: "Approve the sizes".** The six sizes below stand. Still open before any order: the measurements (section 3), EK-2's final height and the provisional products that wait on them, and the boxes' look, drawn in `packaging-look/` (the board is `packaging-look/index.html`, made by its `draw.mjs`) and waiting for his yes.

Read on 2026-12-15 from the live catalog (`/api/shop/catalog/products`: 9 published products), each product's page, its photos, and the code (`lib/print/label.ts` for the 4 × 6 in packing slip, `lib/shop/promotions.ts` and `lib/shop/sets.ts` for the mixed carts the shop sells). All sizes in inches.

## The data on file

| ID | Product | Archetype | On file |
|---|---|---|---|
| P1 | Cross pendant necklace | Small rigid (a cross) | Cross 2.76 × 1.61, chain 23.62, 37.2 g (the seller's size chart, photo 2) |
| P2 | Russian Christ flag | Textile | 23.62 × 35.43 flat (60 × 90 cm) |
| P3 | Virgin of Vladimir icon, carved frame | Flat rigid, fragile | Nothing |
| P4 | Eastern Orthodox ring (out of stock) | Small rigid (a cross) | 1.9 g |
| P5 | Greek Christ flag | Textile | 23.62 × 35.43 flat (60 × 90 cm) |
| P6 | Cross beanie | Apparel | Nothing |
| P7 | Byzantine three-beam wall cross | Flat rigid, fragile | 7.87 × 4.25, units not stated; read as inches (7.87 in is exactly 20 cm) |
| P8 | Prayer rope, cross and tassel | Textile (cord) | Nothing ("sized for the wrist or pocket") |
| P9 | Greek 33-knot prayer rope (out of stock) | Textile (cord) | Nothing |

Coverage: length and width for 4 of 9, thickness for 0 of 9, weight for 2 of 9. Scented or liquid goods: 0 of 9 (no incense, oil, candle or glass), so no barrier packaging is needed today. No books.

`shop_products` has no weight column and keeps `dimensions` as free text, so no code can read a size yet.

## 1. Master packaging list

Six sizes: three inner, three outer. EK-M and EK-L share one footprint, so one pad and one layout serve both.

| ID | Style | Interior L × W × H | Material | Covers | Why |
|---|---|---|---|---|---|
| EK-1 | Rigid two-piece box, lift-off lid | 3.50 × 2.50 × 1.00 | 2.0 mm greyboard (about 1200 gsm), 157 gsm art-paper wrap, matte | P1, P4, P8, P9 | The pendant's cross at the rigid rule; one box for every small piece |
| EK-2 | Rigid two-piece box, full-depth lid | 8.75 × 5.00 × 1.50 (H final once measured) | Same board; the full-depth lid doubles every wall | P7, P3 | The wall cross at the rigid rule; the double wall takes the crush |
| EK-3 | Frosted EVA zipper pouch | 9.25 × 5.00 flat; packed 1.00 thick at most; outside 9.75 × 5.50 at most | Frosted EVA, 6 mil (0.15 mm), press zip, seal edge 0.25 at most | P2, P5, P6 | The flag folded 4 × 5 at the textile rule, on the rigid box's footprint |
| EK-S | Mailer, roll-end tuck-front | 6.25 × 4.25 × 1.75 | E-flute, 32 ECT | 1 or 2 × EK-1 | Two EK-1 side by side, and the 4 × 6 slip flat |
| EK-M | Mailer, roll-end tuck-front | 10.00 × 5.75 × 2.50 | B-flute, 32 ECT | One EK-2 or EK-3; up to 3 × EK-1; EK-1 with EK-3 | The deepest single item, and the common pair |
| EK-L | Mailer, roll-end tuck-front | 10.00 × 5.75 × 5.25 | B-flute, 44 ECT | Carts with a rigid box and more; THE SET | THE SET with the wall cross is the deepest stack the shop sells (4.75) |

| ID | Consumable | Size | Material | Used by |
|---|---|---|---|---|
| C1 | Tissue | 20 × 30 sheet | Acid-free, 17 gsm | P2, P3, P5, P6, P7, P8, P9 |
| C2 | EVA insert, one die per product | Fills EK-1 or EK-2; cavity cut to the measured outline | High-density closed-cell EVA, black, 38 degree (Shore C) or firmer | P1 (pad, bail slot, chain behind), P4 (ring slot), P7 and P3 (cavity) |
| C3 | Height pad | 10.00 × 5.75 × 0.50 | Kraft honeycomb | EK-M, EK-L |
| C4 | Side fill | Loose | Crinkle-cut kraft | All outers |

Inner box outsides from the board spec (the supplier's drawing confirms): EK-1 3.90 × 2.90 × 1.25, EK-2 9.15 × 5.40 × 1.75. Every outer takes the 4 × 6 packing slip flat inside and a 4 × 6 label on its lid. Colour and the mark on the lid are drawn for the owner's yes before any order.

## 2. Product to packaging

Rules applied. Rigid and fragile (crosses, icons: P1, P3, P4, P7): +0.50 to +1.00 on L and W, +0.25 to +0.50 on H. Textile, apparel and cord (P2, P5, P6, P8, P9): +0.25 to +0.50. Every figure with data sits inside its window.

| ID | Primary wrap | Inner | Insert, fill | Outer alone | Clearance L / W / H | Warning |
|---|---|---|---|---|---|---|
| P1 | None | EK-1 | C2 pad | EK-S | 0.74 / 0.89 / measure | Cross and coiled chain must stack 0.75 at most |
| P2 | C1 at the grommet edge; fold 4 × 5 to 8.86 × 4.72 | EK-3 | None | EK-M | 0.39 / 0.28 / measure | Packed 1.00 at most |
| P3 | C1 over the face | EK-2, provisional | C2 cavity holding the finial | EK-M | Measure | No data. Fits at 7.75 to 8.25 × 4.00 to 4.50 × 1.25 at most. Smaller: a fitted cavity. Larger: EK-2 grows to the icon and the cross takes a fitted cavity |
| P4 | None | EK-1 | C2 ring slot | EK-S | Over 1.00 by design | The slot holds it |
| P5 | As P2 | EK-3 | None | EK-M | 0.39 / 0.28 / measure | Packed 1.00 at most |
| P6 | C1; fold to 8.75 to 9.00 × 4.50 to 4.75 | EK-3, provisional | None | EK-M | Measure | Packed 1.00 at most |
| P7 | C1 over the face | EK-2 | C2 cavity | EK-M | 0.88 / 0.75 / measure | Thickness 1.25 at most. If the units are cm it is 3.10 × 1.67, and EK-1 is 0.10 too tight on length |
| P8 | C1 nest; coil to 3.00 to 3.25 × 2.00 to 2.25 × 0.75 at most | EK-1, provisional | None | EK-S | Measure | The tassel lies straight; if it cannot, EK-3 in EK-M |
| P9 | As P8 | EK-1, provisional | None | EK-S | Measure | As P8 |

### Mixed carts

Stack heights: an EK-1 layer (up to 3 boxes) 1.25, each EK-2 1.75, each EK-3 1.00.

1. Outer: one or two EK-1 alone, EK-S. A stack up to 2.25, EK-M. Up to 5.00, EK-L. Over 5.00, two parcels by the same rule.
2. Bottom to top: EK-2 lid up, then the EK-1 layer, then EK-3 pouches, then the slip. A rigid box never rests on a pouch or on a jewel box.
3. Level each layer with C4 before the next goes on. Add C3 pads while more than 0.50 of height is left, so 0.25 or 0.50 remains. Shake it: nothing moves.
4. Board: 32 ECT for EK-S and EK-M; 44 ECT for EK-L, which carries two rigid boxes (single-wall ratings: 32 ECT to 40 lb gross, 44 ECT to 65 lb).
5. Scented goods, if ever added: their own barrier (heat-sealed foil pouch, gasketed tin, or amber glass with a sealed cap), in their own bag, never touching tissue, textile or paper.

| Cart | Stack | Outer | Pads | Left |
|---|---|---|---|---|
| THE SET with the pendant (P3, P8, P1) | 1.75 + 1.25 = 3.00 | EK-L | 4 | 0.25 |
| THE SET with the wall cross (P3, P8, P7) | 1.75 + 1.75 + 1.25 = 4.75 | EK-L | 0 | 0.50 |
| Flag and pendant | 1.25 + 1.00 = 2.25 | EK-M | 0 | 0.25 |
| Wall cross and flag | 1.75 + 1.00 = 2.75 | EK-L | 4 | 0.50 |
| Two flags | 2.00 | EK-M | 0 | 0.50 |

## 3. Bulk sourcing mix

By SKU count. Inner packs follow units sold; outers follow orders, counted as single-item orders. P4 and P9 are out of stock, so the orderable column is what sells now.

| ID | 9 published | 7 orderable | Per 100, orderable (rounded up) |
|---|---|---|---|
| EK-1 | 4 (44.4%) | 2 (28.6%) | 29 |
| EK-2 | 2 (22.2%) | 2 (28.6%) | 29 |
| EK-3 | 3 (33.3%) | 3 (42.9%) | 43 |
| EK-S | 4 (44.4%) | 2 (28.6%) | 29 |
| EK-M | 5 (55.6%) | 5 (71.4%) | 72 |
| EK-L | 0 | 0 | The supplier's minimum; then set by real SET and multi-buy orders |
| C1 | 7 of 9 SKUs | 6 of 7 | 86 sheets |
| C2 | 4 dies | 3 dies (P1, P3, P7) | 15 per die |
| C3 | | | 115 (1 per rigid single, 2 per pouch single) |
| C4 | | | As needed |

Before a bulk order:

1. Measure the list below. EK-2's height and every outer depth rest on thickness, which no product has.
2. One sample of each size. Pack every product and every cart in the table above, then drop each parcel from 30 in on its faces and corners (the ISTA 1A height for light parcels).
3. Check each supplier's minimum against this mix.

| ID | Measure |
|---|---|
| P1 | Cross thickness with the bail; coiled chain height |
| P2, P5 | Folded (4 × 5) thickness; weight |
| P3 | Length, width and thickness with the finial; weight |
| P4 | Ring width, height and band |
| P6 | Folded size and thickness; weight |
| P7 | Units; thickness; weight |
| P8, P9 | Laid-flat length with cross and tassel; knot thickness; weight |

## The system fix, for the owner's yes

Size and weight as numbers on each product, and the box IDs printed on the 4 × 6 packing slip, would let the label printer tell the packer which box to use for every order. That needs a migration, so it waits for the owner's yes.

## 4. Where to buy it (proposed 2026-12-15, for his yes)

His word: "this is good in theory but we need a cheap reliable distributer to get this", then "send links ensure its 100% accurate". Every link below was opened on 2026-12-15 and its facts read from the page itself, except Nashville Wraps, whose site turns automated checks away: its facts are from its own pages as a search engine holds them, to be confirmed with Nashville Wraps before ordering. Prices are the suppliers' own listed prices, not estimates.

| Item | Supplier and item | Comes in | Listed price | Checked |
|---|---|---|---|---|
| EK-S mailer | [Uline White Indestructo Mailer, 6 × 4 × 2 inside (S-419)](https://www.uline.com/Product/Detail/S-419/Indestructo-and-Literature-Mailers/6-x-4-x-2-White-Indestructo-Mailers) | Bundles of 100 | 0.81 each at 100, 0.72 at 300, 0.68 at 500, 0.61 at 1,000+ | Opened |
| EK-M mailer | [Uline, 10 × 6 × 3 inside (S-15098)](https://www.uline.com/Product/Detail/S-15098/Indestructo-and-Literature-Mailers/10-x-6-x-3-White-Indestructo-Mailers) | Bundles of 100 | 1.60, 1.45, 1.37, 1.26 at the same steps | Opened |
| EK-L mailer | [Uline, 10 × 6 × 6 inside (S-9855)](https://www.uline.com/Product/Detail/S-9855/Indestructo-and-Literature-Mailers/10-x-6-x-6-White-Indestructo-Mailers) | Bundles of 100 | 1.97, 1.83, 1.73, 1.62 at the same steps | Opened |
| EK-1, plain | [Uline Jewelry Box, 3-1/2 × 3-1/2 × 1, black matte, two-piece rigid chipboard, cotton fill (S-24026)](https://www.uline.com/Product/Detail/S-24026/Jewelry-Boxes-and-Displays/Jewelry-Boxes-3-1-2-x-3-1-2-x-1-Black-Matte) | Cases of 100 | 84 a case, 81 at 5, 78 at 10+ | Opened |
| EK-1, foil mark | [Nashville Wraps printed jewelry boxes](https://www.nashvillewraps.com/custom-print/boxes/jewelry): a 1-colour hot stamp on the lid, 100 boxes per colour on most sizes, logo up to 2 × 4, 4 to 5 weeks after the art is approved (8 to 10 on some sizes), 15 to 20% over or under run; stock foils only ([FAQ](https://nashvillewraps.com/printed-packaging/customprintfaq)); whether their [black 3-1/2 square](https://nashvillewraps.com/p/325/18bk) takes the stamp, to confirm | 100 | 95 plate fee, once, plus the boxes | Search copy |
| EK-2 | Custom, 8.75 × 5.00 × 1.50 inside, lift-off lid: [Packaging Vista](https://packagingvista.com/rigid-boxes) (100 minimum, no die, plate or setup fees, foil including pigment, 8 to 10 days, free US shipping), [Custom Box Printing](https://customboxprinting.com/custom-lid-off-boxes) (Cheshire, Connecticut; its page gives 50 for rigid lid-off boxes in one place and 100 in another; no setup or die-plate charges; gold, silver, copper or custom foil; 10 to 14 business days), [Rush Custom Boxes](https://www.rushcustomboxes.com/rigid-boxes/lift-off-lid-boxes) (50 minimum; gold or silver foil only; 8 to 10 business days with shipping) | 50 to 100 | Quote | Opened |
| C1 tissue | [Uline Tissue Paper Sheets, 20 × 30, white (S-7097W)](https://www.uline.com/Product/Detail/S-7097W/Gift-Grade-Tissue-Paper/Tissue-Paper-Sheets-20-x-30-White): pH neutral, nontarnishing, not acid-free | 480 sheets | 25 a bundle, 23 at 3+ | Opened |
| C1, archival | [Uline Acid-Free Tissue Paper Sheets, 20 × 30 (S-23030)](https://www.uline.com/Product/Detail/S-23030/Specialty-Paper/Acid-Free-Tissue-Paper-Sheets-20-x-30) | 100 sheets | 38 a bundle, 35 at 3+ | Opened |
| C4 fill | [Uline Crinkle Paper, 10 lb, white (S-7645)](https://www.uline.com/Product/Detail/S-7645/Retail-Cushioning/Crinkle-Paper-10-lb-White) | Carton | 47, 45 at 5, 42 at 10+ | Opened |
| The seal | [Vistaprint circle stickers](https://www.vistaprint.com/labels-stickers/circle-stickers), 1.5 × 1.5, white or clear plastic | From 10 on the order form (its FAQ says 25) | Quote | Opened |
| C2 foam | [Ponoko black EVA](https://www.ponoko.com/materials/black-eva-foam), 2, 3 or 6 mm, laser-cut from an uploaded .SVG, .DXF, .AI, .EPS or .STEP file | Any | Quote | Opened |

What checking changed:

- The mailer prices first given (0.76 and 1.51 at 100) were from an old copy of the pages; the pages say 0.81 and 1.60 at 100. Uline sells each size in bundles of 100, so 100 is the minimum.
- Tissue: the acid-free kind is 100 sheets a bundle; the white gift tissue, pH neutral and nontarnishing, is 480 sheets for less, and is the one to buy. Acid-free matters for years in storage, not for days in a box.
- The height pads are dropped: Uline lists its [6 × 9 pads](https://www.uline.com/Product/Detail/S-13339/Corrugated-Pads/6-x-9-150-lb-Corrugated-Pads) at 0.35 to 0.39 each, so the crinkle paper fills the height as well.
- White foil: Rush offers gold or silver only; Packaging Vista (pigment foil) and Custom Box Printing (custom foil colours) can do white.

Strength: Uline's [Indestructo mailers](https://www.uline.com/Product/Detail/S-10702/Indestructo-and-Literature-Mailers/10-x-6-x-4-White-Indestructo-Mailers) are B flute, 200 lb test, folded into triple-wall sides and a double-wall front and bottom, sold as crushproof. That covers the 32 ECT asked of EK-S and EK-M; EK-L's 44 ECT is checked in the drop test.

What the stock sizes change (the fit rules run again):

- EK-S becomes 6 × 4 × 2 inside and holds one jewel box. Two jewel boxes ride side by side in EK-M. The 4 × 6 slip lies flat with no margin, or folds once.
- EK-M becomes 10 × 6 × 3 and EK-L 10 × 6 × 6, so their stack budgets rise to 2.75 and 5.75. A rigid box with a jewel box (2.69) or with a flag (2.75), and THE SET with the pendant (2.69), now fit EK-M. EK-L is left for two rigid boxes in one order: THE SET with the wall cross (4.44).
- EK-1 becomes a stock 3-1/2 square. Uline gives the base's outside, so about 3.44 inside: the pendant keeps 0.68 on length; its width is over the rule by design and the foam pad, in place of the cotton, holds it; the cross with its coiled chain must stack about 0.72 at most (measure).
- EK-3 is set aside for now: no reliable US source makes a frosted pouch at this size in small numbers. Flags and the beanie go in tissue closed with the seal.
- EK-2 stays as approved: no stock box fits the wall cross by the rule.

Why not cheaper: factories in China go below these prices only at 500 to 1,000 and more, with four to eight weeks of lead time, variance from batch to batch, and import duties that have kept changing since 2025. Temu and AliExpress are not consistent from one batch to the next for anything a buyer sees. Look again when a run of 500 would be used within six months.

Before ordering: check each live price; one sample of each custom item (EK-2, the foil lid, the seal) before its run; the mark goes to the printers as a vector file, traced from `public/purify-cross-mark.png`.

### His choice (2026-12-15): "Temu plus Uline"

Temu for the pieces inside the box, Uline for the mailers and the paper, one custom maker for the wall cross's box. Every Temu link below was opened on 2026-12-15 and its page is live; Temu builds its pages in the browser, so their prices and sizes are read on the page before buying. Three Temu links given to him earlier the same day (round stickers, crinkle paper, a foam roll) were already discontinued when opened again, which is the risk named to him: a Temu listing can vanish between orders.

| Piece | Where | Check on arrival |
|---|---|---|
| EK-1, the jewel box | [Temu, 24 black boxes with a black sponge, listed 3.54 × 2.72 × 1.06](https://www.temu.com/24pcs-cardboard-sponge-inside-jewelry-set-boxes--rectangle-3-54x2-72x1-06inch-for-jewelry-packaging-display-storage-gift-boxes-small-business-supplies-g-601099533827027.html) | Inside size; the pendant keeps 0.5 to 1.0 on length; the stack under the lid |
| The seal | [Temu, custom round logo labels, matte, 1,000](https://www.temu.com/1000pcs-personalized-custom-round-logo-stickers-suitable-for-small-shops-matte-matte-labels-with--film-for-branding-wedding-decorations-gift-tags-business-packaging-black-white-minimalist-for-handmade-products-g-605931970594764.html); if its size or finish is wrong, Vistaprint's 1.5 round | Black with the white cross; matte, not holographic |
| C2 foam | [Temu, black EVA foam sheets](https://www.temu.com/high-density-eva-foam-sheets-black-white-sustainable-shock-absorbing-sponge-pads-for-diy-crafts-cosplay-props-and-office-supplies-g-601099678216707.html), cut by hand for EK-2 | Black, 6 mm or more |
| EK-S, EK-M mailers | Uline S-419 and S-15098, a bundle of 100 each | As listed (inside sizes) |
| EK-L mailer | Uline S-9855, only when two rigid boxes ship in one order | |
| C1 tissue | Uline S-7097W, 480 sheets | |
| C4 fill | Uline S-7645, white crinkle paper (no white paper crinkle was live on Temu) | |
| EK-2 | A quote and one sample from Packaging Vista or Custom Box Printing (both foil in white) | Fit of the wall cross; the drop test |

The new EK-1 fits the 6 × 4 × 2 mailer twice side by side (5.44 of 6 on length, 3.54 of 4 across), so two jewel boxes ride in EK-S again. The seal is printed from the mark as a file at print size, made before the order.

The seal's print files (his "Make the sticker file", 2026-12-15) are in `packaging-look/seal/`, made by its `make-seal.mjs`: a black circle 1.5 in across with the cross 0.70 in tall in white, as `eikon-seal.svg` and `eikon-seal.pdf` (1.625 in square, black to every edge round the cut) and as 2,000 px images (`eikon-seal-round.png` for an upload that wants the circle, `eikon-seal-square.png` black to the edges). The cross is `purify-cross-mark.svg`, traced from `public/purify-cross-mark.png` and matching it at IoU 0.991; it is also the vector for a foil plate later.
