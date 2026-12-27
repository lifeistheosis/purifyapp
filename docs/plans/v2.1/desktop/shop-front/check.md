# The checker's word: the shop's three mends after round 1

Written December 27, 2026, by the checker of round 1, who built none of it and mended nothing.

| | The word | For what |
|---|---|---|
| `after-check.patch` | **Yes**, as it stands | As pushed in `46abbf933`, laid into round 2: tree `b3271e02b7`. In the round's newer tree `c1695601d0` every file of it is the same, and the stylesheet differs only in the first week's card |

**To show Ven before the round goes up:** `img/after-check-piece.jpg`. His yes to the plan says that a piece's own page turns flat with the rest, and that nothing else on it changes. Now its black ground is gone too, and on Light the top of the page is light where it was black. It is better so, and it is a look he has not been shown.

## How I looked

Round 2 built whole and served beside the site before it, on a database of my own with made-up pieces. The front with 13, 17, 30, 40 and 61 pieces for sale, a kind sold out, a kind half sold out, one kind alone, one piece alone, no icon at all. The pages of the darkest piece, the lightest, and one with four facts and three close pictures.

## Point by point

| Looked at | What I did | What I saw |
|---|---|---|
| Every piece has a way to it | Each shop above, the front read piece by piece | Up to sixty pieces none is lost: it stands there, or its kind says "See all". No piece stands twice, none that is sold out |
| The pieces that stood nowhere before | Heart, saved count, cart, own page, Back; phone and computer | All right, and nothing in the console |
| Today's shop | Both sites beside each other at 390, 820 and 1440, in Arabic, signed in | The front is the same, to the word and the pixel |
| **`--ruler` says FAIL on the larger shops** | By hand on eight widths, English and Arabic: each plate's edges, the columns, the words over it | **It is the ruler's own, as the builder holds.** Plates are level, 16 or 24 from the tray's edge and 12 or 24 apart, each on a column of the page, and no word lies on one. The tray is not in the patch |
| The plate under a piece's story | Eighteen widths, English and Arabic; before and after in frames | It stands where the black stood. No seam, no pool of light, no empty screen |
| Words and shapes | `checkMock` with pixels, all 22 palettes and looks: the black rope, the silver ring, a phone, a computer, Arabic | 0 failures. The ring on Light is as weak as was told |
| The picture's way | From the card into the page, two pieces, phone and computer, Dark and Light | 8 of 8 travel. With less motion everything stands still |
| Words that rise as one scrolls | Four pieces at twelve sizes, the first screen at rest | None stands half drawn in the open. On two sizes one begins behind the bar with the price, unseen |
| The code | Types, lint, the whole unit suite (19,266 passed), the website's build | All pass. On the code before it, 8 of the new test's 9 fail, as they should |

## These can follow

None is a reason to hold it.

1. **Past sixty pieces some would be lost again** (`components/shop/ShopHomeClient.tsx`, `CATALOGUE = { limit: 60 }`): one read brings the newest sixty, and a kind that is not whole in them can miss its "See all". Far ahead, but to be mended before the shop has sixty pieces.
2. "See all" beside a kind made of several categories (Icons, Prayer Ropes, Accessories) opens the whole shop, not that kind. It is round 1's rule and does no harm with few pieces.
3. Between about 1100 and 1115 wide the plate's round corners touch the window's sides.
4. Older, and not of this patch: "Verified buyer" under a review is too weak on eight of the light looks, 3.75 to 4.46 to 1 (`components/shop/VerifiedBuyerBadge.tsx:11`); a blurred poster still lies behind a piece's video (`components/shop/ProductVideo.tsx:124`).

## Not checked

A real phone; Safari and Firefox (Chromium alone); the apps' own export of round 2; a real order; the live database.
