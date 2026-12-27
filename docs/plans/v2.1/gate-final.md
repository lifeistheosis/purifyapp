# The gate's word on 2.1's final build

**May the build be cut from this commit: yes.** The commit: `b52827f4b51475594da4a7c45e13504e364b840a`.

December 27, 17:13 UTC. The word is for this commit alone. One condition stands outside the code: the two store numbers on the
website's host (`ANDROID_VERSION_CODE`, `IOS_BUILD_NUMBER`) stay as they are until a store serves 2.1, or readers on 1.9 and 2.0
are told of it too soon (section 4).

Checker: a fresh chat that built none of it. Nothing here was mended by me. The commit moved twice while the gate ran, each
time with mends for what a checker had found: `8c84d4a1c` was walked whole, `cb1075f42` took Edgar's two small picks and
finds 1 to 9 below, `b52827f4b` took find 10. What was seen on an earlier commit says so; what the later moves touched was
looked at again on the last.

## 1. What changed last

From `29d73d4a7` to `8c84d4a1c`, seen on the exports of `8c84d4a1c`:

| What | How | Seen | Good? |
|---|---|---|---|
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

From `8c84d4a1c` to `b52827f4b`, by touch on the exports of `cb1075f42` and `b52827f4b`:

| What | How | Seen | Good? |
|---|---|---|---|
| Every changed line | read, tests included; the eleven test files that came or changed, run on `8c84d4a1c`'s code | no fault; no test was loosened; all eleven files fail there, 30 tests, and pass here | yes |
| Both exports of `b52827f4b` | cut here, each in a folder of its own | 244 MB on this disk each, as before; no translated content leaked; both apps call themselves 2.1 | yes |
| The picture over "Join Plus" | the window, the plan page, Your plan; 360, 390, 820; four languages; every look; no network; the window again at the iPhone's 1.5 and Android's 1.3, both plans by touch | drawn everywhere, the walker clear of the words, nothing faint | yes |
| The bar's name on Prayers and Bible | 21 languages, 360 and 390, letters 1 and 1.3 | 420 bars, none cut; the flame steps aside where it must | yes |
| The patron saint's name | 21 languages, 360, letters 1 and 1.3 | no broken word | yes |
| The day's band on Today | 41 days, December 27 to February 5, at 360 on every look; History's band on its five days | no line runs into a picture; a feast says "Feast day" | yes |
| The two ways back | the prayer book's four chapters, "Every day of the plan", 360 and 390, by Back and by the arrow | what was open is open; a fresh visit begins as the page does | yes |
| The days kept without an account, at a sign-in | nine ways: with days and without, a slow server, a longer account, a wrong password first, a prayer right after, signed out and in, another account on the phone | six stay six on the flame and on You; the account's longer row wins; nothing of one reader goes to another | yes, but for the one rare case below |
| Sign in, Create an account, Reset | the server at 502, 503, 504; no network; English and Russian | a plain sentence each time | yes |
| Plus and the signal | a member, Pro, the free week, a reader without, Plus that ends while the phone is offline; the app closed and opened with no signal, and the signal back; the server silent, at 500, at 429, with a page of HTML, the account's row unreadable | a member stays one everywhere; whoever has none stays without; an ended Plus closes at the first answer. On Android's export and on the iPhone's own | yes |
| "Sync now" on the Data page | thirteen ways, both exports | "just now" only when something went; without Plus the lock and the window; with no answer one plain line | yes |
| Signing out | with a signal, at 500, at 429, both exports | everything of Plus closes, and stays closed when the app is opened again | yes |
| A second account whose own row cannot be read | added beside the first, or signed in after it | **harmless**: the first one's answer is put away under its own name, and the second stays without Plus until it is heard | yes |
| The shop's buttons, the chip in German and Russian, the gift's pen, a gift not found | 360 and 390 | one line each; a pen; no bar left waiting | yes |

## 2. The gate's five parts

GitHub's runs, each job's log read to its end and held against the run before it, line by line:

| Run | Commit | Jobs |
|---|---|---|
| [52107165394](https://github.com/lifeistheosis/purifyapp/actions/runs/52107165394) | `8c84d4a1c` | 84 of 84 |
| [52127165378](https://github.com/lifeistheosis/purifyapp/actions/runs/52127165378) | `cb1075f42` | 73 of 73, then stopped for the last commit |
| [52132440526](https://github.com/lifeistheosis/purifyapp/actions/runs/52132440526) | `b52827f4b` | 84 of 84 |

What `b52827f4b`'s run says:

| Part | Seen | Good? |
|---|---|---|
| Taps | 137 screens and 2,986 controls, in English and again in Arabic: none failed | yes |
| Looks, on the dark palettes and on Light, both languages | 137 of 137 each time | yes |
| The export's 85 sections, the gift, the news, right to left, the rope | every check but the known lines below | yes |
| Tests | 18,983 and the scripts' own 991: none failed | yes |
| A chant or a sound playing | 80 of 80 changes of tab; the player's own page opens with no frame over 17 ms | yes |
| Movement | the lines below, and no other | yes |

Every line of it that is not a plain yes, and what it is:

| Line | What it is |
|---|---|
| Pentecost at its head, "sharp", at 360 and 390; Genesis 1's first verse; the highlight on the fragments; the Bible's name in Arabic at 360; a step that reads a folder GitHub does not have; two planted cases of the motion walk's self-test | The known lines, word for word as in build 118's gate |
| "Every day of the plan", "Expand all"; with less motion, what grows does so at once | As in build 118: two long lists, and the way less motion is meant. New since 118 and of the same kind: the search in the shop's and Community's bar makes room for the "i" at once |
| The shop's thank-you page, half a second with little on it | Its own opening, as in build 118: the ring, then the check, then the words |
| The plan page, 220 to 300 ms counted as empty as it opens | The walk's measure, not the app's: the new picture is lighter, so its first faint frames count as nothing. By the page's own fading the words and the picture come as fast as on the commit before (`gate-final/checks/n11-fade.mjs`) |
| "Λόγος." on the Plus sheet drawn first at a line's end, then on the next, with less motion | One frame, while the Greek letters arrive. As in build 118 |
| The plans' names step up 31 points as Reading plans opens | The app's own, small, in `after.md` |
| The Hours: a row steps down 43 points as the page comes in | The app's own, small and older than 2.1, seen only by a walk run in the afternoon: the row of the present hour opens a moment after the page. In `after.md` |
| Three on the councils' reading page, one on the councils' years, and Books, Doctrine and "Who said it" cut in, once each | GitHub's machine. Each walked again here by itself with nothing else running: none failed |
| "About the Saints": something drawn for one or two frames and gone | The words of the rising sheet itself, passing by. Here too it is named in one opening of two, and the pictures of that moment show nothing else |

| Part | How | Seen | Good? |
|---|---|---|---|
| Taps | the walks above; and by hand each control they leave for the eye (the two maps, a chant's other language, the letters in Settings, a journal's kind, a request's kind) | each does what it says | yes |
| Looks | the walks above; and by hand every pill's words on 138 screens at 360 and 390, English, German and Russian | whole, but for four small ones as before | yes |
| Pictures | every page opened, below; the thumbs and the list of permissions awaited, by their tests | none missing | yes |
| Words | every English line changed since build 118, read against the code | true, what is free and what is Plus too | yes |
| His notes on build 118 | 51 the bar's fade, 52 the floating "Saved.", 54 the tiles' names and dates: their three test files run on 118's own code, then here; then each used by touch | red there, green here (22 tests). The bar turns solid in 215 ms, "Saved." stands on the tab bar and leaves after 2.8 s. 53 waits for 2.2, as Edgar set it | yes |

## 3. The candidate's own line

| What | On | Seen | Good? |
|---|---|---|---|
| Every page the walks do not reach | `8c84d4a1c` | all 2,593 pages opened once at 390: every one came, no error, no picture missing. Then held against `b52827f4b`'s export, file by file (`gate-final/checks/pages.py`): the same words, pictures and data in every one | yes |
| Looks at 390, a new reader, dark and Light, English and Arabic | `b52827f4b`, GitHub | 137 of 137, four times | yes |
| Looks at 390, a member | `8c84d4a1c`; the 16 screens touched since, again on `b52827f4b` | 137 of 137; 16 of 16 | yes |
| Looks at 800, a new reader and a member | the same | 135 of 137 each. "Hymns of praise" 4.37 to 4.48 where 4.5 is asked, on two looks; the shop's line on "mirror" is no fault, the Arabic words are only wider | yes, a row in `after.md` |
| Looks at 1032, a new reader | the same | 134 of 137: the same two, and "Plays with a connection" over the dimmed button, with no signal | yes, a row in `after.md` |
| Looks at 1032, a member | `b52827f4b` | 134 of 137: the same three | the same |
| With no signal, by touch | `8c84d4a1c`; once more on `b52827f4b` | the app opens; a coloured verse and a written page stay on the phone, closed and opened again, and go up at the next opening with a signal | yes |
| Every state of what is new | `cb1075f42` | 36 pictures: the reader's church and calendar, the prayers in modern English, the bell (signed out, nothing yet, notices, no answer, no network), the rope, the lists and the shop with no network, the cart. Each says what it should, but for the cart's count | yes, a row in `after.md` |
| The iPhone's own export | `b52827f4b` | Plus with and without a signal, "Sync now", the sign-out: as on Android | yes |
| The website's build, last | `b52827f4b` | built; with its clock on January 1 every one of the 112 checks on what a reader meets when something fails holds; 278 links in each of English, Arabic and Russian open a page that wears its name | yes |

## 4. Three things that could hurt a reader

| What | How it was proved | Good? |
|---|---|---|
| "2.1 is here" reaches nobody on 1.9 or 2.0 before January 1 | What those two versions read was looked up in their own code: the board, the widget's next update, the store's version. The commit's own answer was made at seven moments with a "2.1 is here" already waiting in a made-up table: "1.9 is here" until the last second of December 31 in New York, 2.1 from midnight. The live website, asked on December 27: "1.9 is here", no next update, version 2.0. Its What's new says 2.0. Which store opens first changes nothing. **One condition: the two store numbers on the host (`ANDROID_VERSION_CODE`, `IOS_BUILD_NUMBER`) stay as they are until a store serves 2.1** | yes |
| The apps in readers' hands get everything they ask for | `scripts/apps-compat.mjs`, and every route changed since December 26 read against 1.9's and 2.0's own code. The two last moves change no route | yes |
| A member stays a member over New Year | One made-up phone, its clock moved from December 31, 20:00 to January 2, 09:00 in New York, five moments, four pages each: Plus stays Plus, Pro stays Pro, and neither is asked anything | yes |
| A reader of the free week is told once | The same phone: "Your free Plus ends on January 1" once, on the last two days, never again after "Not now"; on January 1 the tour of 2.1 comes first and the window waits; after the end the Plus button is back. In Tokyo and Moscow it says January 2, which is their day | yes |
| The database at the end of the week | On a made-up database: the row goes, or is put back exactly as it was; Plus bought in the meantime stays; a member whose plan ends that night begins their own week by itself; "your Plus has ended" letters are refused | yes |
| The Christmas look after December | Who opened the app in December keeps it, chosen or not; a new reader in January does not see it | yes |

## 5. The marks a machine misses

By eye at 390, on the export: all 137 screens as a new reader, each at its top and one screen lower; 38 as a signed-in
member with things kept; the places of section 1 again on the last commits; and others at 360 and 390 in other languages, at
larger letters and on other days. What was seen is in "Found".

## Found, and mended in this commit

All older than 2.1. Each was looked at again by touch, and is gone.

1. The patron saint's name on Profile broke inside a word in Greek and Georgian at 360, and in 14 languages at larger letters.
2. The small line under the day's saint on Today ran into his picture on a phone.
3. A way back forgot what was open: a chapter of the prayer book, and "Every day of the plan".
4. The streak fell to one at a sign-in, until the app was opened again.
5. Buttons whose words fell into two lines: the shop's thank-you page, a cancelled checkout, its support page, a chip.
6. The gift page's musical notes where the pen is meant, and the bar that stayed on a gift not found.
7. The walk still expected "reader" where the app says "Reader".
8. "{}" and nothing else on Sign in, Create an account and Reset when the accounts' server was down.
9. A member on Plus was told they have none when the signal went.
10. "Sync now" said that notes were saved when nothing was sent, and a member was told "no" at a server's 500 or 429 (found by
    round 1's checker).

## Found, and left for after 2.1

None of them loses a reader's things or touches money. Each has its row in `after.md`.

- **The hourly renewal of the sign-in.** If the accounts' server answers it with 500 or 429, the reader is signed out on their
  phone and must sign in again; nothing of theirs is lost. In 1.9 and 2.0 too. The one to mend first.
- **"Sign out" with no signal does not sign out**, and says nothing. In 1.9 and 2.0 too.
- **On a Christmas gift's page the giver's own line looks crossed out** (`gate-final/gift-line-crossed-out.jpg`). In 2.0 too.
  The website is mended with round 2; the apps get it with their next build.
- After a sign-in the streak reads 1 for a while, if the signal goes in the very second after it.
- "Loading your plan..." stands on Your plan as long as there is no signal.
- A feast that has no icon yet is a plain dark box on Today: January 1, 4, 5 and 6 among them.
- On a phone 667 points tall or less the bell's sheet hides the notice it counts below its edge.
- The cart says "2 items" for three pieces. The sum is right.
- As they open, the plans' names step up once and the Hours' rows step down once.
- The Data page says "Last synced never" until Profile was opened once, and has wide gaps.
- An event's name is cut under "In Orthodox History", and two other lines are cut short.
- On seven pages the bar never says which page it is.
- A book's note passes the card's edge on You, at larger letters in Russian and Georgian at 360.
- Until 17:00 Today's first card calls the morning prayers "Now", while from 11:00 Prayers offers the midday ones. In 2.0 too.
- On tablets, the two faint lines named above.

Known before this gate: a member's bookmarks after the first are refused by the server. Its mend is on the server alone and waits
for Edgar's own yes (`saved-places/`). No build has to wait for it.

Waits on his priest, no fault of the build: "No fast" on January 5, and "Wednesday fast, wine and oil" on January 6
(`december-29.md`, `theophany-fast/`).

## Not run

- No real phone and no iPhone: larger letters, the iPhone's text size and the store's own payment window were imitated.
  `docs/PHONE-WALK.md`, its first seven lines, is what only a phone can show.
- Google's and Apple's own sign-in windows. The code after them was read: the app stays on its page, so the days kept without
  an account go up as they do by email.
- The daily job of the database (`pg_cron`) was not run; its functions were, on a made-up database.
- "Keep Plus" was not touched: the letter goes by its own switch.
