# Hand-over: Suggestions, 2026-12-27, 02:30 UTC

His notes that belong to the whole app, drawn for his yes. No app code is on the branch: each drawing is a patch beside its pictures, in `docs/plans/v2.1/suggestions/notes/`, and goes in after 2.1's final build is named on December 29. **For the website alone they are built before that,** in rounds, at his word of December 26, 22:54 UTC: `docs/plans/v2.1/desktop/README.md` says which round, and whose. The front page (note 64) is this section's, in round 2; the rest of this list is Updates'.

## Where each note stands

| Note | Folder | Stands at |
|---|---|---|
| 15, the front page's opening | `15-front-page/` | Live since December 26 |
| 64, the rest of the front page | `64-front-page-rest/` | Yes to `held.patch`, 18:32 UTC. Then he tried it with the reveals and the three lines on the Church (`reveals.patch`), and gave his word on each part at 21:43. **The next round is drawn (`versions/README.md`)**: each part more than one way, as still pictures on a private page where he mixes them. **He has it since 23:01 UTC. Since 02:07 UTC, December 27, that page shows the whole front page, its three parts changed with one tap. "Four Apostles" stands first, drawn from his word on the lines of bishops and, since he asked for images, with their icons. Our pick is four Apostles, one phone, the church.** To the last two he said "Maybe" at 01:36, with no words. It waits for one name for each part, for his yes to the sentence under "Discover." and to the chalice in "Learn.". The words about the Church wait for his priest, and the chant for its singers. **"Four Apostles" can be built the hour his priest answers:** its files, its pictures (made) and the 17 words missing in each language are named in `versions/README.md`, "Four Apostles, for whoever builds it" |
| 26, a new reader's first steps | `26-first-steps/` | Yes, with the front page's church on its first step. Updates builds it for the website since December 27, 00:39 UTC (`docs/plans/v2.1/desktop/README.md`) |
| 31, the profile | `31-profile-computer/` | Yes to both. The page's name, "Your account", still needs its place, and he sees that first |
| 32, "My saint is not here" | `32-saint-not-here/` | Yes. Its one new column wants his typed yes in the Overseer's chat |
| 49, Pray Together | `49-pray-together/` | Yes to all three |
| 54, the profile's ten pieces | `54-profile-pieces/` | Yes to the tiles, the star and the lilies, which go in. No to seven of the rest, twice, and maybe to the Paschal light. **No third round:** the app keeps its own until he shows a look he likes |
| 21, the player's looks and Today's first screen | `21-looks/`, to make | **The next chat's.** It waits for the Overseer's word |

**To build, in this order:** 26 (`front-day.patch`, `held.patch`, `church.patch`), 31, 32, 54, 49, then 64 (the patch of the version he takes), each with `git apply --3way --index`. Tried so on `7054aee51`, with note 64's two patches last: no clash, no type error. Each README's "For the build", and note 64's "How the patches go on", say what else it needs.

## When his answers come

1. **Note 64, one name for each part:** build it, with its reveals. `versions/README.md`, "For the build of what he takes", holds all it needs: how to start, what goes with each pick, the tests that fall, the 21 languages, and two mends that wait for his pick. Then it goes onto the page he scrolls, for the Overseer's look and then his. After his yes to that, the last checks run once. They are named in its README, "Where it stands", and their scripts stand beside it. The patch has `PATH_CHANT.plays` false, and a small one beside it brings back the "Learn." he said yes to at 18:32, in case his priest's word is late. A fresh checker comes last.
2. **The priest's word on the three lines:** they go into the 21 languages, out of `PATH_CHURCH` in `lib/marketing/frontPath.ts`.
3. **Note 54, a word on the Paschal light, or a look he likes:** draw from that and nothing else. Before anything of it ships, the clergy check: its questions and sources are in its README.
4. **The Vault:** what he turned down goes there, by Posts.

## Open, and whose

