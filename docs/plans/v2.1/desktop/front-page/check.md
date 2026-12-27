# The front page, checked by someone who built none of it

**May it go live: no, not the tree `71f1c296f94880256c42193ad364767aad619944`, until two things are mended: a dead button on its first screen (fault 1), and words that a computer loses when the script fails or is late (fault 2).** Everything else is good, and most of it is better than today's page. Both mends look small, and there is time for them: the page waits for the priest's word anyway.

Closed at 08:30 UTC on December 27, 2026. I walked that tree, which I made myself with `scripts/overseer/round.mjs`. Points 1 to 3 began on the one before it, `7a09f2496fbb29f530d8e7a3c3d966902e100212`. Made again at 08:26 UTC the round is `4e6ac76748bdd522797050d96c0d3afbe77f3997`: 26 files of round 2 differ, and of this page's 110 only the shared stylesheet, by a few lines for the first steps. So the word is the same for it.

## The ten points

| | Point | My word |
|---|---|---|
| 1 | Every word and every fact | **Yes,** but for one wrong number in Greek (fault 3). What his priest may want to weigh stands below |
| 2 | Every picture, by its file | **Yes.** None that stands on the page is on either list of works held in Greece or Italy |
| 3 | With my own eyes | **Yes.** Measured and looked at by eye at every width asked, beside today's page, at 200% and on every palette |
| 4 | How it moves | **No,** for fault 2: when its script fails or comes late, a computer loses the words of five pieces. All else yes |
| 5 | What is lost against today | **Yes,** with List 1. Nothing is worse for a search engine, the first load is as fast and as heavy as today's, and what is counted today is still counted |
| 6 | Who meets it | **Yes.** Each phone has its own store, a computer both; every address answers; "Open Purify" leads through the first steps to today's prayers |
| 7 | The numbers it shows | **Yes.** Fifteen tries with a source missing, old, zero or wrong: no zero, nothing made up, and the date is always the older one |
| 8 | 21 languages | **Yes,** measured: nothing cut in any of them at 320, 390 and 1440. The Church's lines are marked as English and stand right among Arabic |
| 9 | Its tests | **Partly.** Of 25 things they say they hold, 23 are held. Thirteen things that matter are held by nothing, the dead arrow among them: the list is below |
| 10 | The apps in readers' hands | **Yes.** The website still serves both store builds, the patch touches no route, and it adds 259 KB to an app of 220 MB |

## Faults, worst first

### 1. The round arrow under the opening does nothing (tablet, computer, a phone on its side)

- **Where:** `components/marketing/front/OpeningArrow.tsx`, line 31. It looks for an element named `path-pray`. The prayer rope that bore that name is gone, and the first piece is named `path-apostles` now.
- **What happens:** pressed with the mouse, or with Enter from the keyboard, the page stays where it is. At 1440 x 900, 820 x 1180 and 844 x 390, both ways: scroll 0 before, 0 after.
- **What should:** it brings the first piece, "Where did the Church of the Apostles go?". Today's live page has an arrow in the same place, and it works.
- **See it again:** `node checks/checker/arrow.mjs <website>`, or open the front page at 1440 x 900 and click the round arrow at the foot of the picture.
- **No test holds it.** All tests pass with the arrow dead.

### 2. On a computer, when its script fails or is late, five of the six pieces have no words

- **Where:** `components/marketing/front/path/path.css`, line 133, and `PathStage.tsx`. From 1024 px wide all the words share one place, and only those marked "on" are seen. Which are on is the script's to say, but the rule asks only whether the browser runs scripts at all (`not (scripting: none)`), not whether ours has come.
- **What happens:** with every script file refused, or 8 seconds late, "Where did the Church of the Apostles go?" stands beside the chalice, the chanters, the Gospel, the wall and the phone. Learn, Sing, Read, Discover and "Take Purify with you", with its stars and both store buttons, are never seen until the script is there. When it comes, all is right again.
- **What should:** every piece keeps its own words until the script has taken over, as it does with scripts turned off, on a phone, and on today's page.
- **Today's page does not do this.** With the same script files refused, all 14 of its headings at 1440 are seen. On the new one five of nine are not.
- **See it again:** `node checks/checker/headings.mjs <website>`, or `broken.mjs`, which also tries a script that is 8 seconds late.
- **How often:** rarely, and then it hides the stores and the stars. On a computer with a slow line (1.6 Mbps) whoever scrolls as soon as the page is seen waits 4.5 seconds for the words. On a usual line (10 to 50 Mbps) it is half a second to a second, which nobody meets: he is still at the opening. When an extension or a dropped connection stops the script, the words never come.
- `node checks/checker/wait.mjs <website> 1.6 150` measures it.

