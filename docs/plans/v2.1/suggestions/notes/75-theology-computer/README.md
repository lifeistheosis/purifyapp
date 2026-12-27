# 74 and 75. Theology on a computer, and Walking with Job

**His yes to both, as drawn: December 27, 2026, 12:34 UTC,** on his page ("Theology on a computer: like this?" Yes. "Walking with Job: like this?" Yes). They are built since 12:38 UTC by session_01VuYTwcTw3PoCfD78DxrmJj, into `docs/plans/v2.1/desktop/theology-job/`, for a round of the website after round 2.

**Drawn and checked** by session_01VuYTwawKktPZDxS1cuYpV7. No app code is on the branch. Theology is `held.patch`. Job and the door are `held-job.patch`, which lies on top of it, since Job wears the same frame.

![](before-after.jpg)

Today, and drawn. A computer, 1440 wide, each page from its top to its foot.

| | The page | Its address | Stands at |
|---|---|---|---|
| 1 | **Theology on a computer,** and with it the page frame the other old pages wear after it | `/theology` | Drawn |
| 2 | **Walking with Job,** on a phone and a computer | `/walkthroughs/job` | Drawn |
| 3 | **The door:** Walkthroughs opens Job while Job is alone | `/walkthroughs` | Drawn |

## What to ask him

| Title | `say` | `more` | `look` |
|---|---|---|---|
| Theology on a computer | The nine subjects fill the first screen as large icons, and nothing is cut. | Begin stands at the left, or Continue for whoever has begun. Below: the library with its search, the seven councils whole, and six Fathers by their faces. On a phone nothing changes, not one dot. I recommend yes. The risk: the page is the same for everyone on a computer, so a reader who prays every day no longer finds "Recently added" at its head there. The red New numbers still show him what came in. | `theology-before`, `theology-after` |
| Walking with Job | Job's icon, large. Then how far you are, and his story in ten parts. | One button says Begin, or Continue with the next chapter. Each part has its name and one line from the walk's own notes. What you have walked keeps its name and a check, the part you are in is open, and a tap opens any other. On a computer the icon and the button stay at the left while the story goes by. No road, no star, nothing drawn. And Walkthroughs opens this page itself, until there is a second book. I recommend yes. The risk: the 42 chapter names are no longer all on the page at once. You open a part to see its own. | `job-before`, `job-after`, `job-computer-before`, `job-computer-after` |

The pictures are in `ask/`, each a first screen: 780 by 1688 for a phone, 2000 by 1250 for a computer. "Before" is the same code without the change. **Two asks, one page each.** The door goes with Job: it is his own rule at work, "No list page for a single item".

## 1. Theology on a computer

![](theology-computer.jpg)

A reader who has begun: one subject walked, the second in hand. Further down: `theology-computer-2.jpg`.

**In one look:** the page's name, the way on, and the faith in nine icons, in the order of the Creed.

| | Today | Drawn |
|---|---|---|
| Subjects on the first screen | 3 of 9 | 9 of 9 |
| An icon, in points | 198 by 248, with bars at its sides | 259 by 345 |
| Councils seen whole without a scroll to the side | 5 of 7, 106 wide | 7 of 7, 259 wide |
| A Father's face | A circle, 73 | 166 by 208 |
| The page with its foot, in screens | 3.6 | 3.1 |

| What | Why | What it does for the reader |
|---|---|---|
| **A wall of ten places: the words in the first, the nine icons in the rest** | The icons are what he asked to be "more horizontal", and nine and one make two even rows | The whole faith by subject in one look, no scroll |
| **Each icon as tall as icons are, its name inside** | He found small pictures with words under them "too cramped in". A flat cut lost Pentecost and the Mother of God's face | You see who it is before you read |
| **Begin, white, in the first place;** for whoever has begun it says Continue, with the name of the next reading and "2 of 9" | One way on, where the eye lands first | One tap opens the reading it names. Today Continue opens the subject, and the reading is one tap more. The subject is still one tap away: its icon has the line round it |
| **A fine line round the subject in hand, a check on the walked ones** | The same signs as on a phone, without the light behind them | Where you are, at a glance |
| **"The Creed, line by line" stays at the head** | His yes of November 9 | Nothing he chose is lost |
| **"Go deeper" is four doors in words,** each with one line of the app's own | Today they are a grey box with "Treatise", "Dossier": labels that say nothing to a newcomer | You know what is behind a door before you open it. The page rests between two walls of pictures |
| **The search of the library is there for everyone** | A computer's top bar has none, and today only a practicing reader is shown one | A question finds its answer |
| **The seven councils whole, and Orthodox History as the last, twice as wide** | Today the strip is cut at the sixth. Seven, History and the words come out even | What was hidden behind a scroll to the side is in sight |
| **The mosaic of Hagia Sophia is History's door** | It is the one picture of History's own as wide as its place | One picture that says two thousand years |
| **Six Fathers: the six these studies quote most** | Today's eight are the first ones met, so St. Hilary and St. John Cassian stand there with one study each, and St. John Chrysostom, with ten, does not | The teachers you will really meet, large enough to know their faces |
| **One page for every reader** | A phone shows one thing at a time and chooses it by how at home the reader is. Here all of it is in sight at once | A newcomer and a priest both find their way |

