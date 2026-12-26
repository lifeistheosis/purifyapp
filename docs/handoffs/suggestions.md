# Hand-over: Suggestions, 2026-12-26

His notes that belong to the whole app, drawn for his yes. Six of the seven are drawn and five have his yes. No app code is on the branch: each drawing is a `held.patch` beside its pictures, in `docs/plans/v2.1/suggestions/notes/`. The front page goes live first; the rest is built after 2.1's final build is cut on December 29.

## Where each note stands

| Note | Folder | Stands at |
|---|---|---|
| 15, the front page | `15-front-page/` | **Yes, 09:00 UTC, as drawn.** It goes live with the early website, "once both checks pass" (his word, 09:16). The Overseer pushes it. Its checker found one fault, a big phone on its side, mended at 10:28 UTC (`258f44a0b`), and looks once more |
| 26, a new reader's first steps | `26-first-steps/` | Yes. One question before it is built (below) |
| 31, the profile | `31-profile-computer/` | Yes to both. Fitted to the branch again. The page's name, "Your account", still needs its place, and he sees that first |
| 32, "My saint is not here" | `32-saint-not-here/` | Yes. Its one new column wants his typed yes in the Overseer's chat |
| 49, Pray Together | `49-pray-together/` | Yes to all three |
| 54, the profile's ten pieces | `54-profile-pieces/` | **Answered, 10:50 UTC:** yes to the star and the lilies; **eight are drawn again, and that is the next job** (his words, in its README) |
| 21, the player's looks and Today's first screen | `21-looks/`, to make | Not begun. The job after 54's eight |

**To build, in this order:** 26 (`front-day.patch`, then `held.patch`), 31, 32, 54, 49, each with `git apply --3way`. Tried so on `4f7332b37`, with the front page under them and without it: no clash, and no type error with all of them together. Each README's "For the build" says what else it needs.

## Open, and whose

- **His ten answers are in** the table of `54-profile-pieces/README.md`. The eight he did not take are drawn again, each alone, a still first. When all ten have his yes, the whole pack goes up once more as one card (his word, 04:42 UTC: "one by one then a whole pack like this"), with `strip.jpg` taken again.
- **One question for note 26, asked in this chat and not answered yet:** its first step shows the day's icon, and the page before it is now the church in the mist. Keep the icon, or the same church on both? My pick: the church on both, so the tap feels like one place. The risk: the day's saint comes a step later.
- **The front page and the branch.** Once it is live, the branch takes it in from `main` before anything is pushed from the branch, or that push takes the page away again. The Overseer has it in December 29's list.
- **The front page's fasts.** Its day says nothing of the fast on the days whose rule waits for his priest. A day speaks again by itself once its rule is right.
- **For the front page's next round:** a phone on its side opens on the church and one line of the title. The words beside the church, as on a computer, would mend it. He sees that first.
- **One of two gives way at the build:** note 26 sets its prayer in the serif, note 49 in DM Sans.
- **Lights that still stand in the app** ("No spotlight, no glow", `.claude/rules/design.md`), for the Overseer to place: the verse of the day (`.verse-light`, `.verse-cross-lit`), the Plus button in the bar, where Plus is tried (`.plus-try-glow`, `.plus-try-tile-lit`), the lit choice in Settings (`.set-track`), a lit badge (`.profile-medal[data-lit]`), the banners "Dome light" and "Candle glow", the cross of a saint with no picture, and the sheet "Purify is better in the app". The horizon at the app's opening is his own pick of October 28.
- **Seen on the way, for Updates:** six smoke tests fail on today's website too (`history:26`, `meta-pages:17`, `prayers-today:7`, `seller-console:78`, `mobile-shell:276` and `:460`); in Georgian and Nepali the server and the browser write the reviews' date differently; `openedByTap.test.ts` can fail on a busy machine; on a computer's profile "Back" leads nowhere, and note 31 takes it out. On a small phone (375 by 553, 360 by 640) the sheet "Purify is better in the app" stands partly below the window, on today's site: its store button is cut (`AppNudge.tsx`).

**Community tags, by post.** `b4a0520e-2887-475f-8162-64c2b98c209d` and `7f4f1372-2c8e-4182-87e2-08ecb631f70b`: note 32 answers half of what they ask. The saint can be their patron by name; he is not added to Saints, and no feast is kept with him (Saint Additions has looked, `docs/handoffs/saints.md`). `339ca22f-c5e3-49e6-86b7-76e5ed6f2497` asks for a book: the library's. All three stay open.

## Next: the eight pieces of note 54, then note 21

Two or three looks each of the player and of Today's first screen. The player: Play at the exact middle, and the bar always names what plays (`docs/plans/v2.1/player-revamp/`). Today: "I don't like the black box square design" (`docs/plans/v2.1/fifty-13/`), one family with the front page he has now chosen: one great picture, quiet words, no box, no light. Note 53's question goes with the player: is English a choice of its own in the words switch, or only beside the words?

## What he taught us on the way

- **One design at a time, each with its own Yes and No**, and one short sentence over it. The rest goes under "more".
- **Nothing glows, and nothing darkens to point.** He turned a light down four times in one night. The app's own parts bring theirs along: look at each picture for it, large.
- **It speaks to someone who is not Orthodox too**, and is no less Orthodox for it.
- **What moves closes on itself**, cleanly: no jump, no bounce, nothing over a word.

## What misleads

- **A patch grows old within a day.** Try it on the branch's newest before saving and before building.
- **The dev website keeps an old stylesheet** after an edit: stop it, clear `.next`, start it again.
- **The server has a day of its own.** What depends on the date is looked at on other days, with the server's clock and the browser's moved.
- **The site's root is 17 px**, so Tailwind's spaces are not multiples of 4: measure them (`15-front-page/ruler.mjs`, `54-profile-pieces/cards.mjs <port> ruler`).
- **A film saved with loss leaves a faint trail** behind what crosses a flat ground. `webp-film.mjs` sends such parts exact.
- **A check run through `| tail` reports tail's own success.** The Light palette is called `parchment` in the code, and the page puts on the reader's own as it wakes: set it after that, or the dark one is photographed and nothing says so.
- His page: `db_write` needs `ifVersion` for what exists, and others write in `board/log` too, so read it just before.

## Where things are

`notes/README.md` says how a drawing is made. Beside it: `reader.mjs` (a made-up signed-in reader), `shoot.mjs` (pictures), `strip.mjs` (phones side by side), `check.mjs` (`checkMock` on the seven palettes), `webp-film.mjs` (what moves, as one picture that plays by itself). `draw.mjs` in 32, 49 and 54 takes that note's pictures again; the front page's scripts are listed in its README. The earlier rounds of suggestions, with his no and its reason in each: `docs/plans/v2.1/suggestions/`.
