# The checker's word on the website's round 2

A fresh checker's, who built none of it and mends nothing. Each piece has its own word, and each word names the tree it was given on. The form is `../website-early/checker.md`'s.

| Piece | Tree | May it go live |
|---|---|---|
| A chapter's own end | `757db5f7`, the same files in `66228db6` and `c5a8c83c` | **Yes.** All five of my points are mended, the open sheet with them, and the pull feels as it does today. The apps' own build of it I walk last |
| A new reader's first steps, on a phone, a tablet and a computer | `66228db6`, the same files in `90330e7f` | **Yes, together with the week's card on Today and not before it.** All my points are mended but that one, and its card is built |
| The wide notifications | `2ba560da`, the same in `757db5f7` | **Not yet: small mends.** On a tablet the reason a post was taken down is cut off, other windows come up over the open panel, a keyboard cannot see where it stands in it, and the keys move the page behind |
| The week's card and the reminders on the website's Today (`today-week.patch`) | not in the tree yet | Ven sees it in a picture first, then I walk it |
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

Nothing that holds it. One nit: a plan's day left with its x at the very foot of a chapter, on a computer, has no way on until the reader has gone up more than about a screen and come down again. Today the card comes in at once. It is the price of nothing coming in under the eyes.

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

- **The pull**, new beside old, and its wheel beside the live site: a finger, a wheel, a trackpad's glide, PageDown, Space, End, the arrows; at 390x844, 820x1180, 1440x900 and 2560x1300; with the processor four times slower; on Ruth 2, Psalm 116 and Psalm 118. It opens and stays shut in the same cases, half a second after the first move at the end in both. A flick that runs out at the end stays, a second one opens. A notch opens the next chapter over the text, the Fathers' column, the foot and the bar alike.
- **Whole readings**, on `699f074a`: the kept place, the verse count, marks, copying, notes and what stays after a new load, listening to the end and on into the next book, the Fathers' column, a plan's day, the day's readings, seven downloaded Bibles, a signed-in reader (the same requests and the same things kept as today).
- **All 1,362 chapters**, on `699f074a`: every one answers, with the same title, description, address, picture, structured data and heading as before, no link lost, and the right next chapter under it.
- **The edges**: Genesis 1, Revelation 22 (no way on, and a pull does nothing), the last of a book, books of one chapter; 21 languages at 320 wide; Arabic and Urdu; 22 palettes and looks by the house's own check with 0 failures; 200% zoom; less motion; the keyboard and what a screen reader is told.
- **Community's row in every language**: at 360 wide it is one line taller than its room in German, Greek, Hungarian, Polish, Serbian and Turkish, and at 390 in Greek and Polish. Never in sight as it comes, so nobody sees it move.
- **Speed**: the page weighs the same within a few hundred bytes and asks for the same files. What moves while a page loads is the same on both.
- **The apps in readers' hands**: `apps-compat.mjs` refuses nothing for 1.9 and 2.0, and no route is touched.

## What I did not check, and why

- A real phone, and Safari and Firefox: none here.
- The Android export and its walk of the reader. It comes last, and I add it here.

---

# A new reader's first steps: a phone, a tablet and a computer

**May it go live: yes, for the tree `66228db674464d44ee97057e3c0560a928584313`, together with the week's card on Today and not before it.** Its files stand unchanged in `90330e7fc380511dd2fc6ad3248890dfd0e9200c`. Written on December 27, 2026. My first word, on `699f074a`, was no; what it asked for is mended. The card (`first-steps/today-week.patch`) came this morning, is not in the tree yet and is not walked by me yet.

**Why:** it is shorter, clearer and more beautiful than what is there today, it works for every reader I could make up, and a computer has a way of its own that matches the drawing Edgar said yes to. One promise still waits for its other half: the last step names seven days, and only the card on Today names them again.

## My points, looked at again

1. **The church step trapped a phone held on its side.** Mended. At 667x375, 844x390, 844x340, 740x360, 740x300, 568x320, and at 390x844 with the text at 200%, the whole step scrolls, and the day, Continue and "I am a priest or deacon" stay at the foot in reach; in 21 languages at seven low sizes. With a phone's keyboard up under the search the list, the choice and Continue all stay in sight.
2. **On the website the first week never came back**, and
3. **the reminders were asked nowhere.** Not in this tree. After Begin the website names no day again, on a phone or a computer. The card for both is built. It goes up with the steps.
4. **A week begun on a Saturday.** Mended, by the code for every first day and four kinds of reader, and by a walk: "Thursday, Find a parish. Friday, Your first Liturgy."
5. **One reader counted as two.** Mended. All the way back, loaded again, in again and through to Begin: no screen counted twice.
6. **An account made by email.** Counted at once, as today.
7. **Also mended**, though today's welcome has the same: Tab stays inside the steps, on and back; each step is named to a screen reader by its own question; and a priest who goes back and answers "Coming back", or that he is not Orthodox, has no request sent.