**Three shapes, each its pictures' own:** an icon is tall, a council's gathering is square, a Father is his face.

**On a small computer, and in the app on a tablet on its side:** `theology-small.jpg`. In the app the bar says "Theology", so the page opens on "The faith, by subject". A tablet held upright keeps the phone's page.

**In Light and in Arabic:** `theology-light-arabic.jpg`.

### The frame, and who wears it next

`components/page/frame.css` and `components/page/FrameHeading.tsx`: one width, one edge, one type, one set of greys, five columns. The words stand in the first, what they are about in the other four, or a wall runs under both. Its numbers are Orthodox History's own (`../72-orthodox-history/`), so the two read as one work.

- **Apologetics:** its five parts are five rows, "That God is" at the left, and beside it its questions in words, each with its answer in one line. No boxes.
- **The heresies:** a row for each century, the century at the left, its errors beside it, four across. Words alone: none of them gets a face.
- **Topics:** the wall of Theology, each of the fifteen with a picture of its own. It waits for eight pictures, since seven serve all fifteen today.
- **About:** four short rows, the name of each at the left, its words beside it at a reading width, and three real screens of the app in one row of tall pictures.
- **The questions, and Terms and Privacy:** the list of parts stands in the first column and stays in sight, the words go by beside it. In Terms not one word changes.

None of these is drawn, and each needs his yes. The first two also need new lines for the clergy check, Topics its pictures, About his own words. What stays in sight while the rest goes by is made already: Job's page brought it (`.pf-stay`).

### Its words, and the clergy check

**No new word.** Every line is one the app has, in all 21 languages. **For a priest: nothing.** No text of the Church is new, the icons and their order are those of the page he knows, and no saint's name changes.

### Pictures and rights

No new picture. All are in the app with their rights recorded. The mosaic is `foundation-of-constantinople` (public domain, `docs/licensing/HISTORY_MEDIA.md`).

**For Posts:** the first screen may be shown anywhere. The lower half may not go into a post, an advert or a store: the Council of 325, St. John of Damascus and St. Justin are on the list of works held in Greece (`lib/marketing/heritagePictures.ts`).

### The risk

- **"Recently added" goes from the head on a computer.** It stands there today only for a reader who said they practice the faith. The red New numbers stay, at each of the four doors.
- **The page is written twice,** once for a phone and once for a computer, and only one is shown. It weighs more words, no more pictures: a phone asks for the same 28 files as before. A computer asks for four small portraits it does not show, 144 KB, from the phone's shelf.
- **An icon is cut a little** to three by four. Christ's loses the most, at His hand and the Gospel, and His face is whole. The whole icon stands on the subject's own page, one tap on.
- **Christ's file is 392 pixels wide,** so on a very sharp screen He is a little softer than the others. The same photograph exists twice as large on Commons (`Christ_Icon_Sinai_6th_century.jpg`), for the build.

### Checked

