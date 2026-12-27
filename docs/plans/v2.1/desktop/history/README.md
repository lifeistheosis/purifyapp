# Orthodox History for the website

Edgar's yes to the design: "Yes to the line" (December 27, 07:15 UTC). The design is note 72's (`docs/plans/v2.1/suggestions/notes/72-orthodox-history/`). **Built. It waits for a fresh checker, for his priest, and for his own "put it live".**

`history.patch` holds the code and the words, `history-pictures.patch` the pictures, `round.json` lays both over the front page's round.

## What a reader gets

- **"From Christ to today"** at `/history/apostolic-succession`: Christ, and a thin line from Him to each of the twelve Churches, by age. Rome stands until 1054.
- **History's front** at `/history`. The timeline moves to `/history/timeline`, and every old link is sent on with what it chose.
- **One Church's line** for each of the twelve: 1,408 bishops, as Theology's lists have them. Years without a head have their quiet line, and each Church but Constantinople its own sentence at the foot.
- **A man's own page** for the 1,311 who have no page among the saints: his years, and who stood before and after him. Two have a written life (Jeremias II, Nestorius). A saint's page gains "Before him", "After him" and the door to his line.

## Beside the drawing

![](pictures/over-phone.jpg)
![](pictures/over-computer.jpg)
![](pictures/front-phone.jpg)
![](pictures/front-computer.jpg)
![](pictures/line-phone.jpg)
![](pictures/line-computer.jpg)
![](pictures/man-phone.jpg)
![](pictures/man-computer.jpg)

"Shop" is missing from the built menu because this test copy has no shop setting. The patch does not touch the menu.

### Where the build differs

![](pictures/saint-and-differences-phone.jpg)

1. A saint who stands in two lines (St. Peter in Antioch and Rome, St. Niphon II in Constantinople and Romania) has two doors, and no "Before him" and "After him": there would be two of each.
2. The page of Sts. Patrobas, Hermas, Linus, Gaius and Philologus tells of several saints, so it gains nothing.
3. A gap's sentence stands in one place of the row, about eight short lines on a computer.
4. The apps use one page for every man whose life is not written (`man?who=`), so that they do not carry about 1,300 pages. On the website that address is sent on to his own.
5. Beside the drawing's "Bishop of {church}": it stays for the five named after a city. The seven named after a land say "In the line of the Church of {church}" (the Overseer's answer).

## Lines that wait for the priest, and where each lives

Theology's ten questions on the lists are in `docs/plans/theology/lines/for-a-priest.md`. No life and no doctrine was written here.

| The line | Its one place |
|---|---|
| "From Christ to today" | `study.history.succession.title` |
| Christ over the lines, and the thin line from Him | `components/history/LineParts.tsx`, with `succession-line.css` and the Churches' own |
| "Go ye therefore, and teach all nations." and His promise at the end | `HE_SAID` in `lib/history/lineWords.ts` |
| "The line of {church} goes back through here" | `study.history.succession.through` |
| "In the line of the Church of {church}" | `study.history.succession.inLine` |
| Christ's icon beside the page of a man whom a council condemned | `LineDoor` in `components/history/SuccessionMan.tsx` |
| "Condemned by the Third Ecumenical Council, at Ephesus, in 431.", "He refused to call Mary the Mother of God", and the words on "Theotokos" | `MEN` in `lib/history/men.ts` |
| The years without a head | words: `study.history.succession.gap.*`; years: `GAPS` in `lib/history/lines.ts` |
| Each Church's sentence at the foot | `study.history.succession.sure.*` |
| Names and years | Theology's own lists, then `lists.mjs` (`--check` says whether anything moved) |

A changed line in a catalog changes in all 21.

## Checked, on the website built whole

| What | Result |
|---|---|
| Types, lint | 0 errors |
| The whole unit suite | 19,651 passed, 10 skipped, none failed, on the full round of December 27 |
| The website's build | 183 seconds before, 245 after (276 on the full round of December 27); 6,920 pages made ahead before, 6,961 after. The 1,311 men's pages are made when asked for, in about 0.03 seconds |
| Every man's page | All 1,311 answer, one title each. Two are in the sitemap; the others say noindex and are not |
| Every door | On each kind of page, and on two lines with a gap: 343 addresses asked, 96 taps with a finger, all open. The checker calls three taps in the timeline BAD, and they are not: there an event opens in a sheet first |
| The style check with its pixels | Core pages and Constantinople at 360, 390, 768, 1024, 1440 and 1920, the other lines at 390 and 1440, in English and Arabic, dark and Light; four pages in all seven palettes, and in Urdu: 150 of 152 pass. The two are "Chief of the Apostles" on St. Peter's page at 360 on Light, 4.44 where 4.5 is asked. St. Paul's page has the same (4.48), and nothing here touches that line |
| The line | Unbroken in all twelve, at every width |
| Words cut or lying over each other | None, at six widths in English and two in Arabic |
| 21 languages | 168 pages opened, none with a fault |
| axe | No fault on nine pages, on a phone and a computer |
| Without a script | Every line reads the same, word for word |
| Less motion | Nothing moves |
| The red number | Clears when the timeline is opened |
| A first visit's pictures on a phone | The twelve Churches 719 KB, the front 815, Constantinople 253, Russia 229, Nikon 184 |
| The history smoke test | 5 of 5 |
| The apps in readers' hands (`apps-compat.mjs`) | The same with and without this patch: no file lost or changed, no address lost |
| The Android export | 81.5 MB packed of the 85.0 it may be, 222.1 MB on disk, with this round and the two under it |
| Those pages inside the export, with no signal | `export-walk.mjs --sections 42,56,60` passes: the front, the timeline, the twelve, a line, a written life and `man?who=` open, in Arabic too, and no picture is seen broken. The walk itself is changed with this patch: it knows the timeline's new address and holds the new pages |

**Not checked:** a real phone, a screen reader by ear, the built apps themselves, Safari. Church and saints' names stay in English letters in every language, as drawn. No native has read the new words in the 20 other languages.

**For whoever weighs an export on a machine without the shop's keys:** `build:android` stops at the shop's pages when its list comes back empty (`docs/plans/v2.1/after.md`). It was weighed with one stand-in piece in a copy, never in the patch.

**Seen beside this work, not of it:** the subtitle under a saint's name on Light at 360 (above).

## How it lies

- **Over the front page's round as it stands on December 27**, with the heritage list in round 2: it goes on cleanly (`round.mjs round.json --at <folder>`). St. Barnabas's row in the heritage list comes with it.
- **On round 2 alone it does not go on:** it needs three things the front page brings: `lib/history/churches.ts`, Christ's icon in `public/history/line`, and the words beside its own in the 21 catalogs, to be laid by hand.

## To work on it again

```
node scripts/overseer/round.mjs docs/plans/v2.1/desktop/front-page/round.json --at ../history-round
cd ../history-round && git add -A && git commit -m "The base" && git tag history-base
git apply --index ../purifyapp/docs/plans/v2.1/desktop/history/history-pictures.patch
git apply --index ../purifyapp/docs/plans/v2.1/desktop/history/history.patch
```

`save.sh ../history-round` writes both patches again. To run the pages, the tree needs `node_modules` (`cp -al ../purifyapp/node_modules .`) and a `.env.local` with any made-up `NEXT_PUBLIC_SUPABASE_URL` and key. The drawing's own checks (`checks/` in note 72) run from there.
