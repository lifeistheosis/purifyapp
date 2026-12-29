# 2.1's app with everything: Android's build 120, the iPhone's 42

Written by the Overseer on December 27, 2026, 19:30 UTC, for Updates' fresh chat and its checker.

## His words, typed in the Overseer's chat on December 27

- About 18:58 UTC, with two pictures of his iPhone app (Discover and Today as they were): "where is the new design we agreed on?"
- About 19:01: **"add EVERYTHING into v2.1"**
- About 19:03, with five pictures of Play Console's "Android vitals": **"and while you are at it ensure all of this is fixed and optimize and improved in this update. the size too."**

- About 21:03, to the Overseer's question whether 2.1 goes out on January 1 as it is with the new reader built right after it: **"Send out all the fixes for the website and the app. We'll approve on all of it."** Taken as: the website takes the named commit once, after its checker's yes; builds 121 and 42 are cut from it, after the checker's yes; 2.1 keeps January 1 and the reader comes right after. Not taken as a yes to what was not named to him there: SQL, legal words, what waits for his priest, a store's submission.

They take the place of two older decisions: "the apps' 2.1 stays as it was tried" (`desktop/README.md`) and "2.1 is cut from its named commit, never from the branch's head". **2.1 is cut from the branch's head now, with the parts below. The branch is 2.1's line again, and until both builds are cut this one chat alone puts app code on it.** The fasts' patches may come in too, at his yes, if they come before the commit is named.

Builds 119 and 41 (`build-119.md`, `build-41.md`) stay whole, as the safety net.

## What goes in

| Part | Where it stands | What is left |
|---|---|---|
| Discover's boxes (66), Today "A, the hour" with its greeting (21), the profile with star and lilies (31, 54), the Bible's front page (70), a chapter's own end, a new reader's first steps (26, half of new readers), Theology and Job on a wide screen (75, 74, an iPad), wide notifications (67, an iPad), ten saints and the Share button in the top bar (16), the gift's box (6), the shop's front page (4) | On the branch: the live website's code | **Never walked in an app build all together.** Never at all: the Bible's front page (sections 8, 22, 25, 27, 28, 32, 81 of `export-walk.mjs`) and Today's greeting. Each one's record: `desktop/<name>/README.md` |
| The bottom bar, look A (65) | `suggestions/notes/65-bottom-bar/held.patch`, clean on the head | Its README, "For the build", is the list: the 36 files that stand on `--tab-bar-h`, three tests, the tour's bar, the largest text, an iPad and Split View |
| Google's list | Below | Below |
| The iPhone's size | Below | Below |

**Tried by the Overseer at 19:09 UTC:** the head with the bar's patch, cut as an Android export: 82.7 MB packed against 85.0, 226.3 MB on disk against 240 (that tool counts 1 MB as 1024 by 1024). Opened as a phone opens it at 390 by 844: Today, Discover, the Bible, Prayers, You and Calendar stand right with the new bar. The rest was not looked at.

**The whole gate runs over the new look since 19:27 UTC, without the bar:** run 52159678100, on `27856a31f`. Read it first: what is red there is mended together with the bar.

