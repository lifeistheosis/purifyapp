# Modern English for the prayers

The app's prayers in plain modern English, for readers who do not know the old forms. The owner's word of 2026-12-12:
"a lot of the users ... aren't familiar with KJV language, Old English", and on the wording: "Try and keep it as
canonical as you can. Try to avoid any questionable language that might stir heresy or is just questionable in
general." The plan: `docs/plans/v2.1/modern-english-prayers.md`.

## The rules

1. Thee, Thou and Thy become You and Your: a capital for God where the text has one, a small letter where it has one
   (the Theotokos, the saints, and Hapgood's and Brenton's own small letters).
2. Old verb forms become today's: art to are, hast to have, wast to were, didst and its verb to the plain past
   (didst send to sent); the -est and -eth endings go (fillest to fill, sitteth to sits); spake to spoke. An order with
   its "thou" loses the "thou" (be thou my helper: be my helper; do Thou bless me: bless me).
3. The old order of "not" becomes today's: lead us not to do not lead us, cast me not away to do not cast me away.
4. Words that have left the language, or changed their meaning, become their plain meaning: meet to right, wroth to
   angry, unto to to, mine (before a vowel) to my, hearken to listen, nigh to near, yea to yes, shew to show, wherefore
   (therefore) to therefore, them that to those who, heedlessness to carelessness, quicken to give life, suffer (allow)
   to allow. Each of these that needed judgment is in review.md for the clergy.
5. Kept word for word: the Church's own words (Theotokos, Only-begotten, of one essence, incarnate, Master, Comforter,
   Treasury of good things, the ages of ages, catholic, vouchsafe), and words still in use though formal (hallowed,
   trespasses, iniquities, infirmities, abide, commend, magnify, mankind, "for us men", shall, behold, albeit, wherein).
6. Nothing added and nothing left out. Where plainer English would have to choose between meanings, the old wording
   stays and the line is flagged for the clergy. A slip of the traditional text's import (a typo of the scan, a line
   broken inside a sentence, the next prayer's number at the end of one) is not carried into the modern text, and is
   listed for the owner, since correcting the traditional text is his word.

## The files

- `changes.json`: the source. Every change is an exact pair (or a pattern) on the app's own text
  (`data/prayers/<file>.json`): the shared ones first, then those of one prayer (`<file>#<id>`).
- `review.md`: made from it. Each prayer in modern English with its changes in bold, then the changes one by one, and
  what is for the clergy or for the owner to decide.
- `data/prayers/modern/<file>.json`: made from it, the overlays the app reads (`lib/prayers/modern.ts`): only the
  fields that change, by prayer id, the source line a reader sees under Sources, and the review mark. A wording that
  names its own printing (the Creed's English, St. Ephrem's two) has our line before it too, when its words changed.
- `credits` in `changes.json`: our own lines about a text, the one over a prayer and the rule's About. Where one says
  the words are the printing's ("verbatim", "her words"), over the modern words it says "in modern English", or no
  longer says it (the Creed's, where one of the wordings is the printed German).
- `node scripts/modern-english.mjs` writes them. With `--check` it writes nothing and fails if they are stale; either
  way it fails on a change that matches nothing and on any old form left in a modern text.

## Where it stands (2026-12-12)

- Every prayer of the prayer book is drafted: 20 files and 111 prayers (the rules, the five Hours with their Psalms, the
  Akathist, and the prayers Learn to pray quotes), 230 changes, each used. The bows' rubrics are a word-for-word
  quotation of Hapgood, a source rather than a prayer, and stay as printed.
- The Morning and Evening Rules are on the website since `81ca2d50` (2026-12-12), with the choice in Settings,
  Prayers. The rest is on the website since `7ccdfbd0` (2026-12-12), at his yes ("yes push it and fix the errors too"); the
  apps take it with the next store build.
- His calls so far: the modern Lord's Prayer ("modern lords prayer"), "Holy One" in the traditional text ("yes fix
  holy one and push it"), the choice in Settings ("add it in the settings of the prayers"), the rest ("yes do the rest
  of the prayers"), and the traditional text's slips ("yes push it and fix the errors too"): the prayers before
  Communion now read as Hapgood printed them (the scan's pages 572 to 574 read by eye; "the woman of Cana" is her own
  printing and stays), and the Hours' Psalms and the Bible's Psalms they came from read as Brenton printed them
  (16:3, 54:9, 83:2, 84:1 to 3, 85:4, 6 and 8, 100:3 and 5, with their word tags). The modern text did not change.
- Drafted 2026-12-25, his yes 2026-12-27 ("Yes to both prayers"): the prayers after Communion and the prayers for the departed
  (`docs/plans/v2.1/two-prayers.md`), 18 prayers more in 2 files, read the same day by a second reader. In them "terrible" (the Mysteries, the second
  Coming) is "dread", Hapgood's own word for both elsewhere; "your terrible and holy angels", in the third prayer before
  Communion, stands as he approved it. The first of those prayers lost a slip: "you who love mankind has said" is "have
  said". Had he said no, the two files would have come out of
  `changes.json`, `lib/prayers/modern.ts` and `data/prayers/modern/rules/`, and 2.1's note no longer says "In every
  prayer".
- Since 2026-12-26, so that "In every prayer" is true wherever a prayer stands: the words over a reader's own departed
  and living (`lib/prayers/commemoration.ts`), inside the morning and evening prayers and on a prayer campaign's page.
  "O God of spirits" there is page 91's printing under the very changes it has in the prayers for the departed; our own
  English line over the living says "Your servants" for "Thy servants". Both were part of the same ask, and have his yes
  with it (`DEPARTED_PRAYER_MODERN`, `LIVING_MODERN`). With them, two places that showed approved words in the old
  form only: the psalm on a campaign's page, and the sheet that opens a prayer of Your rule. A psalm read from the Bible
  keeps the Bible's words, on that page as in the prayers. `lib/prayers/__tests__/modernPlaces.test.ts` makes the lines
  again from the page and the changes, and asks every screen that shows a prayer's words to read the reader's choice.
- The same day, faults its second reader found, older than these words, mended with them. On the website since
  2026-12-12: under Sources the Creed and St. Ephrem's prayer named their printing alone while their words were ours;
  and the line over fifteen psalms and St. Ephrem's prayer, with About on four pages, called modern words "verbatim",
  "her words" or the translator's own. Seen by testers alone, since campaigns are not open yet: a campaign's psalm
  inside a German reader's prayers stayed in the old words whatever they had picked.
- Known and left: a German reader who opens the English wording of the Creed reads it as printed, with Modern picked
  too (`data/prayers/rules/creed.de.json`; `lib/prayers/useModernRule.ts` leaves a German rule as it is).
- No priest reviews Purify at present (the standing note, `docs/editorial-standards.md`, Clergy / theological review,
  item 8), so the modern text is marked awaiting clergy review: item 37 of that queue, and
  `lib/prayers/__tests__/modernEnglish.test.ts`, which runs `--check` and holds the Church's own words.

## Found on the way: the Bible's Brenton (2026-12-12, for his word)

The Old Testament's English in `data/bible/` came in from a scan, and the slips found in the Hours' Psalms are not the
only ones: "thou has" for "thou hast" stands 78 times in 56 chapters (Psalms, Job, Habakkuk and others), and there are
misread words beside it ("a byword amount the nations" for among; "thou has hast numbered", Job 39:2). The verses the
Hours pray were corrected with the Hours; the rest of the Bible is a cleaning of its own, by the printed page.
Done at his word the same day ("yes clean up the bible errors too"): `docs/plans/v2.1/brenton-cleanup/README.md`.
