# The checker's word on the website's round 2

A fresh checker's, who built none of it and mends nothing. Each piece has its own word, and each word names the tree it was given on. The form is `../website-early/checker.md`'s.

| Piece | Tree | May it go live |
|---|---|---|
| A chapter's own end | `757db5f7`; with `after.patch` in `b3271e02` and `cbcef62d` | **Yes.** All five of my points are mended, the open sheet with them, and the pull feels as it does today. It is right in the app's own build too |
| A new reader's first steps, on a phone, a tablet and a computer | `66228db6`; with `after-check.patch` in `4280d42d` | **Yes.** The week's card they waited for has its own yes now, and the small patch after them holds on a phone and a computer |
| The wide notifications | `b3271e02`, the same files in `cbcef62d` | **Yes.** All eight of my points are mended, and the picture now travels into What's new |
| The week's card and the reminders on the website's Today (`today-week.patch`) | `4280d42d` | **Yes.** A reader of months meets nothing of a first week. In the app, "Back to Today" opens the app's own Today, tapped in its built export |
| The gift of Plus, the mend for a given Pro, the ten saints and the share button, Discover, Traffic | | Other checkers' |

**How it was looked at.** Two production builds side by side on one machine, the new tree and the same tree without the piece, and https://purifyapp.net read beside them. Input went through the browser's own door for touches, wheel and keys, not through a page's script. The database was a stand-in; no reader was real, nothing was sent anywhere, and every count was caught at the door. All of it was Chromium.

---

# A chapter's own end

**May it go live: yes, for the tree `757db5f7c060e9cc5ce73ecbf428b84a5044012a`; its files stand unchanged in `66228db6` and `c5a8c83c`.** Written on December 27, 2026. My first word, on `699f074a`, was not yet; what it asked for is mended.

**Why:** a reader is carried on exactly as today, no reading is disturbed, no link and no title is lost, and one old fault is gone from the page that is read most: a swipe, a key or a wheel in an open sheet no longer turns the chapter behind it.

## My five points, looked at again

1. **An open sheet turned the page.** Mended. Sixteen things open at the page's end, each with a swipe and a flick, a key or the wheel, and then a new pull: the three dots, the menu, the books, the sounds, the language, Community's own sheet, the reader's settings, the choice of a Bible, the search, a verse's own window by finger and by mouse, Ctrl+K, Discover's menu, the account's menu, the bell's panel. Without the piece all but the top bar's own two menus open the next chapter. With it none does, and a new pull after it is put away does. The same for a sheet opened while the end is held, a glide that outlives its sheet, a swipe on the dimmed page beside one, and the keys that scroll nothing (Tab, Shift, Ctrl+C, a letter, Escape, F6). The builder's 27 cases pass here too.
2. **The day's readings, closed with Done or with the x.** Mended. At 390x844, 820x1180 and 1440x900 nothing comes in and nothing moves. The way on comes back once its place has been below the screen, and a pull works again from there. A plan's day the same.
3. **Community's row on the shortest chapters.** Mended, and better than today. It comes on all of the twelve shortest chapters at eight sizes, and the foot of the page moves on none. Without the piece it comes on two of the seven shortest at 2560x1300, and moves the foot where it comes.
4. **Tests that could not fail.** Mended. I broke 39 things one at a time: 32 were caught, and two more change nothing, since the line beside them holds the same. The five that pass unseen are all in the listening of the pull itself, as they were before this piece: a key that begins no pull, a wheel that begins none, a pull that opens nothing, a hold that ends away from the page's foot, the foot taken 40 px too early (`lib/reader/usePullOnward.ts`). The builder's own walk (`chapter-end/tools/panel.mjs`) would see the first three.
5. **Nits.** As they were, and none holds it: at 320 wide the finish's own name can leave its number alone on the second line in Greek, Hungarian, Russian and Ukrainian, and in Filipino a name breaks at its hyphen.

## List 1: what is worse than today

Nothing that holds it. Two nits:

1. A plan's day left with its x at the very foot of a chapter, on a computer, has no way on until the reader has gone up more than about a screen and come down again. Today the card comes in at once. It is the price of nothing coming in under the eyes.
2. On the shortest psalms, on a phone, two quick flicks from the top open the next one, where today the second flick stops at the end. The rule is the same; the page is half a screen shorter, so the second flick already begins at its end.

