# The Greek beside the World English Bible (2.0): the plan

His word, 2026-11-29: "add interlinear greek to the WEB bible version (OT and NT) ... (and this will be for v2.0 release)". Planned by a side chat (session_01VuYTwam9LBwuhS6VoovfBJ) for the arbiter. **Plan only: nothing is built until his yes.** Every number below was measured on 2026-11-29 on this branch (the scripts are not kept; each is a few lines, rerun in the build).

## 1. What the interlinear is today

- **Where:** beside Brenton (Old Testament) and the KJV (New Testament), when the reader turns on Interlinear. The Greek verse stands under each English verse; a Greek word opens its dictionary entry (Strong's, the Open Scriptures lexicon, CC BY-SA, from Strong's 1890).
- **New Testament Greek:** Nestle 1904 with Strong's numbers and Robinson's parsing, public domain (`data/bible/original`). The KJV is tagged word by word with Strong's numbers (kaiserlik/kjv, public domain, `data/bible/english-tagged`), so an English word lights and opens its Greek word (`lib/bible/wordAlign.ts`).
- **Old Testament Greek:** the Septuagint from eBible's grclxx (public domain; its printed edition is not confirmed, `lib/bible/greekText.ts`), Strong's numbers, no parsing. Brenton's English is linked to it word by word by a model learned here (`scripts/tag-septuagint-english.mjs`, 95% of lit words right when measured on 2026-10-01; this line said "verse by verse only" until the build found it). It stands beside Brenton in about 3 chapters in 4: 240 of 1,102 are numbered apart and show a note, and 5 books have no Greek (Ezra, Esther, 2 Maccabees, the Prayer of Manasseh, 2 Esdras). The Hebrew (1.9) stands beside the Old Testament too.
- **Files:** `app/bible-data/interlinear/<book>/<chapter>.json`, static, inside the apps (34.4 MB, 1,263 files).
- **The WEB** is a download (`public/bibles/en-web/`, 5.1 MB, eBible's `eng-webbe`, 2020, public domain), drawn by `components/bible/DownloadedChapter.tsx`, which shows no Greek.

**A fault found on the way (1.9, in readers' hands):** on a chapter shown in any of the seven downloaded Bibles, the Interlinear switch still shows (`components/bible/ChapterScreen.tsx:241` and `ReaderMoreSheet.tsx:113` read the English chapter's `showInterlinear`), and turning it on changes nothing, because `DownloadedChapter` never reads it. A tap that changes nothing. This plan mends it: on the WEB the switch works, and on the other six it hides while they are shown.

## 2. What the sources can carry

The WEB's own source file carries Strong's numbers: Greek numbers on 162,300 words of the New Testament, Hebrew numbers on 520,393 words of the Old (its Hebrew books only; the deuterocanonical books have none). Read today from https://ebible.org/Scriptures/eng-webbe_usfm.zip (sha256 c3c06c3dc1909568f4017840f7ba657ae7341c3bd895696b9211a44c30bc5a75; its words match the copy readers have in all 7,953 New Testament verses). Its copyright page: "It is in the Public Domain. However "World English Bible" is a Trademark", which binds only a changed text; nothing here changes a word.

### New Testament: verse by verse, all of it. Word by word, for 7 content words in 10

- **Verse by verse:** 7,940 of the WEB's 7,953 verses get their Greek, from the Nestle 1904 the apps already carry. The numbering is the KJV's but for one place: the WEB's Romans 14:24 to 26 (the doxology, where the Majority Text sets it) is the Greek's 16:25 to 27, which the Compare map already places. The 13 with no Greek are the ones the KJV page lacks today: 11 that Nestle's text leaves out (Matthew 17:21, 18:11, 23:14; Mark 7:16, 9:44, 9:46, 11:26, 15:28; Luke 23:17; Acts 28:29; Romans 16:24) and 2 it joins to the verse before (Acts 19:41, 2 Corinthians 13:14).
- **The WEB's own numbers cannot be trusted alone.** Held to the Greek and to the KJV's tags: "the" carries the number of καί ("and") 5,257 times and of ἐν ("in") 3,428 times, and of the article only 505 times; 1 word in 3 disagrees with the KJV on the same word; 6.9% of verses pass with no visible error. John 1:1 has "the" and "with" as ἐν and "beginning" with no number. These were made by machine.
- **What holds: two sources, and content words only.** (1) The KJV's tag is carried over where the WEB has the same word at the same place in the verse (the tags the KJV page shows today). (2) Otherwise the WEB's own number is kept only if it stands in that verse's Greek and the KJV renders that number with that English word at least 3 times (and in 1% of its renderings or more). Function words (the, of, to, and, at and their like) get no link. **Result: 54,360 of the WEB's 77,587 content words linked (70.1%).** The rest open no Greek, as a word with no partner does today.
- **Checked by hand on random samples:** 13 of 14 carried-over links right, 17 of 18 kept WEB links right (the miss was "At" as πρός, a function word now left out). Too small to ship on: the build is held to a recorded check of 300 random links, 97% right or better, or the New Testament stays verse by verse.

### Old Testament: verse by verse only, for about 6 chapters in 10

- **No word links, ever.** The WEB's Old Testament is translated from the Hebrew, and its numbers are Hebrew Strong's numbers: they name Hebrew words, not Greek ones. The Septuagint is a different text in places (Jeremiah's order and length, Job, Proverbs, 1 Kings, the additions in Esther and Daniel). Verse by verse is all the sources carry.
- **Numbering:** the WEB numbers the Psalms as the Hebrew (its 51 is the Septuagint's 50), keeps Malachi in 4 chapters (the Greek's 3:19 to 24) and Joel in 3 (the Greek has 4), and sets Jeremiah 25 to 51 in another order. The Compare map (`data/bibles/maps/en-web.json`, from the Copenhagen Alliance's mappings, CC BY-SA 4.0, credited, already in the apps) places 87% of the WEB's Old Testament verses at the app's verses.
- **Measured:** through the pairing the app already has, 18,491 of the WEB's 29,068 Old Testament verses can have their Greek (63.6%). Pairing the WEB with the Greek directly, with the same tested function (`lib/bible/septuagintPairing.ts`), adds about 5 points (66.1%) for 0.8 MB more Greek: not worth it now.
- **The rule: a whole chapter or none.** A WEB chapter shows the Greek only when every verse of it has its Greek; otherwise it shows the note Brenton's chapters already show ("The Greek of this chapter is numbered differently from this English, so it is not shown beside the verses here.", `bible.greekNumberedApart`, already in the 21 languages). Outside the Psalms that is 615 of 951 chapters, 61.3% of their verses. No half-built chapter.
- **Mostly without:** Proverbs (the map leaves it out whole), the 5 books with no Greek, Obadiah and the Letter of Jeremiah; under half: 1 Kings 25%, Joel 27%, 1 Esdras 30%, Zephaniah 34%, Haggai 39%, Nahum 40%, Sirach 48%.

## 3. Sources and credits

All public domain and verbatim: Nestle 1904 and the Septuagint (both already in the apps), the WEB and its numbers (eBible), the KJV's tags (kaiserlik/kjv), Strong's numbers. The verse places are the Copenhagen Alliance's (CC BY-SA 4.0), credited as Compare credits them; the lexicon is as today. No text is written or changed: the WEB's words are drawn as they are, and the links are a file beside them. One new line, in 21 languages, credits the Greek on a WEB page.

**The other Greek for the New Testament, not recommended for 2.0:** the Patriarchal text of 1904 (Antoniades), the Church's own and Byzantine like the text the WEB translates (`byztxt/greektext-antoniades`, "Public Domain", with Strong's numbers and parsing, by its README; its files are not yet read). It would bring back the 11 verses and most small differences, but it is a second Greek New Testament (about 5 MB more in the apps, 6 to 8 more hours), the KJV page would keep Nestle, and its accents must be checked first: the app left Robinson's Byzantine text for Nestle because the public files lacked them (`faq.nestle`).

## 4. Size, and the apps in readers' hands

- **Added to the apps:** under 1 MB, the New Testament's word links (0.82 MB measured), as new static files (`app/bible-data/web-greek/<book>.json`, a `force-static` route), fetched by relative address. The Greek is the apps' own (0 MB), and so is the verse map (0 MB).
- **The 1.9 apps:** nothing under `public/bibles/` changes (the apps stream it), no interlinear file changes, nothing is renamed. Files are only added, and the 1.9 apps never ask for them. `scripts/apps-compat.mjs` holds every push.

## 5. The screen

- The WEB with Interlinear on looks as the KJV does: the Greek verse under each WEB verse, its words open the dictionary, and in the New Testament a linked English word lights and opens its Greek word. Drawn by the same code: the Greek line comes out of `components/bible/VerseRow.tsx` into a component of its own, used by `VerseRow` unchanged and by `DownloadedChapter`.
- Before it is built: a mock-up from the app's own components rendered from the native export, at 390 first, then 800 and 1032, `checkMock` passed on it (five palettes, 44px, mirroring in Arabic), each choice justified, and his yes.

## 6. Tests to add

1. `lib/bible/__tests__/webInterlinear.test.ts`: known places (John 1:1; the WEB's Romans 14:24 at the Greek's 16:25; its Psalm 51 at the Greek's 50; Malachi 4 and Joel 3 as they fall), the 13 New Testament verses named, and every chapter whole or none.
2. The word links: each link's number stands in that verse's Greek; each linked word is the WEB's own word in the copy readers have; no function word is linked; the 300-link record exists and is 97% right (the test fails until it is).
3. The switch: works on the WEB, hidden on the other six while shown, the English pages as before.
4. The KJV's and Brenton's interlinear files byte for byte as before, and `apps-compat` green.
5. The pre-build gate's walk on the export (CLAUDE.md).

## 7. Risks

- **The Greek is not the WEB's own Greek:** a critical text beside a Majority Text translation, the Septuagint beside one from the Hebrew. A reader will meet a Greek word with no English, or the reverse. Answered by the credit line, the note and links only where two sources agree.
- **Wrong word links:** about 1 in 20 in the samples; held to 97% on 300 or left out.
- **A patchy Old Testament:** 4 chapters in 10 show the note, and some books nearly all (1 Kings, Joel, Proverbs). His call below.
- **eBible's file has changed since 13 November** (another sha256): its words still match, so the build reads every verse against the copy readers have and stops on one that differs.
- **`VerseRow` draws every English chapter (1,399 lines):** taking out its Greek line could move the KJV page; held by screenshots before and after.
- **This container has no `node_modules`:** the build starts with `npm ci`.

## 8. Effort

| Part | Hours | Tokens (mostly read from the cache) | About |
|---|---|---|---|
| A: verse by verse in both Testaments, the switch mended, the mock-up | 10 to 14 | 25 to 35 million read, 0.5 million written | $35 to $50 |
| B: the New Testament's word links, with the 300-link check | 4 to 6 | 8 to 12 million read, 0.2 million written | $10 to $20 |

The export's walk is counted in 2.0's gate (`SCOPE.md`, E). This plan took about 200,000 tokens.

## 9. His calls

1. **A:** the Greek beside the WEB, verse by verse, in both Testaments (the Old in about 6 chapters in 10, the note elsewhere)? Or the New Testament only?
2. **B:** word links in the New Testament, held to 97% on 300 links? Yes or no.
3. **The New Testament's Greek:** Nestle 1904, as beside the KJV (recommended), or the Patriarchal text (about 5 MB and 6 to 8 hours more).
4. **The switch on the other six Bibles:** hidden while they are shown (recommended), as part of A.

Recommended: A and B, with Nestle. On his yes the arbiter adds this to `SCOPE.md`, section C.

## 10. His answer, and what was built (2026-11-29)

His word: "dont worry about price. lets just get the job done for v2.0". So A and B, with Nestle and the switch hidden on the other six, as recommended.

- **The places:** `scripts/bibles/web-greek.mjs` writes `data/bible/web-greek/<book>.json` (70 books, 0.77 MB in the export) from the copy readers have, the Compare map and the app's own pairing (`greekAlignment`), and `app/bible-data/web-greek/[file]` serves them as static files inside the apps. A chapter has its Greek by one of two rules, each one for one: the Compare map places every verse; or the chapter is numbered as the app's (the Psalms by whole psalms), its verses' lengths pair one for one with the app's English (`pairsOneToOne`), and the map places none elsewhere and at least half here. **New Testament: 260 of 260 chapters, 7,953 verses. Old Testament: 679 of 1,102 chapters (61.6%), 16,085 of 29,068 verses (55.3%).**
- **The links:** **50,420 of the 77,232 New Testament words that carry meaning (65.3%).** The rule as built: the KJV's tag on the same word at the same place, else the WEB's own number where the KJV renders it with that word (3 times and 1% or more); never a small word (`FUNCTION_WORDS`, with "even", "though" and "although"); never καί, the article, εἰς or ἐν (`UNLINKED_NUMBERS`); and none where a number stands more or fewer times in the English than in the Greek (`evenLinks`).
- **The check by hand** (`data/bible/web-greek/check.json`): the first 300, on the first rule, were 290 right (96.7%), under the bar, so the links did not ship as they were; their ten misses set the rule above. A fresh 300 (seed 20261130) on the rule as built: **299 right (99.7%)**. The miss: 1 Peter 5:5, "one" of "one another" lit as πάντες. `lib/bible/__tests__/webGreek.test.ts` fails under 97%, and when a link checked is no longer in the data.
- **The screen:** the Greek line came out of `VerseRow` into `components/bible/GreekLine.tsx`, its markup as it was, and the word study into `components/bible/useWordStudy.tsx`; `components/bible/WebVerse.tsx` draws a WEB verse with the Greek beside it, as the English is drawn with Interlinear on. The Greek says its own place where the app numbers it otherwise ("50:1" beside the WEB's Psalm 51:1). A chapter without Greek shows `bible.greekNumberedApart`. One new line, in 21 languages, names the Greek beside the WEB (`bible.downloads.greekBeside.nt` and `.ot`), after the WEB's source line.
- **The switch** (the 1.9 fault): `interlinearOffered` (`lib/bible/webGreekIndex.ts`) decides it for the computer's toolbar and the phone's sheets alike: over the English as before, over the WEB where its book has the Greek, over no other downloaded Bible.
- **The 1.9 apps:** `node scripts/apps-compat.mjs` at the build's head: 1,150 streamed files, 0 missing, 0 changed; every `/api/` address they ask for has its route.
- **The export's walk** (`node scripts/gate/export.mjs` at `5315d5a0`: 208.4 MB on disk, under the 240 MB ceiling), as the Android shell shows it, with real touch taps: the WEB downloaded from the version sheet; Interlinear Greek from the ••• sheet; the Greek beside all 51 verses of John 1 and all 31 of Genesis 1; a Greek word's card, and "Word" opening Λόγος with "Word" over it; the WEB's Psalm 51:1 beside the Septuagint's 50:1; Genesis 5's note. `checkMock` with pixels, on the five palettes and the fourteen looks, at 390, 800 and 1032 and in Arabic: every check passes. Over the Synodal: no switch and no Greek, with the switch on. The English as before: the KJV's Greek beside all 51 verses of John 1 and its card, Brenton's Greek and Hebrew beside all 31 of Genesis 1. Picture: `web-interlinear-390.png` (John 1, the card, Psalm 51, Genesis 5).

Found on the way, not mended here (not this chat's files):
- **Mended the same day by the arbiter, in every Bible's map** (`READ_BY_WORDS` in `scripts/bibles/compare-map.mjs`; `docs/plans/v2.0/since-1.9.md`, Fixes); the Greek's files did not change. It read: **The Compare map places two WEB verses twice** (`data/bibles/maps/en-web.json`, 1.9): Genesis 5:31 at the app's 5:31 and 6:1 (its run `[1, 1, 5, 31, 32]` cannot say that Brenton's 6:1 is the WEB's 5:32 and 6:1, across a chapter), and Psalm 13:5 at the app's 12:5 and 12:6. Compare shows the wrong WEB verses there. Here, those chapters simply have no Greek.
- **`lib/journal/__tests__/waysIn.test.ts` fails on the branch** since `b8325151` (the account's list in his order): it still looks for `/prayers/personal` after the Florilegium on You.
