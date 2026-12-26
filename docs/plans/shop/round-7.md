# The shop's round 7: items 1 to 3 (2026-12-18, live 2026-12-19)

The round is the Suggestions chat's (`docs/plans/v2.1/suggestions/round-7.md`); this is the Shop chat's record of
what was built and how it went live. Drawings: `round-7/mock.mjs`, `round-7/img/`.

1. **Arrival in dates** (`lib/shop/arrival.ts`, `components/shop/useArrival.ts`): a piece's page and its card say
   when it arrives ("Arrives Jan 8 to Jan 14"), its listing's dispatch window then the post, and plainly whether it
   comes in time for Christmas on December 25 or the Nativity on January 7. Said only for a piece that can be ordered
   now. The post: **2 to 5 business days**, USPS Ground Advantage's published range, his choice of 2026-12-19
   ("2 to 5 days").
2. **The calm cart**: one offer, the nearest step of the bundle ladder; the order bump, the set finisher and the
   Plus link gone; one place to add a piece.
3. **No cart pressure**: "N other people have this in their cart" is gone from the website and from the store
   builds. Found before the push: the 1.9 and 2.0 builds draw it from `/api/shop/cart/insights` alone
   (`insights.demand[slug]`, above zero), not from the config's `showCartDemand`, and that setting was still on in
   the database; with the admin's switch gone the apps would have kept the line. The insights answer now carries
   no count (`demand: {}`, the field kept), held by `lib/shop/__tests__/noCartPressure.test.ts`, which fails on the
   old route.

## Live (2026-12-19)

His yes in this chat: "Yes, all five" (with the three fixes of `round-1.md` and the product editor), once the
GiftDoor reached main (the Updates batch, `e5d6fdbfa`). On main as `4aa78b589`, the last single push of the night
(from the next round, one website push per round). Checked before: typecheck, 17,771 unit tests (the one failure
needs `android/app/src/main/res/xml/config.xml`, made only by a phone build), the website build, the push guard and
apps-compat (both store builds still served; the two shop answers they read keep their fields). After: the site
serves `dpl=4aa78b589`; the config answers `showCartDemand` false and the insights `demand` empty; on a phone-sized
browser against the live site, the prayer rope's page shows How to pray with it (to `/prayers/learning/jesus-prayer`)
and its arrival, the Christ flag's page its arrival and Christmas plainly, the shop's home arrival on its cards and
the Nativity card, no page errors; `/api/admin/carts` answers a stranger 403.

Links: https://purifyapp.net/shop · https://purifyapp.net/shop/icons/greek-33-knot-prayer-rope ·
https://purifyapp.net/shop/icons/russian-christ-flag · https://purifyapp.net/shop/cart

Item 4 built at his yes (2026-12-19), in the round with the shop in Google: `addresses.md`. Still open: item 5
(after February 28).
