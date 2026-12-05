# Gate 2.0-1: the pre-build gate for 2.0's first test build

## His word: the build before the gate (2026-12-04, about 21:24 UTC)

Told that the full check at phone size takes roughly 15 hours of machine time, with "shorter" offered, he wrote: "send the apk". So test build 102 reaches him **before the gate has passed**, by his word, against the standing rule ("No test build reaches him until it passes the pre-build gate", CLAUDE.md). The gate keeps running on the same code; whatever it finds is mended in the next test build, and named to him.

## What was checked before the build

- The head's app code is `7ac6d3c3` (the note, the headline in 21 languages, the six version numbers at 2.0); the commits after it are records only.
- `npm run typecheck` (the push guard, on `7ac6d3c3`), `npm run test:unit` (1,366 files passed, 2 skipped; 16,405 tests passed, 13 skipped), `npm run lint` (0 errors, 1 warning).
- The gate's export: `node scripts/gate/export.mjs` from `e60281de6`, exit 0: the store workflow's switches, the main web's public anon key (not printed, not saved), the release-day switches as the tree holds them (CAMPAIGNS_OPENING "testers", PICTURES_IN_STORE_BUILDS false, CAMPAIGN_NOTICES true, JULY_GROUPS_GO true, CARE_NOTE_SEND true). The store's own NEXT_PUBLIC_EIKON_BOX_ENABLED cannot be read here: the gate's export runs with it unset, the build with the store's secret.

## The build

GitHub Actions, "Android build", run 47428357602 (number 102), on `ccr-07896cf2-bo0afd` at `14cff528`, local-first, the main web, published to the release `android-release`.

## The gate (running)

`docs/handoffs/gate-20-walks/chain20.sh` on the export's 132 screens in eight chunks, at 390 by 844, a new reader, online: the four tools' self-tests; the export's own walk with no network; part 3 (`scripts/gate/gate-tests.txt`); part 5 (`notes-old20.sh`, each mended 2.0 fault's test on the 1.9 store build's `6700c2e65` and on the head); part 1, the tap walk in English; part 2, checkMock on five palettes in English and Arabic, the motion walk on, the light looks, the motion walk reduced, the loaded walks; part 1 again in Arabic. The tablet and computer sizes are not walked for a phone build. The results are written here as they land.

## Results so far

- **The four tools' self-tests: pass** (tap walk, guardrail walk, motion walk, checkMock), 21:22 to 21:24 UTC.
- **Part 3: pass.** `scripts/gate/gate-tests.txt`: 63 files, 959 tests passed.
- **Part 5: pass.** Every fault mended for 2.0 (SCOPE section B) has a test that fails on the 1.9 store build's `6700c2e65` and passes on the head (`notes-old20.txt`): B1, B4, B5, B7, B8, B9, B10 and B13 fail there on their assertions; B2, B3 (`tabLit`), B11 and B12 fail there to load, what they prove having not existed. B6 has no test (four switches no walk could reproduce; the motion walk meets them). All 16 runs pass on the head.
- **The export's own walk:** its first run could not start its browser (the project's Playwright names a browser this machine does not have; `export-walk.mjs` takes the session's in `PW_CHROMIUM`). Run again at 21:27 UTC with it. The chain was restarted then, with every walk's output kept outside the repository until the walk has run to its end.

## Test build 102, handed over (2026-12-04, about 21:38 UTC)

