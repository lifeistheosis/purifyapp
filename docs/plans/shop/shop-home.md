# The shop's home, optimized (drawing, 2026-12-18)

His word (2026-12-18): "the design overall is clean, but it could definitely be better ... let's go through different
designs for like the first card ... New in is also good ... The nativity of the flesh of our Lord God, also good. Um,
I'd say make that bigger though ... instead of recently viewed ... do categories ... flags ... accessories ... it should
be organized ... Do you think the UI is a little too big on the shop ... the buttons compared to the free shipping like
text compared to the Hodegetria and Pantocrator icon photo in the card of the nativity ... feels unoptimized."

Drawn from the shop's own code on the branch (rendered locally at 390 wide, the live catalogue): `shop-home/before.png`
(the live page), `shop-home/whole-page-A.png`, `shop-home/first-card-A-vs-B.png`, `shop-home/feast-and-shelves.png`.
checkMock on the whole page: every rule.

## His question: is the shop's UI too big?

Partly, yes, and unevenly, which is what he felt. The product cards were the largest thing on the page (a tall 4:5
photo, a 44px heart and a 44px cart circle drawn at full size, four lines of words), so a phone showed two products a
screen, while the Nativity card showed its icon at 64px and the trust line was small type. The sizes did not follow
what each part is for.

## What changed, and why

- **Product cards, compact:** a square photo in place of the tall one; the heart and the cart drawn at 36px but still
  44px to a finger (`hit-44`); the title 14px; less space between lines. A phone now shows about half a card more a
  screen, and the photo stays the largest thing in the card.
- **The Nativity card, bigger where it matters:** the feast's icon large (a photo the card's width, or two side by
  side), its title a size down so the picture leads.
- **Shop by kind in place of Recently viewed and The collection:** one shelf for each kind, a row to swipe: Icons,
  Crosses, Prayer ropes and the prayer corner, Accessories (jewelry and hats), Flags, For the home, Books, Sets and
  gifts (`lib/shop/shelves.ts`). Each shelf has its count and See all. The filter buttons go: the shelves are the
  organization. Saved moves to the head of Shop by kind.
- **The first card, two designs (his pick):**
  - **A, side by side, tightened:** the words beside the icon as now, the title and button a size down.
  - **B, the icon large above the words:** the icon the card's width, the words and the button under it.

## Found on the way (his to fix, in the admin)

- The beanie is filed under Crosses and the ring under Sets: re-pick each's Section (Apparel, Jewelry) and they move to
  Accessories.
- The shelves show each piece once: what the first card and New in show is left out of them (his rule, each thing once
  on a screen). So with today's 11 pieces some shelves are short; they fill as the catalogue grows.

## His calls

1. A or B for the first card.
2. Yes to put it live (no database change; the apps' shop is the same page, so the store builds take it with their
   next update).

## His pick and live (2026-12-18)

His word: "B and push live". The first card is B (`look="photo"`; the drawing's switch gone). Two tests read the
code's shape and were kept to what they hold: the first card's props on one line (its place held while it waits),
the Nativity tile's class (the shop's vitrine; its new shadow, a fixed colour, taken out). Checked: the full suite
(17,704; the known Android-sync failure alone), the Android export, typecheck, eslint.

Live: on main alone as `a4721573` (2026-12-18). Checked before: 2,519 tests on main, the web build, the guard with
apps-compat. Live: the website serves `a4721573`, `/shop` and a product 200, the page as drawn (`shop-home/live-after.png`).
The store apps take it with their next update. The way back: `28414ac3`.