**What cannot go in now** is the list below. The Overseer named only three of its rows to him on the day he said "everything" (Orthodox History, January's fasts, lost gifts), and left out the rest: he had to ask. **When he says everything, the first answer is what is not in it.** **With the submission, not in the build:** note 38, the App Store's subtitle, for his yes beside the store's pictures.

## What he picked that 2.1 does not have

His question, December 27, about 20:48 UTC: "Is there any other new screens or features that wasn't implemented into version 2.1? I do remember us picking new selections actually for like the reader, maybe some other stuff." Read from his notes, his answers and the drawings, then looked for in the branch's code and, for the share pictures, on the live website.

| What | His yes | Where it stands | What it waits for |
|---|---|---|---|
| **The Reading Room (18): one reader for every book, the new room, a book's end** | December 26, 02:41 UTC, all three | Drawn, nothing built (`docs/plans/reading-room/`) | Large. The questions' answers, the privacy line and the month each want a typed yes |
| With it: where the Fathers quote a verse; commentary on Kings and the Prophets | December 18 | Not begun | A drawing first for the first |
| **Pray Together (49)** | December 26 | Drawn, a patch held | The largest: his priest, the privacy page, moderators |
| "My saint is not here" (32) | December 26 | Drawn, a small patch held | One new column, at a typed yes; three lines in 21 languages |
| Orthodox History (71 to 73, 76) | December 27 | Built whole | His priest, then a fresh checker |
| The rest of the front page (64), the website alone | December 27 | **On the website since December 28** (`desktop/front-page/live.md`) | His priest's word on its lines, then 20 languages |
| A page for each day (44), the website alone | December 26 | Drawn, a patch held | His priest on the fasts; eight feasts' icons |
| Why members leave (8), the leaderboard (36), his admin | December 26 | Drawn, patches held | New tables, each at a typed yes |
| Orthodox and Catholic side by side, the Pope (22), the website alone | December 26 | Drawn | His priest, then a typed yes |
| Listen: two voices (13), the player's looks (21) and movement (20), the words in the version picked (53) | December 23 and 24 | Not built | His five keys; a screen recording of the player |
| The life of Christ | His own wish, December 8 | A plan (`life-of-christ.md`) | His four calls |
| Of the fifty of December 14: a share picture for each page (5), a feast's eve (17), Saved, Florilegium and journal as one page (29), a January recap (50); and two that want a plan first, one Today (46) and packs (49) | December 14 | Not built | Nobody has begun them |
| Lost gifts (F-53); January's fasts | December 27; his priest | Saved for January; mended and tested | A fresh checker; his priest |

**Not looked through one by one:** the content the older rounds promised (studies, councils, stories, prayers, full lives).

**The Overseer's advice to him:** 2.1 keeps January 1, and the reader is the first thing built once his week opens again that morning, on the website first. His answer is above, about 21:03 UTC.

## Google's list

1. **"DEX code optimization is below our threshold" (red): mended already.** It is about 2.0, whose number is 0. Build 119's own store file says about 49 percent for each of the three, and Google wants 25 (`BUNDLE-METADATA/com.android.tools/r8.json`: not optimized 51.08, not renamed 50.47, not removed 50.68). Read the same file in build 120. The card leaves once Google has 2.1.
2. **"Edge-to-edge may not display for all users".** The app turns it on since June 20 (`MainActivity`, `EdgeToEdge.enable`). R8 gives that class another name, so a check that looks for the name cannot find it. A keep rule for `androidx.activity.EdgeToEdge` in `android/app/proguard-rules.pro`: harmless. Whether the card leaves is not certain; other developers say that it stays a while.
3. **His second card is not in his pictures, and waits for one.** Likely "Your app uses deprecated APIs or parameters for edge-to-edge". In build 119 the old calls come from Capacitor's own status bar plugin (`setStatusBarColor`, `setSystemUiVisibility`), which `components/native/NativeBridge.tsx` asks for its strip's colour. From Android 15 on they do nothing. **Not in this build:** a phone on Android 14 or lower still shows that colour, and nothing here can look at one. If it is that card, it goes with 2.2, tried in Android's own emulator at GitHub first.
4. **The rest of his pictures are lists** (slow frames, wakeups, wake locks, Wi-Fi scans, background network, memory, start), with no warning on any. 2.1 opens pages two to four times faster than 2.0 (`smooth.md`). Nothing more is changed without a number over Google's line.
5. **From April 2027** Google wants an app with sign-in to sign its reader in by itself on a new phone ("Zero-Tap Sign-In"). A piece of work of its own, after 2.1: `after.md`.

Google's rules, read on December 27: https://developer.android.com/google/play/vitals and https://developer.android.com/google/play/vitals/code-optimization

## The size

**An iPhone keeps every file of an app open; Android keeps them packed.** So the same app is about 237 MB of files on an iPhone and about 95 MB on Android. 203 MB of it is text: Scripture, the Fathers, the pages.

**The way: the iPhone keeps its texts packed too, and one small function of ours opens each as it is asked for.** No page of the app changes, no line of the website, none of Android's.

- **At the build,** after `npx cap sync ios`: `scripts/ios-pack.mjs` goes over `ios/App/App/public`, packs every `.json`, `.txt`, `.js`, `.css` and `.svg` with Brotli at 11 (Node's own `zlib`; no new dependency), opens each again and compares it, writes `<name>.br` and takes the plain one away. The first four bytes hold the open size. Plain stay: `index.html`, `cordova.js`, `cordova_plugins.js`, `widget-day-table.json` (a build phase copies it), every picture, sound and font, and whatever does not get smaller.
- **On the phone:** `PackedRouter.swift`, given back from `router()` in `PurifyBridgeViewController` (`open` in Capacitor's `CAPBridgeViewController`; the default is `CapacitorRouter`). It finds the path as Capacitor's own does. A file that is there is given as it is. Else, if `<path>.br` is there, Apple's Compression framework opens it (`COMPRESSION_BROTLI`; it opens every level) into one scratch file in the temporary folder, and that path is given. `WebViewAssetHandler` reads it at once, on the same thread, and takes the type from the address and not from the file. **To prove first:** that no second request can come between the two; if it can, a name for each. Anything that goes wrong gives the plain path, so a page fails as a missing file fails today, and an app that was not packed works as now.
- **The switch:** an input `pack` of `ios-release.yml`. Off, the build is the one we know.

**Measured on the trial export** (a million bytes to the MB): 237.3 to **78.7 MB** of files; in the phone's own blocks of 4 KB, 253.7 to 98.7. The download 8 MB less. Every file opened again and compared: the same. Half of them open in 0.12 ms here, the slowest in 5.5.

**The proof, on GitHub's Mac, before any build is sent:** 1. our router's own Swift, compiled into a small program, is asked for every file of the bundle, and each answer is compared with the export, byte for byte, and counted. 2. The app is built for Apple's simulator, started, and photographed: Today, a chapter, a saint, Discover. It is the first time that an iPhone build is seen before his phone. 3. His own phone.

**Risk:** small in the code, wide in its reach, since every page of the iPhone passes through it. So it stands in commits of its own, and build 42 goes without it (the switch) if any part of the proof fails.

**Android stays.** Its texts are packed already. Brotli would take about 12 MB off a first download, and every later update would then send whole pages where Google's patches send only what changed inside them. The pictures give almost nothing: 18.0 MB of JPEG came to 15.9 at the lowest quality that still looks the same. Older thoughts that take something from a reader without a signal stay as they were left in `size.md`.

## What readers are told

- **One line of the note changes,** at his typed yes (it is sent to readers). "Better" holds ten lines at most and has ten, and a line holds 60 letters. So the new look takes the place of Discover's own line: "Today, Discover, the Bible and the bottom bar are redrawn." Tried against `noteProblems`: right. `drop.json` keeps its words on Discover, which stay true.
- **With the prayer's own screen in (December 28), two lines change instead of one,** still at his typed yes, and asked only once that screen is proven. "The Calendar is redrawn, and quick from day to day." becomes "Today, Discover, the Bible and the Calendar are redrawn."; Discover's line becomes "Begin opens your prayer on a screen of its own." Ten lines stay ten. The note's opening sentence already says that the Calendar is quick to move through. If the screen does not go out with 2.1, the one line above stands. Both were tried against `noteProblems` on December 28: right. Whoever puts them in (`data/changelog/entries.json`) also mends what names the two old lines in `docs/plans/v2.1/drop.json`: the Calendar point's first `has`, and the `has` of the "also" line on Discover, whose own words stay true. The checklist names neither. Then the note's and the drop's tests.
- **Both lines are in the note,** at his yes of December 29, 01:26 UTC.
- `data/changelog/checklists/2.1.json` gives the reason `site` to the gift's words, the first steps, their list of Churches and wide Theology. With this build that is no longer true. Each becomes `few`: a gift's reader alone, half of the new readers, an iPad held wide. The front page's title keeps `site`.
- The website needs the same note before January 1: it goes with the one push that he is asked for anyway (`december-29.md`, step 5).
- The tour's own bar and its pictures show the new one.

**One sentence of the app put right:** the Saved page tells everybody "Sign in to keep them on every device", and only Plus does that. It is a promise about what is paid for, so it does not wait: `app/(app)/saved/page.tsx` shows `ui.syncLockedBody` there, which is true and stands in all 21 languages, and its `description` says the same. A line of code and no new string.

**Not opened for this:** the other small things in `after.md`. The gate passed 2.1 with them. A row that the new look heals by itself (the crossed-out line on a gift's page, Today's two hours at once) is struck there.

## The order of the work

**The APK reaches him first, the whole checks come after.** His words, December 27, 19:45 UTC: "send the new apk once it's done and then do thd checks after". For this one build that sets aside "no test build reaches him until it passes the gate". So: the bar, the Saved page's sentence and Google's keep rule; types, tests, lint and one look; then `android-apk.yml` with `publish` off, which takes **number 120** and leaves 119 on the download page. The Overseer sends him the file. **The store's Android build is then 121**, and his notes on 120 go into it. Read "120" for the store below as 121.

A run on GitHub's Mac takes about half an hour, so the size's proof is started early and read while the bar is laid.

1. Read the gate's first run. Lay the bar, mend what is red, each its own commit. Types, the whole suite, lint, both exports (one after the other), the walk's sections above.
2. Google's point 2, the one keep rule.
3. The size: the two files, the workflow's step, the proof at GitHub (the workflow started by hand on this branch, `upload` off).
4. **The commit is `6e0d915f76bb7404f077b54d304080df3de01831`,** named December 28, 00:25 UTC, with every find of the checker's in the apps, and its walks run (52194755828): the ones the checker named, and three that open a screen touched since. The first, `9495a1bd9`, was named December 27, 20:53 UTC (run 52169966404, all 84 walks). They are started so: `gh api -X POST repos/{owner}/{repo}/actions/workflows/gate-walks.yml/dispatches -f ref=<this branch> -f 'inputs[tree]=<commit>'`, and `-f 'inputs[steps]=["herald"]'` for some of them. No helper branch is needed any more, for the walks or for the builds.
5. **A fresh checker, at max,** who built none of it: the gate's five parts and a release candidate's list (`.claude/rules/release.md`), on both exports, with the last gate's own page as the map (`gate-final.md`). What changed since `b52827f4b` is looked at first.
6. At its yes, both builds from that commit by hand on this branch: "Android build" (120), then "iOS build (signed)" (42). His order of 19:01 is his word for the iPhone's build. Each file is opened and read before he is told.

**Done: live since December 27, 22:20 UTC** (`with-everything/website-live.md`), at his word of 21:03 UTC, with one class more than the named commit; the note stays as he approved it. What follows is the plan as it stood. **The website takes the same commit, once, at his typed "put it live".** After the checker's yes and not before. It carries what the live website needs from this work: the true sentences on what a free account keeps (the welcome, You, the prayers on a computer, the page to sign up), the two style lines of the bell's panel that made every page slower since December 27, the faint word on Today in Light, and, at his yes, the note's new line with January 1's one word. Never on December 30 near 11:00 UTC. The checker's list: `with-everything/checker.md`.

**The records to write:** `gate-final.md`'s successor, `build-120.md`, `build-42.md`, `docs/build/app-size.md`, `docs/WIDGETS.md` if the bundle's shape touches it, `docs/RELEASE.md` (the packing, and the walks started by hand), `docs/plans/his-notes.md`.

## The days

| When (New York) | What | Whose |
|---|---|---|
| Sunday night | 1 to 3, and the named commit | Updates |
| Monday | The gate and the checker; then both builds | The checker, Updates |
| Monday evening or Tuesday | He walks both on his phones (`docs/PHONE-WALK.md`). He need not walk 119 and 41 | His |
| Tuesday | The pictures, the words, the email and the cards from the new build; the two privacy forms | Posts and him |
| Tuesday evening, Wednesday morning at the latest | He submits to both stores, for January 1 | His |

**The safety net.** If the new builds have not passed by **Tuesday, 6 PM New York**, the gate does not move: he says whether the day does, or 119 and 41 go to the stores that evening and the new look follows in the next version. The Overseer's advice then: 119 and 41.

**Two risks, told to him:** January 1 gets tighter, since Apple took one to two days for 2.0; and the week's limit (84 percent at 19:10 UTC, his own reading; new on January 1) has to carry a whole gate more. If it runs out first, 119 and 41 are the release.
