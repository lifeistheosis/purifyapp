# The checker's word: 2.1's last mends

Written December 27, 2026, by a checker who built none of it and mended nothing.

| | The word | For what |
|---|---|---|
| **The website** | **Yes** | Round 2's tree `997670d59d45`, for `last-mends.round.patch` and `after.round.patch` in it. The rest of the round is its own checker's |
| **The apps** | **Yes** | 2.1's named commit, `b52827f4b475`: `cb1075f42` and the two mends over it |

## The website, tree `997670d59d45`

Its own build, with a made-up house of readers behind it (`../made-up-house/`), walked in Chromium. Every changed line read. `after.round.patch` is line for line the apps' `b52827f4b` in the four files they share.

| Looked at | What I saw |
|---|---|
| A sign-in that comes back as a new page, six days on the device and one day or none in the account, on a phone and at a desk | The days go first, then the streak is asked for. The number says 6 all the way, and on the next page |
| Two accounts on one device: the first signs out by the site's own button, a prayer is marked, the second comes in by a new page or by password, then the first again | Nothing of the first one's goes to the second, whose first sending is empty. What was marked after the sign-out goes back to the first. Nothing is lost |
| The same account signs out, marks a prayer and comes back | The sign-out takes the note away, and the new mark goes up with the others |
| Two tabs, the second account comes in at the second tab | Each tab sends only the second one's own |
| Who asks first, the streak or the bridge | It does not matter: whichever comes first looks, and the days are sent once |
| Storage that is shut | Nothing is sent, nothing breaks, and the account's own number stands |
| Storage that is full | The note cannot be written, so the days go once more at each page. They are the same days |
| A sending that takes 2.5 seconds, and one that never answers | The number waits, 6 all the way. After four seconds it stops waiting, no note is written, and the next page sends again |
| A reader who was signed in before | The days go once more at the next visit, and nothing changes for them |
| "Sync now" on the Data page, opened with no signal | Without Plus, once it is back: the lock and the sheet, no time stamped. With Plus: all goes and the time is stamped. Still none: "Something went wrong. Try again in a moment.", no time stamped |
| A member while the accounts' server answers 500, 429, a page of HTML with 200 or with 500, 503, or nothing | Collections open, sync open, the plan waits, and what the device keeps stays "yes" |
| A reader without Plus in the same places | The collections are shut. The sync row on the Data page waits open while nothing is heard, for them as for a member, and a tap on it then sends nothing and says that it did not work |
| A refusal (403) | It is an answer: shut |
| Fifteen of seventeen new lines broken on purpose | The tests notice. The two they do not: below |
| Types, lint on the changed files, the whole unit suite | 0 errors; clean; all pass |

**Small things, none of them a stop:**

1. **A sending that fails is noted as sent** (`lib/prayers/sync.ts`, `sendTo`). `pushAllLocalPrayerState()` says nothing of a 503 or of no network, so the note is written all the same, and the next page does not send of itself. The days go a moment later where the account has a day already, and at the next mark where it has none. The mend: let it say whether it went, and write the note only then.
2. **"Sync now" has no test on the website.** `lib/profile/__tests__/syncNow.test.ts` is in the apps' commit and not in the patch, and the old line that watched it was taken out. It passes on this tree as it is.
3. **Two breaks that no test notices**: sending at once, inside the auth callback, and not on the timer; and writing the note before the sending. The code is right in both.

**Not run:** a real phone and Safari; Google's and Apple's own windows (a sign-in that comes back was made as its last step leaves it: the cookies, then a page); a link in a real email.

## The apps, `b52827f4b475`

The Android export of that very commit, built here, with the made-up house behind it, walked in Chromium at 360 and 390, plain and with letters at 1.3. All 55 changed files read, and the five over them. The Plus pictures, the titles in every language, the saint's band and the red sentences were looked at in `cb1075f42`'s export: the two mends touch none of them. Where it says "before", the same tool was run on the export before the change (`8c84d4a1c`), and it saw the old fault there.

