# Hand-over: Shop, 2026-12-27

Written by the chat that built the shop's front page for the website (session_01VuYTwcBezUJUUesbf9SGnD). **It put no app code on the branch**; the Overseer put the front page live.

## Done

- **The shop's front page, built whole for the website** (2026-12-27): `docs/plans/v2.1/desktop/shop-front/`, one patch, its record with every check and what was not checked, before and after, what leaves the page for the Vault, and the scripts that check it again. **Live since December 27, 04:36 UTC**, at his yes and its checker's: https://purifyapp.net/shop.
- **Three mends after that check, for round 2** (2026-12-27): `after-check.patch` in the same folder. The front counts the whole shop, a piece's page stands on the lists' plate, and the blurred photograph behind its facts is out. The record's "After the check" says how, with what was not checked.
- **The shop's front page, drawn again** at his word of December 26 (no glow, sizes and spaces gone over): `docs/plans/shop/front-page.md`, with his words, what changed, the one scale of spaces, the reason for each choice, every state, the build and every check. The drawing is working code, kept as `front-page/held.patch`. It is on his page as the ask `shop-front`, with before and after. The first drawing is kept in `front-page/kept/`.
- **Live from before:** stock, photos for each style, clean addresses with every old one forwarding, the shop in Google, the shop report (`node scripts/owner-report.mjs --shop`).

## Open

| What | Whose | The next step |
|---|---|---|
| `after-check.patch` | The Overseer: into round 2, with a fresh checker | After round 1's five patches |
| The silver ring is weak to see on the Light palette, in the lists too (live) | Nobody yet: the ring is sold out | A photograph with more shade in it, before it is sold again |
| The Vault's entries for what leaves the shop | The next Shop chat, once round 2 is live | The record's table "What leaves the page", and `kept/` |
| The second photograph of the 33-knot rope is read from another company's server | Him, in the admin | Save our own copy or take it out, at his yes |
| Three pictures of the first trial goods show works held in Greece and Italy (the Archangel Michael, Christ the Bridegroom, the Theophany), which by his rule go on nothing sold | The next Shop chat, once Saint Additions' heritage list is in, after 2.1's final build | None is on the live shop (looked up December 27). Take them out of `data/shop/seed-products.json`, and mend the Bridegroom's line in `docs/licensing/SHOP_MEDIA.md`: it says public domain, and the Greek archive's record is told to be for no commercial use. More: `docs/plans/saints/heritage-list/README.md`, "For others", 6 |
| Sizes missing from some pieces | Him, in the admin | The plan's last section names them |
| What the gift box, the card and the packing cost for one gift | Him | |
| Four products to pick again in the admin | Him | |
| The old serif in the titles of the shop's other pages | Him, when he wants it drawn | Not begun |
| The top of the page changing with the season | Him: he wanted to talk it through first (2026-12-11) | Not drawn. The new page has the place for it |
| The checkout moves to the company's own Stripe account | Him. Nothing is built until he says go, and he alone puts the keys in | |

## What misleads

- **The made-up shop must be up while the website builds,** or every piece's page is built broken and stays so (`stand-in.mjs`).
- **`web.mjs --ruler` says FAIL on the larger made-up shops** (`states/n13` and on): it measures straight up from a plate, past a short line at the left. The record says why.
- **`git stash` refuses a file marked with `git add -N`,** and a build after it is the changed one: take a before by reversing the patch.
- **A check of the built website with its clock held on another day** fails with React's error 418: the server writes the arrival dates too, by its own clock.
- **A browser's own Back never shows the travelling picture;** the apps' does. `web.mjs` tries the first, `walk.mjs` the second.
- **The app's type is set on 17, not 16.** A step of 12 is 12.75 on the screen, so a plain `12px` beside it is off. `front-page/ruler.mjs` measures in the app's own unit, from what is seen: a line by its capitals and feet, never by its line-height. The class `.shop-ink` takes that empty air off a line, and it beats Tailwind's margins: a line that wears it takes no `mt-*` or `mb-*`.
- **An app export opened in a computer's browser is in English alone.** Another language is drawn in the app's frame (`NATIVE_UA`, `scripts/lib/shell-server.mjs`). `mock.mjs` refuses a picture in the wrong language.
- **Two photographs come from `/shop/media/`,** a folder the website serves and the export leaves out. A drawing from the export alone shows two empty plates. `mock.mjs` fetches them, and refuses a picture with one missing.
- **`npm run build:android` with stand-in keys stops at `/shop/[store]`,** for want of stores. The gate's own script cuts it: `NEXT_TELEMETRY_DISABLED=1 node scripts/gate/export.mjs --platform android --allow-dirty`. After it, `rm -rf .next && npx next typegen`, or the types fail on what it left behind.
- **`checkMock` says 30 faults of contrast on the EIKON store in Light.** They are not real: its dark ground is fixed to the screen, and a picture of the whole page holds it only once. Scrolled, every word is read.
- **The shop answers in three parts:** the page's lists, the catalogue and the settings, in any order. A price that waits on the settings is held unseen, never shown and then changed. `mock.mjs --still` makes them late and says what moves.

More: `docs/plans/shop/`, `docs/handoffs/eikon-shop.md`.
