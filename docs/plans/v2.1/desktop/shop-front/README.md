# The shop's front page, built for the website

**Round 1's checker said yes to it as it is** (2026-12-27, `../round-1.md`). **Live since December 27, 04:36 UTC**, at his yes: https://purifyapp.net/shop. **`after-check.patch` is for round 2** and waits for a fresh checker: "After the check", below. The chat that built them approves neither.

His yes and the plan, with the reason for each choice: `docs/plans/shop/front-page.md` (note 4). The round it goes up in: `../README.md`.

| Here | What it is |
|---|---|
| `shop-front.patch` | All of it: `git apply --3way docs/plans/v2.1/desktop/shop-front/shop-front.patch`. No new address, no database, no new word |
| `after-check.patch` | The mends of round 1's List 1, 4 and 5, and the blurred photograph out. It goes on after round 1's five patches |
| `img/` | Before (the live website) and after (this build), a phone, a computer, a tablet, Arabic and the whole list |
| `kept/` | The parts that leave, as they stood, for the Vault |
| `stand-in.mjs`, `web.mjs`, `walk.mjs`, `piece.mjs` | A made-up shop to build against, and the checks below |

## What a reader sees

- **The page is a good third shorter on a phone and half as long on a computer (`img/phone.jpg`, `img/computer.jpg`).** The icon stands beside the words and the button, with the first pieces and their prices on the same screen.
- **One card in every list of the shop.** The name whole, then the price with "Last one" or "Only 2 left" beside it, then the day. The cart stands on the picture, across from the heart, so it is in one place on every card. The other lists keep their stars and sold counts, as a last line.
- **A signed-in reader who wants "New pieces, by email" taps once** ("Email me", `img/signed-in-row.jpg`). It says so in its place, it says so when it fails, and a second tap tries again. A reader on the list has no such row. A guest has the row to make an account, as before.
- **The admin's plate and the ambassador's card are flat,** as the shop is.

## Where it differs from the drawing

