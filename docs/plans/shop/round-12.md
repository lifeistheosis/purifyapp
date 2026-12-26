# Round 12 in the shop: items 12 and 13 (2026-12-20, for 2.1)

His yes, in his words and as read back to him (`docs/plans/v2.1/suggestions/round-12.md`):

- **12, yes, as recommended.** "Explore and the cart always; Requests, Orders and Messages each appear once the reader
  has one, and never hide again once they hold something; the thank-you page keeps its link to the order."
- **13, the middle way, as recommended.** "The apps' shop keeps one small 'Sell on Purify' line at its very end, without
  the paragraph and the merchants' note; the website keeps the whole invitation."

## 12. A tab once it holds something

- The rule, `visibleShopTabs` (`lib/shop/shopTabs.ts`): Explore always, and the cart beside the bar; Requests, Orders
  and Messages once the reader has one; the tab the reader is on always (so the thank-you page's link to the orders,
  kept as it was, opens under its own tab). Which four tabs there are does not change.
- What the reader has, `useHeldShopTabs` (`lib/shop/useHeldShopTabs.ts`): one row at most from each, under the
  reader's own policies, as the tabs' pages read them (an order; a request; a thread with a store or a support ticket).
  A tab found holding something is remembered on the device under the reader's own id and never hides again, even if a
  read fails. Asked again as the reader moves through the shop, at most every half minute and only for the tabs not yet
  shown, so Orders is there the moment the first order is. A signed-out reader sees Explore and the cart.
- With it, a fault the clean addresses would have brought (`addresses.md`): the bar lit Explore on a piece only under
  `/shop/icons/`; it now lights it at every piece's own address, `/shop/<kind>/<address>`. It goes in the round with
  the addresses.

## 13. One small Sell on Purify line in the apps

In the apps (`useIsNative`, as the shop's links decide) the request stands alone, then one small line, "Sell on
Purify", at the very end: no heading, no paragraph, no merchants' note; a 44px target. The website keeps the whole
invitation and the merchants' note, where the seller pages are.

## Drawn and checked

`round-12/mock.mjs`, from the shop itself at phone width: the apps' views from the Android export (`npm run
build:android`) served as the phones' shells serve it, the website's from a running server; every region held to
checkMock (contrast on five palettes, 44px, glyphs, palette, gold, stripes, mirroring, em dashes, rays, sparkle, cut):
all passing.

- `round-12/img/tabs.jpg`: the apps' bar on a first visit, Explore and the cart.
- `round-12/img/foot-app.jpg`: the foot of the apps' shop, the request and one small Sell on Purify line.
- `round-12/img/foot-web.jpg`: the website's foot, unchanged.

`lib/shop/__tests__/shopTabs.test.ts` holds both (and the tab lit at the new addresses); the Android export builds.