His word again at about 21:27 UTC: "send the apk and just do the checks while I'm using it". Run 47428357602 (number 102) passed at 21:35 UTC on `14cff528`; `app-release.apk` (92.9 MB), `app-release.aab` and `app-debug.apk` are on the release `android-release`, and the link answers. No native dependency, plugin or keep rule has changed since the 1.9 store build (`git diff 6700c2e65..HEAD`: build.gradle's versionName alone), so R8 shrinks it as it shrank 1.9. Named to him before he walks it: the gate has not finished (his choice), and Keep Plus (SCOPE A5) is in the build still waiting for his yes.

## The export's own walk: 172 checks failed, sorted (run 21:27 to 22:11 UTC)

Every section on the gate's export with no network: 172 checks failed in 29 sections. Each was read against the export and the code. Two are real faults, one is a question for him, and the rest are checks still reading the pages of 1.8 or 1.9.

**Real faults, mended, each with a test that fails on the old code:**

- **The verse's light was wider than a phone** (section 8). The soft light behind the verse of the day, a remembered verse and a kept verse was 380px wide, so on a 360px phone it stood 10px past each edge (the page clips it, but it is a box past the phone). Now `min(380px, 100vw)` in all four places (`components/today/VerseOfDayView.tsx`, `components/today/RememberCard.tsx`, `components/you/KeptVerse.tsx` twice); `lib/ui/__tests__/verseLightFits.test.ts` (`4954d15b`). Walked again on the export of `43c58ddf`: section 8 passes whole (a work's top bar ends inside the screen, 360 of 360).
- **A reader's links were cut** (part 1, chunk 2, Community). In a reader's About sheet a long shop address ended in an ellipsis, so the reader could not see where the link leads. The links now read whole, wrapping where they must (`components/community/profile/ProfileCard.tsx`); `lib/profile/__tests__/linksWhole.test.ts` (`debc83a0`).

**A question for him (section 33).** Genesis 1 at 360px with the Greek on: verse 1 begins 537px down a 780px screen, under Before you read, the Fathers' note and the Hebrew source note (both there since 1.9). One way: fold the two notes into Before you read so the first verse rises. Not a fault of 2.0; it waits for his word.

**Checks still on older pages, brought to 2.0 and run again on the gate's export until they pass:**