## List 1: what is worse than today, and what is small

1. **The week without its card**, as above. The only thing that holds it back.
2. **No test holds these mends.** I broke 35 things one at a time. The steps' own tests caught ten. The other 25, all at once, against the whole suite: only the count's version was noticed. So the low window, Tab, the names, the email account, the reader counted twice and the priest's request can each come back without a red light. The builder's walks (`low.mjs`, `keys.mjs`, `roads.mjs`) would see most of it, but nothing makes anyone run them. What is private is safe either way: the server takes neither "priest" nor a Church's name as an answer (`isCountAnswer`, `lib/onboarding/counting.ts`). Not for this push; soon after it.
3. **Small, for its builder, none of it stops it:**
   - A picture beside the steps that never arrives leaves the browser's broken mark in the corner (`first/Side.tsx`; the small icon hides itself).
   - On a low window whoever comes back to the Churches does not see which one they chose: only the list is scrolled to it, and there the list does not scroll (`first/YourChurch.tsx`).
   - On a computer 1024 wide "Fast-free" breaks at its hyphen.
   - The rules for a low window end at 719 high, so at 1280x720 the week scrolls by 12 px, and by 39 to 53 in French, Greek, Filipino and Georgian. Nothing is hidden by it, only the room under the button.
   - The prayer breaks "Son of God, have / mercy on me, a sinner." A break after "Son of God," reads as it is prayed. It stands so in the drawing he approved.
   - A day's large icon is 600 px wide, and at 2560 it is drawn at twice that: a little soft.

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

## What I did not check, and why

- The week's card on Today: I walk it when it is in the tree.
- Signing in with Google or Apple: it cannot be tried here.
- A real phone, Safari and Firefox.
- The steps inside the apps: they come with 2.1's own build.
- Whether the new words are right in each language. I looked at them for what is cut, not for what they say.

---

# The wide notifications, on a computer

**May it go live: not yet, for the tree `2ba560da8e0886c4ea9481917f8c35aab169619c`; the same files stand in `757db5f7`.** Written on December 27, 2026.

**Why:** the panel does what it was drawn to do, and it reads and counts exactly as today's bell. Four mends come first: on a tablet the reason a post was taken down is cut off, another window comes up over the open panel, a keyboard cannot see where it stands, and the keys move the page behind. All four are small, and in one file or beside it.

## List 1: what is worse than today

Worst first.

1. **On a tablet, the note that says why something was taken down is cut before it has said it.** Every line in the panel has three lines and no more (`line-clamp-3`, `components/nav/bell/BellPanel.tsx`, `WideRow`), and the reason stands at the note's end: "Nous avons retiré votre publication : quelqu'un y est nommé ou montré sans son…". The Terms promise the reason, and nothing opens the note whole. There are 42 such notes (six things, seven reasons). At 768 wide some are cut in 18 of the 21 languages (28 of 42 in Filipino, 27 in French and Greek, one in English), at 820 in 15, at 834 in 14, at 960 in two, from 1024 in none. Today's sheet shows them whole. The note of care is let off the three lines already; this one should be too.
2. **Another window comes up over the open panel.** A priest's welcome, a gift's box and the window for a saved streak wait while today's sheet is open. They do not see the panel, so whoever presses the bell in the first second or two of a page has one of them come up over it. The gift closes the panel. The welcome leaves it standing behind, with the keyboard still in it. Keep Plus waits as it should, for it asks about an open menu of the top bar too (`OPEN_MENU`, `lib/ui/inPageMove.ts`). `ClergyWelcomeHost.tsx`, `GiftBridge.tsx` and `StreakSavedHost.tsx` ask only about a sheet.
3. **The great picture has no ring for the keyboard**, only a white line down its right edge; today's has a whole ring. Its own `outline-offset: -3px` loses to the house's 2px (`app/globals.css`, `*:focus-visible`), and the panel cuts what stands outside it. The lines have none either, as today: the row cuts it (`components/ui/SwipeRow.tsx`). There only "Remove", in place of the time, says where the keyboard stands.
4. **The line the keyboard stands on at the foot of the list is faded out**, up to 44 of its 65 px, under the list's soft edge (`[data-bell-list]`, `app/globals.css`). Room below it as it scrolls into view would mend it.
5. **Just opened, the keys and a wheel over the picture move the page behind.** PageDown and Space moved Discover 724 px behind the open panel, End to its foot, and the list stood still: the panel has the focus, and it is the list inside it that scrolls. Behind today's sheet nothing moves.
6. **A tablet turned across 1024 wide, or a window dragged across it, loses the open panel.** There are two bells in the bar, one for each width, each with its own panel. The one that was open is hidden with its bell, still open, and takes one Escape before it lets go. Today's sheet stays up as the tablet turns.
7. **Small.**
   - Undo by keyboard is up to 20 stops away in the 5 seconds it stands, and after it the focus is nowhere.
   - "Removed" is likely not said by a screen reader: the line that says it comes in together with its words. Today's stands ready before.
   - From 768 to about 1230 wide the panel ends 13 px outside the bar's own edge (at 844 the panel ends at 823, the menu button at 810).
   - A tap or click on a card beside the panel closes it and opens the card.
   - A name of 60 letters, the most a reader can choose, is cut at 768 and 820 wide, and with it what that reader did. From 1024 it fits. Today it is read whole.