## List 2: what a visitor sees change

1. A chapter ends as it opened: the cross, its name, "Chapter read". It is drawn once, as the reader comes to it.
2. Under it one way on: the next chapter's name and its first words, without a box. A tap opens it, and so does reading on.
3. The first time, one line says that scrolling on opens the next chapter. Once a pull has carried the reader on, it is gone.
4. Gone: "Continue reading", "Next chapter", the card for the chapter before, the row of books, and the half screen that named the next chapter a second time.
5. "v 51 of 51" goes quiet at the end.
6. Community's row stands there from the first moment, in the reader's own language (today in English), and never pushes what is under it.
7. Tab, Shift, Ctrl+C and the letters no longer turn the page at a chapter's end.
8. Four fewer stops for the Tab key at a chapter's foot.

## The same on both (already so today)

1. **The list of languages at the foot of the website, on a computer, is the one thing left that lets a key through.** Open it at a chapter's end and press the down arrow: the next chapter opens behind it. The focus is still on its button, not in the list (`components/i18n/LocaleSwitcher.tsx`), so the new guard does not see it. A nit, with its builder.
2. A Father's work and a council keep the open sheet's fault on the website until December 29, on purpose.
3. Tab along the top bar moves the page up by half a screen at every stop, on every page: the bar is part of the page's flow and `scroll-padding-top` takes it for something hidden. Found besides, and not this piece's.
4. Arabic uses two spellings for "chapter" in the same catalogue. The three lines of this piece agree with each other.

## Checked and well

- **The pull**, new beside old, and its wheel beside the live site: a finger, a wheel, a trackpad's glide, PageDown, Space, End, the arrows; at 390x844, 820x1180, 1440x900 and 2560x1300; with the processor four times slower; on Ruth 2, Psalm 116 and Psalm 118. It opens and stays shut in the same cases (but for the second nit above), half a second after the first move at the end in both. A flick that runs out at the end stays, a second one opens. A notch opens the next chapter over the text, the Fathers' column, the foot and the bar alike.
- **Whole readings**, on `699f074a`: the kept place, the verse count, marks, copying, notes and what stays after a new load, listening to the end and on into the next book, the Fathers' column, a plan's day, the day's readings, seven downloaded Bibles, a signed-in reader (the same requests and the same things kept as today).
- **All 1,362 chapters**, on `699f074a`: every one answers, with the same title, description, address, picture, structured data and heading as before, no link lost, and the right next chapter under it.
- **The edges**: Genesis 1, Revelation 22 (no way on, and a pull does nothing), the last of a book, books of one chapter; 21 languages at 320 wide; Arabic and Urdu; 22 palettes and looks by the house's own check with 0 failures; 200% zoom; less motion; the keyboard and what a screen reader is told.
- **Community's row in every language**: at 360 wide it is one line taller than its room in German, Greek, Hungarian, Polish, Serbian and Turkish, and at 390 in Greek and Polish. Never in sight as it comes, so nobody sees it move.
- **Speed**: the page weighs the same within a few hundred bytes and asks for the same files. What moves while a page loads is the same on both.
- **The apps in readers' hands**: `apps-compat.mjs` refuses nothing for 1.9 and 2.0, and no route is touched.

## What I did not check, and why

- A real phone, and Safari and Firefox: none here.

## In the app: its own export, walked

**The chapter's end is right there too.** Built from `14260a58` (`npm run build:android`, 248 MB, its guards clean) and answered as the phones' shell answers it.

- **The pull:** nine ways of a finger, at 390x844 and on a phone four times slower at 360x740. It opens and stays shut as on the website, half a second after the first move at the end.
- **Anything open at the end keeps the page still:** the three dots, the chapters, the sounds, the search, the settings, the translation, a verse's own window, the Fathers on a verse. Once put away, a new pull opens the next chapter.
- **By eye:** John 3, Psalm 116, Revelation 22, and John 3 in Arabic. Nothing stands under the pill or the tab bar at the end.
- **The house's own walk of the reader** (`scripts/export-walk.mjs`, 24 sections): every check passes but five, and each of the five asks for a design that has changed since. One: on Discover the tab bar should stay as one scrolls down; it steps aside since round 12, at his yes. This line is on the branch too, so December 29's gate will stop at it unless the walk is told (section 33). Four: the community profile as it was before the new one (its light, its name's letters, its status line, the name day's row; section 50), to be told with the profile's patch.

