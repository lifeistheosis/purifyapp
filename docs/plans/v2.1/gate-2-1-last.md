# The last check of 2.1

**May the website take this commit's tree: yes.** (December 27, 21:53 UTC)

**May builds 121 (Android) and 42 (the iPhone) be cut from `6e0d915f76bb7404f077b54d304080df3de01831`: yes.** (December 28, 01:38 UTC)

Nine faults were found in the apps on the way, three of which no build should have gone out with. All nine are mended, and I saw each mend on this commit's own exports (section 3). Two things wait for Edgar and are not in this commit: the note's new line, and the fasts of January, which the apps say wrong on four days ("Beside the yes", below).

The website's commit: `9495a1bd98515dfd6198a55930bd10fb13be931f`, its tree `6b4d40a632b4fa9020831c8008dc8998e926f2b6` (`with-everything/website.json`), on `main` at `64789f652`. At 22:08 UTC the yes was given for the same commit with the one mend `1a3281261` in it ("2 more", below). It is live since 22:20 UTC, by the Overseer's word; I did not look at the live site after the push. Each word is for the named commit alone.

Checker: a fresh chat that built none of it and mended nothing.

## 1. The website

Both websites, the live one and this one, were built here the same way and stood beside each other on the made-up database, with made-up readers.

| What | How | Seen | Good? |
|---|---|---|---|
| The tree | `round.mjs --at` | the tree that was checked, and `main` holds nothing it lacks | yes |
| Every changed line beside the live site | read, tests included | 60 files outside the docs. One fault, small, below. No test was loosened. No route, no package, no migration and no server file is among them | yes |
| It is quicker | below | on every way tried | yes |
| Nothing else changed | 24 pages on a phone, 22 on a computer, 14 in German and Light at 360, 8 as a signed-in reader at both widths: point by point and word by word | the same picture and the same words, but for the true sentences and the ink of one word on Today, which is the fault below | yes |
| What stands over the foot of a phone | by touch, 17 scenes on both sites, at 390, 360 and 1440, dark and Light, English and German: the player, small and drawn in, the chant's own bar, the buying bar, the cart, Write, Undo, a verse's sheet, the menu, a chapter's bar | every fixed thing stands in the same place to the point | yes |
| The tour, from January 1 | both sites set to that day; by touch at 390 and 360, by mouse at 1440; English, German, Russian and Arabic, dark and Light | its bar runs from edge to edge now, 57 high. No word over another, none cut; a tap on the page holds it, Skip leaves, and the page is free | yes |
| The notifications on a computer, whose style is what was mended | mouse and keyboard, dark and Light | the time gives way to Remove under the mouse and under the keyboard, as before | yes |
| The true sentences | Saved, You, Prayers on a computer, the first steps in both of their forms and the page to sign up, by eye in English and German; and in the catalogs of all 21 languages | they stand, they fit, and all 21 say the same | yes |
| Are they true | a free account and one with Plus, each on two devices | free: the days prayed and the names carried came to the second device, highlights and bookmarks did not. Plus: those came too | yes |
| The commit's own proof | `prove.mjs` | nothing private, 0 type errors, lint clean, page dates true, 19,721 tests pass | yes |
| The apps in readers' hands | `apps-compat` in the proof, and `apps-answers.mjs before` | every store build is still served; the live site answers all 57 addresses. `after` is asked by whoever pushes | yes |

**How much quicker.** A tap on a processor four times slower, each site alone on this machine, three or four times each; the middle one, in thousandths of a second. "Held" is how long the page cannot answer a finger.

| A tap | Held, live | Held, now | All quiet, live | All quiet, now |
|---|---|---|---|---|
| A reading on Today, phone | 978 | 371 | 2404 | 1661 |
| The next chapter, phone | 1120 | 452 | 2529 | 2032 |
| A saint from the list, phone | 388 | 198 | 993 | 783 |
| A tile of Discover, phone | 159 | 150 | 873 | 856 |
| Bible in the menu, computer | 2225 | 1202 | 4221 | 3239 |
| The next chapter, computer | 1789 | 935 | 3282 | 2925 |

