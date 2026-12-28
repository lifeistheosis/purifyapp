# The front page, checked by someone who built none of it

**May it go live: yes, for my part, the tree `bcf41d033c5f31a2ec01fb4c1030316a234b642e`.** Two words are still wanted, and neither is mine: his priest's on the lines about the Church, and Edgar's own "put it live".

Second look closed at 11:24 UTC on December 27, 2026. My first word, at 08:30 UTC on the tree `71f1c296f949`, was no, for two faults. Both are mended, with the two small ones, in the patch as committed in `1838512ff` (its file is the blob `e55c39784818`). The yes holds for a later tree too, as long as that file is the same and what round 2 takes in does not touch the page's own files. **So it holds for the round as made again at 11:28 UTC, `f5a619e41d56b974584dd7eb7f43fe8459d5f5c2`:** eleven files differ, and none of them is this page's.

## The ten points

| | Point | My word |
|---|---|---|
| 1 | Every word and every fact | **Yes.** The one wrong number, in Greek, is right now. What his priest may want to weigh stands below |
| 2 | Every picture, by its file | **Yes.** None that stands on the page is on either list of works held in Greece or Italy |
| 3 | With my own eyes | **Yes.** Measured and looked at by eye at every width asked, beside today's page, at 200% and on every palette |
| 4 | How it moves | **Yes.** The arrow leads, and no piece is ever without its words, whether the script is there, late or never comes |
| 5 | What is lost against today | **Yes,** with List 1. Nothing is worse for a search engine, the first load is as fast and as heavy as today's, and what is counted today is still counted |
| 6 | Who meets it | **Yes.** Each phone has its own store, a computer both; every address answers; "Open Purify" leads through the first steps to today's prayers |
| 7 | The numbers it shows | **Yes.** Fifteen tries with a source missing, old, zero or wrong: no zero, nothing made up, and the date is always the older one |
| 8 | 21 languages | **Yes,** measured: nothing cut in any of them at 320, 390 and 1440. The Church's lines are marked as English and stand right among Arabic |
| 9 | Its tests | **Yes.** I broke 54 things and 52 were noticed. The two that were not do no harm, and are named below |
| 10 | The apps in readers' hands | **Yes.** The website still serves both store builds, the patch touches no route, and it adds 259 KB to an app of 220 MB |

## The four faults, and how each stands now

| What I found at 08:30 | Now | See it: `node checks/checker/...` |
|---|---|---|
| **1. The round arrow under the opening did nothing,** on a tablet, a computer and a phone on its side. It looked for a piece that is gone | It brings the first piece right under the bar: by the mouse at ten sizes from 768 to 2560 wide, by Enter at three. From 1180 x 820 up the whole piece is in the window, its last line too | `arrow.mjs`, `lands.mjs` |
| **2. On a computer five of six pieces had no words** when the script failed or was late, the stores and the stars among them | With all 46 script files refused every heading of the page is seen, at 1440 and 390. On a slow line nobody waits for the words any more: 4.5 seconds before, none now | `headings.mjs`, `broken.mjs`, `wait.mjs` |
| **3. Greek named John 1:39** for words that her Bible has at 1:40 | 1:40, and a test holds it | the page with `purify_locale=el`, at its end |
| **4. Some English was not marked as English** in the other languages: the wall's names, St. John Chrysostom's name and homily, the words for three pictures | All are marked. The opening's own picture is not, as on today's page | `lang.mjs` |

**What the mend might have broken, and did not:**

- **As a late script takes over,** at 1024 x 600, 1280 x 720 and 1440 x 900 in all 21 languages (each at one of the six pieces, by turns): no picture moves, the scroll does not move, no words lie over others. The words one is reading move once, by 73 px at most (`takes.mjs`).
- **Coming Back to the middle of the page** (1440 x 900, four pieces): the right words stand there from the first picture on, and settle within a tenth of a second (`back.mjs`).
- **A tablet turned in the hand, a window made small, large, low and high again,** eight ways at each of the six pieces: always the right words, all of them seen (`turned.mjs`).
- **Less motion on a computer:** the words change at once, within 52 ms (`calm.mjs`). The phone in "Take Purify with you" still rises with the scroll: his own word of September 27, and so on today's page.
- Keys, Tab and back, End and up again, a reload at seven places, away and back by five doors: as before. By Tab every stop among the words is seen within half a second.
- **Nothing new is cut or laid over:** 21 languages at 320, 390, 1024 x 600 and 1440, and as it moves at six computer windows in English, Arabic and German. Looked at by eye in English, Arabic and Greek, and with every script refused (`six.mjs`).
- No error of the page's own in 21 languages, on a phone and on a computer (`errs.mjs`). The weight is the same. So is the smoothness: 43 pictures a second with the new rules and with the old, four times each by turns, on a processor four times slower.
- The search engine's walk, the stores, "Open Purify" and the gate for the apps in readers' hands: all pass again.

**Small, for its builder when it suits, no reason to wait:**

