# Hand-over: Saint Additions, 2026-12-26

**The app's own words are in all 21 languages, in 2.1.** The ten saints he named are whole in English and wait beside their plan, `docs/plans/saints/README.md`, for after 2.1. Their languages are the next job.

## Done

| What | Where | Commits |
|---|---|---|
| The app's 178 missing lines, in the 20 other languages, and one plural form of Arabic | `lib/i18n/messages/`, `docs/plans/v2.1/words-in-every-language.md` | ea1c67a1e |
| The test that refuses a line without all 21 | `lib/i18n/__tests__/catalogs.test.ts` | ea1c67a1e |
| A handle and a status in Arabic and Urdu; "Try again" on Security, 44 tall | `docs/plans/v2.1/words-in-every-language.md` | d6c5682c |
| The ten saints in English: feast, Life, icon, webs, calendar, each quoted word read again | `docs/plans/saints/`, `ten-saints.patch` | 2d722fe7, cc313ed6 |
| The share button of a saint's page, in the top bar: his yes, built as a patch | `docs/plans/saints/share-button/` | 8a6282a4, f2c55c25 |

## Next, in this order

1. **The ten saints' words in the other twenty languages**: `docs/plans/saints/languages/README.md`. It stays a patch until 2.1's final build is cut (December 29). Four translators at high effort, then a fresh checker at max: that is how the app's words were done, and the checker mended lines in every language. **Give each translator its language's part of `docs/plans/v2.1/words/checked.md`**: the Church's names and words chosen there are the ones to keep.
2. **Landing the ten**, and the share button's patch with them, after December 29 and before February 10, 2027: the plan, "How to land it". Both have his yes.
3. **A saint's name in Arabic and Urdu**: on a page that opens on a picture (St. John Chrysostom) the name stands left and the title under it right. `components/saints/SaintHero.tsx` sets `dir="ltr"` on the heading itself; a `<bdi>` inside it would hold the letters and let the line follow the page.
4. **St. Macrina's icon**, and a better photograph of Sts. Joachim and Anna's: `docs/plans/saints/icons/README.md`.
5. **His own list of saints**, when he sends it: `docs/plans/saints/tools/`.
6. **Two whom readers asked for are on no Church's calendar we could find**: the saint of the Community posts `b4a0520e` and `7f4f1372`, and Fr. Seraphim Rose, whose glorification is being prepared. Noted and left, to be looked at again: the plan, first table.
7. **Four homilies of St. John Chrysostom on Matthew have no place of their own** (53, 54, 58 and 79, `data/saints/john-chrysostom/homilies-on-matthew.json`): their words stand inside the homily before. Found by Theology on December 26.

## Waits on him, on his page

Nothing now. **Butler's words for St. John of the Ladder** are left out: he was "unsure" (2026-12-26), and they go in only on his word (the plan, "What waits on Edgar").

## Seen, and not mended

Older lines and screens, outside the job. The list, with where each stands, is in `docs/plans/v2.1/words/README.md`, "Seen on the way", and the Overseer was told of it. First among them: about sixty English sentences stand in the code itself, where no catalog and no test reaches them. Updates has two of the list from the Overseer: in Arabic and Urdu the "..." menu of a Community post, which opens off the screen, and the saint's name on the calendar, away from its picture.

## For others

- **Theology:** on the Sundays of Great Lent the calendar's day names none of the saints kept that Sunday (St. Gregory Palamas, St. John of the Ladder, St. Mary of Egypt); only the season's label does (`lib/calendar/orthodox.ts`, `SUNDAYS_OF_LENT`).
- **Theology:** in `data/saints/john-of-damascus/exact-exposition-of-the-orthodox-faith.json`, line 1005, the English of 1899 says that Joachim was born "in the house of the Probatica". The Greek says it of his daughter. The words are the translator's, so they stand; a note under them is a priest's question.

## A risk to know

Two translators died in 1968: of St. Macrina's Life, and of one of St. Andrew's hymns. Their English is free in the United States, and may be protected in Britain and the European Union until the end of 2038 (the plan, "Rights to know").

## What misleads

- **A right word can say the wrong thing where it stands.** In Arabic "allowed until Wednesday" for "on Wednesday too"; in Turkish a fact turned round by one ending; "this year" for "a year" in four languages. Only a fresh reader found them. Every language needs one.
- **"Free" on Commons is not proof.** An icon of St. Olga stands there as public domain, and its own page says it was painted in 1969. Open the page, and read the name on the icon.
- **A collection's own site beats Commons.** The Petit Palais prints CC0 on each object's page.
- **A compiler named in a table is not yet a source.** Baring-Gould was named for four martyrs, and he himself calls the Acts of three of them untrustworthy.
- **Whoever is named in a letter may be a namesake**: St. Gregory's letter to an abbot of Sinai waits in `docs/plans/saints/kept/`.
- **Build a trial in a `git worktree`**: the repository stays clean, and the push guard never sees unfinished files. A local server that reloads its page for ever has an old cache: remove `.next/dev` and start it again.
- **An app export with a stand-in address for the database stops at the shop's pages.** Cut it with `node scripts/gate/export.mjs --cwd <the worktree>`, as the gate does.

## Not checked

- No native Orthodox reader has seen the app's new words (Urdu, Nepali, Georgian, Filipino and Indonesian need one most).
- A real phone and the store builds. The words were seen in a browser at a phone's width (six pages in the app's own export, the rest on a development server).
- Of the ten saints: their translations (none yet), Theophanes' Chronicle itself, and whether the daily question's bank, which is in the database, has one tied to them.
