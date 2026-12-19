# Every piece on a short clean address (2026-12-19; round 7's item 4)

**His word**, relayed by the overseer: "yes to clean product addresses in the same round as the shop in Google: every
piece on a short clean address, the old ones forwarding (permanent), the sitemap naming only the clean ones. The
supplier-title address (…hip-hop-jewelry…) must not reach Google." The item as he said yes to it in round 7
(`docs/plans/v2.1/suggestions/round-7.md`, 4): "short addresses by kind (`/shop/crosses/orthodox-cross-pendant`), the
old ones sending on to the new so no link breaks".

## The addresses

`/shop/<kind>/<address>` (`lib/shop/address.ts`). Icons stand together where every piece used to stand, and every
other kind under its own name; the address is the piece's slug, except the three whose slug was the supplier's words:

| Piece | Was | Is |
| --- | --- | --- |
| Orthodox Cross Pendant Necklace | `/shop/icons/orthodox-cross-pendant-necklace-304-stainless-steel-cross-baptism-hip-hop-jewelry-silver-tone` | `/shop/crosses/orthodox-cross-pendant` |
| Hodegetria & Pantocrator Icon | `/shop/icons/hodegetria-christ-and-theotokos-icon` | `/shop/icons/hodegetria-and-pantocrator` |
| Virgin of Vladimir Icon | `/shop/icons/virgin-of-vladimir-icon-with-engraved-frame` | `/shop/icons/virgin-of-vladimir` |
| Christ Flag, Greek and Russian | `/shop/icons/greek-christ-flag`, `/shop/icons/russian-christ-flag` | `/shop/flags/greek-christ-flag`, `/shop/flags/russian-christ-flag` |
| ICXC Nika Bracelet | `/shop/icons/icxc-bracelet` | `/shop/jewelry/icxc-bracelet` |
| Three-Beam Byzantine Wall Cross | `/shop/icons/byzantine-three-beam-wall-cross` | `/shop/crosses/byzantine-three-beam-wall-cross` |
| The two prayer ropes | `/shop/icons/...` | `/shop/prayer-corner/...` (their category today) |
| Orthodox Cross Beanie | `/shop/icons/orthodox-cross-beanie` | `/shop/crosses/orthodox-cross-beanie` (its category today) |
| Eastern Orthodox Ring | `/shop/icons/eastern-orthodox-ring` | `/shop/sets/eastern-orthodox-ring` (its category today) |

**Why by kind, and why it is safe when a category changes:** the address names what the piece is, as he said yes to;
and a piece moved to another category is sent on from its old kind to its new one for good, so nothing breaks. The
beanie and the ring still stand in the wrong categories (the beanie under Crosses, the ring under Sets & Collections;
asked of him once already, 2026-12-18): moved in the admin before this round goes out, Google meets them at
`/shop/apparel/orthodox-cross-beanie` and `/shop/jewelry/eastern-orthodox-ring` first. The two ropes read well under
Prayer Corner; under Prayer Ropes they would stand at `/shop/prayer-ropes/...`, his choice.

**His word on the two (2026-12-19): "you move them".** No chat holds an admin's sign-in, so the move is a migration of
data, `supabase/migrations/20261219201208_shop_beanie_ring_categories.sql`: the beanie from Crosses to Apparel, the
ring from Sets & Collections to Jewelry, each only from where it stood (a second run, or a move he makes in the admin
first, changes nothing; proved on a scratch Postgres). Prices are untouched: the prayer corner set already left the
beanie out (`lib/shop/sets.ts`). It waits for his yes to its SQL in the Shop chat, then goes in the round with the
addresses.

## What forwards, and what does not change

- **Every old address forwards for good (308)**, with the query it came with (`?type=` and a campaign's words):
  `/shop/icons/<slug>` of every piece not an icon, and of the three renamed; a piece at a kind not its own. Checked on a
  production build served locally: each old address answered 308 to the new one; the new ones 200, `index, follow`,
  each its own canonical; a store's page `/shop/eikon` 200; `/shop/eikon/nothing` 404.
- **The slug stays the piece's name everywhere else**: carts on phones, orders, reviews, the catalog's API, analytics'
  cart events, and the apps' own page for a piece (`/shop/icons/detail?slug=`). The store builds in readers' hands
  (1.9, 2.0) open every piece there, by slug, as before, and claim no shop address from the website (Android claims
  only `/gift`), so a shared link opens on the website, which forwards it. `node scripts/apps-compat.mjs`: the website
  still serves both store builds.
- **Links** on the website go straight to a piece's address wherever the piece is at hand (cards, rails, the set, the
  order, the admin, the seller's listing, the back-in-stock email); a cart line or a bookmark holds only the slug, and
  its link goes by the old address and is forwarded.
- **The sitemap** names each piece at its own address only; the supplier's words appear nowhere in it.
- **Analytics** name a piece's page `shop-item` at its new address (`lib/analytics/screens.ts`), and the owner's shop
  report reads a piece's views at either address (`lib/owner/shopReport.ts`).

## Held by

`lib/shop/__tests__/address.test.ts` (the short addresses clean, unique and never another piece's slug; no kind named
after a page beside it; old and new told apart; the query kept; links on the website and in the apps; the sitemap
without the supplier's words; both pages forward on the website only), with `shopSeo.test.ts`, `shopHomeCarry.test.ts`
and `shopReport.test.ts` brought to the addresses. Checked: typecheck, lint, 4,759 tests across the shop, emails,
analytics, the admin and the routes, the website build, and the shop's home in a phone browser (every link to a piece
at its own address; an old shared link lands on the new one).

## Later

A piece added with a long slug gets its short address here, in `SHORT_ADDRESSES`, until the product editor has a field
for it (a column of its own, with his yes to its SQL).
