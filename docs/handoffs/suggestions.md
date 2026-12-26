# Hand-over: Suggestions, 2026-12-26, 13:10 UTC

His notes that belong to the whole app, drawn for his yes. No app code is on the branch: each drawing is a `held.patch` beside its pictures, in `docs/plans/v2.1/suggestions/notes/`, and is built after 2.1's final build is cut on December 29.

## Where each note stands

| Note | Folder | Stands at |
|---|---|---|
| 15, the front page | `15-front-page/` | Live since December 26 |
| 26, a new reader's first steps | `26-first-steps/` | Yes. **One question on his page**, `asks/first-step-church`: the first step on the front page's church, or on the day's icon. My pick: the church |
| 31, the profile | `31-profile-computer/` | Yes to both. The page's name, "Your account", still needs its place, and he sees that first |
| 32, "My saint is not here" | `32-saint-not-here/` | Yes. Its one new column wants his typed yes in the Overseer's chat |
| 49, Pray Together | `49-pray-together/` | Yes to all three |
| 54, the profile's ten pieces | `54-profile-pieces/` | Yes to the star and the lilies. **The other eight are drawn again and wait on his page**, `asks/piece-<name>-2`, orders 20 to 27 |
| 21, the player's looks and Today's first screen | `21-looks/`, to make | Not begun. It waits for the Overseer's word |

**To build, in this order:** 26 (`front-day.patch`, `held.patch`, and `church.patch` if he says the church), 31, 32, 54, 49, each with `git apply --3way`. Tried so on `54fec1d4`: no clash, no type error. Each README's "For the build" says what else it needs.

## When his answers come

1. **A Yes:** show it moving, each on its card (how each would move: `54-profile-pieces/README.md`). The dove and the egg stay still, so a Yes ends them.
2. **A No or a Maybe:** draw that one again, from another idea. Until he takes one, the app keeps today's piece.
3. **All ten taken:** the whole pack once, as one card, tiles and all ("one by one then a whole pack like this").
4. **The clergy check before anything ships:** four questions and every source, in the same README. The lilies have two written sources now, both island custom, no book.
5. **The Vault:** what he turned down goes there, by Posts.

## Open, and whose

- **The lights his rule refuses, still in the app** ("No spotlight, no glow", `.claude/rules/design.md`), for the Overseer to put to him: the verse of the day (`.verse-light`, `.verse-cross-lit`), the Plus button in the bar, where Plus is tried (`.plus-try-glow`, `.plus-try-tile-lit`), the lit choice in Settings (`.set-track`), a lit badge (`.profile-medal[data-lit]`), the banners "Dome light" and "Candle glow", the cross of a saint with no picture, and the sheet "Purify is better in the app". The horizon at the app's opening is his own pick of October 28.
- **The front page's next round:** a phone on its side opens on the church and one line of the title. The words beside the church, as on a computer, would mend it. He sees that first.
- **One of two gives way at the build:** note 26 sets its prayer in the serif, note 49 in DM Sans.
- **For Updates, seen on the way:** six smoke tests fail on today's website too (`history:26`, `meta-pages:17`, `prayers-today:7`, `seller-console:78`, `mobile-shell:276` and `:460`); in Georgian and Nepali the server and the browser write the reviews' date differently; on a small phone the sheet "Purify is better in the app" has its store button cut (`AppNudge.tsx`).
- **Community tags:** `b4a0520e-2887-475f-8162-64c2b98c209d` and `7f4f1372-2c8e-4182-87e2-08ecb631f70b`, which note 32 half answers, and `339ca22f-c5e3-49e6-86b7-76e5ed6f2497`, a book, the library's. All three stay open.

## Note 21, when it starts

Two or three looks each of the player and of Today's first screen. The player: Play at the exact middle, and the bar always names what plays (`docs/plans/v2.1/player-revamp/`). Today: "I don't like the black box square design" (`docs/plans/v2.1/fifty-13/`), one family with the front page he has chosen: one great picture, quiet words, no box, no light. Note 53's question goes with the player: is English a choice of its own in the words switch, or only beside the words?

## What he taught us

- **One design at a time, each with its own Yes and No**, and one short sentence over it. The rest goes under "more".
- **Nothing glows, and nothing darkens to point.** Look at each picture for it, large.
- **A piece belongs to the thing it is on.** The two he took at once go evenly round the picture; what stood on top of the card, or leaned to one side, he turned down.
- **What moves closes on itself**, cleanly: no jump, no bounce, nothing over a word.

## What misleads

- **A patch cut against the branch's newest undoes what others changed since.** Cut it from where the copy began, lay it on with `--3way`, cut it again (`notes/README.md`, step 6).
- **A check run through `| tail` reports tail's own success**, and a clean copy has no types until `npx next typegen`.
- **The dev website keeps an old stylesheet** after an edit: stop it, clear `.next`, start it again.
- **The notice "Your browser asks for less motion" stands over a still** unless `purify.motion.notice` is set: look at every picture before it is saved.
- **The site's root is 17 px**, so Tailwind's spaces are not multiples of 4. The Light palette is `parchment` in the code.
- His page: `db_write` needs `ifVersion` for what exists, and others write in `board/log` too, so read it just before.

## Where things are

`notes/README.md` says how a drawing is made; beside it `reader.mjs`, `shoot.mjs`, `strip.mjs`, `check.mjs`, `webp-film.mjs`. Each note's own scripts are in its folder. The earlier rounds of suggestions, with his no and its reason in each: `docs/plans/v2.1/suggestions/`.
