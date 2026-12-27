# The ten saints and the share button, for the website

**The checker's last word is yes, as it stands** (`check.md`, December 27, 2026, 06:10 UTC), for all three patches below. They stand in round 2 (`../round-2.json`) and wait for his typed "put it live". What was checked is `ten-saints.patch` as commit `dbd234496` saved it. Its first word was no, until three things were mended: "After the checker's word", below.

He said yes to both on December 26: the ten with their pictures, and Share in the top bar (`docs/plans/saints/README.md`, "What waits on Edgar"). The round they go up in: `../README.md`.

## What goes on, and in which order

| Patch | What it brings |
|---|---|
| `docs/plans/saints/ten-saints.patch` | The ten saints with nine icons and eight books, our own words about each in all 21 languages, how they sit beside 2.1, and the small mends below |
| `docs/plans/saints/share-button/held.patch` | On a phone, Share stands in the top bar of a saint's page, beside Save |
| `docs/plans/saints/saint-in-history.patch` | A saint's events in our history stand under "In Orthodox History", in every language, and the two Empresses Theodora are parted. **It is on the branch already, as commit `78fd62eb5`**, at the Overseer's word: 2.1's final build must not carry an untrue line about a saint. The round takes the commit, so this file is its copy |

The first two go on in either order, and each alone. Tried on December 27 on the commit round 2 stands on (`8b3a9dcd`), beside every patch of `round-2.json`: no clash.

## What a reader sees

- **Ten pages in the reader's own language:** the entry and the line under the name. The name, the facts, the sources and the old writers' words stay in English, as on every saint's page.
- **Their days on the calendar open them.** The line stood there already and opened nothing. The first is February 10.
- **On a phone, Share is in the top bar.** On a computer nothing moves.
- **Under a saint's life, "In Orthodox History"** where "Events during this saint's life" stood: it was not true of the saints who reposed before an event, St. Olga among them.
- **The computer's month reads better:** a name that fits its square stands whole, a longer one goes on at a syllable, and one that has no room ends in its dots.
- **On March 30, July 4 and October 26** the front page and the Sunday letter name St. John Climacus, St. Andrew and St. Demetrius and show no picture: their icons are held on Mount Athos, and such a picture stays in the app.
- **A card a reader sends shows no picture of that list** (his rule, `.claude/rules/posts.md`, "The heritage list, always"). Of the 114 saints whose face can stand over the words, 14 lose it, three of them from these ten, who never had it. The card stands with the cross over the words. **The app's own screens keep every icon.** Some of the 14 are his own picks, so he should know: "After the checker's word", the second row.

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

119 files in the first patch, 51 of them new; 5 in the second. `SaintHero.tsx` is in both, in other places.

| What | Files |
|---|---|
| The ten | `lib/saints/` `saints.ts` `groups.ts` `hymns.ts` `feastDay.ts` `iconFaces.ts` `iconRights.ts` `nameForms.ts` `nameIndex.generated.ts` `pronoun.ts` `webLayout.ts`; `lib/today/saintFaces.ts`, `lib/history/events.ts`, `data/history/conversion-of-kievan-rus.json`, `data/calendar/` `daily-saints.json` `profiled-saints.json`; three older entries mended in English (Sts. Basil, Gregory of Nyssa and Lupus), and two of them in German under `data/saints/basil-the-great/` and `gregory-of-nyssa/` |
| Their pictures | ten in `public/saints/icons/`: nine icons, and St. Demetrius's cut a second time for his book's cover |
| Their books | eight under `data/saints/`; `lib/reading/` `entries.ts` `cards.ts` `coverArt.ts`, `data/reading/stats.json` |
| The languages | twenty `data/pages/saints.<language>.json`, `components/saints/lifeLoaders.ts`; one line in each of the 21 `lib/i18n/messages/`, beside its own family |
| Beside 2.1 | new `data/release/ahead.json`, `lib/release/ahead.mjs`; `scripts/new-in-release.mjs`, `scripts/herald.mjs`, `app/api/admin/next-update/route.ts`, `app/admin/next-preview/page.tsx`, `docs/HERALD.md` |
| The saint's page | `components/saints/` `SaintHero.tsx` `SaintFacts.tsx` `SaintStudyRail.tsx` `SaintDoors.tsx` |
| The computer's month | `components/calendar/` `CalendarGrid.tsx` `CalendarCell.tsx`, new `useNameRoom.ts`; new `lib/calendar/cellName.ts` |
| The cards and the heritage list | `lib/marketing/heritagePictures.ts`, new `lib/share/cardFace.ts`, `lib/share/drawVerseCard.ts`, `components/share/PictureSheet.tsx`; the comments of `components/today/` `TodaySayingCard.tsx` `ChurchTodayRail.tsx` |
| Tests and record | six new tests (`greatSaints`, `greatSaintsLanguages`, `saintPageInEveryLanguage`, `movableFeasts`, `cellName`, `cardFace`), nine older ones; `scripts/menologion/next-ten-lives.mjs`, `docs/editorial/ingest-review/next-ten-lives.md` |
| **Share, the second patch** | `app/(app)/saints/[slug]/page.tsx`, `components/saints/` `SaintHero.tsx` `BookmarkSaintButton.tsx`, `lib/saints/__tests__/saintPage.test.ts`, `scripts/export-walk.mjs` |