1. On a computer the browser's own search (Ctrl and F) finds a word of a piece that is not showing, goes to the first piece and shows nothing. On a phone, and on today's page, it shows it. A link to a passage, as a search engine gives it, lands right (`find.mjs`).
2. After End, or a reload just past the last piece, the first 60 px of the way up show another piece's last line at the top of the window (`past.mjs`).
3. No test would notice if St. John Chrysostom's own words lost their English mark (`PathRead.tsx`, the `blockquote`).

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

- **Without `scripting`** (Safari before 17, Chrome before 120): since the mend the page no longer asks for it, so these browsers get what every other gets.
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

## Its tests

**54 things were broken on purpose, one at a time or in one copy of the site, and 52 were noticed.**

- The 24 of my first look: 23. St. Nicholas "of Bari" gets through, since his page names Bari too.
- The 15 that nothing held then, or that the mend brought: all. **Four of them are held in a browser alone** (`tests/smoke/front-page.spec.ts`): the words change with the thing beside them, what waits comes in, a keyboard finds it there, and less motion. I built a copy of the site with all four broken: six of its fifteen tests failed, each for its own reason, and on the good site all fifteen passed twice. `npm run test:unit` does not run them.
- 15 more that its builder had not seen: 14. The one that got through is number 3 above.

What Edgar never wants to see was tried too, in my first look: a stripe, small letters, gold, a fixed colour and an em dash are caught on this page as anywhere. A white glow, a serif title and letters of 8 px are not, when they stand in the page's own stylesheet. It has none of them.

## List 1: what is worse than today

