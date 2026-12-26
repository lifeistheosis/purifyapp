# Round 12: simplicity (2026-12-19)

His ask: "give me 20 suggestions on simplicity changes (changes related to simplifying and kinimalising and make the app look clean)". Twenty at his word; a round is ten otherwise.

**How it was made.**
- The branch's native export (259b6849) was walked at phone size (390 by 844): 28 screens, each with its outline read (headings, and any line said twice).
- Each finding was checked in the code and against what is already decided: the minimal batch (`docs/plans/v2.1/minimal-batch/README.md`), the fifty (`docs/plans/suggestions/2026-12-14-fifty.md`), rounds 1 to 11, and his rules.
- Three candidates fell away because the walk was wrong about them:
  - Round arrows on the shelves show only with a mouse.
  - "Plays with a connection" shows only offline.
  - The long Plus page walked (`/premium`) is not linked from the apps, whose Plus links open `/pricing`.
- Two more fell away because he had already decided them:
  - The Bible's manuscript plate is his own pared-down tab of 2026-10-13.
  - He turned down Share in a saint's top bar (the fifty's 35).

The stills are in `round-12/`, one per item, and two numbered sheets (`sheet-1-10.jpg`, `sheet-11-20.jpg`). The shop could not load its catalogue in this offline copy, so only what the shop builds in is judged.

## Already on the list (not counted)