8. **Its tests read the code's words, not what the panel does.** I broke it 16 ways: 5 were caught. Free to break: a click beside it, a keyboard that walks out, the focus going in and coming back, a row that is never removed, Undo not drawn, the picture not drawn. `chapterEndDrawn.test.ts` shows how to draw a part in a test.

## List 2: what a visitor sees change

1. On a computer the bell opens a wide panel that hangs from the bar, in place of the tall card in the middle of the screen: the newest version as a great picture on the left, a new video under it, and the list beside it.
2. Nothing darkens behind it, and the page can still be scrolled.
3. A pointer on a line shows "Remove" where the time stood. "Removed" and Undo stand in the panel's own foot.
4. A second press on the bell closes it. So do Escape, a click beside it, another page, and another menu of the bar.
5. The bell and the account's picture never stand open together.
6. **Who gets it:** every browser 768 wide or more. So a tablet has the panel, upright too, and so has a larger phone held on its side (844x390, 932x430). It fits and reads well on all of them. A phone upright, and a small one on its side (667x375), keep today's sheet.

## The same on both (already so today)

1. **The great picture opens What's new with a cut, not a movement.** Every time, at 1440 and at 390, the browser says "Unexpected duplicate view-transition-name: carried" and drops the change of page: the picture in the bell still wears the name when What's new's own puts it on (`lib/ui/routeMotion.ts`, `carryIn`). The rule is that a card carries its picture into its page, and this is now the largest picture in the bar. Worth mending with it.
2. **Open at a chapter's end, the bell turned the page behind it.** Mended with the chapter's end in `757db5f7`; I look at it there.

## Checked and well

- **Every road in and out**: the bell, Escape, a click beside it, the bar's links, Back, a load, a line, the picture; a pointer that passes the account's picture on its way; the focus goes in and comes back to the bell.
- **Remove and Undo** by mouse, keyboard and finger, two in a row, after 5 seconds, after opening again and after a load, and until nothing is left ("You're all caught up"). What is sent is the same as today.
- **The count** (4, 9+, a new version not yet seen, gone on opening), and exactly the same requests as today's bell with nothing, with much, with a slow server and with one that fails.
- **Every kind of notice** with its words and its address, among them a moderator's note, a priest's seal, a gift, the shop, a video. Long names, Greek and Arabic names in an English list.
- **Twelve window sizes** from 767 to 2560, 150% and 200% zoom, less motion (it is simply there), eight other pages (it stands over everything, the page keeps its place), a reader with Plus.
- **21 languages** at 1440 and 768, but for the notes in point 1; Arabic and Urdu mirrored right, by eye. **22 palettes and looks** by the house's own check with the pixels, in English and Arabic, with a video, with a pointer on a line, and in January: 0 failures.
- **Keep Plus** waits for the panel and comes 2.4 seconds after it is put away, as today.
- **Nothing of 2.1 before its day**: on December 31 at 23:58 the picture and its words are 2.0's, on January 1 they are 2.1's.
- **Weight**: 3 KB more script and half a KB of style on every page.

## What I did not check, and why

- Safari and Firefox, a real tablet, a real reader's account.
- A screen reader itself: I read what the page would tell it.
- Whether a download shows in the panel: the website has none to show.