1. **The page sells later.** On a computer (1440 x 900) the two stores stand 5.7 windows from the top, where today they stand at 2.4, and the opening there offers "Open Purify" alone. On a phone the first screen has the store's button on both pages; the second one comes at 5.8 where today's comes at 3.8, and the readers' words at 7.0 where today's come at 2.8. One quiet line with both stores under "Open Purify" was tried since, and cannot be read on the mist (`README.md`), so it stays as Edgar approved it.
2. **The first way down is less smooth on a slow machine** (31 to 45 pictures a second where today's page has 59). A visitor would not mind.
3. **By its end the page is heavier:** 1.9 to 2.3 MB on a phone against 1.7, and 2.2 on a computer against 1.6. Only as it is reached; the first load is the same.
4. **German loses the most.** Today's page is whole in German. The new one has the Church's lines, the psalm and the verses in English until the priest has answered. In the 19 others most of today's page is English already.
5. **What Purify is, said plainly, is gone from it:** daily prayer and the calendar, the whole canon, the Greek word by word, the commentary, both calendars, no ads and no tracking. The About page and the questions still say all of it but the commentary.
6. **Two doors are gone for good:** Nahum 1, whose verse stood on the white band, and the Psalter. Everything else that today's page opens is still opened by the page, the bar or the foot.
7. **On a computer the browser's own search does not show what it finds** in a piece that is not showing.

## List 2: what a visitor sees change

1. The opening is the same picture and the same words. Its mist goes 1.6 times quicker on a computer and twice as quick on a phone, at Edgar's word of December 26.
2. The arrow stands under the opening alone, and leads to the first piece. Today it rides along through the whole page, over the words, and leads back to the top.
3. The page scrolls freely. Today's snaps from panel to panel.
4. One hand all through: the app's sans, no boxes, no white band, no line icons.
5. New: "Where did the Church of the Apostles go?", with Christ, four Apostles, their Churches and the bishop each has today.
6. "Why Purify" and its four pillars give way to Learn, Sing, Read and Discover, each the real thing: three lines on the Church by turns, Psalm 135 to hear, John 1:1-5 with St. John Chrysostom on the verse one taps, and a wall of 20 saints.
7. "Take Purify with you" has one phone with St. Paul's page, in place of older screens of the app, and the stars stand very large.
8. What readers say: the same words, without boxes.
9. "Begin where you stand", "Paths to walk" and "What we are made of" are gone. Of their doors, the page itself keeps the Gospel of John, St. John Chrysostom and the saints.
10. It ends on "Come and see." with "Open Purify", and two new doors: to a parish, and to a first Liturgy.
11. On a phone it is eight and a half screens long, where today's is five. On a computer both are nine. 759 words where today's has 1043, 9 headings where today's has 21, and 27 new doors.

**The same on both, already so today:** the 404 from `/api/campaigns/open`, the security report on `eval`, a Georgian line in the site's foot, 6 to 14 px too long on a window 320 wide, and the saint of the day whose icon is on the longer list, first on March 11, 2027.

## What I did not check, and why

- **A real phone, Safari, Firefox, a real finger, a trackpad and a real screen reader:** none can be had from here. What the page does in a browser that lacks what it asks for was tried in Chromium (above).
- **The names in the 20 languages, by a reader of each:** `names.md` says which forms were found nowhere.
- **An account, signed in or with Plus:** the page reads nothing of either, so I used none.
- **Types, lint, the whole suite and the build on the final tree:** the overseer's own.

## How to go on

- Make the tree of that day, and name its id: `node scripts/overseer/round.mjs docs/plans/v2.1/desktop/front-page/round.json --at ../front-page-round`, then `cp -al` the node_modules into it. There: `node scripts/gate/website.mjs build`, then `start --port 3100`.
- **When the priest has answered:** the lines he changes, their translations, and the languages that then hold them, at 320, 390, 1024 x 600 and 1440 (`audit`, `lang`), and `takes` again, since longer words are what could move a thing.
- **On the day it goes up:** if the patch is still the blob named at the top, only what round 2 changed under it needs a look. `front-page.spec.ts` wants a browser: with this machine's own, a settings file that names `/opt/pw-browsers/chromium`.
- A language is the cookie `purify_locale`. Wait for the page's `load`, never for a quiet network.
- My tools are in `checks/checker/` (each says in its first line how it is run; `OUT` names the folder for pictures): `audit` finds what is cut, laid over or outside; `walk` photographs the page step by step, and `sheet.py` lays the pictures on one sheet; `pics` and `barred.py` hold every picture against both lists; `alts` and `lang` say what a screen reader is told; `overpic` measures words over a picture; `via` comes from the Bible wearing a palette; `bare` looks without the script, `broken` and `headings` with one that fails or is late; `arrow` presses the arrow; `moves` presses keys, goes away and comes back; `slow` goes down on a slow processor, `weigh` loads on a slow phone, `bytes` weighs the whole way; `who` and `bar` try each device, every address, the search and the languages; `numbers` with `made-up-stores` takes the sources of the stars away; `piece` lays one piece in many languages side by side; `mutate` and `mutall` break what a list names (`broken-things`) and say which test noticed; `older` takes away what an older browser lacks; `foot` looks for what still waits in the window; `open` goes through "Open Purify"; `twoexports.py` lays two app exports side by side. From the second look: `lands`, `takes`, `back`, `turned`, `calm`, `six`, `errs`, `find`, `past`, each named above beside what it showed.

## Third look, over what is live

**May it go live: yes, for my part, the tree `a81de78fed5f5e7e355a7145e6e1d97d8ec71573`** (`round-live.json`: `main` at `a7f94b281` and this page). Another fresh checker, December 28, 2026, on the website built and served from that tree, beside the live site on the same night. The page itself had its yes above; this look is at the page over today's website.

| | Point | My word |
|---|---|---|
| 1 | The tree is `main` and this page, nothing else | **Yes.** `on-live.patch` holds the same 112 files as `front-page.patch` (`e55c39784818`), and every line added or taken out is the same; only places of lines differ. `count.patch` is one number in a test, with its comment. Nothing under `public/` is changed or taken away; no route, no `supabase/`, no price, no legal text, no setting |
| 2 | By eye, top to foot | **Yes.** English at 1665 x 923, 1440 x 900, 1280 x 720, 820 x 1180, 390 x 844 and 360 x 740; Arabic, German and Greek at 390 and 1440. Nothing cut, laid over, missing or stuck. The console holds the known 404 of `/api/campaigns/open` and nothing else |
| 3 | What is pressed, by mouse and by touch | **Yes.** The round arrow, Next through all three lines and back, all five verses, a saint, the arrows of the readers' words |
| 4 | Links and stores | **Yes.** 66 addresses of our own, all 200. An iPhone gets the App Store first, an Android phone Google Play, a computer and a tablet both |
| 5 | The words about the Church | **Yes,** word for word `PATH_ASK`, `PATH_CHURCH` and `PATH_DISCOVER`, on the page and in what the server sends. All nine readers' words are in the stores' own list; none is made up |
| 6 | The rest of the website | **Yes.** /today, /theology, /history and /about are the same as live to the pixel at 1440 and 390, and so is /saints but for one small icon, the same file at another size. /shop and /pricing: below. The app's pop-up is the same to the pixel on an iPhone, and on Android but for the number of reviews |
| 7 | For a search engine | **Yes.** Title, description, canonical, pictures for sharing and the structured data are those of the live page; one h1. `search-engine-walk.mjs` passes |

**Small, and no reason to hold it:**

- From 1024 wide up, the thin line over the footer stops where the door's picture begins. It is so in `desk.jpg` too, the picture he said yes to. `path.css`, `.path-door::after { inset: -1px }`, lies one pixel over it.
- In Greek at 1440, the word for Constantinople under St. Andrew stands 8 px past its column, whole, and far from the window's edge.
- The patch changes one heading off this page: `start.liturgy.arrive.watch.title`, on the first-Liturgy page, in German and Spanish. It was in the file that had its yes.

**Not checked, and why:**

- On /shop the free shipping line and the set's price, on /pricing the block with the sign-in button: this machine has neither the service key nor the web-billing key, so they read otherwise here. The patch touches none of their code (in the shop, one comment), and the rest of both pages is the same.
- The stores' numbers as the live server prints them. Without the service key the page falls back on the file's own numbers and their date.
- A real phone, a real finger, Safari and Firefox.

**After the push, one look each:** `/` on a computer and on a phone, with the stores' numbers and their date; /shop; /pricing; and the canonical of `/`. A build that is not told its address names the onrender one; told `NEXT_PUBLIC_SITE_URL=https://purifyapp.net`, as the live server is, it names the right one.
