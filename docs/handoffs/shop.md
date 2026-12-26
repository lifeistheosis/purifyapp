# Hand-over: Shop, 2026-12-26

Written by the chat that drew the shop's front page a second time (session_01VuYTwZwHWCN8nUVkhzb5bB). **It put no app code on the branch**, and nothing went to the website, a store or a reader.

## Done

- **The shop's front page, drawn again** at his word of December 26 (no glow, sizes and spaces gone over): `docs/plans/shop/front-page.md`, with his words, what changed, the one scale of spaces, the reason for each choice, every state, the build and every check. The drawing is working code, kept as `front-page/held.patch`. It is on his page as the ask `shop-front`, with before and after. The first drawing is kept in `front-page/kept/`.
- **Live from before:** stock, photos for each style, clean addresses with every old one forwarding, the shop in Google, the shop report (`node scripts/owner-report.mjs --shop`).

## Open

| What | Whose | The next step |
|---|---|---|
| The shop's front page | This section: his yes is in (2026-12-26, 03:30 UTC, on his page) | After the final build of December 29: `git apply docs/plans/shop/front-page/held.patch`, then the plan's list, "The build". Then every check of `docs/OPERATIONS.md`, "Done means proved", and a look by a chat that did not build it |
| Nineteen words of the shop still in English in the 20 other languages (`shop.arrives*`, `shop.shelf.*`, `shop.delivery*`), live today | Saint Additions, which is doing the app's words by December 28. The Overseer is told | The front page needs them before it is built |
| "Last one" and "Only 2 left" are cut off on a phone, live today, on every list of the shop | This section, with the build above | The drawing's card mends the front page. The other lists take the same order: the name, the price with what is left beside it, then the day |
| The second photograph of the 33-knot rope is read from another company's server | Him, in the admin | Save our own copy or take it out, at his yes |
| Sizes missing from some pieces | Him, in the admin | The plan's last section names them |
| What the gift box, the card and the packing cost for one gift | Him | |
| Four products to pick again in the admin | Him | |
| The old serif in the titles of the shop's other pages | Him, when he wants it drawn | Not begun |
| The top of the page changing with the season | Him: he wanted to talk it through first (2026-12-11) | Not drawn. The new page has the place for it |
| The checkout moves to the company's own Stripe account | Him. Nothing is built until he says go, and he alone puts the keys in | |

## What misleads

- **The app's type is set on 17, not 16.** A step of 12 is 12.75 on the screen, so a plain `12px` beside it is off. `front-page/ruler.mjs` measures in the app's own unit, from what is seen: a line by its capitals and feet, never by its line-height. The class `.shop-ink` takes that empty air off a line, and it beats Tailwind's margins: a line that wears it takes no `mt-*` or `mb-*`.
- **An app export opened in a computer's browser is in English alone.** Another language is drawn in the app's frame (`NATIVE_UA`, `scripts/lib/shell-server.mjs`). `mock.mjs` refuses a picture in the wrong language.
- **Two photographs come from `/shop/media/`,** a folder the website serves and the export leaves out. A drawing from the export alone shows two empty plates. `mock.mjs` fetches them, and refuses a picture with one missing.
- **`npm run build:android` with stand-in keys stops at `/shop/[store]`,** for want of stores. The gate's own script cuts it: `NEXT_TELEMETRY_DISABLED=1 node scripts/gate/export.mjs --platform android --allow-dirty`. After it, `rm -rf .next && npx next typegen`, or the types fail on what it left behind.
- **`checkMock` says 30 faults of contrast on the EIKON store in Light.** They are not real: its dark ground is fixed to the screen, and a picture of the whole page holds it only once. Scrolled, every word is read.
- **The shop answers in three parts:** the page's lists, the catalogue and the settings, in any order. A price that waits on the settings is held unseen, never shown and then changed. `mock.mjs --still` makes them late and says what moves.

More: `docs/plans/shop/`, `docs/handoffs/eikon-shop.md`.
