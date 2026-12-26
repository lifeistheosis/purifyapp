# Hand-over: Shop, 2026-12-26

Written by the chat that drew the shop's front page (session_01VuYTwbCX4RQY9n6uN4tHct). **It put no app code on the branch**, and nothing went to the website, a store or a reader.

## Done

- **The shop's front page, drawn** (his note 4): `docs/plans/shop/front-page.md`, with the reason for each choice, every state, what the build needs and every check. The drawing is working code, kept as `front-page/held.patch`. It is on his page as an ask, `shop-front`, with before and after.
- **Live from before:** stock, photos for each style, clean addresses with every old one forwarding, the shop in Google, the shop report (`node scripts/owner-report.mjs --shop`).

## Open

| What | Whose | The next step |
|---|---|---|
| The shop's front page | His yes | After the final build of December 29: `git apply docs/plans/shop/front-page/held.patch`, then the plan's list, "The build". Then every check of `docs/OPERATIONS.md`, "Done means proved", and a look by a chat that did not build it |
| "Last one" and "Only 2 left" are cut off on a phone, live today, on every list of the shop | This section, with the build above | The drawing's card mends the front page. The other lists take the same order: the name, the price with what is left beside it, then the day |
| Words of the shop still in English in the 20 other languages, `shop.arrivesShort` and `shop.shelf.*` among them, live today | The Overseer, told | The front page needs them before it is built |
| What the gift box, the card and the packing cost for one gift | Him | |
| Four products to pick again in the admin | Him | |
| Sizes missing from some pieces, and other faults of the listings, told to him in the chat | Him, in the admin | The plan's last section names the sizes |
| The top of the page changing with the season | Him: he wanted to talk it through first (2026-12-11) | Not drawn. The new page has the place for it |
| The checkout moves to the company's own Stripe account | Him. Nothing is built until he says go, and he alone puts the keys in | |

## What misleads

- **An app export opened in a computer's browser is in English alone.** Another language is drawn in the app's frame (`NATIVE_UA`, `scripts/lib/shell-server.mjs`). `mock.mjs` refuses a picture in the wrong language.
- **Two photographs come from `/shop/media/`,** a folder the website serves and the export leaves out. A drawing from the export alone shows two empty plates. `mock.mjs` fetches them, and refuses a picture with one missing.
- **`npm run build:android` with stand-in keys stops at `/shop/[store]`,** for want of stores. The gate's own script cuts it: `NEXT_TELEMETRY_DISABLED=1 node scripts/gate/export.mjs --platform android --allow-dirty`. After it, `rm -rf .next && npx next typegen`, or the types fail on what it left behind.
- **The shop answers in three parts:** the page's lists, the catalogue and the settings, in any order. A price that waits on the settings is held unseen, never shown and then changed.

More: `docs/plans/shop/`, `docs/handoffs/eikon-shop.md`.