- **Today says the saint twice and the fast twice, in a dark box.** Mock-up 13, on hold by his word (SCOPE, D2, recommended for 2.2); the fifty's 13.
- **Prayers says four prayers twice** (Evening prayers, St Ephrem's prayer, Psalm 50, the Creed). Round 1 item 2, his yes, with the Updates chat, not yet built.
- **The second Begin on Today** (the "One question" card under the lead). The fifty's 15, his yes to a redesign, drawn first.
- **Chapter and translation on one line.** The fifty's 20, his maybe: "show what the better design would look like".
- **Titles in the app's sans.** The fifty's 8, his yes, drawn first.

## The twenty

### 1. The streak once on You
- **Where:** You (`01-streak-twice.jpg`).
- **Now:** the bar's flame says "1", and under Sign in the streak row says "1 day · Today is kept", with its week of dots.
- **Change:** on You the bar leaves the flame out, because the row says it. The other tabs keep the flame.
- **Why:** one screen says the streak twice (his rule: each thing once).
- **Size:** small. **Hard:** easy. **Risk:** safe. **Lane:** Updates.

### 2. Discover on one screen
- **Where:** Discover (`02-discover-cards.jpg`).
- **Now:** twelve full-width picture cards, each with a two-line description, about three screens of scrolling, then "Arrange sections".
- **Change:**
  - A two-column grid of the same pictures, with names only, all on the first screen.
  - "New here? Start here" and "Find a parish" become two quiet rows under the grid.
  - The reader's own order (Arrange sections) is kept.
- **Why:** a menu read at a glance rather than a feed to scroll. The descriptions repeat what each page says at its top.
- **Size:** major (the screen redrawn). **Hard:** easy (the pictures and the order exist). **Risk:** some (a new reader loses the one-line descriptions); drawn first for his yes. **Lane:** Updates.

### 3. The Bible's books in two columns
- **Where:** Bible (`03-bible-books.jpg`).
- **Now:** every book, the Septuagint's included, is a full-width row with its chapter count ("Genesis · 50 ch"). The page is 4,880 points tall.
- **Change:**
  - Two columns of names, without the counts (the chapter picker shows them once a book is open).
  - The Church's order and the group names (Pentateuch, Historical, and the rest) stay.
- **Why:** the list halves, and the count is a figure nobody reads before choosing a book.
- **Size:** small. **Hard:** easy. **Risk:** some (long names, and other languages, need two lines in a half column; checked in every catalog). **Lane:** Commentaries.

### 4. A prayer's page: one button, one line
- **Where:** a prayer's page, Morning prayers here (`04-prayer-top.jpg`).
- **Now:**
  - Under the name: a description, "About 8 min · 10 parts", and "Prayed today · Reset".
  - Then Begin, then three boxed buttons (Save, Share, About).
- **Change:**
  - The name, then one quiet line ("About 8 min · 10 parts · Prayed today"), then Begin.
  - Save, Share and About stay under Begin as three small plain actions, without boxes. Share stays where it is, not in the top bar.
  - Reset moves as round 9 item 2 says (his yes).
- **Why:** the page has one thing to do, and three boxes beside Begin compete with it.
- **Size:** small. **Hard:** easy. **Risk:** safe; drawn first. **Lane:** Updates.

### 5. Prayers in four parts
- **Where:** Prayers (`05-prayers-sections.jpg`).
- **Now:** under the picture, six sections and a chants card: Your rule, Pray now, The prayer of the heart, Chants, Practices (the Hours, the Akathists, Learn to pray), and The prayer book.
- **Change:** four parts:
  1. Now: the hour's prayer, from the reader's rule if they have one.
  2. Your rule.
  3. Ways to pray: the Jesus Prayer and the rope, chants, the Akathists, the Hours and learning, as one row of pictures.
  4. The prayer book.

  Each prayer then stands once, which also carries out round 1's yes.
- **Why:** the tab read most often becomes a list of what to pray, not a magazine.
- **Size:** major. **Hard:** hard (the tab redrawn). **Risk:** some (the tab used most); drawn first for his yes. **Lane:** Updates.

### 6. The prayer book as a plain list
- **Where:** Prayers, The prayer book (`06-prayer-book.jpg`).
- **Now:** Roman numerals (I to IV) beside the parts, and dotted leaders between each prayer and its minutes ("Morning prayers ······ ~8 min").
- **Change:** names and minutes only, the minutes as a quiet figure at the row's end, and the parts by name.
- **Why:** this is a printed book's ornament, not the app's clean rows (his text standard: short labels, quiet figures).
- **Size:** small. **Hard:** easy. **Risk:** safe. **Lane:** Updates.

### 7. Settings: a short list, each part its own page
- **Where:** Settings (`07-settings-length.jpg`).
- **Now:**
  - One page about 3,100 points tall: ten sections and about thirty controls.
  - The reading looks are small pages, each with John 1 written in it, and the text size shows John 1 again (eight times in all on the page).
- **Change:**
  - Eight rows (Your account, Your space, Reading, Prayers, The calendar, Language, Data, About Purify), each opening its own page in the house transition.
  - In Reading, the looks become named swatches, with one preview.
- **Why:** a setting is found by its name, not by scrolling, and the verse is said once.
- **Size:** major. **Hard:** medium. **Risk:** some (every setting moves one tap deeper, and Settings' search must still find each one). **Lane:** Updates.

### 8. What's new: this release, then one row
- **Where:** What's new (`08-whats-new.jpg`).
- **Now:** the 2.1 story, then an About Purify card with Join the Discord, then "Release notes · Expand all · Collapse all · 2026 · 103 updates", then every month back to the start. Each release's notes sit under the same category names.
- **Change:**
  - The 2.1 story and its own notes.
  - "Earlier updates" as one row to the archive.
  - The Discord card moves to Settings, About Purify.
- **Why:** the page is for what is new; the archive and the Discord stay a tap away.
- **Size:** small. **Hard:** easy. **Risk:** safe. **Lane:** Updates.

### 9. Theology: the Trinity once
- **Where:** Theology (`09-theology-trinity.jpg`).
- **Now:** the first card says "1 of 9 · The Holy Trinity" and holds a second card, "The Holy Trinity · 7 citations from the Fathers". The grid under it starts with "I · The Holy Trinity".
- **Change:**
  - One card for where the reader is (its name, "1 of 9 · 7 citations", and Begin), with no card inside it.
  - The grid marks that study as the current one.
- **Why:** the study is named three times on one screen, and one card sits inside another.
- **Size:** small. **Hard:** easy. **Risk:** safe. **Lane:** Theology.

### 10. Theology ends at Go deeper
- **Where:** Theology's foot (`10-theology-foot.jpg`).
- **Now:** after the library (Doctrine, Foundations, Heresies, Apologetics) come a row of the seven Councils, "Fathers in these studies", and "Explore Church History".
- **Change:** the page ends with the library. The Councils and History each have their own door in Discover, and the Fathers have their pages among the Saints.
- **Why:** a shorter page that does one thing, with each door once in the app's map.
- **Size:** small. **Hard:** easy. **Risk:** some (fewer ways from Theology to the Councils; Discover is one tap back). **Lane:** Theology.

### 11. Reading: fewer shelves, each work once
- **Where:** the Reading library (`11-reading-shelves.jpg`; the round arrows in the still show only with a mouse).
- **Now:**
  - Sixteen shelves, and the same work stands on up to three of them. St Ignatius's Epistle to the Romans and the Martyrdom of Polycarp stand three times each, and Chrysostom on Matthew stands under the passions and again under the Nativity Fast.
  - Seven of the shelves are places (Greek and Byzantine, Latin West, Alexandria and Egypt, Antioch, Syriac, Russian, the Desert Fathers).
- **Change:**
  - The shelves by need stay (How you feel, For daily life, New to Orthodoxy, The passions, The virtues, the season's).
  - The seven places become one "By place" row of seven picture tiles, each opening its list.
  - A work stands once on the screen.
- **Why:** a library shown once, not a feed that repeats itself.
- **Size:** medium. **Hard:** medium. **Risk:** some (the shelves were chosen by hand; a work that fits two needs keeps its first). **Lane:** Updates.

### 12. Shop: a tab only once it holds something
- **Where:** the shop's bar (`12-shop-tabs.jpg`).
- **Now:** four tabs for every reader (Explore, Requests, Orders, Messages; his pick of 2026-10-21, from seven), and the cart.
- **Change:**
  - Explore and the cart always show.
  - Requests, Orders and Messages each appear once the reader has one.
  - Which four tabs there are does not change.
- **Why:** a first visit sees the shop, not three empty pages.
- **Size:** small. **Hard:** easy. **Risk:** some (a tab never hides once it holds something, so a buyer always finds Orders). **Lane:** Shop.

### 13. Shop: the sellers' invitation on the website
- **Where:** the foot of the apps' shop (`13-shop-sellers.jpg`).
- **Now:** "Do you make or sell icons? ... Sell on Purify", and "Merchants join Purify Shop by application and review."
- **Change:**
  - The apps' shop keeps "Looking for a saint you don't see? Request an icon".
  - The sellers' invitation stays on the website, where the seller pages are.
- **Why:** readers who came to buy see what is for them.
- **Size:** small. **Hard:** easy. **Risk:** his call (it is where sellers find Purify). **Lane:** Shop.

### 14. A page's name is its title
- **Where:** History, the Fast, the Councils, the Saints (`14-page-titles.jpg`).
- **Now:** a small label over a slogan:
  - "Orthodox History" over "The story of the Church, from Pentecost to the present."
  - "The Fast" over "Keep the fast, day by day".
  - "The Ecumenical Councils" over "The Faith confessed by the Fathers."
  - "Lives and writings" over "The Saints", with its Greek name under it.
- **Change:** the page's name as its title, with at most one quiet line under it.
- **Why:** his text standard of 2026-12-08: one short heading, at most one quiet line. Two headings say one thing.
- **Size:** medium (strings in 21 catalogs). **Hard:** easy. **Risk:** some (the slogans carry the house's voice; any he likes stay). **Lane:** Updates, with Theology for History and the Councils.

### 15. One quiet line, not a paragraph
- **Where:** History, Theology, the Councils, the Hours, Learn to pray (`15-paragraphs.jpg`).
- **Now:** openings of two to six lines:
  - History: "42 events across 11 eras", then "The history, the sources, and the citations are free, for everyone, always."
  - Theology: "Every citation is verbatim, public-domain, and sourced to the Fathers and the Councils."
  - The Councils: six lines on the local councils.
  - The Hours: a paragraph, and a closing note.
  - Learn to pray: a paragraph.
- **Change:**
  - One quiet line each ("42 events · 11 eras"; "Five short services through the day").
  - The longer words move below the list, or into the page's ⓘ where it has one.
  - "Free" is said where Plus is sold (the fifty's 44), and every quotation keeps its source (the editorial standards).
- **Why:** the same standard: the page starts with its content.
- **Size:** medium (21 catalogs). **Hard:** easy. **Risk:** some (the trust lines are seen less often). **Lane:** Updates, with Theology.

### 16. The Fast: past days as marks
- **Where:** the Fast (`16-fast-days.jpg`).
- **Now:** "Recent fasting days" lists every day since the fast began, each row saying "Nativity Fast, fish allowed" or "Nativity Fast, strict". The fast's name stands 17 times on the page.
- **Change:**
  - The days become a strip of marks, like the week of dots You already uses.
  - Each day's rule is its mark, and whether it was kept is its fill.
  - A tap opens the day.
- **Why:** the fast is named once, and the weeks read at a glance.
- **Size:** small. **Hard:** easy. **Risk:** safe. **Lane:** Updates.

### 17. Learn to pray: no promise of lessons not made
- **Where:** the foot of Learn to pray (`17-learn-promise.jpg`).
- **Now:** "More lessons coming: the Prayer Rope, your icon corner, prayers before meals, praying with the saints, and the seasons of the Church year."
- **Change:** the line goes. Each lesson appears when it is made, and What's new says so.
- **Why:** the page says only what is there (the pre-build gate: no line promises what is not true).
- **Size:** small. **Hard:** easy. **Risk:** safe. **Lane:** Updates.

### 18. You: one line about signing in
- **Where:** You (`18-you-signin.jpg`).
- **Now:** "Private on this device · no account needed" over "Sign in", and "Your reading, on every device" under it.
- **Change:** "Sign in" with one quiet line under it: "Optional · your reading on every device".
- **Why:** one heading, one quiet line.
- **Size:** small. **Hard:** easy. **Risk:** safe. **Lane:** Updates.

### 19. You: Learn by heart as a row
- **Where:** You (`19-you-learn.jpg`).
- **Now:** a large card, mostly empty, with a cross, "Learn by heart", a rule and "What will you learn?".
- **Change:** a row like Your books and Your journal: "Learn by heart", with "the verses you are learning" under it.
- **Why:** one kind of thing drawn one way, and the page loses a box.
- **Size:** small. **Hard:** easy. **Risk:** safe. **Lane:** Updates.

### 20. The bars step aside as you scroll, everywhere
- **Where:** every long page: History, the Saints, Reading, Settings (`20-bars-over-content.jpg`).
- **Now:** the floating tab bar sits over the content on every page. Round 6's yes moves it aside in the Bible reader alone.
- **Change:**
  - On a long page, the tab bar and the top bar slide away as the reader scrolls down.
  - They come back at the first scroll up, or a tap at the top, in the house motion.
  - Short pages, and readers with reduced motion, keep them still.
- **Why:** the content gets the whole screen, as it will in the reader.
- **Size:** medium. **Hard:** medium. **Risk:** some (the tabs must come back the moment they are wanted; the build tests it on every tab). **Lane:** Updates, with Commentaries (the reader's own, round 6).

## Notes

- **Which version:** by his rule, what he says yes to now goes into 2.1 and the date moves, unless he names a later version for it. The small ones (1, 3, 4, 6, 8, 9, 12, 16, 17, 18, 19) are quick. The redrawn screens (2, 5, 7, 11, 20) are drawn first, for his yes. 13 is his call.
- **Found while drawing item 19, for the Updates chat:** on You, once a day is kept, the streak row's line "Today is kept. Come back tomorrow." stands at 4.40:1 over the picture on the Light palette (checkMock asks 4.5:1). Today's app, with no switch, fails the same way (2026-12-20).
- **Found on the way, for the Updates chat:** three coming-soon pieces in the code are unused: `components/feature/FeatureShell.tsx`, `components/marketing/ComingSoonLink.tsx`, `components/marketing/ComingSoonCTA.tsx`.

## His answers

**2026-12-19, in this chat, one by one** (his word: "go one by one. image with every sentence simplified"; each item's picture is `round-12/one-by-one/NN.jpg`, made by `round-12/annotate.mjs`):

- 1, the streak once on You: "yes".
- 2, Discover on one screen: "maybe. make it and then show both." Drawn from the app's own tiles (`components/art/ArtTiles.tsx`), in colour, names only; Start here and Find a parish as two rows; Arrange sections kept (`round-12/item-02.patch`; `one-by-one/02-after.jpg`, passed checkMock, all rules, once the two rows were made 44 points tall). Today's and the proposal side by side: `one-by-one/02-pair.jpg`.
- 2, after seeing it drawn: "yes to two".
- 3, the Bible's books in two columns, seen drawn (`one-by-one/03-pair.jpg`): "no to three".
- His word the same hour: "from this point on make the 2nd version made and then send both for all of them". All twenty are drawn on the export behind their switches, today's and the proposed side by side (`one-by-one/NN-pair.jpg`), every proposal passing checkMock (item 19's one failing line is today's own, in Notes). The held changes: `item-02.patch`, `item-03-08.patch`, `item-05-14.patch`, `item-05-09-15-20.patch` (5 and 9 drawn again there), `item-11-again.patch` (11's place tiles as the app's own covers); the scripts `annotate.mjs`, `after.mjs`, `draw.mjs`, `pair.py`. From item 3 each proposal is drawn behind a switch (`html[data-r12="N"]`, set only by the drawing, `round-12/after.mjs`), so today's screen and the proposed one come from the same build; the held changes are `round-12/item-NN-NN.patch`, never committed as code.
- **His answers to all twenty, seen in order** (2026-12-20, in his words): "1, yes. 2, yes. 3, no. 4, yes. 5, yes. 6, yes. 7, no. Redesign. 8, yes. 9, yes. 10, no. Redesign. 11, unsure. Most likely no. Redesign. 12, where would you go see your requests, orders, and messages if you remove it? That would be my question for 12. 13, where would you go try and sell on Purify if the button's not there? So unsure. 14, yes. 15, yes. 16, interesting. Yes. 17, yes. 18, yes. 19, yes. 20, if it's gone, then where would it be? You want to go to those sections at the bottom."
  - **Yes (13):** 1, 2, 4, 5, 6, 8, 9, 14, 15, 16, 17, 18, 19. To the overseer for their lanes, each with its held patch as the drawing to build from.
  - **No (1):** 3.
  - **Redesign (3):** 7, 10, 11, drawn again for his yes (`redesign-07-10-11.patch`; `one-by-one/NN-pair.jpg` now holds the redesign, `NN-pair-first.jpg` the first proposal he said no to). 7: Settings keeps Reading, the settings used every day, on the page, its looks as swatches, and the rest as rows. 10: Theology keeps every door; the Councils and History as two pictures side by side after the Fathers. 11: Reading's seven places as one shelf, the place chosen with the app's own chips (allowed by his pill rule: a small choice that switches what is on screen). Each passed checkMock.
  - **His questions (3), answered to him:** 12 (where orders, requests and messages are found), 13 (where a seller finds Sell on Purify), 20 (where the tabs are when the bars step aside).
- **His answers to the redesigns and the questions** (2026-12-20, in his words): "So 1, yes. Two, no. 3, no.", then, asked which three: "Recommended yes to all. But my 1 yes, 2 no, 3 no still stands." Read, as said back to him, by the order of the question he answered ("the three redesigns (7, 10, 11) and on 12, 13 and 20"):
  - **7, Settings redrawn: yes.** Reading (the look as swatches, the font, the text size) stays on the page; every other section is one row that opens its own page (`redesign-07-10-11.patch`, `one-by-one/07-pair.jpg`).
  - **10 and 11, redrawn: no.** Theology's foot and Reading's place shelves stay as they are.
  - **12: yes, as recommended.** Explore and the cart always; Requests, Orders and Messages each appear once the reader has one, and never hide again once they hold something; the thank-you page keeps its link to the order.
  - **13: the middle way, as recommended.** The apps' shop keeps one small "Sell on Purify" line at its very end, without the paragraph and the merchants' note; the website keeps the whole invitation.
  - **20: yes, as recommended.** On a long page the tab bar and the top bar slide away as the reader scrolls down, in the house motion; they come back at the first scroll up, a tap at the top of the screen and the end of the page; a short page never hides them; reduced motion keeps them still.

## Built (the Updates chat, 2026-12-20)

His yes to the round reached the Updates chat through the overseer. Each item was built on the branch with its test (`lib/ui/__tests__/round12.test.ts`), then carried to the website at his "put it live" (the overseer's push).

- **On the branch:** 17 `075f88bcc`, 18 `01bacf099`, 1 `9f9368f29`, 19 `d78589bf6`, 6 `30cd96139`, 8 `633e62412`, 4 `d849838e5`, 16 `cfe89e937`, 14 and 15 (the Updates chat's parts) `650567683`, 20 `53068ec58`, 7 `b8f65fbac`, 5 `303e24e55`. 9, 14 and 15 on Theology, History and the Councils are the Theology chat's (`4058c3f8a`); 12 and 13 the Shop's (`f2cf079ff`).
- **On the website:** main `2b3c42fc6`, live on 2026-12-20. It carries the round fitted to main's code, which does not yet have the fifty or the minimalist batch: the Plus pill has no quiet form there, Reset stays at the rule's end, and the prayer book keeps its Planned line. On main as on the branch, Your journal and Your Florilegium leave Settings (the fifty's 28). Item 20 does nothing on the website, which has no tab bar; it is for the apps.
- **Checked on the round before the push:** typecheck, 17,975 unit tests, lint (no errors), the web build, 25 pages answering 200 on a local build, no raw key on 22 pages, and apps-compat (the 1.9 and 2.0 store builds still served).
- **Walked on the export:** sections 20, 23, 28, 41, 46, 48 and 59, plus two new sections. Section 81 walks the bars on every tab: they step aside, come back at once, nothing under the finger moves, and with Motion off they stay. Section 82 walks How you feel's picture going in and back. Every check passed. The learn walk passed all 57 checks. checkMock passed on 19 of the 20 changed screens; the 20th had one finding, Grief's picture, mended below and walked again clean.
- **Found on the way and mended:**
  - With no signal, Grief's head picture showed a blank plate. The page asked the website for the JPEG while the apps carry the AVIF (`a43d7ec70`).
  - The streak's line on You read 4.40:1 on Light, the contrast in this record's Notes. It now wears the halo that words on a picture wear (`220972790`). Measured on the new export with a reader who kept today: every word over You's picture passes on every palette (13 of 13).
- **Not done:**
  - Item 2 (Discover on one screen) moved to the next round: its arrange-by-holding moves rows in one line only, and a grid needs it in two directions. Built the same day at his "build all and then put it live" (below, "Item 2, built").
  - Item 4's Reset: his answer of 2026-12-20, chosen in the overseer's chat, was "Rename it, same place". The head's line reads "About 8 min · 10 parts · Prayed today · Pray again", Pray again shows only once the prayer is prayed that day, and there is no ··· menu. Built in all 21 languages (`029515a42`). The walk (section 72) passed, and checkMock passed on the prayer's page with today prayed. It goes to the website with the next round.
  - The guardrail walk on the reading room (`/reading`) did not finish in 7 minutes with no network. Section 41 of the export walk passed on the same page. To look at before the next gate.

## Item 2, built (the Updates chat, 2026-12-20, at his "build all and then put it live")

- **What it is:** Discover on one screen. The library's ten doors stand as tiles, two across, each its picture and its name. Start here and Find a parish close the page as two quiet rows, each 44 points tall. Arrange sections turns the tiles into today's list in place (the one a door is held and moved in, with its sheet of arrows), with Done above it to turn back; both turns move in the house's motion and start at the top. The tiles keep the reader's order, laid before the first paint. The reason it waited (holding moves rows in one line, a grid needs two) is met by never moving the grid itself: the list is moved, and the grid shows its order.
- **On the branch:** `9b79a83e9`, `3f6c247dd`, `c7df06ca2`. **For the website:** round 13, `keep/round-13` `1d7e67d95`, fitted to main's code (main keeps its search field under the title), for the overseer's push.
- **Found by the walks and mended:**
  - The tiles wore the computer grid's mark, so the first-paint order (now of the ten tiles) would also have fallen on the computer's grid of twelve, and its two newcomer doors would have jumped from the front to the end as the app started. The tiles now wear their own mark (`data-door-tiles`), and the first paint lays each its own order; a test runs the script against the list's merge for both.
  - A thin gold line of the picture showed round each tile's bottom corners on a phone's screen (14 to 39 levels over the shade along the curve), the bands' fault of build 80 note 1. The picture is now one layer faded by a mask, as a band's is (`.tile-picture`); 0 levels after.
  - Three names ran off their tiles, single words wider than a tile: Georgian's History and Theology (up to 67px) and Greek's Guided readings (6px). A long name now wraps inside its tile.
  - The walk's check that every line on Discover is whole in all 21 languages (section 45) had found its bands as `li > a[href]`, which since 2.0 was the computer's grid, hidden on a phone and so never cut; the phone's own list went unread. It now reads the tiles, then the list in Arrange sections, as two checks.
- **Checked:** the door walk, 63 of 63; the export walk on the Discover sections (8, 17, 20, 25, 32, 33, 34, 45, 48, 71, 78, 81), 459 ok, every tile whole in all 21 languages and the corners of tiles and bands clean; checkMock on Discover in English and Arabic, on all five palettes. Round 13: typecheck, 17,982 unit tests, lint, the web build, its pages answering 200 (Discover, Start here and Find a parish among them; the one 404, a collection main does not have, is 404 on the live site too), no raw key on Discover (with Arrange open), a prayer's page, You and Grief at a phone's and a computer's width, apps-compat (the 1.9 and 2.0 store builds still served, no route or migration changed) and the push guard.
- **Found, not mended, for his word:** the repaired check found that on a phone 360 points wide the lines under the bands end in "..." in 20 of the 21 languages (in English, Community's "Talk about the faith, and share what you gather from Scripture."). The same bands were Discover's first screen until this item; now they show only in Arrange sections. Three ways: (A) in Arrange sections the bands show their names alone, since the list is for moving (recommended); (B) a shorter line wherever one runs long, in every language; (C) a band grows to hold three lines on a narrow phone. It is settled before the next test build: the gate holds it.
- **A, built for him to try** (2026-12-20, 16:48): asked for a 2.1 Android test build ("build v2.1 on mobile builds (android only) and send it to me"), with the choice still open, the overseer relayed A to be built in test build 115 for his yes or no when he tries it. In Arrange sections each band now carries its name alone (`3b71a6494`; a band's line is optional in `components/ui/GalleryBand.tsx`, every other band keeps its own). Walked on the export in all 21 languages: every tile's name and every name in the Arrange list whole, no line drawn (sections 20, 25 and 45, 76 of 76). If he says no, B or C replaces it before the stores.
- **His drawing, "do this"** (2026-12-20, 16:37): the website's Discover matched it but for the last door, which read "Chat" where his drawing and the site's top bar say "Community". Mended for the website in round 14 (`keep/round-14` `4936811e6`, the label and main's tab bar test); the branch read "Community" already (the minimalist batch, 7), now held by a test in `lib/ui/__tests__/round12.test.ts`.
