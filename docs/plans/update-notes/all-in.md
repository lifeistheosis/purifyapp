# Everything into the build

Ven, January 2, 2027, about 00:04 UTC, with Android 123 in his hand:

> "I want the most latest build with all of the implementations, all of the 80 checklist inside, everything we changed. I want the most latest one finalized so I can test it out while you do the checks. I don't just want small repairs. I want the most latest version with all the animations, all the new screen additions"

And why: "I do remember putting certain things to be changed, as in fully revamped, and on this build I unfortunately still see it the same."

## What changes with it

1. **Every section builds its own pages now, all at the same time,** straight on the branch, on the design's pieces (`system/draw.md`, `app/pieces.css`, `app/looks.css`). Nobody hands a drawing to somebody else any more.
2. **No page waits for a card.** The build in his hand is how he sees a design. One way, no variants.
3. **Builds first, checks after,** for his own phone. Each time a few pages have landed the Overseer cuts a build, and the checker walks it while he uses it.

**What does not change:** nothing of this reaches a store, the website or a reader by this word. SQL, prices, legal text, doctrine and anything sent to readers wait for his typed yes, and 2.1 for the whole gate.

## Who builds what

| Chat | Notes | Write to it at |
|---|---|---|
| The builder of the one design | N14, N57, then Settings whole with Security: N10, N11, N40 | `session_01VuYTwaYnvmdAD3vmQFMGe2` |
| Suggestions: Today and the first steps | N5, N21, N32, N33, N34, then N70 | `session_01VuYTwbxx1yUArCCPjU5pa5` |
| Suggestions: Discover and Search | N18, N26, N28, N29, N30 | `session_01VuYTwaFbagyiBTLpYiaeyK` |
| Suggestions: your own pages | N12, N13, N72, N86, all built; since January 2, 09:14 UTC: N43, then N62 and N69 | `session_01VuYTwab6LWTNZgkyvpGrFt` |
| Commentaries: the Bible | N4, N23, N35, N48, N50, N60 to N68 without N62 | `session_01VuYTwc73g6fdGdr8Z8xLm4` |
| Commentaries: the Library and Ambience | N24, N87, N36, N37 | `session_01VuYTwckpHUNytZLBj1F6zk` |
| Theology: Prayers and the newcomer's pages | N25, N31, N27, N39 | `session_01VuYTwcBs9SigvwbF1sPNHf` |
| Theology: Chants, the player, Orthodox History | N15, N49, N16, N17 | `session_01VuYTwd7NoFzm2W9ztqE7dM` |
| Community: the feed and prayer | N44, N46, N45, N58 | `session_01VuYTwbJ6g5zKK1wxu8BdJY` |
| Community: profiles | N41, N42, N47 | `session_01VuYTwao8dqjq2PKxZpk7YK` |
| The fixes | what the gate and the checker find, N71 with N32's widget, N73 | `session_01VuYTwb9TWRL1o7moP6L9ES` |
| Saint Additions | N51, N52, the next saints' stories | `session_01VuYTwcUo8C9MXZpECamjaL` |
| Admin | N53, N55's page, N79, and every new line in the other twenty languages | `session_01VuYTwdApgEnCvcvxkgRBw9` |
| Purify Wrapped | N85 | `session_01VuYTweDgLdHpJVFhUTKtqM` |
| Posts | N74, N76, by January 31 | by way of the Overseer |

## How a page is made

1. **His words are the brief:** the note in `notes.md` with every line under it, each picture he described, each "Open". Your README ends with that list, line by line: done, or not and why.
2. **A redesign is seen in one look.** Lay your page beside Android 123's in one picture. If somebody who has never seen Purify does not tell the two apart at once, it is not done. Moving a margin is not a redesign, and it is what he found in 123.
3. **It moves.** A page comes in as one piece, each switch goes from one state to the other, a finish is a moment of its own. Nothing bounces. With motion off it stands still.
4. **It holds:** all 22 looks, letters at their largest, Arabic, 360 wide and a phone on its side, an older phone (`node scripts/slow-phone.mjs <page>`). No words over a face. The design rules are `.claude/rules/design.md`.
5. Use what is there. Before you build a thing, look for it: much of what the notes ask for exists and is hard to find.

## How it lands

- **Small and early.** Push each page as soon as it is whole, not all of them at the end. Own files, and a stylesheet of its own beside the component. `app/pieces.css` and `app/looks.css` are the builder's: ask by message.
- Before each push: merge the branch, types, the tests of what you touched, lint, and the app's export with `NEXT_PUBLIC_TEST_BUILD=1 npm run build:android`. The whole suite once for each page.
- Then **one line to the Overseer:** the note's number, the commit, what Ven will see, and what is left of the note.
- **The picture for his checklist:** `checklist/<number>.json` says where the note is seen (`checklist/README.md`). He goes through all 87, before and after.

**New words.** They go into `en.json` alone, all under one part of their own (`chantsNew.`), and a file with that part as its name into `lib/i18n/waiting/` (`lib/i18n/waiting/chantsNew`, one line in it: whose). Admin's chat puts them into the other twenty languages and takes the file away. This sets aside, for the time of these builds alone, the rule that a new line goes into all 21 at once: a store build is refused while the folder holds a part.

**New pictures and sounds** go to the place they will have for good (`public/covers/…`, `public/history/media/…`), each under a new name. **A test build carries by itself whatever the live website does not have yet,** and draws its own copy.

**What waits for a priest's word** stands in a test build alone: `import { TEST_BUILD } from "@/lib/build/testBuild"`. Build the page whole behind it. He shows it to his priest on his phone.

**What needs new SQL** is built with what is there, and the part that needs the table stays off. The SQL lies in your folder, never in `supabase/migrations/`.

**Lists of Churches and parishes** keep exactly the rows the app shows today. A question about a row comes to the Overseer by message, never into a file.

## The builds

| Build | What is in it |
|---|---|
| 124 | The design's step 5 on every page, and Today whole: the streak with its moving flame, the verse to learn, the saint's story |
| 125 and on | One each time a few more pages have landed |

A test build (`test_build` in `android-apk.yml`) makes no file for a store. The next pair for the stores is cut when every note is in, nothing waits (`node scripts/store-ready.mjs`), and the whole gate has passed.
