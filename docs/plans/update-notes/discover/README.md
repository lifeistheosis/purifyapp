# Discover, Search and Find a parish

Notes N26, N30, N18, N28, N29, in that order. Built straight on the branch (`../all-in.md`). Each page has its reasons, what was measured, and at the end his note line by line.

## Discover (N26, N30)

![Android 123 beside the new page](discover.webp)

**What it is.** One great picture from the top of the screen, and under it a wall of windows, three across. The last door is the smallest. Ten of the twelve doors stand on the first screen of his phone, and the tops of the last two show over the tab bar. The page is 1,230 points high where it was 2,743.

| Choice | Why |
|---|---|
| A great picture and a wall of arches | A church's icon screen answers "where do I go" the same way: one great image, and rows of arches. Nobody else's app has this shape, and it is ours by right |
| Three across | The whole of Discover is found at once. Four wide pictures filled the screen, and eight doors stood under them |
| Each drawing is cut at its own subject: the lamp, the book, one window of the four | A third of a screen is small. A drawing only made smaller says nothing. His twelve drawings are the same files, with the light they were given |
| Size goes by the reader's own order | The first door is the great one and the last the smallest, whatever they are. Arrange sections decides both |
| Find a parish last and smallest (N30) | "it's less of a priority then the other buttons". It is a third of the width, and lower than the windows |
| A half circle over a card's own two corners | The window is ours, the corners are every card's |
| The great picture melts into the page, and the bar lies clear over it | No box at the top. In a light look the bar is solid, as it was |
| Only the great picture moves with the finger, slowly, and with a transform | Rows that moved with the scroll stuttered on his phone. With motion off nothing moves |
| A name is never broken where it fits whole, in any of the 21 languages, and the red number stands beside its last word | Find 10 of `../test-builds/check-126.md`. A word wider than its window parts at its own joint, with a hyphen (`lib/discover/parted.ts`) |
| The names alone for an Orthodox reader, a line under each for everyone else | His word of December 24. It holds from the first paint |

**In the code.** `components/discover/DoorWall.tsx` and `door-wall.css` beside it, `lib/discover/doorWall.ts` (which place a door has, and where its drawing is cut). A computer keeps its grid (`DoorTiles.tsx`). `loading.tsx` holds the wall's own shape.

**Each door carries its picture** under the key `place:<door>` (`carryKey`, `lib/art/art.ts`). A page whose head shows the same drawing takes it with `data-carry-into={carryKey("saints")}`, and the window grows into the head.

**Proved.** 22 looks with pixels, every word of them over its rule. 21 languages at 360 and 390 wide, each name and line whole. Arabic, the largest letters (two across then), strong contrast, motion off. 360 to 1,024 wide, and a phone on its side. Held, moved and arranged by a finger (63 checks). On a processor six times slower it opens as Android 123 does, and the scroll loses no frame.

### His notes, line by line

| Note | Line | |
|---|---|---|
| N26 | Testers find it too dark | Done: the drawings' light, his Yes of January 1, and now the bright middle of each stands in its window |
| N26 | "it's fits the purify aesthetic" | Kept: the same twelve drawings |
| N26 | Claude's idea: gold, a glow, dawn color | Not done, on purpose: no glow is his rule, and he kept the drawings |
| N26 | Four wide cards fill the screen, and what is under them needs a long scroll | Done |
| N26 | His word of December 27: "just looks too cramped in" | Done: 13 points between the windows, 21 at the sides, and nothing else on the page |
| N30 | Find a parish smaller than the others | Done: the smallest door, and the last |

## Search (N18)

![Android 123 beside the new Search](search.webp)

**What it is.** The magnifier opens it in one movement: the page's ground comes over the page, and the field comes out of the magnifier that was tapped and stays at the top. Under it is the library on eight windows, the words searched lately, and the day. What is typed is answered in one list, best first, and the first answer stands larger, in an arch, and says the thing itself. Closing is the same way back. Back from an answer's page gives the answers back.

### The old one, used as a thumb does, with the keys up

