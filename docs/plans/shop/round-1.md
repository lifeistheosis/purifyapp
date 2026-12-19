# The shop's half of suggestions round 1, and Abandoned checkouts (built 2026-12-18, waiting for his yes to go live)

Relayed by the overseer: his yes to suggestions round 1 (`docs/plans/v2.1/suggestions/round-1.md`, "His answers": "4 is a good idea. I like 4. Three, fix 3."), the shop's lane being item 3 and the rope page's half of item 4; and his word on Admin, Orders: "Abandoned checkouts shows no data; fix it."

## Item 3: the Nativity card says each thing once, and carries the gift of Plus on the website
- **What changed:** the shop home's feast card leaves out any piece the featured icon or New in already shows above it (`feastCard` in `lib/shop/feasts.ts`). On the website, for the Nativity of Christ and in the gift's season (`lib/gifts/season.ts`, until January 7), it carries the gift's own door, the same `GiftDoor` the Updates chat put under Plus's title. In the apps it never carries the gift: it shows a piece nothing above shows, or steps aside.
- **Why:** the Hodegetria & Pantocrator Icon stood in New in and again, alone, one scroll below (each thing once on a screen). And the feast card becomes the gift's second door where readers already shop for Christmas.
- **Why the same door, not a new tile:** one design for the gift wherever it stands, its price and season from one place.
- **Why never in the apps:** the stores bill a digital good themselves; a door from inside the apps to a card payment for one breaks Apple's and Google's rules.
- **Today:** the Nativity's only piece is that icon, which New in shows, so on the website the card is the feast, its day and the gift; in the apps there is no card until the shop has a Nativity piece of its own.
- Picture: `round-1/img/3-nativity-card.jpg`.

## Item 4: a prayer rope's page leads to its prayer
- **What changed:** under a prayer rope's description, one line, "How to pray with it", to the Jesus Prayer's lesson (`/prayers/learning/jesus-prayer`, where Prayers' own "Learn how to pray it" leads). A rope is known by its classification, `prayer_rope` (`isPrayerRope` in `lib/shop/kinds.ts`). In the apps too: it is a page to read.
- **Why:** the shop's best seller and the prayer it is for had no way between them; it ties the shop to prayer, which is what the shop is for. The guide's line back to the ropes is the Updates chat's.
- **The words:** a new English line (`shop.howToPrayWithIt`), as his yes named it; the other languages show it in English until it is translated, as the gift's words do.
- Picture: `round-1/img/4-rope-page.jpg` (the bar at its foot, cut away, said "Checkout opens soon" on a dev machine with no Stripe keys; the live site shows its buy button).

## Abandoned checkouts: no data
- **The fault:** the list read pending orders alone. A buyer who backs out of Stripe has the checkout cancelled at once (`app/api/shop/checkout/cancel`), and the sweep cancels the rest after a day (`lib/shop/abandonedSweep.ts`), so pending was almost always empty.
- **The fix:** `/api/admin/carts` reads pending and cancelled, classified by `unpaidCheckouts` (`lib/shop/commerceMetrics.ts`) with the Revenue tab's own `isAbandoned`, so the list and the abandonment rate agree. A cancelled order was never paid: a paid one is refunded, never cancelled (`canCancelPayment`). "Abandoned (over a day)" is "Abandoned", since a backed-out checkout is abandoned at once.

## Checks
- `node docs/plans/shop/round-1/mock.mjs` (the shop's own pages at 390 on a dev machine with the live catalogue): checkMock passes on the five reading palettes for both; New in 4 pieces, the card 0, none shown twice; the gift's door on the card; the rope's line leads to the lesson.
- Tests, each failing on the old code: `feastCard.test.ts` (4), `prayerRopeGuide.test.ts` (3), `abandonedList.test.ts` (3). The shop, UI, admin, i18n, prayers, gifts and component suites: 4,570 pass. Typecheck and lint clean.

## Going live
At his yes, to the website: `components/shop/{FeastBand,ShopHomeClient,ProductDetailClient}.tsx`, `lib/shop/{feasts,kinds,commerceMetrics}.ts`, `lib/i18n/messages/en.json`, `app/api/admin/carts/route.ts`, `components/admin/tabs/CartsTab.tsx` and the tests. Item 3's gift door needs the Updates chat's `GiftDoor` and `lib/gifts/season.ts` on main first (its commit `76006bccd`); the apps take items 3 and 4 with their next store build. No route the apps call changes.

## Live (2026-12-19)

With round 7's items 1 to 3 and the product editor, at his yes ("Yes, once it lands", then "Yes, all five"), once
the GiftDoor reached main: `4aa78b589`. The checks and the live walk are in `round-7.md`, "Live". Links:
https://purifyapp.net/shop (the Nativity card) · https://purifyapp.net/shop/icons/greek-33-knot-prayer-rope (How to
pray with it) · https://purifyapp.net/admin#tab=abandoned (Abandoned checkouts).
