# Modern English for the prayers

The app's prayers in plain modern English, for readers who do not know the old forms. The owner's word of 2026-12-12:
"a lot of the users ... aren't familiar with KJV language, Old English", and on the wording: "Try and keep it as
canonical as you can. Try to avoid any questionable language that might stir heresy or is just questionable in
general." The plan: `docs/plans/v2.1/modern-english-prayers.md`.

## The rules

1. Thee, Thou and Thy become You and Your: a capital for God, a small letter for the Theotokos and the saints, as the
   traditional text already does.
2. Old verb forms become today's: art to are, hast to have, wast to were; the -est and -eth endings go (fillest to
   fill, lovest to love, gavest to gave, sitteth to sits, proceedeth to proceeds); spake to spoke; "Do Thou now
   enlighten" to "Now enlighten".
3. Words that have left the language become their plain meaning: meet to right, wroth to angry, unto to to,
   heedlessness to carelessness.
4. Kept word for word: the Church's own words (Theotokos, Only-begotten, of one essence, incarnate, Master, Comforter,
   Treasury of good things, the ages of ages, catholic), and words still in use though formal (hallowed, trespasses,
   iniquities, infirmities, abide, commend, magnify, mankind, "for us men", shall).
5. Nothing added and nothing left out. Where plainer English would have to choose between meanings, the old wording
   stays and the line is flagged for the clergy.

## The files

- `changes.json`: the source. Every change is an exact pair on the app's own text (`data/prayers/<file>.json`).
- `review.md`: made from it. Each prayer in modern English with its changes in bold, then the changes one by one, and
  what is for the clergy or for the owner to decide.
- `data/prayers/modern/<file>.json`: made from it, the overlays the app reads (`lib/prayers/modern.ts`): only the
  fields that change, by prayer id, the source line a reader sees under Sources, and the review mark.
- `node scripts/modern-english.mjs` writes them. With `--check` it writes nothing and fails if they are stale; either
  way it fails on a change that matches nothing and on any old form left in a modern text.

## Where it stands (2026-12-12)

- The pilot is drafted: the Morning Rule (8 of its 10 prayers change) and the Evening Rule (9 of its 12), ten texts in
  all, since most prayers stand in both.
- His two calls are made (2026-12-12): the modern Lord's Prayer ("modern lords prayer"), and the traditional text's
  "Holy God, visit and heal" corrected to "Holy One", as its own source prints it ("yes fix holy one and push it").
- No priest reviews Purify at present (the standing note, `docs/editorial-standards.md`, Clergy / theological review,
  item 8), so the modern text is marked awaiting clergy review: item 37 of that queue, and
  `lib/prayers/__tests__/modernEnglish.test.ts`, which runs `--check` and holds the Church's own words.
- His word on where the choice goes (2026-12-12): "add it in the settings of the prayers". Settings has a Prayers
  group, after Reading: English, Traditional or Modern, with the line "Modern English is in the Morning and Evening
  prayers." Traditional until a reader picks (`lib/prayers/english.ts`, on the device). The Morning and Evening pages
  and Your rule read it, over English words alone; the German texts are not touched. On the website from
  `81ca2d50` (2026-12-12), at his yes to the pictures ("yes push it to the web"); in the apps from the next store build.
- Then the rest in batches (about 150 prayers in 25 files), each read before it goes live.