| Fault in Android 123 | Now |
|---|---|
| The field stood at the foot and rode the keys: six places on the way up, and again each time it was tapped or the keys were put away. The bar in the middle of an empty screen, which he sent, is that field standing where the room for the keys was | The field is at the top, where the magnifier is, and never moves. The keys come up over the foot of the screen and nothing is laid out again |
| While one word was typed, the first answer stood at five heights, and the windows shrank and changed their order by what was found | The first answer stands at one height. The parts keep their order, and only narrow |
| The Search key turned the screen over: the first answer went up by 155 points and the field down by 306 | The key puts the keys away, and nothing else |
| Typed before its lists had come, it said that nothing was found | It says nothing until it knows |
| Back from an answer found an empty search | The answers are there as they were left |
| A wrong first answer: "mary" did not give the Theotokos, "psalm" the Psalms, "lent" Great Lent, "gospel" the four Gospels, "peter" the Apostle | Each does (`lib/search/answer.ts`, `lib/search/standing.ts`) |
| Whole pages were not in it: the prayer rope, prostrations, the Creed, anxiety, grief, forgiveness, the councils, the heresies, apostolic succession, the terms, Plus, deleting an account | Every page of the app is found. A test reads the app's own list of pages and names any that is missing (`lib/search/__tests__/corpus.test.ts`) |
| In another language the small line under an answer was often English | It is the reader's language, but for a few kinds of line that are English in the lists themselves (councils, heresies, history, walkthroughs, akathists) |

**After the Overseer's look at the built app (January 2).** A thumb types no colon, and "rom 8 28" answered "Nothing found", while the picker of the books took it. What the picker knew now stands in the one parser of references (`asPrinted`, `lib/bible/books.ts`), so Search, the picker, the journal, the learner's field and the page of several verses read the same. A test asks both fields for every book in the 21 languages (`lib/search/__tests__/references.test.ts`), and found three more: "3 Царств 17" opened nothing, since Russian, Ukrainian, Bulgarian, Romanian, Greek and Georgian count four books of Kings; "псалом 50" opened no psalm, since the book is the "Псалтирь"; in Nepali, Micah was taken for the Maccabees. One psalm is "Psalm 23" and not "Psalms 23", and a saint's second line leaves out what the name says already.

### What people call things

The checker, of Android 130: "Search does not know what people call things. It stops nobody, but a newcomer meets it first." Of 105 everyday words, about half gave nothing or something else.

| What was typed | Android 130 | Now |
|---|---|---|
| our father, grace before meals, bedtime prayer, for the sick | A topic and a homily, or nothing | The prayer |
| easter, good friday, palm sunday, christmas, advent | A homily first, or nothing | Pascha, Holy Week, Nativity, the Nativity Fast |
| marriage, last rites, confirmation, mass | A heresy first, or nothing | Mysteries, Holy Unction, Chrismation, Divine Liturgy |
| hell, heaven, purgatory, protestant, the pope | Nothing, or a word that only looked like it | The study that speaks of it |
| the ten commandments, the prodigal son, the lord is my shepherd | Nothing | The place in our own Bible, by its verses there |
| my account, delete my account, log out, cancel subscription | Not found | Your account |
| what is purgatory, how do I fast, why do Orthodox pray to saints | Nothing | Read as a question: its little words are passed over |

- **The words stand in one list** (`lib/search/called.ts`), beside the row they open. Nobody reads them, and a row is given a word only where its page speaks of it. `lib/search/__tests__/called.test.ts` asks for 50 of them, and reads the verses of every place in our Bible.
- **A true word is never mended into another.** "Hell" was answered with "held", "wedding" with "reading", "gold" with "God". A slip is now a letter that sounds alike, lies beside, is doubled, dropped or swapped (`slip`, `lib/search/engine.ts`). Of 5,500 true words our lists do not hold, the old rule mended 53 in a hundred and the new one 16, half of them into another form of the same word. Of 95 common misspellings both find 93.
- **With motion off, the plates stood light grey for one frame** before their picture came. The look's own fill lies under them now, in every look.
- **Left.** Divorce and women priests are not in the library, and Search says so. The library's words in other languages ("исповедь", "акафист") still find nothing: its texts are English, and the words would be a list of their own.

### Why it looks as it does

| Choice | Why |
|---|---|
| The windows of Discover, smaller, four across in two rows | The reader knows them from Discover. They stand above the keys, whole |
| A window turns the search to its part, and the part never opens empty | Theology opens on what Theology holds. What is not in the part is looked for around it |
| The first answer larger, and it says the thing itself: a word's meaning, a study's own line | Often the answer is all that was wanted |
| Each answer wears its own picture: a saint's icon, an author's face, a page's drawing. A heresy wears none. Where every row would wear the same picture, none does | A picture is there to tell one row from the next |
| Pills only to narrow the list, in one order | His rule for pills |
| The rest lies under the answers, always drawn | What is typed covers it, what is cleared gives it back, and neither waits |

### How it moves