No address, no migration, no price and no setting changes. The one route that changes is the admin's own.

## Also in the first patch

Small older faults, seen on the ten pages while they were walked. Each has a test that fails on the old code.

| What was wrong | Now |
|---|---|
| In Arabic and Urdu the saint's English name, and each English date under its label, stood across the page from their own side (every saint) | They stand on the page's side (`SaintHero.tsx`, `SaintFacts.tsx`, `SaintStudyRail.tsx`) |
| On a page with four tabs "Hymns" was broken in two in Russian, Ukrainian, Bulgarian, Hungarian and Georgian, in Georgian on a computer too | Whole from 360 wide up, in all 21 languages. On a narrower phone as before (`SaintDoors.tsx`) |
| The computer's month named five days a year badly: "and Healer Panteleimon", "and Evangelist Luke", "and Glorious Apostle Thomas" | The name alone, as on every other day (`lib/calendar/cellName.ts`) |
| In the computer's month a name wider than its square was broken where the room ended: February 10 read "Charalampu" with an "s" alone under it, and some of every month's names likewise, most of all at 1024 to 1180 wide | The page measures the square and sets each name in it by itself: whole where it fits; a word wider than the square goes on at a syllable, with a hyphen; a name of more than three lines ends in its dots, where it still reads right, and is said whole to whoever hears the page (`lib/calendar/cellName.ts`, `components/calendar/useNameRoom.ts`, `CalendarCell.tsx`) |
| In Arabic and Urdu a name cut short in the computer's month lost its beginning: "…onstantino" | It is cut at its end, as in every language, with its dots inside the square (`CalendarCell.tsx`) |
| The pinned row of tabs could stay at the top of a saint's page, over the name, until the next scroll. On a busy page the browser hands over "left" and "came back" together, and the row read the first of the two | It reads the last (`SaintDoors.tsx`). `components/nav/MobileTopBar.tsx`, lines 202 and 217, does the same with the bar over a picture: not touched here, told to the Overseer |

Three more came with the ten in English and are told in `docs/plans/saints/README.md`, "Also in the patch".

## After the checker's word

What `check.md` asked for at first, and what became of it.