- **A phone and a tablet do not move:** the page with and without the change, 360, 390, 412, 768 and 1023 wide, new and begun: not one dot differs.
- **`checkMock` with pixels,** seven palettes: 1440, 1280 and 1024, new and begun; in Arabic at 1440; in Georgian at 1024, whose word for Theology is the longest of the 21; in the app on a tablet at 1180. All pass. The first run caught four faults, and they are mended.
- **Its by-eye list.** Built from the app's own pieces: its icons, its council pictures, its portraits, its search, its New numbers. The three icons drawn, the arrow, the check and the glass, are the app's own (`components/ui/icons`). Plus is named nowhere on the page. No sample word: every line is the app's.
- **By eye** at 1024 by 768, 1180 by 820, 1280 by 720 and 800, 1366 by 650, 1440 by 720 and 900, and 1920 by 1000; new, begun, with one of the longest titles among its readings, and with all nine walked; in Light, Arabic, Georgian, Russian and German. Nothing runs off its side. From 720 high, both rows of icons are whole on the first screen.
- **The keyboard** reaches every door in order and its ring is seen. The app's own check for readers who cannot see well (WCAG 2.1 AA) passes at 1440, 1024 and 390.
- **With both patches on the branch's newest** (`ee7d0241`): types and lint are clean, the whole test suite passes, none failing, and the website builds. On that built site the page is as drawn at 390, 1024 and 1440, with no error of its own, and a reader's download of it grows by 3 KB.
- **Not checked:** the apps' export, a real computer, a built app, a screen reader.

### For the build

1. `git apply --3way --index held.patch`. It lies on the branch's newest without a clash (`bba069a8`), with or without History's.
2. When Orthodox History is built too, its front can wear the same frame: `.hf`, `.hf-inner` and their two rules for Arabic and for Light say what `.pf` and `.pf-in` say, but for two spaces. Over the page, from 1024 to 1360 wide, History leaves 3rem and Theology 2rem; under it, 4rem and 5rem.
3. The tour finds its two stops here as it does on a phone: it takes the first one that is drawn (`lib/whatsNew/tourDom.ts`).
4. The same pictures and checks again: `look.mjs`, `check.mjs`, `axe.mjs` in this folder.

## 2. Walking with Job

![](job-before-after.jpg)

Today, and drawn: a reader who has walked five chapters, on a phone and on a computer. The whole pages: `job-whole.jpg`.

**In one look:** his icon, how far you are, one button, and the story in ten parts, open at the one you are in.

| | Today | Drawn |
|---|---|---|
| The icon on a phone, in points | 160 by 240, a third of it cut away | 347 by 347, whole |
| The icon on a computer | The same 160 by 240 | 530 by 530, whole |
| What the page lists | 42 chapters in one column | 10 parts, and the chapters of the one in hand |
| Parts of the story on a computer's first screen | 1 | 10 for a new reader |
| The page with its foot, in screens, on a phone | 5.2 | 4.1 |
| The same on a computer | 5.2 | 2.5 |

| What | Why | What it does for the reader |
|---|---|---|
| **His icon first, large, with nothing over it.** His name and the way on stand under it | The painter wrote his name on it. So Christ stands over History's line (note 72) | You meet the man before the chapters |
| **How far, in one bar of ten pieces,** each as long as its part has chapters | "5 of 42" is a number. The bar is the whole way, seen at once | Where you are, and how much is left, before you read a word |
| **One button:** Begin, or Continue with the next chapter by its number | The way on is said once | One tap, and you are where you stopped |
| **The story in ten parts, each a name and one line that says what happens** | The lines are the walk's own notes, which today are seen only inside the chapters | You can read the story of Job down the page in a minute, before you walk it |
| **Behind you, a name and a check. Where you are, open, the next chapter bold with how it begins. Ahead, a name and its line** | In October he refused the road, the stations and the star. So the walk is seen in the words themselves | The way behind grows short, and the way ahead is what you read |
| **A tap opens any part,** and what you tapped stays under your finger | Nothing is out of reach | You look ahead, or back, and return from a chapter to the same place |
| **What the book is stands over the story, in one sentence. How one walks it stands under it** | Today both stand first, six lines on a phone | The story begins on the first screen |
| **On a computer the icon and the button stay at the left,** and the story goes by in two columns | "Horizontal with its own optimized design" | The way on is always in sight, and a tap never moves a part to the other column |
| **"Your ledger" is the last part of the page** | Today it hides behind a switch | What you wrote is found without looking for it |
| **Gone:** the serif, the lines between the rows, the switch, the small icon in its shadow, the lamp beside the days | His rules, and each thing once | Quiet |

**A phone, in four states:** `job-phone.jpg`, a new reader, five chapters walked, thirty-seven, and all of them. **A computer, larger:** `job-computer.jpg`, and a new reader and one near the end in `job-computer-2.jpg`. **A tablet, a small computer, and the app on a tablet:** `job-small.jpg`. **In Light and in Arabic:** `job-light-arabic.jpg`.

