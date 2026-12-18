# Two designs, drawn again at his word (2026-12-18)

His answers to `designs-1.md` (recorded there), relayed by the overseer: keep the prayer's icon at the top; new Bookmark, Begin and Share; a better word than "12 prayers"; the page's own theme colour once scrolled; and Today on a computer drawn afresh, free hand, with no dateline at the top and no Jesus Prayer at the foot.

Drawn on the native export from the branch at `fbcb027d`, the change held in `designs-2/held.patch` (the app untouched), photographed by `designs-2/mock-two.mjs` on December 19, 2026 at 08:30. `checkMock` passes every rule on both, the words' contrast measured on the pixels, on every palette. One version of each. Before: `designs-1/before-*.jpg`.

## 1. A prayer's own page

`designs-2/after-prayer-top.jpg` (the head), `designs-2/after-prayer-reading.jpg` (reading).

- **The icon at the top: kept** as he liked it, under the clear bar, melting into the page, the name on its foot.
- **The background: the reader's own theme once the icon is passed.** What: the blurred icon behind the whole page is gone; under the head the page is the palette the reader wears (Dark here), with the faint light it always had. Why: his word; the icon belongs to the head, the reading belongs to the reader's own colours.
- **Begin, Save, Share: a new design.** What: Begin alone and wide (a 52 px bar, the one white thing on the screen); under it three equal tiles, each its mark over its word: Save (the bookmark), Share, About (which was a separate link lower down, now one of the three). Why: before, Begin sat squeezed between two bare circles whose meaning a reader had to guess; now there is one thing to do first, and three plain choices beside it, all the same size, all named. What it does: one line fewer on the head (About joins the row), and every action says what it is.
- **"12 prayers" becomes "12 parts".** What: "About 8 min · 12 parts". Why: Evening prayers is one service made of twelve parts, not twelve prayers to choose from; "parts" says it is one thing prayed through. A new line for the message catalogs at the build (the word in all 21 languages).
- **Kept as it is:** the reader (its font, the size of the prayers and the small italic directions), the title, Pray with.

Size: small. Hard: easy. Risk: safe.

## 2. Today on a computer, drawn afresh

`designs-2/after-today-computer.jpg`.

From the top:

- **The hour's prayer as the head of the page.** What: a wide band with the prayer the hour calls for ("Good morning." · Morning Rule · 8 min · Begin) on the left, and that prayer's own icon on the right (the Resurrection for the Morning Rule, Christ for the Evening), melting into the band's dark ground. Why: Today's one question is "what do I pray now"; it is answered first, large, on the same icon the prayer's page opens on, so the click from here to there is one continuous picture. What it replaces: the dateline ("Saturday, December 19, 2026"), which he did not want, and the small rule under it.
- **The Church's day in one row of three.** What: Today's saint (with his icon), the fast (its full rule and the Nativity path), the readings (with Read all and Listen), side by side, each the band it already is. Why: they were a narrow rail beside a long column; as one row they read at a glance, at equal weight, and nothing stands twice (the fast once, the saint once).
- **The day's word.** The verse of the day, centred, with its actions, as it was: the one thing on the page that changes every day.
- **The day's prayers, by part of the day.** On waking, Morning, Midday, Evening and Night as five columns, the part of the day that is now marked "Now", no second Begin (the head has it).
- **The reader's own thread, last.** Where you left off, the streak (when there is one), the first Liturgy and the name day (on their days), in one row at the foot.
- **Gone:** the Jesus Prayer at the foot, at his word; it keeps its place on Prayers ("The prayer of the heart") and in Learn to pray. The page's length falls from about 3,300 to about 2,500 px.
- **Phones and tablets:** unchanged; this is the computer's Today only.

Size: medium (the computer's layout of `components/prayers/PrayersTodayClient.tsx`, with a head form of `TodayHourRule`, a row form of `ChurchTodayRail`, and columns in `DayTimeline`). Hard: medium. Risk: safe (the phone's Today is untouched; the drawing renders the page twice, once per width, which the build will not).

