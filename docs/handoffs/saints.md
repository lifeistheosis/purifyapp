# Hand-over: Saint Additions, 2026-12-27

**The ten saints are whole in all 21 languages, and wait with the share button for a fresh checker, then for round 2 of the website.** One page says it all: `docs/plans/v2.1/desktop/ten-saints/README.md`.

## Done

| What | Where | Commits |
|---|---|---|
| The ten saints' words in the other twenty languages: four translators, then a fresh checker, and every mend read again | `docs/plans/saints/languages/` | 600ceaa9b, 1605d06be, 824709eb4, 7196c1471, da5e1d0e5, a121a065d, 67fba9630 |
| How they sit beside 2.1: on the website and in no app, so nothing marks or counts them as 2.1's | `data/release/ahead.json` in the patch; the page above | in the patch |
| Five small older faults of the saint's page and of the computer's month, mended with their tests | the page above, "Also in the first patch" | in the patch |
| The two patches, and the walk that proves them on a built website | `docs/plans/saints/ten-saints.patch`, `share-button/held.patch`, `ten-saints/walk.mjs` | 92b942e7f, and the commit of this page |

## Next, in this order

1. **A fresh checker** reads the finished work. This chat does not approve it.
2. **Round 2 goes up** at his typed "put it live" in the Overseer's chat. The steps for whoever does it: the page above. After it, tell Edgar the ten are live, each with its link.
3. **The heritage list** (`lib/marketing/heritagePictures.ts`): the icons held in Greece and Italy that came in since November 11 are read at their own pages, and a patch is made beside the plan. In work in this chat, after the ten.
4. **On the day a store serves 2.1,** one test wants "2.1" changed to "2.2" by hand: `lib/admin/__tests__/nextUpdateRoute.test.ts`. In the next version the ten are found new by themselves.
5. **St. Macrina's icon**, and a better photograph of Sts. Joachim and Anna's: `docs/plans/saints/icons/README.md`.
6. **His own list of saints**, when he sends it. The way of working is written: `docs/plans/saints/tools/` for the lives, `languages/README.md` for the languages.
7. **Two whom readers asked for are on no Church's calendar we could find**: the saint of the Community posts `b4a0520e` and `7f4f1372`, and Fr. Seraphim Rose, whose glorification is being prepared. Noted and left, to be looked at again: the plan, first table.
8. **Four homilies of St. John Chrysostom on Matthew have no place of their own** (53, 54, 58 and 79, `data/saints/john-chrysostom/homilies-on-matthew.json`): their words stand inside the homily before. Found by Theology on December 26.

## Waits on him

His "put it live" for round 2, in the Overseer's chat. **Butler's words for St. John of the Ladder** stay out: he was "unsure" (2026-12-26), and they go in only on his word.

## Seen, and not mended

- **Updates:** on the calendar in Georgian and Nepali, Chrome turns the month and the days into English as the page opens, since it has no words for them; in Russian, Ukrainian and Bulgarian one unseen space differs. On the live website today. Told to the Overseer on December 27.
- **Theology:** on the Sundays of Great Lent the calendar's day names none of the saints kept that Sunday; only the season's label does (`lib/calendar/orthodox.ts`, `SUNDAYS_OF_LENT`).
- **Theology:** in `data/saints/john-of-damascus/exact-exposition-of-the-orthodox-faith.json`, line 1005, the English of 1899 says that Joachim was born "in the house of the Probatica". The Greek says it of his daughter. The words are the translator's, so they stand; a note under them is a priest's question.
- **A saint's facts and sources stay English in every language,** on every saint's page. In Arabic and Urdu they now stand on the page's side.
- About sixty English sentences stand in the code itself, where no catalog and no test reaches them: `docs/plans/v2.1/words/README.md`, "Seen on the way".

## A risk to know

Two translators died in 1968: of St. Macrina's Life, and of one of St. Andrew's hymns. Their English is free in the United States, and may be protected in Britain and the European Union until the end of 2038 (the plan, "Rights to know").

## What misleads

- **A right word can say the wrong thing where it stands.** Only a fresh reader finds it, and every language needs one (`languages/README.md`).
- **"No Orthodox page in Turkish" was not so:** `ortodokslartoplulugu.com` has a life for almost every day. Look twice before writing a church word of our own.
- **"Free" on Commons is not proof.** Open the page, and read the name on the icon. A collection's own site beats Commons.
- **A compiler named in a table is not yet a source,** and whoever is named in a letter may be a namesake (`docs/plans/saints/kept/`).
- **A local build gives the address of the test host** in Share and in each page's own link, unless `NEXT_PUBLIC_SITE_URL=https://purifyapp.net` stands before it. The live website has it.
- **The project's Playwright does not find this machine's browser:** `executablePath: "/opt/pw-browsers/chromium"`.
- **Build a trial in a `git worktree`**: the repository stays clean, and the push guard never sees unfinished files.

## Not checked

The list for the ten: the page above, "Not checked". First in it: no native Orthodox reader has read any of the twenty languages, and no priest has read the ten (`docs/plans/saints/clergy-item.md`, twelve questions).