- `0094d33d`: sections 14, 17, 26, 28, 32, 38, 41, 42, 43, 46, 48, 59, 67, 70 and 75 (one top bar and the page's own heading; Listen in the foot pill and Pause in the reading dock while it plays; the event page's glide read once the page stops; the prayer book's fold read as the change inside the page it is now; History's plates on their preview offline, by design; the support page and the You list as 1.9 and 2.0 rewrote them).
- `4954d15b`: 23 (the fast in words on Today, Pascha's count under the saint's name), 25 (Discover's press cards), 30 (a content pack made after the build; the board message in the bell since 2026-11-29), 35 (John's cover, carried in the apps), 64 (2.0's computer verse tools: no hover circles; a click opens the verse's window, a double click marks it, and a Father's work opens its menu).
- `43c58ddf`: 31 (the running line's fade rises with it), 39 (an unlit prayer line steps back to the palette's own dim, 0.7 on Dark, by one office; the hour's prayer is in Today's lead since 1.9), 40 (writing in the journal is a page of its own since 1.9: Back and one Done at its head, the tools in the sheet the round + opens; the whole journal walk passes on it), 51 (the work pill's shown name, not the widest names held unseen under it), 63 (the print's words without each paragraph's keyboard door, new in 2.0).

## Part 1, the tap walk in English (390 by 844, a new reader, online)

- Chunk 1: 17 screens, 297 controls tapped, 0 failed.
- Chunk 2: 17 screens, 438 controls tapped, 2 failed. (a) Agni Parthene's Next: Psalm 117: Back came back with the control 56px higher on the screen. Not a fault: the tap started the chant, the Now Playing plate rose, and the dock over the tab bar was lifted above it (`.now-playing-lift`); the reader's place on the page was kept. The walk now judges a docked control's return by the page's own scroll, and its self-test holds both cases, kept and lost (`debc83a0`). (b) The reader's links, above.
- Chunk 3: 17 screens, 320 controls tapped, 0 failed.
- Chunk 4: 17 screens, 355 controls tapped, 0 failed; 56 sheets, menus and dialogs held to checkMock's rules, 0 failed.
- Chunk 5: 17 screens, 540 controls tapped, 0 failed; 11 sheets, menus and dialogs held to checkMock's rules, 0 failed.
- Chunk 6: 17 screens, 656 controls tapped, 0 failed.
- Chunk 7: 17 screens, 226 controls tapped, 0 failed.
- Chunk 8: 13 screens, 267 controls tapped, 0 failed.

Words over a picture that the pixels cannot answer (the councils' map, drawn on a canvas) are left for the eye in every chunk, as in every gate.

## Part 2, checkMock with pixels on five palettes (390 by 844)

- English, chunks 1 to 8, and Arabic, chunks 1 to 8: 132 screens each, every screen clean but one in each language: What's new's "All 6", "All 7", "All 8" and "All 9" were 42.2 to 43.3px wide, short of 44 by 44. Mended in `a08f0d75` (`lib/whatsNew/__tests__/releaseCard.test.ts` fails on the old code). Left for the eye in both: "Walking with Job" on /walkthroughs/ and /walkthroughs/job/, words on a dark island with a picture under them.

## The motion walk, motion on (CPU 4x, 390 by 844)

Eight chunks, 1,551 controls tapped, 14 findings: nine were faults in six places, all mended; one was the walk's own; four ran while the machine was loaded by other work and wait for the next gate:

- Chunk 1, Before you read (1 Chronicles 1): the chapter pushed down 64px in one frame. Glides where it stands (`f397223c`, `lib/ui/__tests__/foldGlide.test.ts`).
- Chunk 2, Chants: Greek, Serbian, Arabic and Contemporary shoved the rows under the chips 64 to 255px. Agni Parthene's Both pushed the English 33px. Both move as a tab does (`f397223c`).
- Chunk 2, Community's "2 replies": smooth on the screen; the walk's own blind spot (it looked for the first move's parts only in the last screen, where the replies had pushed them under the tab bar). The walk now also judges a step where its move rests, strictly, and its self-test proves it both ways (`f397223c`).
- Chunk 3, Fasting's day: its switch began its slide late on a busy phone, 29px in one frame. Let down in the house's move (`f397223c`).
- Chunk 8, What's new's Collapse all: December shut and the months rose 140px in one frame. Expand all and Collapse all move as one month's tap does (`8a79b292`; proved in Chromium with the real move code: the change made inside the view transition, the shift under its picture).
- Chunk 8, Job 1's Put it in order: the moments' own box, which paints nothing, set 79px down under moments held by their glides. It glides with them now (`8a79b292`; proved in Chromium: one layout shift, the box alone, before; none after).
- For the next gate, run alone: chunk 4's arrival on Apollinarianism (5.6s), Prayers blank for 533ms and /plan/ blank for 433ms; chunk 6's piece link to itself in "Complete the prayer corner" (56% in one frame at 250ms). Chunk 4 and chunk 6 ran beside a typecheck and the unit tests. Probed alone at the walk's pace on the same export, the piece link passed three times in three.

`lib/ui/__tests__/gateTwentyMotion.test.ts` holds every mend above and fails on the code the walk read.

## The light looks (390 by 844)

English chunks 1 and 2, Arabic chunks 1 and 2: every screen clean (Arabic 2 ended 06:21 UTC, 17 screens, nothing failed).

## Stopped, 2026-12-05 about 06:25 UTC

The chain was stopped after the light looks' Arabic chunk 2, to walk the head instead: the remaining walks of this export (the light looks 3 to 8, the motion walk reduced, the loaded walks, the tap walk in Arabic) would have read an export without any of the mends above, about seven hours to re-find them. Gate 2.0-2 runs the whole chain again on an export of the head: `docs/handoffs/gate-21-walks/chain21.sh`, its part 5 in `notes-old21.sh` (build 102's notes and this gate's mends on `14cff528`, the commit build 102 was cut from). Its record is `gate-2.md`.
