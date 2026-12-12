# The store's front on one size scale (drawn for his yes)

His word, 2026-12-12, with three pictures of the live /shop (Recently viewed, New in, and the prayer corner set):
"revamp the stores design and fix the optimizations on size. certain parts are extra small and some are extra big.
ensure it fits the users screen and the size is optimal overall."

**Shipped** at his yes, 2026-12-12: "yes to both, push them to the web". `held.patch` is the change as it was
applied, with the whole unit suite and the native export run on it; the push to main is recorded in `docs/NOW.md`.

## What was measured on the live store (390 and 1366, 2026-12-12)

| Part | Phone | Computer | The fault |
| --- | --- | --- | --- |
| Section headings | 20, 22 and 28px | 22, 28 and 32px | Seven headings at four sizes; The collection larger than New in above it |
| Headings and piece names | Lora | Lora | The serif beside the sans of every price and line under it |
| Recently viewed pictures | 123px | 145px | Half a card's size (264px) on a computer: "extra small" |
| The prayer corner set's pictures | 93px, names on four lines | 337px | Larger than every card on the page: "extra big" |
| Reasons to buy (shipping, Stripe, sellers) | 12px | 560px wide, 13px | Held to the left half of a computer's page in small print |
| The top card's search button | On a row of its own | Beside Browse | It fell under Browse on a phone, and opens the same page |

## What changes, and why

1. **One heading size for every section**: 22px on a phone, 28px on a computer, in the app's sans
   (`components/shop/SectionHead.tsx`). The small panels at the foot (new pieces by email, request an icon, sell)
   one step under: 19 and 22px. Every design is in the app's sans (his word, 2026-11-20); this takes the store's
   front there, the screen-by-screen path of the fonts question.
2. **Piece names in the sans** at 15px on a phone and 16px on a computer, medium weight, the price beside the cart
   at the same size; the line under the name 13px on a computer. The card is the same on every shop page.
3. **Recently viewed at a card's size**: four to a computer's row, as New in, and two and a part on a phone, so the
   row reads as one to swipe.
4. **The prayer corner set beside its words on a computer**: the words, the price and the button on the left, the
   three pieces on the right at about 190px. On a phone the pieces are rows, each name whole beside its picture.
5. **The reasons to buy across the page's width**, icon beside the words on a computer, 14px; 13px on a phone.
6. **Each thing once** (his rule of 2026-11-22): with one store, EIKON's panel showed New in's three pictures
   again and the top card's own title as its line. It now says who EIKON is in two lines, with its link.
   The collection's "See all" is gone: the first kind under it, Everything, opens the same page.
7. **The top card on a phone**: the search button only from a computer up; Browse opens the same page.
   The top card itself (what stands there by season) is still his to talk through first (design batch, item 12).

Nothing else moves: the same pieces, the same words (existing keys), the same order of sections.

## Checks

See the record below the pictures, written when the drawing was made.

### The record (2026-12-12)

- checkMock on the export's /shop/ (`main`), at 390 and 1366, on every palette: every rule passes (contrast,
  placeholder, target, glyph, palette, gold, stripe, mirror, em dash, rays, sparkle, picture, dashed, keys, cut).
  The one by-eye note is the kinds row's arrow over Everything, unchanged from today.
- Measured on the export after the change:

  | Part | Phone | Computer |
  | --- | --- | --- |
  | Section headings | 22px, every one | 28px, every one |
  | Panel headings (email, request, sell) | 19px | 22px |
  | Piece names | 15px, DM Sans 500 | 16px, DM Sans 500 |
  | Recently viewed pictures | 146px (was 123) | 264px, New in's own (was 145) |
  | The set's pictures | 64px rows, names whole (was 93px, names on four lines) | 181px (was 337) |
  | Reasons to buy | 13px (was 12) | across the page, 1132px at 14px (was 560px at 13px) |
  | The page | 4803px tall (was 5216) | 4626px tall (was 5062) |

- The shop's and the looks' tests: 853 of 853 (`lib/shop`, `lib/ui` look tests, `lib/art`), with two updated to the
  new shapes: the See all links (one look, `SeeAll`) and the set's names and plus signs (`cn` class lists).
  Typecheck clean.
- The stills: the export served as the app's shell serves it, its calls to the shop's catalogue and pictures sent to
  the main web as a phone sends them; before is the live website, with the same five pieces in Recently viewed.

## Pictures

- `store-computer-close.jpg`: Recently viewed, the collection and the set on a computer, live beside the drawing.
- `store-computer-before-after.jpg` and `store-phone-before-after.jpg`: the whole front at each size.
