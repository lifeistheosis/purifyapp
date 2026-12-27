# The checker's word on round 2, whole

**May this tree go up: yes.** Round 2, tree `997670d59d453b3cdf92df8f8505eb28142793a0`.

Written December 27, 2026, by the fresh checker who read its pieces (`round-2.md`), built none of it and mended nothing.

- **The trees walked.** `5a87742f`, then `a53b6d4a` with the last mends, `51a65416` with the phone's menu, and at the end `518fd744128693430368bd85e10e550fec9db883`, which is round 2 with round 3 and the pages' dates over it, and what would go up. Of round 2's own files round 3 changes only `app/globals.css` and `components/nav/AppNav.tsx`, and tests; so what is said of `518fd744` holds for `997670d5`.
- **How.** Built for production and served here, with the made-up house behind it (its own database, twelve made-up readers), and today's site built from `main` (`711110531e`) beside it, on the same house. Each part was used, by finger on a phone's screen (390) and by mouse and keys on a computer's (1440).
- **Nothing found is worse than today's site.** Five small faults stay open. All five are on the site today, and round 2 already mends the greater part of two of them. They are below, and none is a reason to wait.

## Each part once, on a phone and on a computer

| Part | What was done | Seen | |
|---|---|---|---|
| A new reader's first steps, to the prayer and the first week's card | From the front page's button through every step, with an account's step passed over; the church chosen, shown again in Settings and changed there; then Today, and Today loaded again | Every step and Back right; the calendar's reckoning follows the church; the card holds its place, nothing moves as it comes. On round 3's new Today too: "Day 1 of 7, kept", over the hour's picture | Yes |
| The wide notifications | Opened, closed by Escape and by a press outside; the release's line and a priest's line pressed | Right. The first leads to What's new, the second opens his welcome | Yes |
| Discover | Every door: 12 on a phone, 14 on a computer | Each to its page | Yes |
| A chapter's own end | Ruth 4, John 21 and Psalm 50 on a computer; on a phone in `round-2.md` | Right | Yes |
| Prayers: back to the prayer book | A part of the book opened, a prayer in it, then Back, at 1024, 1280 and 1440 | The part stands open and the row at the same place, where today the first part opens instead | Yes |
| The gift's box | Waiting, opened, taken; and for a priest who was accepted the same hour | His welcome first, the gift alone on another page after its minute | Yes |
| A saint of the ten, with Share in the bar | Share from one of the ten; the picture sheet from two listed icons (St. Cyril, St. Augustine) and a free one (St. Athanasius) | Right. No face is offered from a work's page | Yes |
| The shop's front and one piece | The front, a piece, the cart, Buy as far as the payment page's door | Right | Yes |
| The profile with the kept tiles | A free reader, a member, no name, a very long name, letters at 1.3 | Nothing cut, nothing broken | Yes |
| Traffic in the admin | The page and "In use" | Right, no error | Yes |
| The two prayers | Read whole, with a reader's own names, in both Englishes, and their rows in four languages; Begin, a chant offered, the end, About, Sources | They pray like Morning prayers. The words are the book's (Hapgood, 1906) and say where they stand in it | Yes |
| The Plus sheet with our own picture | On a phone in four looks, on a computer in Dark and Light, at 360 in Arabic and German, and on `/pricing` and `/plan` | The words are clear of the walker, and read on every ground | Yes |
| The privacy page made true | Read line by line against the code | It says what the site does | Yes |
| The last mends | Read line by line; then a member and a free reader with the server gone and back, a sign-in that comes back as a new page, "Sync now" with no signal, 500, 429 and back | A member stays a member; 6 days stay 6, on a phone and a computer, and after a sign-out; "Sync now" says "Something went wrong" and never "saved" when nothing was. One hole: fault 1 | Yes |
| The phone's menu | By finger at 390x664, 375x553, 360x640, 320x460, 390x844, 844x390 and 768x1024, signed out and in; and the menu of the small bar | Every row is reached, and the page behind stays where it was. On the site today the last rows of a short phone cannot be reached | Yes |

## What two pieces touch together