It is laid out as the finger comes down on the magnifier, under the page and unseen, so the tap has only to show it: 260 ms in, 240 ms back into the magnifier, opacity and one transform. In the apps the screen is drawn and its lists are made ready ahead, in the app's idle moments. With motion off it is there at once and gone at once.

On a phone six times slower than a desk, from the finger's lift, the middle of three:

| | Android 123 | Now |
|---|---|---|
| The screen stands still at the most | 183 ms | 67 ms |
| Frames lost while it comes | 10 of 55 | 3 of 28 |
| Long work | 352 ms in two | 62 ms in one |
| It is there after | 262 ms | 173 ms |

**In the code.** `components/search/CommandPalette.tsx` (the screen, and how it opens), `SearchRest.tsx` (at rest), `SearchFound.tsx` and `SearchRows.tsx` (answered), `search.css`; `lib/search/answer.ts` (which answer is first), `library.ts` (the lists), `open.ts` (the one way in: `openSearch(place, words, from)`).

**Proved.** 22 looks with pixels in three states (at rest, typed, inside Theology): no failure. Its motion frame by frame at 390 and 412 wide (`scripts/search-motion-walk.mjs`, 28 checks, and its self-test), from an answer's own page too, and with motion off. Sections 14, 27, 44, 45, 48 and 93 of the app's walk. 1,078 things looked for by their own names, each found. Arabic and the largest letters. The iPhone's engine, in Dark and in Light.

**Left for later.** A verse typed whole ("john 3:16") opens at its verse, and does not yet show its words in the list: the Bible's own text is not a file of its own in the apps.

### His note, line by line

| Line | |
|---|---|
| "the universal search system is buggy and unoptimized" | Done: the faults above |
| "it needs a clean smooth redesign" | Done |
| The bar in the middle of the screen with a large empty space under it | Done: the field does not move |
| Wanted: opens, closes and shows results smoothly | Done: measured on an older phone's speed too |
| Open: which other bugs Ven sees | Not asked. Each one found is in the first table |
| Test search on both phones before redesigning it | The Android app's own export, with a keyboard on the screen, and the iPhone's engine on a computer. No real phone has had it before the build |

## Come with me on Sunday (N28)

![The picture of Android 123, then the page of the one who invites, the friend's page, and after the friend's yes](come.webp)

**What it is.** Two pages in place of a picture. The reader fills in the day, the hour and the church, and sends a link. The friend opens a page: who asks, when, where, and one answer, "I'll come". Under it is what happens there and what to know before, and Purify. **In a test build alone**, until his priest has read its words (`come-words.md`).

| Choice | Why |
|---|---|
| The first screen is the question and one answer | Whoever opens it may never have been in an Orthodox church, and wonders one thing: shall I go |
| The church of Find a parish stands far off on its hill. At the yes it comes near, until its door stands open | The answer is a moment of its own. Both are his own drawings, and the lit door is the same point in both, so one walks into the other |
| What happens there is three windows with the hour beside each, in the order the friend meets them | It is not a service explained, it is a morning told. Most words are the guide's own, which his priest reads once |
| After the yes: tell the friend, and add it to the calendar | That is what keeps a promise. Nothing is sent by itself |
| The page of the one who invites is the friend's page with blanks | They see what they send. The days are the two Sundays ahead, by date: "next Sunday" is two days to two people |
| No hour is chosen for them the first time | A wrong hour brings a friend late |
| The church, the place and the name stay on the phone | The next invitation is one tap |
| Sent, the reader is asked to put the friend's name among the names they pray for | An invitation is more than a link |
| On the website alone, Purify itself at the foot, with the friend's own store | It is how a friend meets Purify, after their question is answered and never before |

**Nothing of it is kept by us.** All of it stands in the link after the #, which a browser sends to nobody. A walk of the built app reads every request and finds no word of it. The day after, the page is closed and shows none of what was written. A link that lost a part says so, by two letters that seal it.

**In the code.** `lib/parishes/come.ts` (the invitation, its link, and the two memories), `calendarFile.ts`, `comeSwitch.ts` (the one switch); `components/parishes/come/` (`ComePage.tsx` the friend's, `InviteMaker.tsx` the reader's, `come.css`); `/come` and `/parishes/invite`.

**Proved.** On the built app: section 94 of its walk, both phones and the day after, 20 checks. 22 looks with pixels, every word of both pages over its rule. Arabic, the largest letters, 360 wide, a phone on its side, strong contrast. The website at a phone's and a computer's width. The walk to the door loses no frame on a processor six times slower, and with motion off it stands at the door at once. The card's picture grows into the page's head and back, the title and the bar over it. The iPhone's engine, in Dark and in Light. Where it is no test build, both addresses answer 404 and the card opens the picture sheet of today.