## The four lines after it (`chapter-end/after.patch`)

**Yes,** on `90330e7f`, and the same in `b3271e02`. With the language list at the foot open, no key turns the page any more: down, up, PageDown, End, Tab. Closed, the arrow turns it as today, and so do PageDown, Space and End from the page itself. The pull has its first tests of its own: of 29 breaks they catch 23. Not held: the pause made shorter, a finger or a wheel inside a sheet (the walk has them), and the light that stays on when a reader scrolls back up.

---

# A new reader's first steps: a phone, a tablet and a computer

**May it go live: yes, for the tree `4280d42de8e3e42069a680a7ebf4d2717f98a6cb`.** Written on December 27, 2026. My first word, on `699f074a`, was no. My second, on `66228db6`, was yes, but only together with the week's card on Today. That card is in the tree now and has its own yes (below), and so has the small patch that came after these steps (`first-steps/after-check.patch`).

**Why:** it is shorter, clearer and more beautiful than what is there today, it works for every reader I could make up, and a computer has a way of its own that matches the drawing Edgar said yes to. The last step names seven days, and the card on Today names them again.

## My points, looked at again

1. **The church step trapped a phone held on its side.** Mended. At 667x375, 844x390, 844x340, 740x360, 740x300, 568x320, and at 390x844 with the text at 200%, the whole step scrolls, and the day, Continue and "I am a priest or deacon" stay at the foot in reach; in 21 languages at seven low sizes. With a phone's keyboard up under the search the list, the choice and Continue all stay in sight.
2. **On the website the first week never came back**, and
3. **the reminders were asked nowhere.** Not in that tree; it is in `4280d42d`, with its own yes below. After Begin the website names no day again, on a phone or a computer. The card for both is built. It goes up with the steps.
4. **A week begun on a Saturday.** Mended, by the code for every first day and four kinds of reader, and by a walk: "Thursday, Find a parish. Friday, Your first Liturgy."
5. **One reader counted as two.** Mended. All the way back, loaded again, in again and through to Begin: no screen counted twice.
6. **An account made by email.** Counted at once, as today.
7. **Also mended**, though today's welcome has the same: Tab stays inside the steps, on and back; each step is named to a screen reader by its own question; and a priest who goes back and answers "Coming back", or that he is not Orthodox, has no request sent.

## List 1: what is worse than today, and what is small

1. **Some of it no test holds.** Before the small patch the tests caught ten of the 35 things I broke. With its new tests most of them are held (the builder broke 36, 35 gave a red light). I broke seven more of my own, and four were caught. Not held: the list of Churches jumping at every tap, the chosen Church ending just above the list's edge, where the test asks only that the list has moved, and the room under the week's button, which is css. In a browser all three are right.
2. **Small, none of it stops it:**
   - A day's large icon is 600 px wide, and at 2560 it is drawn at twice that: a little soft. Its builder leaves it: it needs larger pictures.
   - Beside "First Council of Nicaea" now stands the picture of the councils' own card, which is the icon of the Triumph of Orthodoxy. The icon of Nicaea may not be used there, and the reader has just tapped this very card, so it is no fault. An icon of Nicaea that is free to use would say it better.

## List 2: what a visitor sees change

1. On a computer, "Open Purify" leads to one short prayer before anything is asked: the Jesus Prayer beside the face of Christ, "Amen" or "Not now".
2. On a computer one picture stands the whole height of the left side while the words change on the right: Christ, then the day's own icon or a church by night with the day's name, then the picture of the first day. "Where are you coming from?" and "What are you looking for?" have the whole screen.
3. The welcome's first screen and its list of what Purify holds are gone.
4. "Where are you coming from?" is as it was, over the horizon's line without its glow.
5. One question in place of two: "Do you go to an Orthodox church?", with every Church by name. The day becomes that Church's own as it is chosen: December 14's saints for a Church on the Old Calendar.
6. The week by name, with its first day's button, in place of "Setting up your space".
7. A phone's front page asks nothing, as today; there the steps begin at the account, when someone opens the sign-up.

## The same on both (already so today)