| The fault | What was done | Where |
|---|---|---|
| **F1.** Three of the nine icons are held on Mount Athos and were not on the heritage list, so the front page and the Sunday letter would have shown them | Three rows on the list, each with its reason. A test reads where each of the ten's icons is held, and asks the front page and the letter for the picture | `lib/marketing/heritagePictures.ts`, `greatSaints.test.ts` |
| **The cards.** The three, and three older ones (St. John Chrysostom, St. Justinian, St. Moses the Black), stood among the pictures a reader's own card may show | They stand in a list of their own now, `APP_ONLY_ICONS`, and a test holds that the pictures a card may show (`SHAREABLE_ICONS`) and the heritage list share nothing. **Why not simply taken out:** Today's own screen reads the same list, and St. Moses and St. Justinian are his picks of October 31 for that screen. His word of November 11 keeps such pictures in the app, so there they stay. And one guard stands before every card (`cardFace`), since a list of icons would have missed the covers and Theology's portraits (St. John of Damascus, St. Ignatius, St. Justin, the First Council) | `lib/today/saintFaces.ts`, `lib/share/cardFace.ts` |
| **F2.** St. Olga's page put the year 988 "during this saint's life", and twelve older pages said the like | "In Orthodox History", true of every saint | `saint-in-history.patch`, on the branch as `78fd62eb5` |
| **F3.** The computer's month broke names in two that fit | The third row from the end in the table above. A test for it: no word is parted that fits its square | `lib/calendar/cellName.ts` and its test |
| St. Demetrius's cover had its title over his chin | The cover has a cut of its own, a little lower on the same icon, from the same photograph and never enlarged | `public/saints/icons/demetrius-of-thessalonica-book.jpg`, `lib/reading/coverArt.ts` |
| The pinned row of tabs, seen once here and explained by the checker | Mended, the table above | `SaintDoors.tsx` |

**Left as it is, and why:**

- **Four names of the year** stand whole on the live site and are cut here: at 1024 wide May 22, "Second Ecumenical Council", July 4, "Andrew, Archbishop of Crete", and November 29, "Paramonus and 370 with him"; at 1440 September 1, "Indiction (Ecclesiastical New Year)". The live site shows their last letters only because it breaks a word where the room ends, with no hyphen ("Archbisho / p of Crete"). No right hyphen saves them: the pieces are 4 to 6 pixels wider than the square. Twenty-one names go the other way, cut there and whole here. For a later day: a shorter name where the whole has no room ("Andrew of Crete", "Indiction") would make 13 more names whole at 1024 and six at 1440.
- **"Canon" alone on its line** on St. Andrew's cover: every book's title is set by one rule (`lib/reading/coverText.ts`), and one book is no reason to change it.
- **The empty Timeline** of Sts. Joachim and Anna and of St. Andrew: no story of our history touches them yet. Two older saints are the same.
- **St. Macrina's "c. 379"** on the Timeline beside "379 or 380" among her facts: both are true.
- **`saints.eventsDuringLife`** stays in the 21 catalogs, read by nobody, because other patches of the round stand on those files. It can go once the round is on the branch.
- **On a card whose picture stays in the app** the layout is still named "Portrait" (`components/share/PictureSheet.tsx`).

## Checked

On December 27. "The website" is round 2 whole, with the mended patch in it (tree `6914b35bb6cebdf637fa9d0fbae7a081348c6404`), built by `scripts/gate/website.mjs`, run here and opened in Chromium. The checker's own measures of the same work: `check.md`.

