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
to its end and held against build 118's run, line by line. All 84 jobs are through.

| Job | Result |
|---|---|
| exportwalk 1 to 4 | 1 and 4 clean. 2: five known lines. 3: the known fragment's highlight, and one line of the walk's own: it still expects "reader" where the app now rightly says "Reader" (`scripts/export-walk.mjs:3106`) |
| herald, gift, rtl, rope, now playing, the sound under load, the unit tests, the scripts' tests | clean |
| taps, English 1 to 8, Arabic 1 to 8 | 137 screens in each language, nothing failed. Arabic 6 lost its machine once and was run again: through at 14:17 UTC |
| looks (guard), English and Arabic, 1 to 8 | one line only, find 2 |
| light looks, English and Arabic, 1 to 8 | nothing failed |
| motion, with it on and with less of it, 1 to 8 | build 118's own lines, and the plans' names of "For after 2.1" |

| Part | How | Seen | Good? |
|---|---|---|---|
| Taps | the walks above; and by hand each control they leave for the eye (the two maps, a chant's other language, the letters in Settings, a journal's kind, a request's kind) | each does what it says | yes |
| Looks | the walks above; and by hand every pill's words on 138 screens at 360 and 390, English, German and Russian | in English the shop's three pages of find 5 alone | with find 5 |
| Pictures | every page opened, below; the thumbs and the list of permissions awaited, by their tests | none missing | yes |
| Words | every English line changed since build 118, read against the code | true, what is free and what is Plus too | yes |
| His notes on build 118 | 51 the bar's fade, 52 the floating "Saved.", 54 the tiles' names and dates: their three test files run on 118's own code, then here; then each used by touch | red there, green here (22 tests). The bar turns solid in 215 ms, "Saved." stands on the tab bar and leaves after 2.8 s. 53 waits for 2.2, as Edgar set it | yes |

## 3. The candidate's own line, seen early on `8c84d4a1c`

It counts on the new commit only. What is here was done early, so that a real break shows before the walks run again.

| What | How | Seen | Good? |
|---|---|---|---|
| Every page the walks do not reach | all 2,593 pages of the export opened at 390, as a new reader | every page came; no error, no waiting box left, no picture missing, no words over words but where a text is folded | yes |
| The looks at 800 and 1032 wide, a new reader, no network | `guardrail-walk.mjs`, all 137 screens at each | at 800: "Hymns of praise" on `/prayers/` a hair under its contrast on two looks. At 1032: the same, and "Plays with a connection" over the dimmed play button of a chant. Both for after 2.1. The shop's "mirror" line is no fault: the edges mirror to the point | yes |
| The looks at 390, a member | the same walk, for a reader with nothing locked | 137 of 137 with nothing failed | yes |
| Offline, by touch, a member | the app opened with no signal; a verse highlighted, a page of the journal written, a prayer read to its end; opened again with no signal, then with one | Today stands after half a second; all of it is there each time, and at the next opening with a signal each goes up once. Nothing lost | yes |
| Every state of what is new | 36 pictures: Your Church in seven, Today, the calendar and the fasts on both calendars and with no network, the prayers in modern English and in German, the rope, the bell in five, what reaches the phone, Discover in an own order, the chants, the shop and Community with no network, the parishes, the cart | all as they should be, but for the member with no signal (find 9) and the cart's count (after 2.1) | with find 9 |

## 4. Three things that could hurt a reader

| What | How it was proved | Good? |
|---|---|---|
| "2.1 is here" reaches nobody on 1.9 or 2.0 before January 1 | What those two versions read was looked up in their own code: the board, the widget's next update, the store's version. The commit's own answer was made at seven moments with a "2.1 is here" already waiting in a made-up table: "1.9 is here" until the last second of December 31 in New York, 2.1 from midnight. The live website, asked on December 27: "1.9 is here", no next update, version 2.0. Its What's new says 2.0. Which store opens first changes nothing. **One condition: the two store numbers on the host (`ANDROID_VERSION_CODE`, `IOS_BUILD_NUMBER`) stay as they are until a store serves 2.1** | yes |
| The apps in readers' hands get everything they ask for | `scripts/apps-compat.mjs`, and every route changed since December 26 read against 1.9's and 2.0's own code | yes |
| A member stays a member over New Year | One made-up phone, its clock moved from December 31, 20:00 to January 2, 09:00 in New York, five moments, four pages each: Plus stays Plus, Pro stays Pro, and neither is asked anything | yes |
| A reader of the free week is told once | The same phone: "Your free Plus ends on January 1" once, on the last two days, never again after "Not now"; on January 1 the tour of 2.1 comes first and the window waits; after the end the Plus button is back. In Tokyo and Moscow it says January 2, which is their day | yes |
| The database at the end of the week | On a made-up database: the row goes, or is put back exactly as it was; Plus bought in the meantime stays; a member whose plan ends that night begins their own week by itself; "your Plus has ended" letters are refused | yes |
| The Christmas look after December | Who opened the app in December keeps it, chosen or not; a new reader in January does not see it | yes |

## 5. The marks a machine misses

By eye at 390, on the export: all 137 screens as a new reader, each at its top and one screen lower; 38 as a signed-in
member with things kept; and others at 360 and 390 in other languages, at larger letters and on other days. What was seen is in
"Found".

## Found

Into this move:

1. **The patron saint's name on Profile breaks inside a word** where the word "Edit" is long: Greek and Georgian at 360
   wide, 14 of the 21 languages at Android's letters 1.3. English is whole. `PatronLine`, `components/profile/ReaderIdentity.tsx`.
2. **The small line under the day's saint on Today runs into his picture**: 3.0 to 1 at 360 on January 3, 2.6 on some looks,
   where 4.5 is asked. December 27 to 29, January 14 and February 25 too. `SaintBand`, `components/today/ChurchTodayRail.tsx`.
   With it "Today's Saint" over a feast becomes "Feast day".
3. **A way back that forgets what was open**: a chapter of the prayer book on Prayers, and "Every day of the plan".
4. **The streak falls at sign-in**: six days kept without an account become one on the spot, until the app is opened again.
   Nothing is lost. `gate-final/streak-after-sign-in.jpg`.
5. **Buttons whose words fall into two lines**: the shop's thank-you page, a cancelled checkout and its support page, 360 and
   390; the chip "Purify Plus" on a gathering in German and Russian at 360. `gate-final/thank-you.jpg`.
6. The gift page's musical notes where the pen is meant, and the bar that stays on a gift not found.
7. The walk's own word, above.
8. **"{}" and nothing else** on Sign in, Create an account and Reset your password when the accounts' server itself is down
   (502, 503, 504). With no network they say it plainly. `lib/auth/friendlyError.ts`.
9. **A member on Plus is told they have none when the signal goes** within the hour after the phone last had one, or when the
   database does not answer: the Plus button is back, a plan they are in the middle of opens "Join Plus", their collections are
   closed. Nothing is lost or charged. `lib/entitlements/client.ts`, `lib/entitlements/usePlusFeatures.ts`,
   `components/florilegium/FlorilegiumGate.tsx`, and `components/premium/PlanScreen.tsx`, which sends them on to the prices.

All are older than 2.1.

For after 2.1, as rows in `after.md`: **"Sign out" with no signal does not sign out and says nothing**; a feast with no icon is a plain dark band; the bell's sheet on a short phone; the plans'
names step up as the chip comes; a book's note passes the card's edge at larger letters; "Last synced never" on the Data page
and its wide gaps; cut names under "In Orthodox History"; a bar without the page's name on nine screens; two lines cut short;
the two of the wider looks; the cart that counts lines for pieces. Pictures: `gate-final/`.

Waits on his priest, no fault of the build: "No fast" on January 5, and "Wednesday fast, wine and oil" on January 6
(`december-29.md`, `theophany-fast/`).

## Not run

- No real phone and no iPhone: larger letters, the iPhone's text size and the store's own payment window were imitated.
