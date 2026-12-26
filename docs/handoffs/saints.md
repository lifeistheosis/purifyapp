# Hand-over: Saint Additions, 2026-12-26

Ten great saints the app lacked, made and checked in English, for after 2.1. He named them on 2026-12-18. The saints readers asked for by name are in the app already, but for two who are on no Church's calendar we could find (the plan, first table).

Nothing of the ten is in the app or on the website: they are a patch beside their plan, `docs/plans/saints/README.md`.

## Done

| What | Where | Commits |
|---|---|---|
| What readers asked for, and where each stands | the plan, first table | 2d722fe7 |
| The ten: feast, entry, Life, icon, groups, webs, calendar, names a reader may type | `ten-saints.patch` | cc313ed6 |
| Every quoted word, fact, feast and link read again by two who wrote none of it, and mended | `notes/`, one file a saint | the same |
| Nine icons, each one's rights read at its source | `icons/README.md` | the same |
| What a priest is asked, in one item | `clergy-item.md` | the same |

Sts. Demetrius, Panteleimon, John Climacus, Macrina, Joachim and Anna, Olga, Vladimir, Andrew of Crete, Charalampus, Blaise.

Tried on the branch as it stood that night: types, lint, the unit suite, the app's build and the website's, and the patch on a clean copy (the plan, last lines).

## Next, in this order

1. **The app's own words in every language**, for 2.1, by December 28: `docs/plans/v2.1/words-in-every-language.md`. The next chat starts the translators for it.
2. **The ten saints' words in the other twenty languages**, with the same translators: `docs/plans/saints/languages/README.md`. The kit there writes the lists, checks the words and puts them in.
3. **Landing the ten**, which have his yes, after 2.1's final build and before February 10, 2027: the plan, "How to land it". The share button's patch with them, once he has said yes to it.
4. **St. Macrina's icon**, and a better photograph of Sts. Joachim and Anna's: `icons/README.md`.
5. **His own list of saints**, when he sends it. `docs/plans/saints/tools/` holds the brief for who writes, the brief for who checks, and the scripts.

## Waits on him, on his page

- **Butler's words for St. John of the Ladder**, yes or no (`asks/new-saints-climacus`). If yes, the plan's "What waits on Edgar" says which pages to type and compare.
- **The share button of a saint's page**, drawn at his word and built as a patch: `docs/plans/saints/share-button/` (`asks/saint-share`). It leaves the middle of the page for the top bar. After 2.1.
- The ten, with their icons and Hapgood's two short notes: **his yes, 2026-12-26**.

## Seen, and not mended

- In Arabic and Urdu, on a saint's page that opens on a picture (St. John Chrysostom), the name stands left and the title under it right: `components/saints/SaintHero.tsx` sets `dir="ltr"` on the heading itself. A `<bdi>` inside the heading would hold the letters and let the line follow the page. It was so before our work. It fits the next job, the words in every language.

## For others

- **Theology:** on the Sundays of Great Lent the calendar's day names none of the saints kept that Sunday (St. Gregory Palamas, St. John of the Ladder, St. Mary of Egypt); only the season's label does (`lib/calendar/orthodox.ts`, `SUNDAYS_OF_LENT`).
- **Theology:** in `data/saints/john-of-damascus/exact-exposition-of-the-orthodox-faith.json`, line 1005, the English of 1899 says that Joachim was born "in the house of the Probatica". The Greek says it of his daughter. The words are the translator's, so they stand; a note under them is a priest's question.

## A risk to know

Two translators died in 1968: of St. Macrina's Life, and of one of St. Andrew's hymns. Their English is free in the United States, and may be protected in Britain and the European Union until the end of 2038 (the plan, "Rights to know").

## What misleads

- **"Free" on Commons is not proof.** An icon of St. Olga stands there as public domain, and its own page says it was painted in 1969. Open the page, and read the name on the icon.
- **A collection's own site beats Commons.** Commons' pages answer, its picture host refuses us. The Petit Palais prints CC0 on each object's page.
- **A compiler named in a table is not yet a source.** Baring-Gould was named for four martyrs, and he himself calls the Acts of three of them untrustworthy. Open the page first.
- **Whoever is named in a letter may be a namesake.** St. Gregory's letter to an abbot of Sinai was built for St. John of the Ladder's page before the dates showed that the abbot may be another John. It waits in `docs/plans/saints/kept/`.
- `git worktree` is how the trial was built: the repository stayed clean, and the push guard never saw unfinished files. Keep code under `docs/` with `.txt` at its end.

## Not checked

The translations (none yet), Theophanes' Chronicle itself, a page on a real phone, the store builds. The daily question's bank is in the database: whether one is tied to these saints was not looked at.