- **Small things seen on the way** stand in `docs/plans/v2.1/after.md`, each with its section's name. This section's biggest is there too: the lights his rule refuses that are still in the app, to put to him once, after the release.
- **One of two gives way at the build:** note 26 sets its prayer in the serif, note 49 in DM Sans.
- **Community tags:** `b4a0520e-2887-475f-8162-64c2b98c209d` and `7f4f1372-2c8e-4182-87e2-08ecb631f70b`, which note 32 half answers, and `339ca22f-c5e3-49e6-86b7-76e5ed6f2497`, a book, the library's. All three stay open.
- **Nobody here can try:** Safari, a real phone, and a native reader of each language.

## Note 21, when it starts

Two or three looks each of the player and of Today's first screen. The player: Play at the exact middle, and the bar always names what plays (`docs/plans/v2.1/player-revamp/`). Today: "I don't like the black box square design" (`docs/plans/v2.1/fifty-13/`), one family with the front page he has chosen: one great picture, quiet words in DM Sans, white for what is his and grey for what is to use, no box, no light. Note 53's question goes with the player: is English a choice of its own in the words switch, or only beside the words?

## What he taught us

- **What he can use himself he answers at once.** The rest of the front page went to him as a page he scrolls and taps, asked at 18:18 UTC, and had his yes at 18:32 (`64-front-page-rest/make-page.mjs`).
- **The front page speaks to everyone who comes,** not to Orthodox Christians alone: "The front page has to be a good example for all types of people that are going to come." So the prayer rope went, and "Learn." leads.
- **Begin with what everyone knows.** The line of bishops opens on Jesus Christ, "because some people might not know the apostles."
- **One design at a time, each with its own Yes and No**, and one short sentence over it. The rest goes under "more".
- **A part comes in, cleanly, and a picture never jumps to the next:** "i want clean reveal animations for each part", "make the image transition smooth also for every transition".
- **Nothing glows, and nothing darkens to point.** Look at each picture for it, large.
- **Quiet and fine is taken, an object set on the card is not.** The two frames he took go evenly round the picture. What stood on top of the card, or leaned to one side, he turned down twice.
- **What moves closes on itself**, cleanly: no jump, no bounce, nothing over a word.

## What misleads

- **A patch cut against the branch's newest undoes what others changed since.** Cut it from where the copy began, lay it on with `--3way`, cut it again (`notes/README.md`, step 6).
- **A check run through `| tail` reports tail's own success.** A clean copy has no types until `npx next typegen`, and a type check that runs out of memory says so on its last line alone: give it `NODE_OPTIONS=--max-old-space-size=9000`, and read the exit code.
- **The dev website keeps an old stylesheet** after an edit: stop it, clear `.next`, start it again. A served build does too, if an old server still holds the port.
- **The notice "Your browser asks for less motion" stands over a still** unless `purify.motion.notice` is set: look at every picture before it is saved.
- **A page with reveals is judged at rest:** go down it once, then wait until no `[data-wait]` and no `[data-coming]` is left.
- **`decode()` on a picture not yet asked for never answers.** Put a limit on the wait.
- **A box with `overflow: hidden` is still scrolled by the keyboard.** `overflow: clip` is not.
- **A no-break space does not hold an arrow to its word.** The last word and the arrow go into one `whitespace-nowrap` span.
- **A picture faded into the dark by a mask shows faint rings** on a good screen at night, and so does a smooth dark JPEG or AVIF. Lay the night's own colour over it as a gradient, and keep the grain in the file (`64-front-page-rest/versions/door/grain.py`).
- **`checkMock` on one section of the front page alone refuses what is right,** from 1024 wide up: give it `.path`, the whole part.
- **The site's root is 17 px**, so Tailwind's spaces are not multiples of 4. The Light palette is `parchment` in the code.
- His page: `db_write` needs `ifVersion` for what exists, and others write in `board/log` too, so read it just before.

## Where things are

`notes/README.md` says how a drawing is made; beside it `reader.mjs`, `shoot.mjs`, `strip.mjs`, `check.mjs`, `webp-film.mjs`. Each note's own scripts are in its folder; for a page of the website the fullest set is `64-front-page-rest/`. The earlier rounds of suggestions, with his no and its reason in each: `docs/plans/v2.1/suggestions/`.
