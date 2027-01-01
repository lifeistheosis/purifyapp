# What the checker asks of Android 123

For a fresh chat that built none of it (`docs/roles/checker.md`). Android 123 is the first test build with Ven's notes of December 29 in it: the fixes and the first four steps of the one design. It is for his own phone, not for a store. The rule it stands under is the pre-build gate in `.claude/rules/release.md`. The checker says yes or NO to one commit, in `gate-123.md` here, and mends nothing.

**The commit.** Begin on `9ec875ba3c2bd51c2a3d8587825e922d51a0a8f0`. Three small mends of the design come after it (the Bible's front page and what is dark on a pale page), and the Overseer names the last commit in one line. What changed between the two is looked at first then, and the yes is for the last one. The branch goes on meanwhile: nothing pushed after the named commit is this check's business.

**Against what.** The build before, 122, is `af89e2bbc99148042a747aae2dd694f161e947c7`. A test build talks to the live website, which stands at `74e1dd3ae`, not at the branch: what the app asks of it is asked of that code.

**How.** `node scripts/gate/export.mjs --platform android` in a folder of its own, one for each commit, and the pages opened as the apps open them. Tools to take along: `../system/checks/` (`screens.mjs` lists the app's 62 pages; `bars.mjs`, `seen.mjs`, `voice.mjs`, `mock.mjs`), `../fixes/walks/`, `../reader/proof/`, `../community/lag/measure/`, `docs/plans/v2.1/gate-122/checks/`, `scripts/slow-phone.mjs`, the made-up house for a signed-in reader (`docs/plans/v2.1/desktop/made-up-house/`). Four pages at once at the most, never beside a build. His phone is 434 by 964 (at 2.8125), the system's bar 24 high at its foot and about 46 at its top, and his thumb rolls back 4 points as it lifts. Every look at a card or a picture also takes 360 and 390 wide, a tablet (834), a phone on its side, and the largest letters.

**The order.** Row 1 once in Dark, as it is the likeliest place for a bad fault. Then, still on the first commit, what is not about looks: 5, 6, 8, 9, 10, 7, 11, 12, 15. Then on the last commit what is: 1 again in every look it names, 3, 4, 13, 14, and 2 as soon as its run has ended. What the gate's walks prove is not walked a second time by hand. A fault that holds the build is told at once, one message each, with the screen, the look, the width and a picture.

| | Ask | Right is |
|---|---|---|
| 1 | **The first five minutes of a new reader, on his phone's size,** with real touch: the first opening and every first step, Today, Begin and a prayer to its end, the Bible's front and a chapter, a word tapped, a saint, Discover, a chant, Community, You, Settings, and another look picked. In Dark, then the same way in Light, Roses and 2026 Christmas | Nothing cut, nothing empty, nothing dark on a pale page or pale on a dark one, no word that cannot be read, no error in the console, and Back always leads to where he was |
| 2 | **The gate's own walks:** run 53203937572 on `9ec875ba3`, all 84, read with `python3 -I docs/handoffs/gate-2.1-5-walks/actions/read_run.py 53203937572 52390628183`, never by GitHub's green | Each NO is named: new or old, whose, and whether it holds the build. After the last commit, the walks whose screens it touches are run once more |
| 3 | **Every look on every page:** the 62 pages in Light, Roses, 2026 Christmas and True black, before and after a scroll, the pages that stand on none of the builder's sheets first; the other looks on ten pages of ten kinds | One ground, cards that stand out from it, two voices for words, no shadow at the foot. The flowers stand whole at a page's end and over nothing. A drawing of ours wears the look's colors; an icon, a painting and a book's cover never do. Dark, True black and Candlelight look as in 122 on Today's first screen and in the bars |
| 4 | **Faces:** the top of every page that opens on a picture (a saint, a chant, a plan, a council, a theology page, a collection), Today's last card on ten days of each kind, the first week's card on each of its days, in each place it stands and in each state, in English, German, Russian and Arabic | A holy head is whole, no bar, button or word lies over a face, and the church has its whole cross |
| 5 | **One clock** (N25): at 3:59, 4:00, 10:59, 11:00, 16:59, 17:00, midnight and 0:30, and across the change of the clocks: Today, Pray, a reader's own rule, a reminder's door, and what the app hands to the widgets. The widgets' Java and Swift are read | Morning from 4:00, Midday from 11:00, Evening from 17:00, the same on every screen. In another language the Midday prayers, which stand in English alone, say so kindly or step aside |
| 6 | **The Bible,** in the World English, the King James and a downloaded one: a chapter opens (N3), its name beside the buttons while it is read aloud (N2), a word tapped and its plain meaning first (N60), its Greek at one weight, the Fathers' sheet (N61), the next chapter past the end, and a mended Bible that comes quietly | No word moves after it is drawn; the card opens the word that was touched; the plain line is true to the verse, and where there is none the card says what it said before. The Portuguese Bible as the live website has it today is still downloaded and read, and no book is ever half old and half new |
| 7 | **What a finger does,** with a slow thumb, a quick one, one that rolls back, one held still half way, and the app busy for 80 ms as it lifts: the bars (N22), what floats (N38), a press (N19), a held link (N20), a short page (N7), the page after the keyboard (N1, and Android's own), the notice about less motion | The bars go with the finger at one pace both ways, rest whole or gone, and stay on short pages and in Settings. Nothing is left standing half made, nothing jumps, no grey box, and the notice covers no button |
| 8 | **The prayer rope:** the page, a tap, a quick run of taps, Up close, the blue wreath of a picture that travels (N6, N8) | It opens without standing still, no bead is missing in any frame, and the count is as it was |
| 9 | **A reader's account, in the made-up house:** sign in, sign out with and without a signal, a second account on the same phone straight after the first, an answer about Plus that comes after five seconds, Export, an address with a `#` | Nothing of the first account is shown to the second. The Plus button and the looks are what the account has, also when the answer is late, and nobody gets Plus who has none. The exported file holds the reader's own things and nothing of the phone's |
| 10 | **Community and a member's sheet** (N47): the first posts, a tab and back to All, a reaction, a post of one's own, a block, a mute, a deleted post, another look on one's profile, twenty members opened one after another | The list waits as it was left, yet nothing that was taken down, blocked or muted is shown again. A reaction stands once. A sheet goes up once and stays |
| 11 | **No network:** the app opened for the first time without one, and again after it was used; every tab, a downloaded chapter, a prayer, the calendar, Saints | What the app carries opens, what it does not says so, and nothing spins for good |
| 12 | **An older phone** (`scripts/slow-phone.mjs`, processor six times slower), this commit against 122: Today, Discover, a chapter, Community, the rope, a saint, Settings; then the size (`scripts/export-size.mjs`) | None slower than 122 by more than the scatter of single runs; 240 MB on a phone and 85.0 packed at the most |
| 13 | **Arabic and German, at his size,** and letters half as large again, strong contrast, less motion: the walk of row 1 | Sides mirrored, titles whole, one hand on every screen, nothing over anything |
| 14 | **Words:** what the app says of itself, in the note of 2.1, in Settings, on the Plus page, in What's new and in each empty state | No line names a page that is gone or promises what this build does not do, what is free and what is Plus above all |
| 15 | **His notes:** the table below. Each test is laid on 122's code in a folder of its own and run | It fails there and passes here. Where a note has no test, or only its look can be told, say so |

## His notes that are in it

| Note | In it since | Its test |
|---|---|---|
| N1, the top bar stays at the top | `14d212dad`, `1f4f2a526` | `lib/ui/__tests__/keyboardFlag.test.ts` |
| N2, the chapter's name in the bar | `f44a765a8` | `lib/bible/__tests__/dockNamesWhole.test.ts` |
| N3, the words that moved | `818fa2aa4` | `lib/bible/__tests__/wordsAndMarksTogether.test.ts` |
| N6, the wreath as a picture travels | `9c55657f9` | `lib/ui/__tests__/routeMotion.test.ts` |
| N7, a page that fits does not scroll | `5dd09780a`, `32dd51573` | `lib/ui/__tests__/shortPagesHoldStill.test.ts` |
| N8, the rope Up close | `23ba565c8` | `lib/prayers/__tests__/ropeGlide.test.ts` |
| N14 and N57, the themes and one design, steps 1 to 4 | `fd3f70b4f`, `501c19396`, `6bb8f656f`, `4759f4d2d`, `c410b5da3`, `23889b239` | `lib/looks/__tests__/`, `lib/ui/__tests__/titles.test.ts`, `clearBar.test.ts` |
| N19, the grey box of a press | `65162c123` | `lib/ui/__tests__/pressShape.test.ts` |
| N20, a held link | `31083d0ac` | `lib/ui/__tests__/nothingLifts.test.ts` |
| N22, the bars with the finger | `1c1a5a80d` | `lib/ui/__tests__/followFinger.test.ts` |
| N25, one clock (the page itself is drawn later) | `fec0338c4` | `lib/prayers/__tests__/oneClock.test.ts` |
| N38, what floats comes and goes gently | `58925e358` | `lib/ui/__tests__/goesSoftly.test.ts` |
| N47, a member's sheet | `0c4401206`, `b47ef9108`, `e4ed1a250`, `35620ab96`, `2a617534f` | `lib/profile/__tests__/doorRoom.test.ts`, `lib/community/__tests__/feedStands.test.ts` |
| N56, an older phone | `dd57c2390`, `ef5ece254`, `ca083b6a2`, `73bd2a704` | `lib/build/__tests__/asksOnce.test.ts`, `lib/supabase/__tests__/askWho.test.ts` |
| N60, a word's plain meaning | `0a8d7ac34`, `0efa93a8a`, `0c72a0ab5` | `lib/bible/__tests__/plainMeaning.test.ts` |
| N61, the Fathers' sheet | `d1b814fc9` | `lib/bible/__tests__/commentaryHost.test.ts` |
| Today opens with its picture, and the first week's card under the readings, in its new look (December 29, in the chat) | `66d9f23ce`, `737cb09ac`, `546fc7b57`, `14b614571`, `cd5e7ccc4` | `lib/today/__tests__/firstScreenPictures.test.ts`, `lib/onboarding/__tests__/weekPicture.test.ts` |

Found by us and mended in it: Sign out without a signal (`68c934840`), a phone's leaving is said until it is heard (`3495c9a47`, `f75ebd27c`), an address with a `#` (`7c5657035`), a late answer about Plus (`1aa1b8115`), Export (`8969bd6ab`), the notice about less motion (`ce0d6b448`), a mended Bible (`9ed0568cd`, `52c73db03`), Today's last card (`c2203d817`).

## Known, and not reported again

- What `../system/left.md` names, and "Known, and not of this step" in `../system/built.md`: the sizes of titles, Community's small profile button and its words at the left in Arabic, the words over the face on Prayers and on a chant's page unless the last commit frees them.
- The fasts of January 2, 3, 5 and 6, and "wine and oil" on Great Saturday: they wait for a priest. "Commemorated today" under 1054, 1204 and 1453, on days months away. The seven lines on the councils that a priest reads.
- The export walk's "Pentecost, sharp", twice.
- Nothing here yet, and not missed: Today in its shorter form, the saint's story, the new Prayers, Discover, Community, Settings and Search.

## Not to be proved here, and said so at the end

A real phone: Android's own grey rectangle, both widgets on a home screen, a notification, a purchase, the keyboard of a real phone. Apple's own engine, and the iPhone widgets' Swift, which a Mac compiles first. Ven walks the first five on his phone (`docs/PHONE-WALK.md`).
