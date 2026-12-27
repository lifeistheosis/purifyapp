# The ten saints and the share button, for the website

**MENDED after the checker's word (`check.md`), and its last looks are under way** (December 27, 2026, 05:10 UTC). The patch below is the mended one: 3,641 related tests, the types and lint pass, and it goes into round 2 cleanly. This page is brought in step when the looks are done. Two patches, on no branch and nowhere live. The chat that made them does not approve them.

He said yes to both on December 26: the ten with their pictures, and Share in the top bar (`docs/plans/saints/README.md`, "What waits on Edgar"). The round they go up in: `../README.md`.

## What goes on, and in which order

| Patch | What it brings |
|---|---|
| `docs/plans/saints/ten-saints.patch` | The ten saints with nine icons and eight books, our own words about each in all 21 languages, how they sit beside 2.1, and the small mends below |
| `docs/plans/saints/share-button/held.patch` | On a phone, Share stands in the top bar of a saint's page, beside Save |

Either order, and each alone. Tried on December 27, 03:24 UTC, on the commit round 2 stands on (`8b3a9dcd`) and on the branch's head (`a9c8aaded`), with the two prayers taken out: no clash, alone and beside every patch of `round-2.json` as it stood then, with the notifications and Traffic too, before them and after them. Every order gives one and the same tree.

## What a reader sees

- **Ten pages in the reader's own language:** the entry and the line under the name. The name, the facts, the sources and the old writers' words stay in English, as on every saint's page.
- **Their days on the calendar open them.** The line stood there already and opened nothing. The first is February 10.
- **On a phone, Share is in the top bar.** On a computer nothing moves.

## How the ten sit beside 2.1

The ten reach the website before January 1 and are not in 2.1: its apps are cut before them. 2.1's note says thirty new saints and eleven new books, and that stays true.

**What was chosen:** a short list of what is on the website and not in the version, `data/release/ahead.json`, with the ten addresses in it. The script that finds what is new, the note's check, the admin's counter and their tests leave out what is on it, and whatever stands under it (the eight new books). 2.1's own list (`data/library/new.json`) and its note do not change by a letter, so the website and the apps still open the same 2.1 on the same day.

**Why this and not another:**
- The script counts what the website has and the last store build has not. Left alone it would call the ten 2.1's: forty saints beside a note of thirty.
- Waiting until 2.1 is out would keep them off the website, and he asked for them now.
- Writing 2.1's list by hand would break the rule that it is found and never written.

**What a reader sees on each day:**

| When | On the website | In the apps |
|---|---|---|
| From the day it goes up until December 31 | The ten pages, their days on the calendar, their books in the reading room, and they are found by searching. Nothing marks them, and What's New still tells of 2.0 | Nothing changes |
| January 1 | What's New tells of 2.1: thirty new saints and eleven new books, each with its red outline. The ten are there with no mark, as every older saint is | The same 2.1. It does not have the ten |
| When a store serves 2.1 | The same | The same |
| The version after 2.1 | The ten and their eight books are found new by themselves, marked and told | They come with that version |

Every total on the website is counted from the saints themselves (the front page, `llms.txt`), so no page can say two.

**Tried:** the list with one of the ten missing (two tests refuse it), the day the stores serve 2.1 (the list of 2.1 stands as it was made; without this change the script would have emptied it, or called the ten 2.1's), and the version after it (it finds exactly the ten and their eight books).

## What the apps already in readers' hands meet

Nothing breaks. `scripts/apps-compat.mjs` passes over both patches: no file they stream is lost, moved or changed, every address they call is answered, and nobody who may call it is shut out. No route that they call is changed; some of them answer from the longer list of saints.

- **"Read their life", in Community's thread of the day,** opens Today where the app does not have the saint. This is so with every saint the website has first, and it was before (known fault 6 of 2.1's list). For the ten it is on New Calendar February 10 and 11, March 30, July 4, 15, 25 and 27, September 9 and October 26, 2027, until a version with the ten is in the reader's hands. None is before January 1.
- **A patron the app does not have** is shown by the name the website sends, with the house's cross.
- **A shared link** of one of the ten opens the website, in both apps.

## Which files it touches

108 files in the first patch, 5 in the second. `SaintHero.tsx` is in both, in other places.

