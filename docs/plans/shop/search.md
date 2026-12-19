# The shop in Google (2026-12-19, for his yes; the next round)

**Found** (the overseer, from his Search Console exports): every shop page told search engines to stay away. The shop
layout (`app/(app)/shop/layout.tsx`) set `noindex, nofollow` with a note to lift it at launch, and it was never
lifted; the sitemap named no shop page. Checked on the live site the same day: `/shop`, `/shop/policies` and the cart
all served `noindex, nofollow`, and none of the sitemap's 2,305 addresses was a shop page.

## What changes

The layout **stays** noindex: a shop page is kept out of search unless it says otherwise, so a page made later (a
buyer's orders, a seller's screen, a form) is never listed by mistake. The public pages say otherwise
(`shopPublicRobots()`, `lib/shop/seo.ts`):

| Listed (index, follow) | Kept out (the layout's noindex) |
| --- | --- |
| `/shop`, the shop's home | the cart, checkout's two ends |
| `/shop/policies` | orders and their detail, messages |
| each category **with a piece in it**, and `/shop/category/all` | a request, requests |
| a live store (`/shop/eikon`) | sell, the application, every seller screen |
| each published piece (`/shop/icons/<piece>`) | the ambassador's page, support's form |
| | the apps' detail routes (`/shop/icons/detail`, `/shop/messages/detail`, `/shop/orders/detail`) |

- **An empty category stays out.** Seven of the fourteen categories hold a piece today; the other seven would be
  thin pages, which search engines read as low quality. A category is listed from the build after its first piece is
  published.
- **The test web is never listed**: there the public pages stay noindex too (`lib/testWeb`).
- **The sitemap** names the same public pages, read from the catalog at build: the home, the policies, the categories
  with pieces, the live store and every published piece (22 addresses today). A failed read lists only the home and
  the policies and never fails the build.
- Every other page keeps its canonical address, title and description as before.

`lib/shop/__tests__/shopSeo.test.ts` holds it: the layout stays noindex; the five public kinds of page say so and no
other shop page does; a category only while it has a piece; the test web never; the sitemap's list.

## Checked

On a local server with the live catalog: `/shop`, `/shop/policies`, `/shop/category/crosses`, `/shop/category/all`,
`/shop/eikon` and a piece served `index, follow`; `/shop/category/books` (empty), the cart, orders, sell, support and
`/shop/icons/detail` served `noindex, nofollow`; the sitemap named the 22 shop pages (2,328 addresses in all, against the live site's 2,305;
one more page is new on the branch). Typecheck, lint, 1,015 tests across the shop, the sitemap and the test web, and the website build.

## One thing to clean before Google reads it

One piece's address is the supplier's listing title:
`/shop/icons/orthodox-cross-pendant-necklace-304-stainless-steel-cross-baptism-hip-hop-jewelry-silver-tone`. Listed,
that is what a search result shows. Round 7's item 4 (clean addresses, the old ones kept as redirects) fixes it
without breaking a link anyone holds; worth doing in the same round, or the next.

**Done in the same round, at his yes** (`addresses.md`): every piece on a short address by kind, the pendant at
`/shop/crosses/orthodox-cross-pendant`; the old addresses forward for good, and the sitemap names only the new ones.

**Ships** at his yes ("yes put the shop in google"), in the next round's one push, with the addresses.