### Its words, and the clergy check

**No new word.** The page's one paragraph is parted at its full stop, and its two sentences stand over and under the story. The ten lines are the titles of notes the walk already has, letter for letter:

| Part | Chapters | Its line, and the chapter it is taken from |
|---|---|---|
| The trial | 1 to 2 | God Himself says Job lost everything without cause, and still the trial goes on. (2) |
| Job's lament | 3 | The devil said Job would curse God. He curses his birthday instead. (3) |
| The first round | 4 to 14 | Eliphaz begins by praising Job, and turns the praise into a rebuke. (4) |
| The second round | 15 to 21 | Eliphaz now treats Job's honest lament as proof of his guilt. (15) |
| The third round | 22 to 27 | Out of arguments, Eliphaz invents crimes: stripping the naked, starving the hungry. (22) |
| Where wisdom is found | 28 | Chapter 28 changes key: a quiet hymn about miners who find every treasure but one. (28) |
| Job's last defense | 29 to 31 | Job remembers when God's lamp shone over his head and he walked by its light through darkness. (29) |
| Elius speaks | 32 to 37 | A new voice: young Elius, angry at Job for justifying himself, and at the friends for condemning him. (32) |
| The voice from the whirlwind | 38 to 41 | After thirty-five chapters of human words, the Lord Himself speaks, out of the whirlwind. (38) |
| Restoration | 42 | Job's last words hold the whole book: I had heard of You by the ear, but now my eye has seen You. (42) |

**For a priest: nothing new.** The notes are live today under the standing note of `docs/editorial-standards.md` (items 7 and 16). These ten come forward, so if he reads one thing of the walk, it is this table.

### The picture and its rights

No new picture. The Righteous Job, an icon from northern Russia, public domain (`docs/licensing/READ_COVERS.md`), and not on the list of works held in Greece, so this page may be shown anywhere. It is the picture the app has, whole. The photograph itself ends inside the last letters of his name, at its right edge.

No picture stands beside the ten parts: none whose rights are known was found, and none is made up.

### The risk

- **The 42 names are no longer all on the page,** and the browser's own search finds one only once its part is open. The Chapters sheet inside the walk still lists them all.
- **The bar is the one thing here that is not a word or an icon.** In October he refused "the line". That was a road joining stations. This joins nothing: it says how far.
- **The icon's true detail is 654 pixels,** so on a very sharp screen it is a little soft at this size. For the build: look on Commons for a larger one, `Icon of Job (North Russia, 17 c.).jpg`.
- **The parts are in English in every language,** as the whole walk is today, and the page says so.
- **Whoever opens the page by its address, or loads it again, sees the new reader's page for a moment** before their own place is read from the device. So it is today, but now the story under the button changes its shape with it. From inside the site and in the apps it comes right at once.

## 3. The door

![](door.jpg)

Today Walkthroughs opens a list of one. **Drawn: it opens Walking with Job itself, and the list comes back by itself with a second book.** No address changes and nothing is moved, so every link, every bookmark and the apps in readers' hands go on as they are. For a search engine the page's address is Job's own.

**Every place that leads there:**

| Where | Its line in the code |
|---|---|
| The top bar's Discover menu, on a computer | `components/nav/DiscoverDropdown.tsx:41` |
| The foot of every page, under The Bible | `components/layout/Footer.tsx:45` |
| Discover's tile, on a phone and on a computer | `components/mobile/DiscoverMobile.tsx:99` |
| Search, the row "Walkthroughs" | `lib/search/buildCorpus.ts:386` |
| Job's own way back, when nothing was behind: it led to the list, and now leads to Discover | `app/(app)/walkthroughs/[book]/page.tsx` |
| The map for search engines: it now names Job's page alone | `app/sitemap.ts:67` |

Straight to Job already, and unchanged: his row in Search, the first steps (`lib/onboarding/space.ts:236`), a saved note (`lib/bookmarks.ts:233`), and a chapter's own way back.

I walked each road that is a tap on a phone and on a computer: every one opens Walking with Job.

## Job and the door: checked, and for the build

### Checked