| Looked at | What I saw |
|---|---|
| **The streak at a sign-in**, six days on the phone, one or none in the account | The days go first, then the streak is asked for: 6 all the way. A first sending refused is right again by itself 2.5 seconds later. A slow one is waited for. One that never answers: after four seconds the account's own number stands until the next mark or start |
| A phone that holds another account's things | Only what is the new account's own goes |
| Every way into an account in the apps (read; the password walked) | A password, Google and Apple, all inside the page, so all end in the same event. A link in an email opens the browser, never the app. So the apps need none of the website's third mend |
| **"{}" in red**: 502, 503 and 504 at Sign in, Create an account, Forgot and Reset | "Something went wrong. Try again in a moment.", also in Greek, German, Russian and Arabic, and the button can be tapped again. No signal has its own sentence |
| **A member who cannot be asked**: no signal, 500, 429, 503, a page of HTML with 200 or 500, a row that fails | Collections open, sync row open, the plan waits, and what the phone keeps stays "yes". Before: locked after 0.2 seconds |
| The same with the sign-in's own hour run out, with no signal or a 503, watched for 32 seconds | The same: nothing shuts. Before: sent from their plan to the page that sells Plus |
| A reader without Plus, and one signed out, in the same places | The collections are shut, the plan gives way to the page that sells Plus, and signed out the Data page asks to sign in. The sync row alone waits open while nothing is heard, and then sends nothing. A phone that never had an answer shuts too, once the asking has failed |
| A refusal (403) | It is an answer: shut |
| Two readers on one phone, and the entitlements out of reach as the second one signs in, both ways round | Each one's last answer goes away with them. The second is shut until heard; a member is opened by the first answer |
| **"Sync now"** opened with no signal | As on the website: right all four ways |
| **The title and the flame**: Prayers and Bible in 21 languages at 360, plain and at 1.3, and at 390 at 1.3; all five tabs in English, Greek, German and Russian with an iPhone's larger letters | Nothing cut, nothing over another. Before, five of eight were cut at 360. The flame comes back where there is room and goes where there is none, at five widths and from tab to tab |
| **Our picture over Plus**: the sheet, the page and the plan in all 22 looks in English and Arabic; the sheet and the page in the other 19 languages in the five looks that read worst; five languages at 1.3 | The titles read at 3.77 to 1 or better where 3 is needed (the least: Georgian, in Candlelight), the lines at 6.42 or better where 4.5 is needed. Good by eye in Dark and in Light. The two new covers are whole |
| **The patron's name** beside the button: 696 looks, 21 languages, the longest names there are | No word broken, nothing over another. Before: 14 of 28 broken |
| **Today's band and History's**, on a feast, on a saint's day and on five days of History | "Feast day" and "Today's Saint" where each belongs; the words end before the picture is seen, but for two long ones (below); 4.91 to 1 at the least |
| **The way back** to a chapter of the prayer book and to "Every day of the plan", by Back and by the arrow, also in German and Arabic at 1.3 | Open still, and the row is where it was to the pixel. A visit that goes forward begins as the page does |
| **The shop's buttons**: after a checkout, a checkout given up, the support page; 21 languages at 360, 390 and 430 | One under the other to 430, side by side from there; none cut, none over another. Before: every one broke over two or three lines |
| **The gift pages** in eight states, and **the "Purify Plus" chip** in 21 languages | A gift not found waits for no giver; the music note is a pen; the chip stands on one line |
| New lines broken on purpose, one at a time | On `cb1075f42` the tests notice 31 of 37, on the two mends 15 of 15. The six they do not: below |
| Types, lint, the whole unit suite, the export | 0 errors; clean; 1,634 files and 18,983 tests pass; built |

**Small things, none of them a stop.** The first five were so before the change, or worse.

1. **At 1.3 letters on a phone 360 wide, two long words in History's band still run onto the picture**: "Excommunications" (July 16) to 76% of the band, "Constantinople" (May 11) to 62%. The first such day after January 1 is in April.
2. **At 1.3 letters the button beside the chip is full from edge to edge** in fourteen languages: two lines in a fixed height (`components/florilegium/StarterPage.tsx`, `h-12`). `min-h-12` and a little room would end it. Before, the chip stood out of it.
3. **A 500 with a page of HTML at a sign-in** still shows the machine's own words, as the round's checker also found (`lib/auth/friendlyError.ts`).
4. **The hourly renewal of a sign-in answered with 500 or 429** signs the phone out: I met what the gate wrote down in `../../after.md`, and it is as it says.
5. **At 320 wide**, a small phone with its display enlarged, the Greek title of Prayers is 10px short and the Russian one 2px, with the flame aside. Before: 65 and 58.
6. **A download does not stay shut on a guess**, as the note in `lib/entitlements/client.ts` says it does: it asks for the phone's last answer (`components/player/SaveOffline.tsx`, `lib/readAloud/saving.ts`). Sync does stay shut. Only the words of the note are wrong.
7. **Six breaks that no test notices**: sending inside the auth callback; sending as the app opens; asking for the streak after a sign-out in the wait; the collections' own gate shut for a member (`components/florilegium/FlorilegiumGate.tsx`); a forward visit that keeps what was open; a flame that never comes back. The code is right in all six.

**Not run:** a real phone; Safari and the iPhone's own export; Google's and Apple's own windows; a real store and a real purchase; a screen reader; these changes on a tablet, but for the buttons.