| What | Files |
|---|---|
| The ten | `lib/saints/` `saints.ts` `groups.ts` `hymns.ts` `feastDay.ts` `iconFaces.ts` `iconRights.ts` `nameForms.ts` `nameIndex.generated.ts` `pronoun.ts` `webLayout.ts`; `lib/today/saintFaces.ts`, `lib/history/events.ts`, `data/history/conversion-of-kievan-rus.json`, `data/calendar/` `daily-saints.json` `profiled-saints.json`; two older entries mended in English, and in German under `data/saints/basil-the-great/` and `gregory-of-nyssa/` |
| Their pictures | nine in `public/saints/icons/` |
| Their books | eight under `data/saints/`; `lib/reading/` `entries.ts` `cards.ts` `coverArt.ts`, `data/reading/stats.json` |
| The languages | twenty `data/pages/saints.<language>.json`, `components/saints/lifeLoaders.ts`; one line in each of the 21 `lib/i18n/messages/`, beside its own family |
| Beside 2.1 | new `data/release/ahead.json`, `lib/release/ahead.mjs`; `scripts/new-in-release.mjs`, `scripts/herald.mjs`, `app/api/admin/next-update/route.ts`, `app/admin/next-preview/page.tsx`, `docs/HERALD.md` |
| The small mends | `components/saints/` `SaintHero.tsx` `SaintFacts.tsx` `SaintStudyRail.tsx` `SaintDoors.tsx`; `components/calendar/CalendarCell.tsx`, new `lib/calendar/cellName.ts` |
| Tests and record | five new tests (`greatSaints`, `greatSaintsLanguages`, `saintPageInEveryLanguage`, `movableFeasts`, `cellName`), eight older ones; `scripts/menologion/next-ten-lives.mjs`, `docs/editorial/ingest-review/next-ten-lives.md` |
| **Share, the second patch** | `app/(app)/saints/[slug]/page.tsx`, `components/saints/` `SaintHero.tsx` `BookmarkSaintButton.tsx`, `lib/saints/__tests__/saintPage.test.ts`, `scripts/export-walk.mjs` |

No address, no migration, no price and no setting changes. The one route that changes is the admin's own.

## Also in the first patch

Small older faults, seen on the ten pages while they were walked. Each has a test that fails on the old code.

| What was wrong | Now |
|---|---|
| In Arabic and Urdu the saint's English name, and each English date under its label, stood across the page from their own side (every saint) | They stand on the page's side (`SaintHero.tsx`, `SaintFacts.tsx`, `SaintStudyRail.tsx`) |
| On a page with four tabs "Hymns" was broken in two in Russian, Ukrainian, Bulgarian, Hungarian and Georgian, in Georgian on a computer too | Whole from 360 wide up, in all 21 languages. On a narrower phone as before (`SaintDoors.tsx`) |
| The computer's month named five days a year badly: "and Healer Panteleimon", "and Evangelist Luke", "and Glorious Apostle Thomas" | The name alone, as on every other day (`lib/calendar/cellName.ts`) |
| In the computer's month a name wider than its square was broken where the room ended: February 10 read "Charalampu" with an "s" alone under it, and some of every month's names likewise, most of all at 1024 to 1180 wide | A long name goes on to the next line at a syllable, with a hyphen (`lib/calendar/cellName.ts`, `CalendarCell.tsx`) |
| In Arabic and Urdu a name cut short in the computer's month lost its beginning: "…onstantino" | It is cut at its end, as in every language (`CalendarCell.tsx`) |

Three more came with the ten in English and are told in `docs/plans/saints/README.md`, "Also in the patch".

## Checked

On the finished words, in a copy of the branch, December 27. "The website" is its own build (`scripts/gate/website.mjs`), run here and opened in Chromium.