- **`checkMock` with pixels,** seven palettes, fourteen screens: a new reader at 360 and 1024; one who has begun at 390 and 1440; thirty-seven chapters walked at 412 and 768; all of them, at `/walkthroughs`, at 390 and 1440; in Arabic at 390 and 1440; in Georgian at 360 and 1024; in the app at 390 and on a tablet at 1180. All pass.
- **Its by-eye list.** Built from the app's own pieces: its bar, its icon file, its plate with the cross, its white button, its check and its two arrows (`components/ui/icons`). No road, no star, no drawing, no serif, no glow. Plus is named nowhere on the page. No sample word but a reader's own sentences in the ledger, which are made up.
- **By eye** at 360, 375 by 553, 390, 412, 768, 1024 by 768, 1133 by 744, 1180 by 820, 1280 by 720, 1366 by 768 and 1440 by 900; new, begun, near the end and walked in full; in Light, Arabic, Georgian and Russian. In all 21 languages the button keeps one line and nothing runs off its side, at 360 and at 1024. The name, how far and the button are whole on the first screen from 360 by 560 up.
- **A reader's hand:** a tap opens a part and the name tapped does not move; Enter opens and Space closes, with the ring in sight; into chapter 39 and back lands at the same place, the part still open; with less motion asked for, nothing moves. On a phone the bar says the page's name once the heading has gone.
- **The door:** every road in the table above, tapped on a phone and on a computer.
- **For readers who cannot see well** (WCAG 2.1 AA, the app's own check): passes at 390, 1024 and 1440.
- **Theology did not move** when the frame took up what Job needs: not one dot differs at 1440 and at 1024.
- **With both patches on the branch's newest** (`ee7d0241`): types and lint are clean, the whole test suite passes, none failing, and the website builds. The suite's first run caught one fault, two rows whose height the house's own test could not read, and it is mended.
- **On that built site** the page is the drawn one, on a phone and on a computer: not one dot differs. The reader's hand, every door and the search were walked there once more.
- **Not checked:** the apps' export and its own walk through the pages, a real phone, Safari, a screen reader, a native reader of each language.

### For the build

1. `git apply --3way --index held.patch`, then `held-job.patch`. Both lie on the branch's newest without a clash (`bba069a8`), and so do History's two over them. **Theology alone** is the first patch by itself. **Job alone** takes the frame out of it first: `git apply --3way --index --include='components/page/*' held.patch`.
2. **The export's own walk reads the old page** (`scripts/export-walk.mjs`, section 38). What follows: `/walkthroughs/` answers with `h1#walk-book-title`, and there is no row to tap; the icon with no signal is the plate with the cross and no name; that cross is not a drawing (`[data-cover="plate"]`); `[data-walk-done]` begins with "1 of 42 chapters walked" and may go on with the days; there is no switch, the ledger is `#walk-ledger` at the foot. The forty-two rows are all still there, hidden until their part is open.
3. The list that comes back with a second book is today's page. It wants a drawing of its own then, when there are two to show.
4. Pictures and checks again: `look.mjs`, `check.mjs` and `axe.mjs`, with `WALK` for how far a reader is. The reader's hand, every door and the 21 languages: `hand.mjs`, `door.mjs`, `langs.mjs`.

### Found on the way

- **Discover, for whoever builds it** (note 66): while Job is alone, its tile could wear his icon and carry it into the page.
- **Search** shows two rows for one page to whoever types "walk": Walkthroughs, and Walking with Job. Left as it is.
- **A chapter's own page on a computer** is a reading column 680 wide in the middle, its title still in the serif. It is not drawn here.

## His words

December 26, 22:48 UTC:

- "The theology on desktop could be more horizontal and with its own optimized design."
- "The walkthroughs also, it only shows walking with Job. Also, the walking with Job could be revamped. The walkthroughs could be revamped."

## What stands there today (`today-with-walkthroughs.jpg`, the live site that evening)

- **Theology on a computer** is the phone's page, one column 640 points wide in the middle of 1440. A card and one white button, nine icons three across, four rows, a strip of councils that is cut at its edge, a strip of Fathers cut the same way, and a picture strip to History.
- **Walkthroughs** is a list of one: a title, a paragraph, one row. The rule already says what to do: "No list page for a single item: its door opens the item, and the list returns with the second" (`.claude/rules/design.md`).
- **Walking with Job** is a small icon, a button, and forty-two plain rows, the same on a computer. Its parts: `lib/walkthroughs/job/`.

**Which book is walked next is his to say,** and it is content, a large work of its own: Job took 42 chapters of notes with a Father beside each.