| What | Seen | |
|---|---|---|
| `app/globals.css`, by eleven of them | The 25 core pages at 360, 390, 768, 1440 and 1920, and at 390 and 1440 in Arabic and in Light, by measure and by eye: nothing over the edge, nothing thrown, nothing cut | Yes |
| 57 other pages as a guest, 27 as a free reader and as a member, on a phone and a computer | Nothing thrown. Where a signed-in page moves as it loads (You, its edit page, My gatherings), it moves by the same amount on today's code | Yes |
| The profile's card and its name; You's kept shelf; "Your Church" in Settings and in the first steps | Right together | Yes |
| The windows that open by themselves: the clergy's welcome, the gift, Keep Plus, the first week, the bell | One at a time, a minute apart, never two | Yes |
| The first script in the page's head | The first week's is the website's alone and the larger letters' the apps' alone: they never meet | Yes |

## 2.1 is not told before its day

Served with today's date, with the evening of December 31, and with a reader's clock five minutes before midnight in New York: no page, no foot, no bell and no window says 2.1. Minutes after midnight the foot, the bell and What's new say it by themselves ("Purify 2.1 is here."), with no new build and no window over the page.

## Plus, prices and the evening of December 31

`/pricing` and `/plan` say the same words as today's code, line for line, on eight pages: a guest, a free reader, a member, and a reader whose free week ends. Only the picture is new. "Your free Plus ends on January 2" comes once, on the second visit to a resting page, on a phone and a computer, and not again; a member who pays is not asked. Its files are not in this push.

## The apps already in readers' hands

`scripts/apps-compat.mjs` on the joined tree, for 1.9 and 2.0: no streamed file missing or changed, no address without a route, and the same callers allowed as today. The push changes eleven routes and adds one for the admin. Eight I read against the store builds' own code and against 2.1's: they take what they took and only add fields. A review's name may now be empty, and the apps print "Anonymous" for it. The other four are the gift's and the money's, with checkers of their own; of those the apps ask one, `/api/gifts/claim`, and it takes the same question and answers the same fields, with the days added for a gift that was opened before.

## What is open, worst first

| | Fault | Where | On the site today | With |
|---|---|---|---|---|
| 1 | A sign-in by Google or by a link in an email, when the very first sending of the reader's days fails: the account is noted as sent all the same. The reader sees "6 days", then "1 day", until the visit after next. No day is lost | `lib/prayers/sync.ts`: `pushAllLocalPrayerState` returns quietly when the answer is not ok, and `sendTo` writes the note after it | Yes, and there it happens at every such sign-in, not only when the sending fails | Its builder: one line |
| 2 | A member's bookmarks no longer reach the account once it holds one of them | `lib/sync/bookmarks.ts:98`, and `lib/sync/annotations.ts:368` the same | Yes | Being mended in the database (`../saved-places/`) |
| 3 | Today greets every priest "Good morning, Fr..", with two stops and no name: it takes the first word of the name | `components/prayers/TodayHourRule.tsx:143`, and round 3's `today.patch` the same | Yes | Today's builder: one line, and worth it soon, for a priest sees it each day |
| 4 | A sign-in while the accounts' server answers 500 shows the server's own words ("Database error querying schema"). With 502 and 503 the site shows "{}" today, and round 2 says it plainly | `lib/auth/friendlyError.ts:15` | Yes | Nobody yet; may wait |
| 5 | You, on a phone, moves as it loads for a signed-in reader: the name, the days and the kept verse come one after another and push the rest down, 70 points and more | `components/you/YouHero.tsx`, `components/you/YouIdentity.tsx` | Yes, by the same amount | Nobody yet; a good piece for the next round |

## Not run

- A real phone, and Safari. Every walk was in Chromium, with a phone's screen and a finger drawn by the browser.
- A real reader's account, a real sign-in by Google or Apple, a real payment, and RevenueCat's own answers. The sign-in that comes back as a new page was made by hand, with the same new page and the same first questions.
- The whole test run, the types and the lint: they are the Overseer's proof of the same tree.
- The gift's own rules, the money's mends and round 3's own pages: they have checkers of their own.