1. Neither has a way in, on its account screen, for someone who already has an account.
2. The browser's or phone's own Back leaves to the page before. Coming back, the reader stands at the same step.
3. The Georgian card "What the Orthodox believe" loses its last letter at 390 wide, and "Kirchengeschichte" runs a little past its card at 320.
4. The site's own note about less motion stands over the lower part of a phone until it is answered.
5. The saints' names of the day are in English in every language.
6. Not this piece: the front page logs an error at every load in Georgian and Nepali, on the live site too (React 418: the text it was sent is not the text it draws). Nothing is seen of it.

## Checked and well

- **A computer's own way**, in English at ten sizes from 1024x600 to 3440x1440 and in 21 languages at four: nothing over anything else, every button in sight or a scroll away, and nothing cut but the last letter of one Georgian card at 1024x600. Zoomed to 150 and 200% it becomes the tablet's or the phone's way, and all of it is reached. By eye in English, French, German, Russian, Georgian, Arabic and Urdu.
- **The picture and the day** on ordinary days, the Nativity by the Old Calendar, Theophany, Pascha East and West, with and without a large icon, for Churches of both calendars. A phone fetches none of it.
- **Every road, walked again on a computer**: every Skip, every step loaded again (same step, same answers), back from every step, the browser's Back and Forward, a priest in the United States with his parish and one abroad, and who does and does not meet the steps.
- **The window made narrower and wider in the middle of every step**, nine sizes: nothing chosen or typed is lost, and the keyboard's place stays.
- **The keyboard alone**, the whole way at two sizes: every stop inside, in sight and ringed. **Less motion**: nothing moves. **22 palettes and looks** on nine screens of a computer, by the house's own check with the pixels.
- **A phone and a tablet beside the earlier tree, pixel by pixel**: only the horizon's glow is gone, and on a tablet the list of Churches is a row taller.
- **What is counted**: one line for each screen, nothing of who is a priest or of a Church someone names, nothing sent anywhere else. `/api/admin/onboarding` and `/api/track/event`, read against the store builds: fields are added, none is lost.
- **From the first look, untouched since**: the number that opens it (0, 0.5, 1), its code late or lost, and 21 languages on every step at 320, 360, 390 and 820.
- **The tree**: types, lint, the whole unit suite (19,144 tests), the website's build, and `apps-compat.mjs`, which refuses nothing.

## The small patch after them (`first-steps/after-check.patch`), on `4280d42d`