| What | How | Found |
|---|---|---|
| The words in twenty languages | One fresh checker at max, who translated none of it, read all 200 entries beside the English, then the twenty side by side, then each mended line in its place (`docs/plans/saints/languages/checked.md`) | 99 lines mended, eight of them wrong before. Nothing left open |
| The English | The same checker: no wrong fact, and lines that could be read two ways | Seven entries say it more clearly. No fact changed, none is over 80 words |
| The code, on the round's whole tree | Types; lint; the whole unit suite | 0 errors; 0 errors; 19,214 passed, 10 skipped, none failed |
| **The ten pages** | Phone and computer, in English, Arabic, Russian and Georgian: the entry in its own language, its picture, the right way round, nothing marked as new | 80 of 80 |
| **Their days** | The eleven days of 2027 (St. Anna's own, July 25, is the eleventh), the same way: the line stands there, and a tap opens the saint | 88 of 88 |
| The same days on the Old Calendar | Thirteen days later, English | 22 of 22 |
| Their eight books | Phone and computer | 16 of 16 |
| **All 21 languages** | Each saint's page on a phone 360 wide and on a computer: every word of the entry there, no word cut, broken or run over | 420 of 420 |
| The four tabs | 21 languages, ten widths from 320 to 1440 | 42 of 42 |
| The computer's month | Twelve months, English and Arabic, at widths from 1024 to 1920: each word whole where it fits, a hyphen where it does not, each cut name with its dots inside | 60 of 60 |
| **A saint in our history** | Four saints' lists in all 21 languages, on a phone and a computer: the heading, the events, a tap. The people of the four stories with a Theodora. The look of six pages on the seven palettes | 168 of 168, 16 of 16, 24 of 24 |
| **The look** | `checkMock` with pixels on the pages and the days, 390, 800, 1032 and 1440 wide, English and Arabic, the seven palettes | 160 of 160 |
| **Share** | Tapped on every page in English, and on two in Arabic and Russian, on a phone, an iPad and a computer: once with the phone's own sheet, once with a copied link; the link opened by somebody else | 84 of 84 |
| Today, with the server's own date | The pages of saints and books, What's New, the counts | The ten stand there with no mark, and the site says 361 saints |
| January 1 | The same with the server on that day, and the house's own walk of the marks (`new-marks-walk.mjs`), on a computer and a phone | Every new thing of 2.1 is marked, thirty saints and eleven books among them. None of the ten is. (49 things with the two prayers, tried before the mends; 47 in this round, which leaves them out: the checker's count) |
| The cards | One of each of the six, and Theology's share on forty studies, by eye | Each stands well without its icon |
| The apps in readers' hands | `apps-compat.mjs` on the round's tree | Nothing they stream or call is lost or changed. No route they call is one of ours |
| The Android app | Its export of the round's whole tree, with the mended patch, then the export's own walk of a phone's screens, the settings and a saint's page (`export-walk.mjs`, sections 8, 28 and 36) | It builds, 81.3 MB packed where the ceiling is 85, and 107 of 107 pass |

Looked at by eye: the ten pages in the four languages, days and months in each, one page on all seven palettes, single pages in Nepali, Urdu and Turkish, and on a phone the five pages of the third patch (St. Olga, St. Photius, St. Theodora, Hagia Sophia's story, the Triumph's).

## Not checked

- **No native Orthodox reader has read any of the twenty languages.** Urdu, Nepali, Filipino, Turkish, Georgian and Indonesian want one first (`checked.md`, its top).
- **No priest has read the ten.** What to ask: `docs/plans/saints/clergy-item.md`, twelve questions.
- A real phone in the hand, Safari and Firefox. Everything was seen in Chromium, at the sizes of a phone, an iPad and a computer.
- The iPhone app's export.
- The other languages by eye. The walk read each of their pages word for word against its file; nobody looked at them.

## For whoever puts it up

1. All three stand in `round-2.json` already: `commit 78fd62eb5`, then the ten, then Share.
2. On the finished tree, `node scripts/page-dates.mjs` writes the day of 23 pages into `data/seo/page-dates.json`: the ten, their eight books, and five older pages whose words changed (Sts. Basil, Gregory of Nyssa and Lupus, the Baptism of Kievan Rus, the Great Persecution). It goes into the same commit.
3. The clergy item (`docs/plans/saints/clergy-item.md`) goes into `docs/editorial-standards.md` under the next free number, 43 today.
4. If other saints have landed since: the four commands in `docs/plans/saints/README.md`, "How to land it", write the lists again.
5. **Until 2.1's final build is named, neither of the first two goes on the branch.** After it, `main` is taken in, and the ten come with it.
6. On the day a store serves 2.1, one older test wants a word changed by hand: `lib/admin/__tests__/nextUpdateRoute.test.ts` expects the next version to be "2.1", and it is then "2.2".

## To run it again

```
NEXT_PUBLIC_SITE_URL=https://purifyapp.net node scripts/gate/website.mjs build
node scripts/gate/website.mjs start --port 3100                    leave it running
node docs/plans/v2.1/desktop/ten-saints/walk.mjs http://localhost:3100 --see       and --words --doors --month --look --share --marks --history
```

`--only "phone 390, ar"` keeps the cases whose name holds it. For January 1, start the server with `--day 2027-01-01T06:00:00Z`, and run `WALK_NOW=2027-01-01T06:00:00Z node .../walk.mjs http://localhost:3100 --marks` and `node scripts/new-marks-walk.mjs http://localhost:3100`.