### 3. In Greek the verse over the door has the number of another verse

- **Where:** `lib/marketing/frontPath.ts`, `PATH_COME.said`, which names Arabic alone.
- **What happens:** the Greek page says "Έρχεσθε και ίδετε." and "Κατά Ιωάννην 1:39". In the Patriarchal text, which is the Greek Bible of this site (`public/bibles/grc-lxx-patriarchal/john.json`), those words are verse 40, and verse 39 is "They said to him, Rabbi, where do you stay?".
- **What should:** 1:40 in Greek, the way Arabic already has its own 1:46. (The site opens the King James first for a Greek reader too, and there the verse is 39. But the words on the page are the Greek Church's own, and in her Bible 39 is another verse.)
- **See it again:** the front page with the cookie `purify_locale=el`, at its end. The page's own test knows of it: it lets Greek alone be one verse off.

### 4. Small: in the 20 other languages, some English is not marked as English

- **Where:** `components/marketing/front/path/PathDiscover.tsx`, line 163 (the names of the wall's 20 saints, which only a screen reader hears); `PathRead.tsx` (St. John Chrysostom's name and the homily's title); the words for the pictures of the chalice (`PathLearn.tsx`), the chanters (`PathSing.tsx`) and the door (`PathClose.tsx`).
- **What happens:** a screen reader set to Arabic or Russian reads them with that language's sounds.
- **What should:** `lang="en"`, as the Church's lines, the psalm, the verses and Chrysostom's words have it already.
- **See it again:** `node checks/checker/lang.mjs <website> ar 390x844`: each comes out as "UNMARKED".
- Better than today's page, where nearly every word under the opening is English in every language, and unmarked. Not a reason to hold the page back.

## For his priest and for Edgar: not faults, but better known before than after

1. **St. Ignatius "learned from the Apostle John himself"** rests on later tradition (the Martyrdom of Ignatius, St. Jerome's Chronicle), not on his own letters or on Eusebius. For St. Polycarp the witness is early: St. Irenaeus, who heard him. The site's page on St. Ignatius already calls him a disciple of the Apostle John.
2. **The only door about the bishops' lines is Constantinople's:** "From Bartholomew back to Christ", under a question about the whole Church. Our own rule says that the lines stand together, by age and never by rank. Another of the four Churches could ask why hers is not there. Once note 72's twelve lines are live, a door to all of them would answer it.
3. **"and other lands"** leaves the Churches of Poland, of Albania, and of the Czech Lands and Slovakia unnamed. And the page in Ukrainian names Russia, and Ukraine nowhere.
4. **"the saints of every century since":** the library has saints of every century from the 1st to the 21st. By my count it has none with works of their own to read for the 15th, 17th and 21st. The sentence says "Read them", and no door to St. Ignatius's letters stands beside it.
5. **The lines about the Church are in English in all 20 other languages** until the priest has answered. If the page goes live on his word before they are translated, every one of those pages speaks two languages.
6. **Two icons on the wall, St. Spyridon and St. Anthony:** Wikimedia Commons marks the photographs as free in Lebanon and asks for the photographer's name, while Wikidata lists the same ones as CC BY-SA 4.0. Our own record calls both simply "Public domain" (`lib/reading/authorCovers.ts`, lines 74 and 110) and neither the credits page nor the saint's page names a photographer. Both are book covers on the site today, so it is no fault of this page; one line in that record mends it.

## Proved, so that nobody does it twice

**The words**

- **The four bishops of today,** each read on his own Church's site on December 27, 2026: Theophilos III of Jerusalem (Christmas message, December 24, 2026), John X of Antioch (news of December 20, 2026), Theodoros II of Alexandria (news of December 18, 2026), Bartholomew of Constantinople (December 24, 2026).
- **St. Justin:** the First Apology is addressed to Antoninus Pius, a pagan emperor, and its chapter 67 tells of the assembly "on the day called Sunday". About the year 155 is right.
- **St. John Chrysostom on John 1:1-5:** each of the five words against the named edition: homilies 2, 4, 5 and 5 at New Advent, and the last one word for word at CCEL.
- **The verses:** John 1:1-5 letter by letter in the page as served against the King James text; John 1:39 and Psalm 136:1 too. Psalm 135 is the Septuagint's number for it, and its words are those the recording sings. "Come and see" is said to two everywhere but in Arabic, where it is said to one and is rightly 1:46.
- **The wall:** the 20 names, centuries and places agree with the saints' own pages.
- **The day** under the opening is the same as on today's page: Sunday, December 27, St. Stephen, Galatians 1:11-19, Matthew 2:13-23.
- **Every new line** exists in all 21 languages. Title, description and the words for sharing are the same as today.

**The pictures**

- Every picture that the page asks for at 390, 820 and 1440 wide was held against both lists, `lib/marketing/heritagePictures.ts` and the longer one in `docs/plans/saints/heritage-list/`. The only one on a list is `/audio/ambience/sea.jpg`, which the site's sound player fetches and nobody sees; today's page fetches it too.
- Whom each shows and where it is kept: Christ, the Vysotsky row, Tretyakov Gallery. St. James, State Russian Museum. St. Mark, Museum of Christian Culture, St. Petersburg. Sts. Peter, Andrew, John, Paul, John Chrysostom, Basil, Gregory and Nicholas, the Kirillo-Belozersk row of 1497. St. Clement, St. Sophia, Kyiv. The Theotokos of Vladimir, Tretyakov. St. Luke, a private collection in the Netherlands. Sts. Spyridon and Anthony, Lebanon. Sts. Polycarp and Meletius, Staro Nagoričane. Sts. Philip, Eustathius and Tarasius, Ohrid. St. Arsenius, Istanbul. St. Athanasius, Sofia. St. Gregory Palamas, Pushkin Museum. St. Gregory of Nyssa, Vatican Library. St. Mary Magdalene, Clinton. St. Seraphim, a private collection. The chalice, Walters Art Museum 57.636, and the evangelist, Cleveland 1942.1512, both CC0. The Twelve, Pushkin Museum.
- All 20 faces of the wall were looked at: about 13 are named by their own inscription, the others by the museum's or the church's record.
- The words for a blind reader are true to each picture. An icon with its name beside it has none, which is right.
- The picture for sharing is the same file as today's, the logo alone.
- **The saint of the day:** the first day on which his icon would be one of the longer list's is March 11, 2027 (St. Sophronius), and the same is true of today's page. `heritage-list.patch` mends both.

**The looks**

- **Nothing cut, laid over, outside the window or under the bar,** measured with less motion in English and Arabic at 320, 360, 390 and 430 wide, a phone on its side, 768, 820 and 1024 upright, 1024 x 600, 1280 x 560, 1280 x 720, 1440, 1920 and 2560; and as it moves at 1024 x 600, 1280 x 620, 1280 x 720, 1366 x 625 and 1440.
- **200% and 400% zoom** (720 x 450, 640 x 400, 320 x 256) in English, Arabic, German, Georgian, Hungarian and Nepali: clean, but for one Georgian line of the site's own menu words, 6 px too long at 400%. It is none of this page's words.
- **Letters at 20 px in the browser's settings:** clean. At 24 px on a 1024 x 600 window the piece of the app ends 32 px under the window's edge.
- **In German, Hungarian and Greek at 1024 x 600** the box of the app's sentence and the box of the big "5.0" meet by 8 px. In German, which I looked at, the letters do not touch.
- **By eye, good:** 360, 390 (English and Urdu), 430, 844 x 390, 768, 820, 1024 upright, 1024 x 600 (German), 1280 x 720, 1440 (English and Arabic), 1920, 2560, and 200% zoom.
- **The phone in "Take Purify with you"** shows the app's own page of St. Paul as it is. The soft shine round "Life" is the app's own, nothing was added for the picture.
- **The palettes:** the page is the same night on all of them, to the pixel, also for a reader who comes from the Bible by the logo while wearing one (default, candlelight, monastery, parchment, black, councils, cappadocian and forest, at 1440 and at 390).
- **The words over the door** are easy to read in all 21 languages at 1024, 1100, 1280 and 1440: 8.4 to 1 at the worst.
- **Without its script,** at 390 and 1440: every word and every picture is there.
- The wall runs out over the window's edge, and its last column is cut there. The builder names it, and Edgar said yes to it so.
- The one error in the browser's log, a 404 from `/api/campaigns/open`, is on today's page too.

**How it moves**

- **Nothing takes the scroll away.** PageDown, Space, Shift and Space, the arrows, End, PageUp and Home move the page exactly as the browser moves any page. After End, and then up again by the wheel, each piece's words stand beside their own thing.
- **Tab:** 70 stops down and 49 back at 1440 and at 1024 x 600, 46 and 41 at 820, 45 and 41 at 390. Each is well seen, but for the four saints of the wall's last column (Tarasius, Seraphim, Gregory the Theologian, Arsenius), whose ring is half outside the window.
- **Away and back** by six doors, at 1440, 1024 x 600 and 390: the same place, the same words. A reload at seven places: the same place (once 33 px off).
- **A processor four times slower,** the new page and today's, in pictures a second: computer 45 and 59 at an easy pace, 31 and 59 at a fast one; phone 38 and 59. Six times slower: 31 on a phone. No picture was later than a tenth of a second at four times. I looked at the way down as a visitor sees it: the parts fade in a little unevenly, nothing sticks and nothing jumps. **A visitor would not mind.** Of all that moves, it is the one thing measurably worse than today, and only on a slow machine.
- No error in the browser's log from this page. The security report that the browser sends is on the live page too, word for word.

**In a browser that lacks what the page asks for** (taken out of the stylesheet on its way, in Chromium)

- **Without `scripting`** (Safari before 17, Chrome before 120): on a computer each piece stands with its words beside it, all of them seen, at 1440 and at 1024 x 600.
- **Without animation by the scroll** (Safari before 26, Firefox): the script that stands in for it raises the phone in the same steps, to the pixel, at 390 and 1440. The wall stands still, as it is meant to.
- What waits to come in waits only within 40 px of the window's foot: 67 stops down a phone, nothing empty.

**What a search engine and a slow phone get**

- Title, description, the languages, the one heading, the structured data and the picture for sharing are today's. The canonical address is right as soon as the site knows its own (my build had none set). `scripts/search-engine-walk.mjs` passes whole.
- **A slow phone** (1.6 Mbps, 150 ms, a processor four times slower), new and today: the first picture at 3.1 s and 3.1, the page loaded at 7.4 s and 7.4, 1.5 MB and 1.5 before the first touch. Nothing moves under the reader's eyes in either.
- **The whole way down** is heavier, and only as it is reached: 1.9 MB on a phone, 2.3 with the wall swiped to its end, where today's page is 1.7; 2.2 MB on a computer, where today's is 1.6.
- **What is counted:** the page sends exactly what today's sends. The visit is counted by the site's own frame, which this patch does not touch. Pressing a store button is counted on neither page.

**Who meets it**

- An iPhone is offered the App Store, an Android phone Google Play, each with the other store as a line further down; a tablet and a computer get both, Windows its own download besides. The addresses are today's, letter for letter.
- Every one of the page's 68 addresses on our own site answers 200. The search opens in the bar on a phone (a computer's bar has none, as today), and the languages change at the foot at both widths.
- **"Open Purify"** opens the site's first steps over the page, as it does today. They are round 2's and have their own checker. I put them away as six strangers would, in both their forms, on a computer and a phone: every way ends in today's prayers.
- Nothing on the page depends on who reads it: no session, no Plus, nothing kept on the device. So one signed in, and one with Plus, see the same page. I did not sign in with an account to see it.

**The numbers**

- Fifteen tries with made-up answers on a server of my own: a source missing, both missing, an old one, two that differ, zero in one, zero in both, one star each, rubbish, an App Store that is ten seconds late, no readers' words, an empty list, a word of three stars. Always the live reading, or the last real one under its own older date. Never a zero, never anything made up. With no ratings the figure is left out, and with no words the section is.

**The languages**

- All 21 measured at 320, 390 and 1440, 63 pages: nothing cut, laid over or outside. The piece of the Apostles looked at in nine of them at 320 and 1440.
- The Church's lines carry `lang="en"` and their own direction, so their full stop stands on the right side among Arabic and Urdu.

**The apps**

- `scripts/apps-compat.mjs` passes: every file that 1.9 and 2.0 stream is there and unchanged, and every address they call has its route. The changed routes that it lists are round 2's; this patch has none, and it takes away no picture and no file that an app could ask for.
- **Two Android exports of the same round,** with this page and without it: 219.8 MB and 219.6. The 259 KB are Christ's icon (219), scripts (24) and styles (15). An app's first screen reads 34 KB more than it did and shows none of it. The page's other 34 pictures stay out.
- Nothing else in the site leans on what the patch takes out: the verse band's rules, the drawn phone, twelve lines of the catalogs.

## What nothing holds

Each was broken on purpose, all thirteen at once, and the whole suite of 19,356 tests passed:

1. The arrow leads somewhere (fault 1), and its test should be the first: every target named in the page is there.
2. A door of the page leads to a page that exists: "/theology/holy-church" with one letter more passes.
3. A store with no ratings shows no stars. The code is right today; a zero would pass.
4. Each store's number stands by its own store when the two differ.
5. The words change with the thing beside them (computer).
6. What waits under the window comes when it is reached, also by the keyboard, and stands still for less motion.
7. Everything is there without a script (fault 2 is its other half).
8. The Church's lines are marked as English.
9. The pictures have their words for a blind reader.
10. The website's half stays out of the apps. A test says so by name ("once, and on the website alone", `lib/seo/__tests__/frontPage.test.ts`), but it passes when that half is let in: it looks for the condition's place, and an absent one counts as place minus one.
11. The bishops' names in the 20 other languages.

What Edgar never wants to see was tried too: a stripe, small letters, gold, a fixed colour and an em dash are caught on this page as anywhere. A white glow, a serif title and letters of 8 px are not, when they stand in the page's own stylesheet. It has none of them.

Of what the new tests say they hold, two get through: St. Nicholas "of Bari", since his page names Bari too, which is no harm; and number 10 above.

## List 1: what is worse than today

1. **The round arrow does nothing** (fault 1).
2. **A script that fails or is late takes the words of five pieces with it,** on a computer (fault 2).
3. **The page sells later.** On a computer (1440 x 900) the two stores stand 5.7 windows from the top, where today they stand at 2.4, and the opening there offers "Open Purify" alone. On a phone the first screen has the store's button on both pages; the second one comes at 5.8 where today's comes at 3.8, and the readers' words at 7.0 where today's come at 2.8. If Edgar wants it nearer: one quiet line with both stores under "Open Purify" on a computer. That is a design, so it is his.
4. **The first way down is less smooth on a slow machine** (31 to 45 pictures a second where today's page has 59). A visitor would not mind.
5. **By its end the page is heavier:** 1.9 to 2.3 MB on a phone against 1.7, and 2.2 on a computer against 1.6. Only as it is reached; the first load is the same.
6. **German loses the most.** Today's page is whole in German. The new one has the Church's lines, the psalm and the verses in English until the priest has answered. In the 19 others most of today's page is English already.
7. **What Purify is, said plainly, is gone from it:** daily prayer and the calendar, the whole canon, the Greek word by word, the commentary, both calendars, no ads and no tracking. The About page and the questions still say all of it but the commentary.
8. **Two doors are gone for good:** Nahum 1, whose verse stood on the white band, and the Psalter. Everything else that today's page opens is still opened by the page, the bar or the foot.

## List 2: what a visitor sees change

1. The opening is the same picture and the same words. Its mist goes 1.6 times quicker on a computer and twice as quick on a phone, at Edgar's word of December 26.
2. The arrow stands under the opening alone. Today it rides along through the whole page, over the words, and leads back to the top.
3. The page scrolls freely. Today's snaps from panel to panel.
4. One hand all through: the app's sans, no boxes, no white band, no line icons.
5. New: "Where did the Church of the Apostles go?", with Christ, four Apostles, their Churches and the bishop each has today.
6. "Why Purify" and its four pillars give way to Learn, Sing, Read and Discover, each the real thing: three lines on the Church by turns, Psalm 135 to hear, John 1:1-5 with St. John Chrysostom on the verse one taps, and a wall of 20 saints.
7. "Take Purify with you" has one phone with St. Paul's page, in place of older screens of the app, and the stars stand very large.
8. What readers say: the same words, without boxes.
9. "Begin where you stand", "Paths to walk" and "What we are made of" are gone. Of their doors, the page itself keeps the Gospel of John, St. John Chrysostom and the saints.
10. It ends on "Come and see." with "Open Purify", and two new doors: to a parish, and to a first Liturgy.
11. On a phone it is eight and a half screens long, where today's is five. On a computer both are nine. 759 words where today's has 1043, 9 headings where today's has 21, and 27 new doors.

**The same on both, already so today:** the 404 from `/api/campaigns/open`, the security report on `eval`, a Georgian line of the site's menu 6 px too long at 400%, and the saint of the day whose icon is on the longer list, first on March 11, 2027.

## What I did not check, and why

- **A real phone, Safari, Firefox, a real finger, a trackpad and a real screen reader:** none can be had from here. What the page does in a browser that lacks what it asks for was tried in Chromium (above).
- **The names in the 20 languages, by a reader of each:** `names.md` says which forms were found nowhere.
- **An account, signed in or with Plus:** the page reads nothing of either, so I used none.
- **Types, lint, the whole suite and the build on the final tree:** the overseer's own.

## How to go on

- Make the tree of that day, and name its id: `node scripts/overseer/round.mjs docs/plans/v2.1/desktop/front-page/round.json --at ../front-page-round`, then `cp -al` the node_modules into it. There: `node scripts/gate/website.mjs build`, then `start --port 3100`.
- Faults 1 and 2 hold the page back. Fault 3 is one number and goes with them; fault 4 when it suits. With them, one test: every place the page's script looks for is there (`path-pray` would have failed it).
- Of what is proved, only what the mended patch touches needs a second look, and round 2's files under it have their own checkers. When the priest has answered: the lines he changes, their translations, and the languages that then hold them.
- A language is the cookie `purify_locale`. Wait for the page's `load`, never for a quiet network.
- My tools are in `checks/checker/` (each says in its first line how it is run; `OUT` names the folder for pictures): `audit` finds what is cut, laid over or outside; `walk` photographs the page step by step, and `sheet.py` lays the pictures on one sheet; `pics` and `barred.py` hold every picture against both lists; `alts` and `lang` say what a screen reader is told; `overpic` measures words over a picture; `via` comes from the Bible wearing a palette; `bare` looks without the script, `broken` and `headings` with one that fails or is late; `arrow` presses the arrow; `moves` presses keys, goes away and comes back; `slow` goes down on a slow processor, `weigh` loads on a slow phone, `bytes` weighs the whole way; `who` and `bar` try each device, every address, the search and the languages; `numbers` with `made-up-stores` takes the sources of the stars away; `piece` lays one piece in many languages side by side; `mutate` and `mutall` break what a list names (`broken-things`) and say which test noticed; `older` takes away what an older browser lacks; `foot` looks for what still waits in the window; `open` goes through "Open Purify"; `twoexports.py` lays two app exports side by side.