1. **The prayer breaks where a voice breathes**, in 21 languages on a computer and on two phones (390 and 360 wide, in the app's own build): "Lord Jesus Christ, / Son of God, / have mercy on me, / a sinner." Only a phrase wider than the line breaks inside. "Amen" and "Not now" stay in sight, also at 360x640.
2. **A picture that never arrives** leaves plain ground and no broken mark: at the prayer, at the Churches and at the week on a computer, at the prayer and the week in the app. The words stay where they were.
3. **The Church they chose is in sight** when the step opens, by a load and by the arrow back: at 1440x900, 1280x500, 1024x500, 390x844, 844x390 and 740x360, and in the app upright and on its side. A Church on the Old Calendar chosen by a tap still brings its own day at the foot.
4. **"Fast-free" is whole** beside the day at 1024 and 1440, and a Wednesday's fast at 1100 and 1440, in 21 languages.
5. **The week no longer scrolls for empty room**: not at 1440x900, 1366x660, 1280x720 or 1180x700, in 21 languages. The lower windows, which have the phone's form, are as they were.
6. **Nicaea's icon is out of the first week**, on a computer, on a phone and in the app.

## What I did not check, and why

- Signing in with Google or Apple: it cannot be tried here.
- A real phone, Safari and Firefox.
- The whole way inside the apps: 2.1's own build is checked by itself. Of the small patch I saw the points named above in the app's export.
- Whether the new words are right in each language. I looked at them for what is cut, not for what they say.

---

# The wide notifications, on a computer

**May it go live: yes, for the tree `b3271e02b76187f7fecd47baf2639c8f9cae7a89`; the same files stand in `cbcef62defb9074c686cb39a60ae432d665d8903`.** Written on December 27, 2026. My first word, on `2ba560da`, was "not yet"; all eight points are mended (`notifications/after-check.patch`).

**Why:** the panel does what it was drawn to do, it reads and counts exactly as today's bell, and what was worse than today's is gone.

## My points, looked at again

1. **The note that says why something was taken down.** Whole. 42 notes in 21 languages at six widths from 768 to 1440, each read to its last letter: none is cut. A name of 60 letters stands whole too.
2. **Another window over the open panel.** A priest's welcome, a gift's box, a saved streak and Keep Plus all wait while it is open, and come half a second to two seconds after it is put away, by Escape or by a click beside it, at 1440 and at 820. This was tried in a browser, all four.
3. **The keyboard's ring.** The great picture, the video, a line and Remove each show a whole one.
4. **The line at the list's foot.** Every stop of the keyboard, down and back up, stands at least 59 px above the soft edge's 44, with eleven lines and with fifty-five, at four sizes and in Arabic.
5. **The keys and the wheel over the picture** move the list. The page behind stands still.
6. **A tablet turned across 1024, a window dragged across it, or a phone turned across 768:** what was open stays open, as the panel or as the sheet, and one Escape closes it. Eight turns, there and back.
7. **The small ones.** Undo is one Tab away and gives the focus back to the line that returns, also when its time runs out. The panel ends exactly where the bar ends, at twelve widths. A press beside it, by mouse or finger, short, long, dragged or with a slow processor, closes it and opens nothing, and the next press is the reader's own.
8. **Its tests.** Broken 35 ways, they now catch 17, among them points 1 and 2 and the click beside it. Still free to break: points 3 to 6, the focus going in and coming back, and a line that is never removed. For after the push.

**The great picture now travels into What's new,** every time, at 1440 and at 390. The change is in the code that every picture uses, so I followed fifteen others to their pages and back, on a computer and a phone: the same as before.

## List 1: what is small, none of it stops it

1. At 768 wide with a pointer on the line, "Remove" stands 1 to 3 px from the words in Romanian and Italian.
2. A finger that starts on the word "Notifications" moves the page behind. On the picture and the list it does not.

## List 2: what a visitor sees change

1. On a computer the bell opens a wide panel that hangs from the bar, in place of the tall card in the middle of the screen: the newest version as a great picture on the left, a new video under it, and the list beside it.
2. Nothing darkens behind it, and the page can still be scrolled.
3. A pointer on a line shows "Remove" where the time stood. "Removed" and Undo stand in the panel's own foot.
4. A second press on the bell closes it. So do Escape, a click beside it, another page, and another menu of the bar.
5. The bell and the account's picture never stand open together.
6. **Who gets it:** every browser 768 wide or more. So a tablet has the panel, upright too, and so has a larger phone held on its side (844x390, 932x430). A phone upright, and a small one on its side (667x375), keep today's sheet.

## Checked and well

- **Every road in and out**: the bell, Escape, a click beside it, the bar's links, Back, a load, a line, the picture; a pointer that passes the account's picture on its way; the focus goes in and comes back to the bell.
- **Remove and Undo** by mouse, keyboard and finger, two in a row, after 5 seconds, after opening again and after a load, and until nothing is left ("You're all caught up"). What is sent is the same as today.
- **The count** (4, 9+, a new version not yet seen, gone on opening), and exactly the same requests as today's bell with nothing, with much, with a slow server and with one that fails.
- **Every kind of notice** with its words and its address, among them a moderator's note, a priest's seal, a gift, the shop, a video.
- **Sixteen window sizes** from 768 to 2560, 150% and 200% zoom, less motion (it is simply there), seven other pages, a reader with Plus.
- **21 languages** at 1440 and 768; Arabic and Urdu mirrored right. **22 palettes and looks** by the house's own check with the pixels, in English at 1440 with a pointer on a line and in Arabic at 768 with long names: 0 failures.
- **Nothing of 2.1 before its day** (from the first look): on December 31 at 23:58 the picture and its words are 2.0's, on January 1 they are 2.1's.

## What I did not check, and why

- Safari and Firefox, a real tablet, a real reader's account.
- A screen reader itself: I read what the page would tell it.
- Whether a download shows in the panel: the website has none to show.

---

# The week's card and the reminders on the website's Today

**May it go live: yes, for the tree `4280d42de8e3e42069a680a7ebf4d2717f98a6cb`** (`first-steps/today-week.patch`). Written on December 27, 2026. My first word, on `cbcef62d`, was not yet: two faults. Both are mended, and I looked at those points again, on the website and in the app's own build. The rest below was walked on `cbcef62d`.

**Why:** the card keeps what the last step promises, it stands in its place before the page is drawn, and everyone outside their first week has the page they have today.

## My two faults, looked at again

1. **A reader of months met "Your first week".** Mended. The card is now only for someone who was promised seven days by name, within four weeks of that promise. Tried again with the same two people, who answered on October 15: one reads John 1 to its end, the other the day's three readings. Their step is still kept in silence, and Today shows nothing of it, that day or the next. No place is held for it either, though the words of October's card are still on the device. Seven kinds of reader of the old welcome have no card either, by design. A new reader's whole week, from the sign-up on a phone to the day after the seventh, comes as before.
2. **In the app, "Back to Today" opened the website's Today.** Mended. In the app built from this very tree it leads to the app's own Today, with the Today tab lit, and Sign in comes back there. The website's Today inside the app has no card and holds no place.

**Two of the small ones are mended too.** The day's card closed with its x leaves nothing in its place, and the next day comes the next day. The reminders' card, opened by a tap a second time, stands there from the page's first frame.

**The new rule is held by tests.** I broke eight things of it, one at a time: seven gave a red light, and the eighth has a second lock behind it and changes nothing.

## List 1: what is small, none of it stops it

1. In the evening, for someone who was here before and has a streak going, the place is held for a card that does not come, and closes about 1.4 s after the load.
2. On a computer the keyboard meets the x before Begin.
3. When a priest's or a saved streak's window is due, the held place closes about a second later behind it.
4. After a change of language the place is held once by the old words: 88 px short in Filipino, 28 in Greek.
5. If the browser takes more than a second to say whether it holds reminders, the place closes and opens again.
6. Not held by any test: the wiring of the card (its turn among the windows, giving the place back), the streak's card beside the day's, and all of its layout. For soon after the push.

## List 2: what a visitor sees change

1. A new reader finds the day's step at the head of Today: "Your first week · 3 of 7", its name, Begin. Once it is kept: "Day 3 of 7, kept", and what tomorrow holds.
2. After a kept day, someone without an account is offered one there. Someone signed in is offered the reminders, if the browser can hold them. Each is asked once.
3. "Back to Today" at the end of a day's prayer leads to Today. On the live site it leads to the front page.
4. The word about the app, and the evening's card of the streak, wait while the day's card stands.
5. Everyone else has the page they have today, to the pixel. That includes whoever answered the old welcome: they were promised no week.

## Checked and well

- **A whole week, day by day,** with the clock moved: a Protestant on a computer and an Orthodox reader coming back on a phone. What tomorrow was said to be is what came. Two days passed over end the week, a week not come for lets it go, and the day after the seventh there is no card.
- **Its place:** 504 cards, in 21 languages, six kinds, at 360, 820, 1024 and 1440. The place held before the paint is the card's own height to the pixel, nothing is cut, nothing of the page moves at a load, also with the processor six times slower. In seven languages at 360 the words' own letters arrive a moment later and take one line more, in the place as in the card.
- **The lines in the layout:** they mark `/prayers/today` alone, never one of nine other pages. With storage refused, full, broken or filled with someone's own script there is no error, no empty gap, and nothing runs. They are not in the app's export. Each page weighs about 0.7 KB more for them, and Today itself about 5 KB.
- **Everyone else:** a visitor, a settled reader, one who let the week go and one whose week is over have the same page to the pixel at 390, 820 and 1440, in English and Arabic.
- **The account and the reminders:** signing in, or making a new account, comes back to Today, and the reminders are asked next; going back without signing in asks again and loses nothing. Turned on, refused, already on, refused long ago, and a browser that cannot hold them: each says what is true.
- **The windows:** Keep Plus, a priest's welcome, a gift and a saved streak never stand beside a question of the card, and none asks within its minute. While the day's card is up, a gift's window waits for the next page.
- **The counts:** each step, answer and reminder once, nothing for standing there, and the privacy page has a sentence for each.
- **By eye** at 390, 820, 1024, 1440 and 2560, at 200% zoom, dark and light, in English, Urdu, Arabic, Georgian and Filipino; the house's own check on 22 palettes and looks, six times, no failure; less motion stands still; the unseen place is kept from a screen reader.

## What I did not check, and why

- A real phone, Safari and Firefox: none here. A real reminder and a real account: nothing real is used, so both were stand-ins of mine in the browser.