**Not proved.** The calendar and the share sheet on a real iPhone.

### The day it opens for everyone

1. His priest's yes to `come-words.md`, and Ven's to the page.
2. `come.*` into the 21 languages, and `lib/i18n/waiting/come` away.
3. `COME_OPEN` in `lib/parishes/comeSwitch.ts`; `come.testLink` and `SENT_TO` away.
4. The picture sheet (`InvitePicture`, `lib/parishes/invite.ts`) to the Vault.
5. `scripts/reader-errors-walk.mjs`, which taps the old button, and the entry of section 85.
6. The website first: a link sent from an app opens there.

### His note, line by line

| Line | |
|---|---|
| "all it doesn't is makes a image. I don't like that" | Done: two pages, no image |
| "could be actualized way better than just a photo" | Done |
| "actualized in a way that can benefit purify more" | Done: the friend meets Purify, and each invitation is one tap for the next |
| His Yes of January 1: a first name at most, nothing kept by us, closed the day after | Kept |
| Its words wait for his priest | Written out in one list, `come-words.md`. A test build alone shows them |

## Find a parish (N29)

![Android 123, then the page as it opens, a tap on Western Europe on its way and done, and the page in Light](parish.webp)

**What it is.** The page opens on lands, not on a list. The reader's own stands large, with its name; the three others stand small beneath it; and under them is the card with the directories of the land that is large. A tap on a small land brings it near. Over the lands stand two slim doors: Your first Liturgy, and Come with me on Sunday. **Every row is the row of before:** the same bodies, the same words, the same order in each region (`lib/parishes/finders.ts` is not touched).

| Choice | Why |
|---|---|
| A land, drawn from above with its mountains | It is known in one look, by anyone, and it says what the list is for before a word is read |
| The reader's own land is large, and first | Most readers need one of the four lists. It is told from the phone's clock, and no location is asked |
| All four stand on the first screen | Nothing is hidden: the other three are one tap away, where before they were up to three screens down |
| A tap trades the two lands in one movement. The great one goes back behind it, and only the rows on the card change | The page answers as a map would: what you touch comes near. The card never blinks |
| The sea is the page's own ground, and the land its ink | So there is no box and no picture's edge, and it is at home in every look |
| No border, no name of a place, no mark | A map that says whose land is whose takes a side between the Churches. This one says only: here |
| The rows are equal, in one card | None of them stands higher than another |
| The two doors are slim, with a picture each, at the top | The guide was under two lines of text, and the invitation under that |
| From letters a third larger, or where a language's longest word has no room, the small lands stand one under the other, each name beside its land | A name is never broken or cut, in any of the 21 languages |
| On a computer the lands stand on one side and the card on the other | Both are seen at once |

**The maps are ours.** `scripts/maps/build_parish_lands.py` draws them from Natural Earth, which is in the public domain: the coast as a line (42 KB in all four), the mountains as one grey picture a land (131 KB in all four) which the look gives its color.

**In the code.** `components/parishes/lands/` (`ParishLands.tsx`, `lands.css`), `components/parishes/ParishFinderList.tsx`, `lib/parishes/landPlaces.ts`, `lib/parishes/landShapes.generated.ts`, `public/art/lands/`.

**Proved.** On the built app: the page's own probe (`scripts/gate/parish-door.mjs`), which comes to it from five time zones, opens it from outside, taps each land, follows the guide's door and comes back; and sections 60, 85 and 94 of the walk. 22 looks with pixels, every word over its rule. Every name in 21 languages, from 320 to 434 wide and with letters up to twice as large: none broken, cut or touching another. A tap loses no frame on a processor six times slower, the two bars stand still while it is answered, and the page opens in about the time the old list took. With motion off nothing moves. A tablet and a computer.

**Two faults the iPhone's engine showed, and both are mended.** An iPhone on iOS 15 reads no AVIF, and would have drawn a broken-picture mark over each land: the mountains are WebP. And it mixes no colors, which left the lands black: they have plain ones. `lib/parishes/__tests__/lands.test.ts` holds both.

**Not proved.** A real iPhone.

### His note, line by line

| Line | |
|---|---|
| "we could implement some type of design here" | Done: the lands |
| "rather than just a long list of text" | Done: one land's directories at a time, under the land itself |
| Its rows stay as the app shows them today | Kept: the same bodies, words and order. `lib/parishes/finders.ts` was not touched |