A first opening gains less: the front page on a phone is drawn after 528 (596 on the live site), Today after 916 (884), five openings each. The browser restyles about half as much on both.

**The website has no bottom bar on a phone,** before or after: the new bar is the apps' alone. The front page's pictures of phones still show the old one, as `65-bottom-bar/README.md` says.

`gate-2-1-last/web-saved.jpg` is Saved on a phone, live and now; `web-tour.jpg` the tour's bar, live over now.

**One fault, small. It does not hold the website; it holds the apps.** Today, the readings card, the line "For today's saints · 2 more" (`components/today/ChurchTodayRail.tsx:422`). The mend for Light (`9cbafa61`) wrote the count in `text-paper/70` where it had been `/65`. On Light nothing changed: the stylesheet draws both at 70 there, so it still reads 4.49 to 1 (4.47 in Arabic). On seven light looks (2026 Christmas, Jordan, Blush, Roses, Lavender, Olive, Stone) it went fainter: their lists lift 65 to 76 or 78 and leave 70 as it is, so it reads 4.13 to 4.32 where the live site has 4.78 to 5.20. It should read 4.5 or more on every look. Seen in the gate's own logs of this commit (guard 1 and 7, light 1 and 7, in English and Arabic) and here on both websites.

**Can wait, and is not new:** a saint or a prayer kept in Saved stays on its own device with Plus too (`lib/sync/bookmarks.ts`, `SYNCABLE_KINDS`). The sentence speaks of highlights, notes and bookmarks, so it is true, but a member may expect his saints too.

**Not checked on the website, by name:** the long list of saints on a computer beside the live one; the first week's card by eye (it says the same line as the first steps, from the same place); a real phone; the live site after the push, which whoever pushes looks at (`apps-answers.mjs after`).

## 2. The apps

Seen on both exports of `9495a1bd9`: Android's is the gate run's own, the iPhone's was cut here (`scripts/gate/export.mjs`), and the one class of "2 more" was put into both. Opened as a phone opens them: by touch, with the phone's own bars over and under the page. Then the builder's last commit, `6e0d915f7`, cut here for both apps: of its 2,622 pages 2,618 are word for word those of `9495a1bd9`, three differ by the verse of the day, and one by the order of two words in its code. What it changed was looked at again, all of it (section 3).

