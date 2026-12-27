# The gate's word on 2.1's final build

**May the build be cut from this commit: not yet.** The commit moves once more, at Edgar's yes of December 27 (12:26 UTC),
and takes the small mends below with it. What is written here was seen on `8c84d4a1c91c406a1dbc6ff65b957828ee8cf3a7`. My
word comes when I have looked at the new commit too.

Checker: a fresh chat that built none of it. Nothing here was mended by me.

## 1. What changed last (`29d73d4a7` to `8c84d4a1c`)

| What | How | Seen | Good? |
|---|---|---|---|
| Android's export | cut from the commit in a folder of its own | 216.2 MB, 80.1 MB packed; both under their ceilings | yes |
| The iPhone's export | the same | the same size; no translated content leaked | yes |
| Every changed line | read, tests included | no fault; no test was loosened | yes |
| A reader without a name | touch, 360 and 390: You, Profile, Community, a review in the shop | whole everywhere, by their handle; "Reader" with neither; a handle as long as can be is whole on Profile and one line with "…" on You, as before | yes |
| The kept tiles on You | 21 languages, 360 and 390; again at Android's letters 1.3 | 252 tiles, none cut | yes |
| Android's letters at 1.3 | imitated, 360, English and German: five tabs, Profile | whole but for the lines already known, and find 1 | yes |
| The iPhone's larger text | imitated, 1.0 and 1.5, left and come back to four times | the same size each time | yes |
| The same at 1.5, 375 wide, English and Greek | You, the Bible's front, morning prayers, the Plus sheet with both plans by touch | nothing over anything | yes |
| An iPad at 820, 1.5 chosen, the percent not applied | six pages | every size as at 1 | yes |
| The share sheet | 21 languages, 360 and 390, each layout by touch | 126 tiles, none cut | yes |
| The prayer rope | touch, at speed and on a processor four and six times slower, signed in and out | 33 touches, 33 knots, the end, then one again; nothing kept, nothing sent | yes |
| The privacy page on the rope and on the address | against the code and a made-up database | true | yes |
| The guard against floods | the commit's website, a made-up database | 20 answered, then refused; no address kept anywhere | yes |
| The news says nothing that is not there | `scripts/herald.mjs` | 23 new things, each told or named with its reason | yes |
| Bible's rows, the prayer book, Discover's 12 tiles, Community, a saint's web, a council, the sign-up | each opened by touch and left again, 390 and 360, English, Russian and German | each opens what it names and comes back to its place, but for find 3 | yes |

## 2. The gate's five parts

GitHub's run on `8c84d4a1c`: https://github.com/lifeistheosis/purifyapp/actions/runs/52107165394. Each job's log is read
to its end and held against build 118's run, line by line.

| Job | Result |
|---|---|
| exportwalk 1 to 4 | 1 and 4 clean. 2: five known lines. 3: the known fragment's highlight, and one line of the walk's own: it still expects "reader" where the app now rightly says "Reader" (`scripts/export-walk.mjs:3106`) |
| herald, gift, rtl, rope, now playing, the sound under load, the unit tests, the scripts' tests | clean |
| taps, English 1 to 8, Arabic 2, 4, 7, 8 | nothing failed. Arabic 1, 3, 5 and 6 still running at 13:15 UTC |
| looks (guard), English and Arabic, 1 to 8 | one line only, find 2 |
| light looks, English and Arabic, 1 to 8 | nothing failed |
| motion, with it on and with less of it, 1 to 8 | build 118's own lines, and the plans' names of "For after 2.1" |

## 4. Three things that could hurt a reader

| What | How it was proved | Good? |
|---|---|---|
| "2.1 is here" reaches nobody on 1.9 or 2.0 before January 1 | What those two versions read was looked up in their own code: the board, the widget's next update, the store's version. The commit's own answer was made at seven moments with a "2.1 is here" already waiting in a made-up table: "1.9 is here" until the last second of December 31 in New York, 2.1 from midnight. The live website, asked on December 27: "1.9 is here", no next update, version 2.0. Its What's new says 2.0. Which store opens first changes nothing. **One condition: the two store numbers on the host (`ANDROID_VERSION_CODE`, `IOS_BUILD_NUMBER`) stay as they are until a store serves 2.1** | yes |
| The apps in readers' hands get everything they ask for | `scripts/apps-compat.mjs`, and every route changed since December 26 read against 1.9's and 2.0's own code | yes |
| A member stays a member over New Year | One made-up phone, its clock moved from December 31, 20:00 to January 2, 09:00 in New York, five moments, four pages each: Plus stays Plus, Pro stays Pro, and neither is asked anything | yes |
| A reader of the free week is told once | The same phone: "Your free Plus ends on January 1" once, on the last two days, never again after "Not now"; on January 1 the tour of 2.1 comes first and the window waits; after the end the Plus button is back. In Tokyo and Moscow it says January 2, which is their day | yes |
| The database at the end of the week | On a made-up database: the row goes, or is put back exactly as it was; Plus bought in the meantime stays; a member whose plan ends that night begins their own week by itself; "your Plus has ended" letters are refused | yes |
| The Christmas look after December | Who opened the app in December keeps it, chosen or not; a new reader in January does not see it | yes |

## Found

Into this move:

1. **The patron saint's name on Profile breaks inside a word** where the word "Edit" is long: Greek and Georgian at 360
   wide, 14 of the 21 languages at Android's letters 1.3. English is whole. `PatronLine`, `components/profile/ReaderIdentity.tsx`.
2. **The small line under the day's saint on Today runs into his picture**: 3.0 to 1 at 360 on January 3, 2.6 on some looks,
   where 4.5 is asked. December 27 to 29, January 14 and February 25 too. `SaintBand`, `components/today/ChurchTodayRail.tsx`.
3. **A way back that forgets what was open**: a chapter of the prayer book on Prayers, and "Every day of the plan".
4. The walk's own word, above.

All four are older than 2.1 (1.9 and 2.0 have the first three).

For after 2.1, as rows in `after.md`: a feast with no icon is a plain dark band; the bell's sheet on a short phone; the plans'
names step up as the chip comes; a book's note passes the card's edge at larger letters; the shop's thank-you buttons; the
gift page's musical notes; the bar that stays on a gift not found. Pictures: `gate-final/`.

Waits on his priest, no fault of the build: "No fast" on January 5, and "Wednesday fast, wine and oil" on January 6
(`december-29.md`, `theophany-fast/`).

## Not run

- No real phone and no iPhone: larger letters, the iPhone's text size and the store's own payment window were imitated.