- **The other lists' card changed too** (`img/list.jpg`). The plan's point 4 asks for it, but the drawing he said yes to showed the front page alone. **He saw that picture and said yes to it** (December 27, 00:54 UTC, in the Overseer's chat).
- **"Email me"** is a quiet button in the last row. The drawing showed guests only.
- **The icon at the top says "Last one"** when it is the last, as its card does everywhere else. The drawing's shop had no such case.
- **Past four stores** one row, "All stores", opens the list. Today there is one store.
- **An EIKON piece's own page:** the picture on its story takes the one that travels from the card, so in the apps it also travels back. It never did before: the picture that was to take it stands far below the story.
- **The server reads whether a session's cookie is there** (`lib/supabase/sessionCookie.server.ts`), by its name alone, so the right rows are in the first HTML. Before that, a guest's row stood for a moment before a signed-in reader and the others jumped as it went.

## What leaves the page, for the Vault

All on 2026-12-27, with this patch. The Vault's own entry is made when it goes live.

| What | Why it is taken out | Kept |
|---|---|---|
| The first card, a box with the icon in it (`FeaturedIcon.tsx`, both its looks) | "I don't like the black box square design"; the icon now stands on the page | `kept/` |
| "Shop by kind", its shelves with counts and "See all" | Ten pieces need no list of kinds: each kind stands on the page under its name | `kept/ShopHomeClient` |
| The three lines across the page (shipping, checkout, sellers) | The shipping stands under the button, the other two are small lines | `kept/ShopHomeClient` |
| The set as a wide band, each piece with its name and price | It was four screens down; it is now a short offer under New in | `kept/PrayerCornerSet` |
| The panel "New pieces, by email" | A row of the tray, with one tap | `kept/NewPiecesSignup` |
| EIKON's small door | A row of the tray. The list of stores keeps its large one | `kept/StoreDoor` |
| The two panels at the foot (ask for a saint, sell) | Rows of the tray, with the same words | `kept/ShopHomeClient` |
| New in's third and fourth piece, and its "See all" | Each stands under its kind, once | `kept/ShopHomeClient` |
| Stars and sold counts, on the front page alone | They crowd a phone. Every other list and the piece's page keep them | `kept/ProductCard` |
| The old card: the heart in a circle, the cart beside the price | It cut off "Last one" on a phone, and the circle lay on the icon's frame | `kept/ProductCard` |
| The line "Curated Orthodox icons, faithful to the tradition and inspected by hand." | A buyer asks about the shipping first; EIKON's page says much the same | the words stay in every language |
| The blurred photograph behind a piece's facts (`after-check.patch`) | The same word: on the flat plate it was a pool of light or shade behind the words | `kept/EikonStory` |
| The light and the shadow behind a piece, in the shop, the admin and on the ambassador's card | "i dont like that glow/highlight design" | this folder's patch, read backwards |

## Checked

On the final code, December 27: types 0 errors, lint 0 errors, the whole unit suite (18,839 passed, 10 skipped, none failed; the plan's fourteen tests moved, each keeping what it promises), the website's build and the Android export.

**On the built website**, against a made-up shop drawn from the live catalogue (`web.mjs`):

| What | Result |
|---|---|
| Every space against the page's scale, 360 to 1920 wide, English and Arabic, signed out and in | None off it |
| `checkMock` with pixels, 390, 800, 1032 and 1440, English and Arabic, seven palettes, signed out and in | 0 failures |
| The same on the whole list, a kind, a piece, the stores and the cart | 0 failures. EIKON's store gives its thirty on Light, as on today's site: false, its ground is dark on every palette |
| 21 languages at 360, 390 and 1032 wide | None cut, broken or run over |
| What moves as the page opens | Nothing, signed out. Signed in, the last row comes when the website has answered and pushes only the note under it, at the page's foot |
| "Last one" and "Only 2 left" on the front, two lists, a search and a piece, five widths | Whole, on one line |
| Every control tapped, a phone and a computer, signed out and in: each piece, heart, cart, the set, each way on, the email's one tap, its failure and its second try | All do what they say. A piece's picture travels in, and Back returns to the same place on the page |
| A shop with the first icon sold out, one with one left and one with two; a sale; a shop with no offers | The same checks pass |

**On the apps' own files** (`walk.mjs`, and the plan's `mock.mjs`): all thirteen pictures travel into the piece's page and back; `--ruler`, `--check`, `--every` (22 palettes and looks), `--words`, `--still` and `--fold` pass. Three prices stand clear of the app's bar on six of seven phones, one on the smallest iPhone, as in the plan.

**Seen, and left as it is**

- With a squarer icon first, a tablet's icon begins 2 to 4 lower than the title. It fills its column and stands on the row's foot.
- With no offer on the set, its words are fewer and stand in the middle beside its pictures, so the space over them is not one of the scale's.
- Once, in the shop with no offers, the Christmas line moved by 10 in Arabic on a computer as the page opened. Four more runs did not show it again.
- A browser's own Back shows no travelling picture anywhere on the site, by an older rule (`lib/ui/routeMotion.ts`).

**Not checked:** a real phone or tablet; Safari and Firefox (Chromium alone was used); the admin's plate and the ambassador's card by eye (their test and the types pass); a real session, a real order and the live database; the iOS export; this patch together with the round's other patches.

**The pictures** leave out the line that says how many of a piece were sold.

**The risk** is low: no price, stock, order, payment, address or API route is touched. What to watch is the plan's: whether fewer pieces are opened without the stars on the front page.

## After the check: `after-check.patch`

Two mends for round 2 from the checker's List 1, and a third at the Overseer's word (2026-12-27). Eight files; no price, stock, order, address, API route or new word is touched.

**1. The front counts the whole shop.** It counted its kinds in the home's short lists (8, 8 and 12 pieces), so past about twelve some stood nowhere on it. The catalogue now comes after those lists (`components/shop/ShopHomeClient.tsx`). Nothing new is asked for: the page read the catalogue already. The set, the feast's tray and Christmas's line choose from the whole shop now too.

| Made-up shop | On the front before | Now |
|---|---|---|
| 13 pieces, a kind of five and a kind of one | 12, no "See all" | all 13 |
| 17 pieces | 12, no "See all" | all 17 |
| 40 pieces in seven kinds | 12, no "See all" | 27, and "See all" on the four kinds that have more |
| 17 pieces, a kind of five all sold out | 9 of the 12 for sale | all 12, and the sold out kind does not stand there |

`lib/shop/__tests__/frontWhole.test.ts` draws the real page for the four shops. Without the mend 8 of its 9 fail. By eye: `img/after-check-larger.jpg`.

**2. A piece's own page stands on the lists' plate** (`components/shop/eikon/EikonStory.tsx`, `img/after-check-piece.jpg`). The near-black ground is gone from the whole story, not from its head alone, so there is no seam and the close pictures are on it too. It is the reader's own palette's plate, so **on Light the story is light now, where it was black**, and a piece looks the same in the list and on its page. On a computer it has the plate's round corners. The small labels ("Materials", "EIKON") are stronger, since on the plate they fell under the measure of contrast.

**3. The blurred photograph behind the facts is out** (the Overseer's word, 2026-12-27; `img/after-check-facts.jpg`). It was the piece's own photograph, large and blurred, and on the plate it made a pool of light or shade behind the words. The facts stand on the plain plate. **Its frame was a whole screen tall for the photograph's sake, and closes to its words now**: without that, a screen stood empty round two of them. The style it alone used is gone from `app/globals.css`, and two comments that named it name its neighbour. No picture file goes: it was the listing's own. As it stood: `kept/EikonStory.tsx.txt`, for the Vault.

**The silver ring on Light is weaker than I hold to be clearly seen.** Its shape is read, but half of it stands less than 1.2 to 1 from the sand plate, and only a tenth of it more than 1.5. On the six dark palettes it stands about 8 to 1. It is the same in the lists, live today, and the ring is sold out now. The other silver piece, the pendant, is seen well on both. The plate stays, by the Overseer's word; a photograph with more shade in it would mend the ring.

**Checked**, on the built website against the made-up shop:

- Types 0 errors, lint 0 errors, the whole unit suite: 18,871 passed, 10 skipped, none failed.
- The darkest piece (the black rope with a tassel) and the lightest (the silver ring), on a phone and a computer, on the seven palettes: the ground is the lists' plate to the letter, 28 of 28, and both are seen on every one (`piece.mjs`). `checkMock` with pixels on **every** piece, a phone, a phone in Arabic and a computer: 33 of 33.
- The larger shops, before the third mend, which touches no part of them: `checkMock` 32 of 32; every control tapped with 17 pieces and with the shop as it is; with 40, nothing moves as it opens (13 of 13) and no word is cut in 21 languages (63 of 63).
- `--ruler` on the shop as it is: 18 of 18. **On the larger shops it says FAIL, and I hold that to be the ruler's own:** it measures straight up from a plate, so where a short line stands at the left, a plate at the right is measured from the longer line above it (the feast's tray and a wide first card). By eye the spaces are the page's own.
- The apps' own files (an Android export, built): a piece's picture travels in from its card and back into it, 13 of 13, and the page stands where it stood.
- It goes on clean after round 1's five, on `main` as it is live (`46d83cb2c`), and after all of round 2 as `../round-2.json` stood at the push (`scripts/overseer/round.mjs`).

**Not checked:** a real phone, Safari and Firefox; the iOS export; the fifteen looks of Plus on a piece's page; round 2's whole tree built with it; a shop past sixty pieces, where one read of the catalogue ends.

## To run it again

```
git apply --3way docs/plans/v2.1/desktop/shop-front/shop-front.patch
node docs/plans/v2.1/desktop/shop-front/stand-in.mjs 3199          the made-up shop; leave it running
```

Build and start with these set, so that nothing reaches the live shop: `NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:3199`, `NEXT_PUBLIC_SUPABASE_ANON_KEY=drawing`, `SUPABASE_SERVICE_ROLE_KEY=drawing`, `STRIPE_SECRET_KEY=sk_test_drawing`, `NEXT_PUBLIC_SHOP_ENABLED=1`, `NEXT_PUBLIC_COMMUNITY_ENABLED=1`, `SHOP_CHECKOUT_ENABLED=1`.

```
npm run build && npx next start -p 3100
node docs/plans/v2.1/desktop/shop-front/web.mjs 3100 --ruler       and --check --lists --words --still --cut --tap --shots
curl -X POST http://127.0.0.1:3199/states/low                      then remove .next/cache/fetch-cache and start the server again
```

`states/n13`, `n17`, `n40` and `gone` are the larger shops, and `node docs/plans/v2.1/desktop/shop-front/piece.mjs 3100 <folder>` the piece's page. The made-up shop must be up while the website builds.

Run `--reader --tap` on its own: its two screens share one made-up list, and beside another run they change it under each other.
