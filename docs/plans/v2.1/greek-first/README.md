# The Greek first beside the Old Testament (2.1)

His word, 2026-12-18, relayed by the overseer: "the Old Testament uses the Westminster Leningrad Codex. Make the Greek (the LXX) the standard, as the Apostles used it, and keep the Hebrew as a choice, clearly told apart: the interlinear button offers Greek and Hebrew, not one. Add a short footnote that the Greek is the Church's standard, and a 'Why the Greek?' answer: it is what the Apostles used, though the Hebrew is older. Build it; show him the design first."

## Before

With the interlinear on, an Old Testament chapter showed the Greek beside each verse and the Hebrew under it, both at once, under a note that began "The Hebrew text (the Westminster Leningrad Codex)". The Greek was there, but the page led with the Hebrew.

## The drawing

Built, held dark by `GREEK_FIRST` in `lib/bible/otOriginal.ts` until his yes. Drawn at 390 px from the app's own parts (the dev server, not the native export; the parts are the same). `checkMock` passes on all three: contrast on all five palettes, 44 px targets, no stripe, no rays, no sparkle, no em dash.

1. `1-greek.jpg`: the first time a reader turns on the interlinear in the Old Testament.
2. `2-why.jpg`: "Why the Greek?" opened.
3. `3-hebrew.jpg`: the Hebrew chosen.

## Each choice, and why

- **Two parts, Greek and Hebrew, over the chapter.** The app's own switch (the one on the Bible tab's Old and New Testament). Why: he asked for the button to offer both, not one; this shows the choice where the reader reads, not hidden in a menu.
- **Greek first, and chosen until the reader picks the Hebrew.** Why: it is the Church's Old Testament and Purify's English (Brenton) is translated from it, so the Greek and the English beside it are the same text.
- **One at a time.** Why: two originals on one verse was crowded and mixed the standard with the study aid; one at a time keeps them clearly apart, as he asked.
- **One quiet line under the Greek: "The Greek of the Septuagint, the Church's Old Testament."** His footnote, in the text design standard: one quiet line, no box, no stripe.
- **"Why the Greek?" opens in place.** Short, and away until asked for, so the verses stay near the top. The answer (our own words, so a priest reads it before it ships):

  > The Septuagint is the Old Testament in Greek, translated from the Hebrew before Christ. Most of the Apostles' quotations of the Old Testament follow it, the Fathers read it, and the Orthodox Church reads it in her services to this day. The Hebrew is the older text, the one the Greek was translated from, and it is here too as a study aid.

  "Most of" and not "all": some quotations follow the Hebrew or neither, so "the Apostles used it" said bare would overstate it.
- **Under the Hebrew, its own note as it stood** ("The Hebrew text (the Westminster Leningrad Codex), as a study aid. The Church's Old Testament is the Septuagint."). Why: it already says what he wants said; nothing new to learn.

## His answer, and what shipped

**2026-12-18, relayed by the overseer:** "Okay". `GREEK_FIRST` is on: the switch and the line ship in the next 2.1 build after 114, in all 21 languages.

**Held:** the "Why the Greek?" answer stays away from readers until the priest reads it. It is on the clergy review list as `data/reading/why-the-greek.json`; when it is marked `reviewed` the answer shows by itself (held by `lib/bible/__tests__/greekFirst.test.ts`). Its translation into the other 20 languages is done after that read, so the words translated are the ones the priest passed.

**His next ask, the same message:** "make the Hebrew work like the Greek, each word tapped shows its meaning (the same word sheet). Public-domain lexicon only." Planned in `hebrew-words.md` beside this file.
