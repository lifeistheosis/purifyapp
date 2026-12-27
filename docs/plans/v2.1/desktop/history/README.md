# Orthodox History for the website: unfinished

Edgar's yes: "Yes to the line" (December 27, 07:15 UTC). The design is note 72's (`docs/plans/v2.1/suggestions/notes/72-orthodox-history/`). Stopped on December 27 at Edgar's word on usage. **It waits for January 1, 08:00 UTC.** Nothing here is ready to go up.

## What is done

- `history.unfinished.patch` with `history-pictures.patch` (all under `public/history`): note 72's pages, and all twelve lines beside them. It lies on the front page's round. Christ's icon is left out, since the front page brings it; `lib/history/churches.ts` is note 72's newer one.
- The eleven other lists come from Theology's by `lists.mjs`, with no name and no year changed. `node docs/plans/v2.1/desktop/history/lists.mjs ../history-round --check` says so.
- The years without a head have their quiet line, and each Church but Constantinople its sentence at the foot. The words are Theology's, letter for letter, in English.
- A man's own page is made when it is asked for. Until his life is written it says noindex and stays out of the sitemap. The two written lives are in it.
- Seen on the working server in English, dark: all twelve lines answer. Read whole: Russia on a phone and a computer, Bulgaria, Rome and Greece on a computer, Cyprus and Romania on a phone. Constantinople, Antioch, Georgia, Serbia, Jerusalem and Alexandria are not yet looked at closely. The front, the twelve Churches and one man's page were seen on a phone.
- Types: 0 errors. The website's build before this change: 183 seconds.

## Where the build differs from the drawing

1. A saint who stands in two lines (St. Peter in Antioch and Rome, St. Niphon II in Constantinople and Romania) has two doors, and no "Before him" and "After him".
2. The page of Sts. Patrobas, Hermas, Linus, Gaius and Philologus tells of several saints, so it gains nothing.
3. A gap's sentence stands in one place of the row, about eight short lines on a computer.
4. The apps use one page for every man whose life is not written (`man?who=`), so that they do not carry about 1,400 pages.

The Overseer's answers (December 27, not built yet):

- "Bishop of {church}" stays for the five named after a city (Jerusalem, Antioch, Alexandria, Rome, Constantinople). For the seven named after a land (Cyprus, Greece, Georgia, Bulgaria, Russia, Serbia, Romania) the line is "In the line of the Church of {church}". That line goes among those for the priest.
- The four differences stay as they are, and are shown beside the drawing at the end.
- A Church whose list is not in is no link (note 72's README, "For the build", 5).

## Lines that wait for the priest, and where each lives

| Lines | The one place |
|---|---|
| The years without a head | `study.history.succession.gap.*` (words), `GAPS` in `lib/history/lines.ts` (years) |
| Each Church's sentence at the foot | `study.history.succession.sure.*` |
| Names and years | Theology's own lists, then `lists.mjs` |

The full list, with note 72's own lines, is still to be written here.

## Next, in order

1. The words in the other 20 catalogs: three changed (`title`, `lede`, `door`) and the new ones, all under `study.history.succession`.
2. Tests. None has been run on this patch. `succession.test.ts`, `catalogs.test.ts` and `round12.test.ts` will need changes; new ones for the twelve lines, the gaps, noindex and the sitemap.
3. `docs/licensing/HISTORY_MEDIA.md`: a row for each new picture.
4. Lint, the unit suite, the website's build and its time, `apps-compat.mjs`, the walk at six widths in English and Arabic, dark and Light, every door, no script, less motion, a first visit's weight on a phone, each page beside its drawing.
5. One Android export for its weight, and `man?who=` tried in it.
6. `save.sh ../history-round history` makes the whole patch. Then fill `of` in `round.json`, remove the unfinished patch, say how it lies on round 2 alone, and tell the Overseer. A fresh checker reads it.

## To go on from a fresh machine

```
git fetch --shallow-since=2026-12-20 origin ccr-07896cf2-bo0afd main
node scripts/overseer/round.mjs docs/plans/v2.1/desktop/history/round.json --at ../history-round
cd ../history-round && git tag history-base
git apply --index ../purifyapp/docs/plans/v2.1/desktop/history/history-pictures.patch
git apply --index ../purifyapp/docs/plans/v2.1/desktop/history/history.unfinished.patch
npx next typegen
```

Commit the round's own tree before the tag, if `round.mjs` left it uncommitted: `save.sh` compares with `history-base`.

To run the pages there, the tree needs `node_modules` (`cp -al ../purifyapp/node_modules .`) and a `.env.local` with any made-up `NEXT_PUBLIC_SUPABASE_URL` and key: without them every page answers 500.