**The gate's run on that commit,** [52169966404](https://github.com/lifeistheosis/purifyapp/actions/runs/52169966404), each log read to its end and held against the last gate's: 84 jobs of 84; 16 walks by touch, none failed; 19,721 tests and the scripts' own 991, none failed. What it said that the last gate had not said: "2 more" on Today (mended), three lines of the export's walk that still looked for the old Today (the walk's own, mended), the day's saint not carried into his page (mended), and Job's parts with less motion (can wait).

**Its run on the last commit,** [52194755828](https://github.com/lifeistheosis/purifyapp/actions/runs/52194755828): 22 jobs, the walks I had named and three more, each read to its end. Nineteen say that nothing failed, 19,817 tests among them; "Begin", Today's one edge and the tour's bar have checks of their own now. Three ended with lines, though GitHub shows them green: two parts of the export's walk have the six lines that build 118's gate already had, word for word (`gate-final.md`), and one motion walk had two, the dark moment on the way to Plus ("Can wait") and one late frame at `/start/`, which did not come again here.

| Part | How | Seen | Good? |
|---|---|---|---|
| 1. Every changed line since `b52827f4b` | read, tests included; what the website's own checkers read, read again where an app differs | two faults, below (Pentecost and Pascha). No test was loosened: the money tests were rewritten to a stricter model. No native line, no package and no workflow changed since build 120 and the iPhone's proof (`14c55a0d4`) | yes |
| 2. Today | 360, 390, 393, 820, 834, 1194, 1366; five languages; twelve hours and feasts; 20 looks; no network; letters 1.3 and 1.5; opened a first time, three hours on, back from the background in the evening, the next morning | the greeting, the prayer and the picture follow the hour, nothing moves as it comes, and it reads everywhere. The faults are below | yes, mended (section 3) |
| 2. Discover, the Bible's front page, a chapter's end, You, Profile, Theology, Job, the notifications, the shop | the same phones and tablets, the same five languages, dark and light, no network, larger letters | nothing cut, nothing over anything, mirrored in Arabic. With no network all of it stands but the shop, which says so | yes |
| 2. A new reader's first steps, in both of their forms | by touch the whole way, on nine phones and four tablets | right, but for the first screen's button and, on a tablet, its picture, below | yes, mended (section 3) |
| 2. The first week | the card on Today that day, the next morning, the third day, a week missed | each says the right day, and waits for the reader | yes |
| 2. The gift's box | a made-up gift, by touch: an iPhone, an iPad, 360 in German, Arabic, Greek at letters 1.5; the server failing; no network at the tap; Purify's own motion off | it opens, says what it is and until when, and lets go. When it cannot be claimed the cord goes back on, one line says so, and the X closes it | yes |
| 2. "Make your profile yours" on the Plus page | touch, phone and tablet | the card and its frames, and the way back | yes |
| 3. The bottom bar | 21 languages at 320, 360 and 390, letters 1, 1.3 and 1.5; both apps | every word whole; 57 high over the phone's own bar | yes |
| 3. All that stands over it | by touch: the player, the cart, the buying bar, Write, the toast, Undo, the profile's save strip, a verse's sheet and its colours, a chapter's bar, the rope, a saint's web, search, the keyboard | each stands clear of it, and each comes back after the keyboard. Undo brings the verse back | yes |
| 3. The tour's own bar | from January 1; five languages, letters 1.3 and 1.5 | words broke at large letters (`9495a1bd9`); mended | yes, mended (section 3) |
| 4. The iPhone's packed texts | `ios-pack.mjs` and `PackedRouter.swift` read as a stranger; both proofs' logs | below | yes |
| 5. The note of 2.1, line by line | each line done by touch on the build | all true: 24 Churches, the calendar and the readings that follow them, what reaches the phone, the Hebrew, the rope up close with and without Plus. Its new line waits for Edgar's typed yes | yes |
| 5. What is free and what is Plus | the welcome, You, sign up, Saved, Prayers, the Plus page, the Florilegium, on the export; the catalogs of 21 languages; a free account on two devices | true. The streak follows a free account; highlights, notes and bookmarks follow Plus | yes |
| 6. Speed | a processor four times slower, three builds one after the other | below | yes |
| 7. Edgar's notes on build 120 | the branch's records | none there yet at 01:38 UTC, December 28 | nothing to check yet |

**The packed texts (part 4): yes, I would give them to every reader on an iPhone.** Of the texts, 7,370 are packed; one opens in less than half a thousandth of a second, the slowest in 37. Both proofs asked for every file, 7,971 of them and then 7,953 in the simulator, 48 at a time: not one differed from the unpacked one. I packed the last commit's own export again and opened all of it my own way: 7,972 files, none differs, and 237.7 MB come to 79.7. An address with `..` or `%20`, a sound asked for in parts, two asks at once, an emptied temporary folder and an update over 2.0 are each answered in the code, and the widgets read files that are not packed. One weak spot: a phone with no room at all cannot open a text. It has been tried in the simulator and never on a real iPhone, so Edgar's walk on 42 should open a chapter, a prayer and a saint with the signal off.

**Speed (part 6),** in thousandths of a second the page cannot answer a finger; two rounds of two or three taps each, the middle one of each round:

| A tap, phone, a processor four times slower | `b52827f4b` | build 120 (`14c55a0d4`) | `9495a1bd9` |
|---|---|---|---|
| A reading on Today | 316 and 464 | 1142 and 1481 | 340 and 336 |
| A tile of Discover | 48 and 54 | 107 and 122 | 78 and 145 |
| A book of the Bible | 783 and 913 | 945 and 1341 | 377 and 355 |

The slowness of build 120 is gone.

**The candidate's own line** (`.claude/rules/release.md`):

| What | On | Seen | Good? |
|---|---|---|---|
| Looks at 390, a member | `9495a1bd9` | 137 screens of 137 | yes |
| Looks at 390, a new reader, dark and light looks, English and Arabic | GitHub, both runs | none failed on the last commit | yes |
| Looks at 800, a new reader | `9495a1bd9` | 136 of 137: two old lines on Prayers, a shade below the need on a look or two | yes, can wait |
| Looks at 1032, a new reader | `9495a1bd9` | 135 of 137: "Hymns of praise" 4.41 on Cappadocian, and "Plays with a connection" over the button that is dim without a signal. Both stood at the last gate | yes, can wait |
| Looks at 800, a member | the last commit | 136 of 137: "Hymns of praise" on Prayers again, 4.40 where 4.5 is asked, on Councils and Cappadocian. 52 small numbers on the sample pages of the reading settings were left for the eye, and read well | yes, can wait |
| Looks at 1032, a member | the last commit | 135 of 137: the same two lines as for a new reader, "Hymns of praise" 4.41 on Cappadocian and "Plays with a connection" on the dim button | yes, can wait |
| With no network, by eye | both exports | the twelve pages of the new look stand whole; the shop says it cannot be reached and offers to try again | yes |
| Every state of what is new | both exports | the gift (closed, half open, open, refused, no network), the first week, the first steps in both forms, Today through its hours, its feasts and January on both calendars, You signed out and in, the bell | yes |
| Android's own Back | Android's export | out of the gift, the tour, a sheet and search, and from a page to where the reader was | yes |
| What a blind reader is told | the last commit, the iPhone's export | the first steps, the gift, Today, Discover, the Bible, Prayers, You, Job, the Plus page, the note: every button and link has a name, every window says what it is and keeps the voice inside | yes |
| What January opens | the last commit | Discover's marks and What's new say the same, and the shelves hold it: 30 saints, 11 readings, 2 of history. The Christmas look leaves the settings, and stays with who kept it. Someone new that day meets no note, no tour and no marks, in both forms of the first steps | yes |
| Every page the walks do not reach | the last commit | all 2,619 pages, opened once on the iPhone's export: each comes, and none says an error, leaves a waiting box, runs wider than the phone or lacks a picture, but for the goods' own, which the made-up shop does not have | yes |
| The website's build, last | the last commit | built against the made-up house in 212 seconds: 6,934 pages, no error, and the same eight warnings as the build that is live | yes |

## 3. Found in the apps, sent, and mended

Each was seen on a screen. "Held" means no build should have been cut with it. The builder mended all nine, and I saw each mend on the last commit's own exports.

| | What happened, and where | What should have | Held? | Mended in, and seen |
|---|---|---|---|---|
| 1 | The first screen of all, for the half of new readers who meet the new first steps (`components/onboarding/first/`, "today"): on an iPhone 13 mini, 14, 15 and 16, and on Android at 360 by 720 to 800, "Begin" stood under the phone's home line. In English on a 15 it showed by six sevenths, in Greek, Polish and Russian by a tenth, in Georgian not at all. "Where are you coming from?" had the same | the button whole over the home line | **yes** | `a55e337eb`, `34ef244ed`. Whole and 21 points clear: in all 21 languages on a 13 mini, a 15 and Android at 360 by 720 and 800, in eight on an SE, a 14 and a Max; and every step after it, to the end of the way |
| 2 | The same screen on a tablet: the church's picture was drawn 2.2 times too wide | its own shape | **yes** | `c6052c48f`. Its own shape on twelve tablets and odd sizes, upright and on their side |
| 3 | "For today's saints · 2 more" on Today, faint on seven light looks (`components/today/ChurchTodayRail.tsx:422`) | 4.5 to 1 | **yes** | `1a3281261`. The eight walks of the looks at GitHub |
| 4 | The tour's bar, from January 1: its words broke at a phone's larger letters | whole words | no, but it opens on the day itself | `074feb3eb`. 21 languages at letters 1.3 and 1.5 |
| 5 | Today on a tablet: the words began 30 points left of the bar and of the cards | one edge | no | `c6052c48f`. One edge at seven widths, with Lent's long lines, in Arabic and in Light |
| 6 | The day's saint opened without his picture going with him (`components/today/FirstScreen.tsx`) | the picture carried into his page | no | `ae0091d33`. Filmed on a phone and an iPad: the small round grows into his icon |
| 7 | Pentecost, June 20, 2027: Today's picture was not in the apps, so a dark screen with a broken mark stood there | the icon | no; it is read in June, but a build stays on phones for months | `ae0091d33`. The icon on seven phones and on tablets |
| 8 | Pascha, May 2, 2027: the streak's dark round stood on the face of the risen Christ on six phones of seven. On the Dormition "Plus" stood on the soul of the Theotokos in His arms | both free | no, the same | `ae0091d33`. Both free on seven phones and on tablets, dark and Light, and under the first week's card |
| 9 | Three lines of the gate's own walk of the export looked for the old Today | the walk says what is so | no | `ae0091d33`. Sections 29, 46 and 53 find nothing now |

Before and now: `gate-2-1-last/apps-first-screen.jpg`, `apps-feasts.jpg`, `apps-today-tablet.jpg`.

**Can wait.** None of it stops a reader.

- **iOS 15** (an iPhone 6s, 7 or first SE): it does not know the measure that places the two icons of row 8 (`cqw`), so there Christ's face still stands partly behind a round button on Pascha and the Dormition. A plain place written before it would do.
- On Pascha the bar of the Cross in Christ's hand goes into the dark over the picture; its staff is seen.
- From Support to the Plus page the screen stands dark for about a fifth of a second, on a processor four times slower. In turn on one quiet machine: 250, 233 and 167 thousandths before the last commit, 233, 250 and 167 on it, where the gate's line is 200. So it is not new.
- Job's parts, with less motion chosen in Purify, step 143 points in one frame when one is opened. They should open at once and stand.
- The first steps with no network: where the week's saint's picture should stand there is a dark space. The words are whole.
- Larger letters: on Android at 360 by 720, at 1.3, "Begin" in Greek and Georgian reaches 2 points into the phone's own strip, and is whole; in Arabic at 1.5 the chapter's name in the bar is cut; long book names in German and Greek break inside the word.
- The three small badges under the name on You sit in a faint cut shade on light looks.
- Notifications with no network says "Nothing optional is being sent to you" to a reader who may have chosen the letters: it could not ask, and should say that.
- The Florilegium says lines "stay on this device; with Purify Plus they follow you", under a card that says gathering them is part of Plus.
- Android's Back does nothing in the first steps, and on the Plus sheet it closes the whole sheet where the arrow goes back to the list.
- "The Hours" on Prayers, in Candlelight, on a tablet 800 wide: 2.84 to 1 where large letters ask 3.

**Beside the yes: two things wait for Edgar, and neither is in this commit.** The first is the note's new line on the new look. The second is the fasts of January. The apps carry their own calendar. As it stands, and as in 2.0, it says "No fast" on January 5 and a fast on January 6, Theophany itself; for the old calendar it allows fish on January 2 and 3. The mends are made and held for his priest's word and his own typed yes (`theophany-fast/README.md`). A build cut without them says the wrong fast on those days. If either comes in, the commit moves, and I look at what it changes.

**Not checked, by name:** a real phone or a real iPhone, and so the packed texts on one, a purchase in a store, a sound from the lock screen, a notification that arrives, VoiceOver and TalkBack themselves, and the home screen's widgets; the numbers inside Android's store file (`r8.json`, each over 25), which are read in 121 itself by whoever cuts it; the pictures of the shop's goods, which the made-up shop does not have. **Outside this yes:** the website. The last commit changes its Today between 768 and 1023 wide, its first steps and its feasts' icons, and that goes up only with a push of its own.

The scripts I looked with, and how to run them again: `gate-2-1-last/checks/README.md`. All that GitHub's two runs and my own said: `gate-2-1-last/logs.tar.xz`.