## His answers

**2026-12-18, relayed by the overseer:** "yes to both, with your two fixes on Today". The overseer's two fixes: Morning prayers stands once, in the top band only (its row leaves the day's prayers while the band holds it); and the verse's ··· stands beside its three buttons, not apart at the right. Sent by the overseer to the Updates chat to build.

## Built (2026-12-18, the Updates chat)

Both, on the branch, at his yes ("yes to both, with your two fixes on Today", his own message at 22:44 UTC); the website waits for his word. Stills of the built pages: `designs-2/built-prayer-phone.jpg`, `designs-2/built-today-computer-top.jpg`, `-word.jpg` and `-prayers.jpg`.

- **The prayer page** on all six routes that draw it (Morning, Evening, every rule, the Hours, the Akathists, the reader's own rule), each with the clear bar. The head draws the widest copy the app carries of its icon (the Pantocrator at 1290 px for the Evening, `serviceHeadArt`), where the plate's copies are 392 to 599 px. The tiles share the row evenly, so a computer's two (About is its words under the head there) fill it as the phone's three do; each is named by its own word. "Parts" in all 21 languages, in each one's own plural forms.
- **Today on a computer** is one page, not two: its two columns dissolve into one grid there and each block takes its place by order, so nothing renders twice; the apps' builds keep every class as it was, a tablet's too.
- **The two fixes.** The head's own prayer leaves its column; in the evening that leaves the Evening part empty, so the part leaves the row too and the others share the width. The verse's ··· stands beside its three buttons on the website's Today; the phone's Today tab keeps its own until he says.
- **Found in building it:** in the row, every band stands as tall as the tallest, and the saint's picture, cropped wider, came under his words: St Sebastian's light engraving left "Martyrs of Rome under Diocletian" at 2.9 to 3.6:1. In the row his words keep to the solid shade and the picture starts where it ends (checkMock passes on every palette, his icon included).
- Checked: typecheck, the whole unit suite, lint, `designsTwo.test.ts` (12 tests, all failing on the code before), and checkMock on the prayer head and its tiles at 390 and 1280 and on Today's band, row, verse and day's prayers at 1280.

### The first frame (the overseer's note, 2026-12-18, 23:25 UTC)

"Make sure an emptied part never shows, not even for a moment on load, and retake that still." The still `-word.jpg` had been taken before the emptied part left the row; but the note was right about the load as well. The server's page cannot know the reader's hour, and until the app woke it guessed: the band drew the Morning's icon, minutes and Begin at any hour, all five parts stood in the row (Morning prayers twice in the morning, the Evening twice in the evening), and the Church's day loaded in the phone's stacked shape, 129px taller than its row, so the verse and everything under it rose as the day landed. Mended:

- `useHeldRuleId` says "not known yet" (`undefined`) until the clock is read, and the day's prayers keep their room unseen until then (`waiting`, `lg:invisible`), so a part the band is about to hold never shows. The band is its dark ground with each line held at its height; its picture, minutes and Begin come with the hour, the picture in a fade (still with motion off). Both change in the same frame.
- The Church's day loads in the row's own shape, at the height most days' row stands (235px at every computer width, measured over seven days of the year).
- Proved by `designs-2/first-frame.mjs`, which watches every frame from the first paint at 10:00 and 19:00, and the page as it stands before the scripts wake: on the mended code no fault on any of 360 frames and no block moved; on the code before, 9 and 23 faulty frames, the guessed picture and Begin on the first frame, and 2 blocks moved. `designsTwo.test.ts` holds the mend (13 tests; the new one fails on the code before). The phone, the tablet and the apps are as they were.
- The stills `-top.jpg`, `-word.jpg` and `-prayers.jpg` are retaken at 19:00 on the mended code: four parts in the row, the Evening in the band alone, checkMock passing on the band, the row, the word and the day's prayers.