| What | How | Found |
|---|---|---|
| The words in twenty languages | One fresh checker at max, who translated none of it, read all 200 entries beside the English, then the twenty side by side, then each mended line in its place (`docs/plans/saints/languages/checked.md`) | 99 lines mended, eight of them wrong before. Nothing left open |
| The English | The same checker: no wrong fact, and lines that could be read two ways | Seven entries say it more clearly. No fact changed, none is over 80 words |
| The code | Types; lint; the whole unit suite | 0 errors; 0 errors; 18,926 passed |
| **The ten pages** | Phone and computer, in English, Arabic, Russian and Georgian: the entry in its own language, its picture, the right way round, nothing marked as new | 80 of 80 |
| **Their days** | The eleven days of 2027 (St. Anna's own, July 25, is the eleventh), the same way: the line stands there, and a tap opens the saint | 88 of 88 |
| The same days on the Old Calendar | Thirteen days later, English | 22 of 22 |
| Their eight books | Phone and computer | 16 of 16 |
| **All 21 languages** | Each saint's page on a phone 360 wide and on a computer: every word of the entry there, no word cut, broken or run over | 420 of 420 |
| The four tabs | 21 languages, ten widths from 320 to 1440 | 42 of 42 |
| The computer's month | Twelve months, English, Arabic and Georgian, 1024 to 1920 wide | 36 of 36, and 0 of 36 before the mend |
| **The look** | `checkMock` with pixels on the pages and the days, 390, 800, 1032 and 1440 wide, English and Arabic, the seven palettes | 160 of 160 |
| **Share** | Tapped on every page in English, and on two in Arabic and Russian, on a phone, an iPad and a computer: once with the phone's own sheet, once with a copied link; the link opened by somebody else | 84 of 84 |
| Today, with the server's own date | The pages of saints and books, What's New, the counts | The ten stand there with no mark, and the site says 361 saints |
| January 1 | The same with the server on that day, and the house's own walk of the marks (`new-marks-walk.mjs`), on a computer and a phone | All 49 new things of 2.1 are marked, thirty saints and eleven books among them. None of the ten is |
| The apps in readers' hands | `apps-compat.mjs` over both patches | Nothing they stream or call is lost or changed. No route they call is one of ours |
| With the rest of round 2 | The joined tree: types, and the whole unit suite | 0 errors; 19,099 passed |
| The Android app | Its export, built with both patches | It builds, 80.8 MB packed where the ceiling is 85, and the walk of its saints and its calendar passes (`export-walk.mjs`, sections 8, 28 and 36) |

Looked at by eye: the ten pages in the four languages, days and months in each, one page on all seven palettes, and single pages in Nepali, Urdu and Turkish.

## Not checked

- **No native Orthodox reader has read any of the twenty languages.** Urdu, Nepali, Filipino, Turkish, Georgian and Indonesian want one first (`checked.md`, its top).
- **No priest has read the ten.** What to ask: `docs/plans/saints/clergy-item.md`, twelve questions.
- A real phone in the hand, Safari and Firefox. Everything was seen in Chromium, at the sizes of a phone, an iPad and a computer.
- The iPhone app's export.
- The other languages by eye. The walk read each of their pages word for word against its file; nobody looked at them.
- **One thing seen once.** With eight pages open at a time on a small machine, the pinned row of tabs stood at the top of two English pages (St. John Climacus, St. Vladimir) for more than eight seconds. In nine runs since, five of them just as crowded, it did not come back. I take it for a page that got no time to draw, and I have not proved it. The row is older than this work.

## For whoever puts it up

1. The two patches go into `round-2.json`, in the order above.
2. On the finished tree, `node scripts/page-dates.mjs` writes the ten pages' dates into `data/seo/page-dates.json`: it goes into the same commit.
3. The clergy item (`docs/plans/saints/clergy-item.md`) goes into `docs/editorial-standards.md` under the next free number, 43 today.
4. If other saints have landed since: the four commands in `docs/plans/saints/README.md`, "How to land it", write the lists again.
5. **Until 2.1's final build is named, none of this goes on the branch.** After it, `main` is taken in, and the ten come with it.
6. On the day a store serves 2.1, one older test wants a word changed by hand: `lib/admin/__tests__/nextUpdateRoute.test.ts` expects the next version to be "2.1", and it is then "2.2".

## To run it again

```
NEXT_PUBLIC_SITE_URL=https://purifyapp.net node scripts/gate/website.mjs build
node scripts/gate/website.mjs start --port 3100                    leave it running
node docs/plans/v2.1/desktop/ten-saints/walk.mjs http://localhost:3100 --see       and --words --doors --month --look --share --marks
```

`--only "phone 390, ar"` keeps the cases whose name holds it. For January 1, start the server with `--day 2027-01-01T06:00:00Z`, and run `WALK_NOW=2027-01-01T06:00:00Z node .../walk.mjs http://localhost:3100 --marks` and `node scripts/new-marks-walk.mjs http://localhost:3100`.
