# The last look before builds 122 and 43

**May builds 122 (Android) and 43 (the iPhone) be cut? No word yet.** Parts 1 to 4 are walked, on `21e825246` (the gate's first run) and on `dd81ebcf0`; `ba5b8fc83`, which mends the last of what they found, is being looked at now. Nothing I know of holds the builds. The word will be about the one commit the Overseer names. (December 28, being written.)

Checker: a fresh chat that built none of it and mends nothing. His phone's measure: 434 by 964 at 2.8125, a status bar of 46, a gesture bar of 24, by touch. The thumb here rolls back 0, 4 and 8 px before it lifts, keeps its own time (it does not wait for a slow page), and when it is held it trembles by a third of a pixel, as a hand does.

## Found, and sent

| | Where, and how to see it | What should happen | Holds the builds? | Mended, and seen |
|---|---|---|---|---|
| 1 | The patron saint's sheet: Account, Edit profile, the saint's row (`components/profile/PatronChooser.tsx`, a long list). Pulled slowly by its handle it goes in jerks. One move restyles 2,540 elements: 30 ms here, 97 on a processor four times slower, so ten moves a second reach the screen (build 121: 7,486 and 332 ms). On that slower processor a flick of 60 px comes back. The cause, proved on a copy of the export: `app/globals.css:3785`, `html[style*="overflow: hidden"] :is(.mist-hero-mist, .front-turns) > span`, a rule of the website's front page that ends in a bare `span`, so a style written on any element restyles every span under it. The same rule is what is left in the other sheets (the chapters' 245 elements a move, the commentary's 191, Plus's 184, the settings' 147) | It keeps to the thumb as the bell's does. With that one selector out and nothing else: 8 elements, 7 ms on the slower processor, and the flick leaves | it did | `2d59c71e2`. Seen: 2 elements a move, no task over 50 ms four times slower, a flick leaves with every roll at both speeds |
| 2 | Every slider that stands in a sheet: History's centuries (tap an era's name), the zoom of one's photo, the text size of a picture to share, the ambience's volume. Drawn sideways by a thumb that sinks 8 px on the way, as thumbs do, the sheet takes the finger after 6 px (`lib/ui/useDraggableSheet.ts`): the slider stops and the sheet moves. Drawn to the 14th century it said the 8th, closed the sheet and took the reader there (16 px of drift: the 5th). Zoom drawn to 3.25 stopped at 2.56, text size drawn to 3 stopped at 2; the volume follows, and its sheet wobbles up to 9 px. So in 2.0 too | A finger that lands on a slider is the slider's. One line, tried on a copy of the export, mends all four at 0, 8, 16 and -12 px | it did | `59ce47c56`. Seen: the centuries, zoom, volume, text size and both sounds' sliders follow at every drift, and the sheet stands still |
| 3 | A saint's web: the card, once tall, does not come down by the little bar at its top, only by the row with his name (`components/saints/web/WebCard.tsx`). So in 2.0 too | The little bar pulls it, as the name does | no | `59ce47c56`. Seen: the card comes down by its little bar |
| 4 | A verse of a book told as a story (John, Genesis: paragraphs by default since 2.1) held, or tapped twice, between two of its lines: nothing. Each verse's `<p>` is `display: inline` there (`app/globals.css`, about line 14032), so it is only as tall as its letters, and 7 of every 31 px of a line belong to nobody. Of 11 places down a line, 3 px apart, 9 answer. So on 121; in 2.0 only for a reader who had chosen paragraphs | Every place on a verse answers. `padding-block: .21em` beside that `display: inline`, tried on a copy of the export: 11 of 11 answer to a hold and to two taps, and no pixel moves, on Dark and on Light, with highlights and a note | no | `c2b14ec52`. Seen: every third pixel of a line answers, in ten mixes of the reader's settings; in fourteen settings no letter stands elsewhere than in 121 |
| 5 | The two bars that step away as one reads: a slow drag by a thumb that rolls back 4 px sends the page back 5 to 10 px, a roll of 8 px 12 to 27 px, and `BACK_AFTER_PX` (`lib/ui/scrollAway.ts`) is 10, so both bars rise again though the reader reads on (a roll of 8: every time; of 4: 2 of 5 drags on John 1, 5 of 5 on the morning prayers). In 2.0 the Bible alone, since 2.1 every long page, and the bar is taller now | They come back when a reader draws down on purpose. About 32 would hold every roll measured; a finger drawn down 40 px still brings them | no | `c2b14ec52`. Seen: with rolls of 0, 4 and 8 the bars came back after none of five drags, on three pages, and still come by a finger drawn down |
| 6 | A council's canons: on to Canon I, then the phone's Back: the page stood at its top, not where the reader had been (the gate's two tap walks; `components/saints/useWorkPlace.ts`). On the website a Father's work did it too. New since 121 by a tap on the next one's name; by the pill's arrow a council's document did it in 121 already | Back stands where they were | it did | sent 08:55 UTC, `cddc29c23`. Seen: by the pull and by the arrow, in the canons, On the Holy Spirit and On the Mortality, but for the step of 12; the gate's tap walk there, English and Arabic, 0 failed |
| 7 | With motion reduced the bottom bar still glided away and back, for 320 ms (the gate's motion walk). New since 121 | It goes and comes at once | no | sent 08:55 UTC, `cddc29c23`. Seen: no move of it is left in that walk |
| 8 | The smallest iPhone (375 by 667), Today in the evening: the readings stood 8 px nearer the bar than in 121, and their first line was cut by it | As in 121 | no | sent 08:55 UTC, `cddc29c23`. Seen: on six iPhones, morning and evening, everything goes up by the 8 px the bar grew |
| 9 | On a look that has a picture at its foot (13 of the 22; 2026 Christmas is the one of them that is free, and worn by whoever chose it) that picture is drawn over three things pinned to a page's foot: **a chant's player** (`.chant-dock`, layer 20: on 2026 Christmas, Athos and Mosaic it cannot be seen, on the other ten Play fades into the picture); **the plans on `/pricing/`** (layer 10: on 2026 Christmas the holly covers "Free for 7 days, then ... a year. Renews automatically until you cancel" and "Restore purchases, Terms, Privacy"); **the shop's message field** (`.shop-composer`, layer 30: not seen at all). By the code alone, the seller's order bar on the website too (layer 30). The picture is on layer 35. Each still answers a tap, so no walk said it. So in 121, and in a phone's browser on the live website; the player's layers are the same in 2.0 | Each stands whole over the picture, as the shop's buying bar does (36) | **yes, by my word**: a player without Play, and a subscription's terms that cannot be read beside the button | `ba5b8fc83`. Seen: the player on all 22 looks, the plans and the message field on every look with a picture and on Dark and Light, for a reader and a member: nothing of a picture lies over them (`checks/underfoot.mjs`, `checks/underfoot-plus.mjs`), and each looked at. The plans' page wears no look's picture any more |
| 10 | A council's document: the next canon's name stood under the words, then came an empty screen, then the source, and only there the pull that opens it. So in 2.0 | The name, its line and the pull stand on one screen | no | `ba5b8fc83`. Seen: all 32 documents, 57 ends, on his phone; the first end of each on an iPhone of 390, the smallest iPhone and an Android phone of 360 by 800 (`checks/councilpull.mjs`). The empty screen is gone everywhere |
| 11 | A chant with no network: "Plays with a connection" lay on the upper edge of the player's panel. So in 121 | The words stand inside it | no | `ba5b8fc83`. Seen: in 21 languages at 320, 360 and 434 wide, in five on tablets and wide screens, with a network and without (`checks/dockwords.mjs`, `checks/dockwide.mjs`): one row or two, 8 px or more inside the panel, the line on both sides of the words. While it plays, is drawn, is stopped, and when a recording does not come ("Try again" after three tries, five seconds): whole on each (`checks/playing.mjs`, `checks/refused.mjs`) |
| 12 | A long text's first part: on by the pill's arrow, then the phone's Back. The page stands lower than the reader left it, by a fixed step: 270 px in On the Mortality, 156 in the canons of Ancyra; in half the tries at this machine's speed, in nearly all four times slower. The cause, proved: Android's browser moves the page to hold its place ("scroll anchoring") as the first part comes back with its picture and title above. In 121 a Father's work did the same, and a council's document stood at its very top, so this is better than it was | Back stands where they were | no | sent 12:31 UTC; it waits for after 2.1 (the Overseer, 12:32 UTC). With `html { overflow-anchor: none }` laid over the page 18 of 20 are exact, the other two within 99 px (`checks/backmid.mjs`); on `[data-work-reader]` alone it cures a Father's work, not a council's |

## 1. Every place that follows a finger

Walked on `6137f6109`, whole; what the five mends touch, again on `21e825246`.

| What | How | Seen | Good? |
|---|---|---|---|
| 40 kinds of sheet, by touch, the website's own three among them (its word about the app, the shop's as one leaves, the admin's menu) | `checks/pull.mjs`, `checks/webpull.mjs`, `checks/webexit.mjs`: followed frame by frame (90 px down and up), caught on its way, drawn past its top, a small slow pull, its list scrolled, pulled from inside, a flick of 60 px with a roll of 0, 4 and 8, one move four times slower | each keeps within 0.3 px of the finger, is caught at the very place it is drawn, stands on its own ground when it is lifted, and leaves with every roll | yes, but the patron's (1) and what stands on a slider (2) |
| The same on the looks: the bell on all 22, the commentary, the reading settings, the page to write, Plus and a verse's note on Light, 2026 Christmas and the others with a scene of their own | `checks/lookstrip.mjs`, queue9.sh | drawn past its top, the strip under each is the sheet's own color to the point; each follows within 0.1 px | yes |
| The ends of pages: a Father's work, a council, a chapter; Arabic, less motion, four times slower; the last part of each; the shortest psalm | `checks/ends.mjs`, seventeen ways each, and the builder's own thirteen ways again | the next section opens by a pull with every roll, by a tap on its name, never by a swipe that only runs out at the end; after the last part nothing moves | yes |
| A verse, a paragraph, a prayer held; words chosen in a work and drawn wider by their two ends | `checks/holds.mjs`, `checks/words.mjs`, `checks/between.mjs`, `checks/downbible.mjs` | a trembling thumb, a roll of 4, a drift of 5 all hold; a short hold and a scroll choose nothing; so in a Bible kept on the phone | yes, but between a verse's lines (4) |
| Discover's sections and one's own prayers, moved | `checks/order.mjs` | under the finger within 0.1 px, the order kept with every roll, 1 ms a move four times slower | yes; one's own list does not scroll at the screen's edge (can wait) |
| A saint's web | `checks/web.mjs`, `checks/webcard.mjs` | saints and the web keep to the finger; a tap that moves 4 px opens the right card | yes, but the card's little bar (3) |
| The councils' map and its wheel | `checks/atlas.mjs` | the map goes as far as the finger, two fingers let go one after the other do not throw it, the wheel is stopped by a finger | yes |
| The prayer rope | `checks/beads.mjs` | one knot a tap at 0, 4 and 8 px, ten quick ones are ten, a finger drawn over it counts nothing | yes |
| The calendar's month; rows that are swept away (Saved, the journal, the bell) | `checks/month.mjs`, `checks/swipe.mjs` | slow pulls go where they should; a quick push of 60 to 90 px springs back where the thumb rolls (the code of 2.0, unchanged) | yes, one thing under "Can wait" |
| Rows that go sideways: chants, saints, theology, an event's and a piece's pictures, a study's passages, the reading modes, more like this, the doors of a search | `checks/rails.mjs`, `checks/snap.mjs`, `checks/searchrows.mjs` | each keeps to the finger, rests on a card's edge, is stopped by a finger, and lets the page scroll under a finger drawn up on it | yes |
| The sliders outside a sheet (the letters' size, listening) | `checks/slide.mjs` | follow and stay where they are left | yes |
| The bars that step away and come back | `checks/away.mjs`, `checks/roll-bars.mjs` | they go and come as they should by a still finger; a rolling thumb brings them back | small (5) |
| Undo after a row is swept away; a saint's short card thrown down; the prayer's pill beside "Pray with chant?" | `checks/small.mjs` | Undo stands over the last row for its five seconds and answers; the card tucks away with every roll and comes back by a tap; the pill comes alone | yes |

## 2. Every changed line since `6e0d915f7`

| What | How | Seen | Good? |
|---|---|---|---|
| The code and the tests of `6137f6109` | read, 25 files outside the docs | no test was loosened | yes |
| What came after it, to `21e825246`: the bar at 80 and 65, its five icons, the sharper pictures, the mends of 1 to 5 | read, every file outside the docs and the pictures | no test was loosened: section 25 of the walk measures the new icons as the built app draws them, the pictures got a test of their own that holds their widths, each mend has one | yes |
| `b24c187de`: 2026 Christmas and Roses go up with the bar | read | no test was loosened. Two of the gate's looks take "a quarter drawn" from the fade's own half way now, not from 72 percent of the height: as strict, and true for a bar of any height | yes |
| `cddc29c23`: the mends of 6, 7 and 8 | read; its five changed test files laid on the code before it | no test was loosened; two are stricter, for they weigh what a rule names by an attribute too. On the old code five fail, one for each mend and two that stand with them; on the new 52 of 52 pass | yes |
| `ba5b8fc83`: the mends of 9, 10 and 11 | read, every line; its four changed test files laid on the code before it | no test was loosened: one count went from four to five, for a new rule, and two texts follow the new code. The new tests hold each mend and refuse the next low bar that forgets its layer. On the old code ten fail; on the new 77 of 77 pass | yes |
| 58 pictures have a new name, and the old files are gone. Does anything still ask for an old one? | every line of code and data searched; what a phone keeps (Saved, downloads, the player, the journal, the widget), what the live website answers an app, and the emails already sent, each read; `node scripts/apps-compat.mjs` | nothing asks for an old name. A page of the journal with an old cover opens with it. The home screen's saint shows without his picture until the app is opened once (so written in the widget). A saint's old address is sent on to the new file by the website (`app/(app)/saints/icons/[file]/route.ts`), so a letter already sent keeps its picture. The apps now in the stores lose nothing (streamed files missing 0, changed 0; addresses without a route 0) | yes |
| Each of the three notes has a test that fails on the old code | the 12 changed test files laid on build 121's code, then on the new | old code: 39 fail, 131 pass (note 78: 5, note 79: 4, note 80: 26, and what stands with them). New code: 170 of 170 | yes |

## 3. The bar, its icons, the pictures

On `21e825246`, and on `dd81ebcf0` where a mend touched it. The iPhone's bar is drawn here on a copy of its export where the iPhone's own rule holds (`checks/iphonebar.sh`).

| What | How | Seen | Good? |
|---|---|---|---|
| Its words in 21 languages at 320, 360, 393 and 434 wide; Android's letters at 1 and 1.3, the iPhone's at 1 and 1.5 | `checks/bar.mjs` | every word whole, none over another; the smallest is Greek at 320, 10 px, and the nearest two stand 5 to 6 px apart | yes |
| Its height: Android 80 over feet of 0, 24, 34 and 48, the iPhone and the iPad 65; tablets upright and on their side, a phone on its side, larger letters | `checks/barsizes.mjs`, looked at | 80.0 and 65.0 everywhere, icons 26, words 13; the last line of the morning prayers 42 to 43 px over it | yes |
| On all 22 looks, both apps | `checks/barlooks.mjs`, looked at, top and end | the ground whole, the page under it changes it by nothing; words at rest 4.9 to 1 and more, open 6.6 to 1 and more | yes |
| 2026 Christmas and Roses, whose foot went up with it | `checks/twolooks.mjs`, both apps beside 121: Prayers, its end, the bar away, a verse held, sign in, You | the holly and the roses stand on the bar as they did, and on the screen's foot where there is no bar | yes |
| What stands over it, thirty things: the player small and drawn in, the chant's own bar, buying, the cart, Write, Undo, the short word, the save strip, a chapter's bar, a verse held, the councils' map, the saint's card, an open keyboard | `checks/barover.mjs`, both apps beside 121 | each stands as far over the bar as in 121, none on it | yes |
| Every kind of page at its end; the bar away and back | `checks/barends.mjs`, `checks/endlook.mjs`, `checks/fling.mjs` | nothing behind it, no strip where it stood, back at its new height. Under quick swipes it stays away, where 121's kept coming back | yes |
| Today's first screen: fourteen phones, morning and evening, feet of 24 and 48, his own size | `checks/firstscreen.mjs`, both apps beside 121 | the readings as far from the bar as in 121, the picture's lower edge and the words over it as they were, all gone up together by 23 px (the iPhone 8) | yes |
| The five icons: 22 looks, Arabic, the move at a tap, the dot | `checks/baricons.mjs`, close up | no closed icon has a brighter spot where its lines cross; each open tab shows its open icon; in Arabic the row turns round and the cross is point for point the English one, its left end the higher; the move is 0.86 to 1 in 167 ms and stands still with motion reduced; the dot stands beside the cross, not on it | yes |
| The 47 sharper pictures, on his phone's own pixels, on a tablet, in Arabic; on Dark, on Light and on 2026 Christmas | `checks/newpics.mjs`, each beside 121's | the same picture in the same place and the same tone. Forty-five are drawn at 1.22 of their own size or less (121: up to 1.95). Two are still stretched, since their sources are small: Holy Week's Christ 1.63 (was 3.11), the Nativity Fast's Theotokos 2.68 (was 4.34) | yes |
| Does a page ask for a file whose name changed? | every line of code and data searched; the gate's looks at every page | nothing asks for an old name | yes |
| The tour from January 1, its three stops: his phone (on Dark, Light, 2026 Christmas and Roses), a narrow one with a foot of 48, the iPhone, a tablet upright; its words in 21 languages, Android's letters at 1 and 1.3 | `tour5.mjs` and `tourbar.mjs` of `gate-2-1-last/checks/`, looked at | its own bar takes the bottom bar's place at the same height, and gives it back at What's new; 63 of 63 words fit, on both apps | yes |

## 4. The gate, first run: 84 walks on `21e825246` (run 52252430006)

Every log read to its end, and held against the two whole runs before it. The job's green tick says nothing: a walk that says no ends green on GitHub too.

| Part | Seen | Good? |
|---|---|---|
| Units in four parts, and the screens' own tests | all pass (some 19,900 and 991) | yes |
| Taps, English and Arabic, 16 walks | 5,970 controls, 2 failed: the way back in the canons (6) | mended |
| Looks: dark and light, English and Arabic, 32 walks | nothing failed | yes |
| Pictures and motion, words, his notes, the gift, the herald, the rope, right to left | the old lines, all known since the runs before 121, and the new ones below | yes |

**The new lines, each judged:**

| Line | What it is |
|---|---|
| Canon I, then Back, stands at the top (two tap walks) | the app's: 6, mended |
| The bar moves with motion reduced | the app's: 7, mended |
| The page jumps 270 px in one frame at the canons with motion reduced | meant: with motion reduced a page is turned at once |
| `/heresies/` a flash; `/florilegium/`, `/plans/acts/`, `/pricing/`, `/terms/`, `/theology/doctrine/` a cut | the busy machine's: walked again alone, 129 controls, none failed |
| The Plus look asks for five depth maps of six | the busy machine's: again alone, six asked, every check passed |
| `/community/moderate/`, `/shop/category/all/`: a flash with motion reduced | the walk's own: with no network the waiting rows stand for a frame or two |
| `/prayers/bows/`: a flash with motion reduced | the busy machine's: clean alone |
| Prayers to You with a sound or a track loaded, motion reduced: 60 by 30 px at the left edge, for one frame, in both walks at the same place | **not seen again** in some 80 tries here, at five speeds and with the machine made busy (`checks/loaded-flash.patch`). At that place one page's picture gives way to the other's. If the last run says it again, it is the app's, and small: one frame, with motion reduced only |

## 5. The release candidate's own line

On my own two exports of `dd81ebcf0`, then of `ba5b8fc83`; what the named commit changes is walked again.

| What | How | Seen | Good? |
|---|---|---|---|
| Both exports held against 121's, every page | `checks/pagesame.py`, and `pages2.py` of `gate-2-1-last/checks/` | 2,622 pages and 4,250 data files in each app. All are the same word for word but for the pictures' new names; Discover and What's new differ by the small blurred picture that stands there first | yes |
| With no network at all: the 141 screens of part 6 again | `checks/eyes.mjs` with `OFFLINE=1`, `checks/same.py`; the other 32 looked at | 109 are the same as with one. The shop, Community, the campaigns and one's own profile say in words that they cannot be reached; pictures that come from the network show their blurred first or their stand-in. A member stays a member when the app is opened cold with no signal | yes; three small things under "Can wait" |
| Orders, Sessions, Community with no network, signed in and out, for twenty seconds | `checks/off2.mjs`, both builds | no waiting box is left: each says what it cannot do. The same as in 121 | yes |
| In Arabic and in German, 15 screens each; on Light and on 2026 Christmas, 18 each, laid over 121's | looked at one by one | nothing cut, nothing over anything it should not, in Arabic the row turned round and the cross not. **On 2026 Christmas the chant's player is not there (9)** | but for 9 |
| What is pinned to a page's foot: a chant's player on every look; 117 pages of every kind on 2026 Christmas, at their top and further down, for a new reader and a member | `checks/underfoot.mjs`, `checks/pinned.mjs`, `checks/webfoot.mjs` | three things lie under the look's own picture (9); a chapter's bar, the held prayer's question, Write, the saint's card and the shop's buying bar stand over it | but for 9 |
| Every page of both apps opened once, 2,620 in each | `checks/every122.mjs` | none that does not come, no error, no empty page but those that wait for a sign-in or for the reader's own data, no waiting box left, nothing wider than the screen. Eight pages of the Bible counted some words more in one app: opened alone they say the same in both | yes |
| What a page asks for and does not get; addresses the export does not hold | `ask404.mjs` and `miss.mjs` of `gate-2-1-last/checks/` | the shop's pictures only, which my shell refuses; both apps alike. Against 121 five more addresses are not in the app: the website's own pictures of the app, left out on purpose | yes |
| How quick a tap is, on a processor four times slower: a reading on Today, a tile of Discover, a book of the Bible; then the bar's five | `tap3.mjs` of `gate-2-1-last/checks/`, `checks/bartap2.mjs`, two rounds of five, both builds | the next page stands after 0.62 to 0.66, 0.39 to 0.47 and 0.63 to 0.68 s (121: 1.3, 0.45 to 0.53, 0.85 to 0.88), and cannot answer for 0.27 to 0.29, 0.06 and 0.4 s (121: 1.7, 0.1, 1.55). The bar's: 0.33 to 0.56 s (121: 0.54 to 0.88). Why 121 was slower, proved on copies of it: four style rules that asked after a style written on an element. All four are gone | yes, about twice as quick |
| The first steps, a new reader's first minute | `checks/stepfeet.mjs`, `checks/first.mjs` | in 21 languages on eleven phones every button stands 17 px or more over the phone's own bar. With Android's letters at 1.3: whole on his phone, and on the smallest the same as in 121 to the pixel | yes |
| The app opened cold, morning and evening, at one and at four times slower | `checks/coldstart.mjs`, both builds | the bar comes with the page after 0.5 to 0.7 s (1.9 to 2.4 s slowed), at its own place, and does not move; as soon as in 121 | yes |

## 6. My own eyes

141 screens at his phone's measure, looked at one by one: one page of every kind the app has but the seller's and the workers' own rooms, signed in, signed out and with Plus, morning and evening, and pages in the middle of something (a verse held, a search typed, a sheet open, a prayer begun, a page's end). Then the same 141 on build 121, laid under them (`checks/eyes.mjs`, `checks/same.py`).

| Seen | Good? |
|---|---|
| Some three in four (104 of 141) are the same picture as in 121, point for point, down to where the bar begins. Settings with its old icons is among them | yes |
| The others differ by what was meant: what stands over the bar, and the last lines, 23 px higher (a prayer's first line 11, for it stands in the middle of the room left); the sharper pictures; and John and Genesis by less than half a point, where a verse now answers between its lines (4) | yes |
| Nothing is cut, nothing stands over anything it should not, no picture is missing but the shop's, which come from the network | yes |
| The same tab is lit as in 121 at each of 109 addresses | yes |

## Can wait

- A row swept away (Saved, the journal, the bell) and the calendar's month: a quick push of 60 to 90 px goes when the thumb lifts still, and springs back when it rolls 4 px. The code is 2.0's.
- One's own prayers: a prayer held at the screen's edge does not bring the list along, so a long list is moved in two goes. The code is 2.0's.
- In a Father's work a word held between two lines opens nothing (5 or 6 of every 31 px). The code is 2.0's.
- A row of pictures that settles on one at a time (an event's, a piece's, a study's passages): a push of 80 to 160 px by a rolling thumb settles back where it was, one of 240 goes on. It is the browser's own settling, the same in 2.0.
- One's own profile: pulled down 98 px past its top, the gold light over the name ends in a straight line.
- The question box over a profile is not held by a finger that rests on its words while it springs home. By the handle it is.
- The Plus sheet: the part that stands at its foot ("Join Plus") ends in a straight edge 24 points over the screen's own foot, and a darker strip lies under it, behind the phone's gesture bar. The list in the streak's sheet ends the same way. So in 121. Their ground should run to the foot.
- A council's document on a small Android phone (360 by 800 with three buttons) and on the smallest iPhone: at the very end the next canon's name has just left the screen by its top; it was read a moment before, and nothing is empty (10). On larger phones it stands.
- The plans' page, where the store does not answer ("isn't available to purchase right now"), on a light look: the dark page ends in the middle of the screen and the light ground stands under it. By the code so in 121.
- On the smallest Android phones with Android's letters at 1.3 (360 by 720, three buttons) a line or two of the first steps lie under the phone's own bar as they open. So in 121, to the pixel.
- Back to a middle part of a long text (from part 4 to 3) opens it at its top, by its address. The first part and the one just left stand where they were. So in 2.0.
- "Your rule" opens from a tile without a picture, so no picture travels there; seven other kinds of page have it.
- The Forest look's two cones end in a straight cut edge at the screen's side. So in 121.
- A swipe begun on "Pray with chant?" moves the pill, not the page. So in 121.
- The ambience's sheet: the slider of a sound that is not playing is hidden, yet a screen reader still finds it. So in 2.0.
- On 2026 Christmas the holly stands over the row of the day's saint on Today's first screen at his size. So in 121.
- On the light looks the card "The Jesus Prayer" (Prayers) has the first line of its name over a row of knots, dark on dark grey. So in 121.
- On his phone the question "Pray with chant?" now stands right under the row "Pray with: Chant, Ambience" (0.4 px between them, 23.4 in 121). It comes once a day for fifteen seconds; on most smaller phones it lay over that row in 121 already.
- With no network: Orders says "TypeError: Failed to fetch" where it should say it in words; Notifications says "Nothing optional is being sent to you", which it cannot know. So in 121.
- You, on a light look: under the two small badges below the name lies a grey patch with straight edges. So in 121.
- No tab is lit on Fasting, Plus, Gift, the Catechism, The Fathers on and Who said it; Campaigns ("not open yet") has no way back at its top; the ambience "The sea" shows a monastery on its cliff and no sea; "Council of Sardica (343)" has 343 once more under it. So in 121.
- What's new in Arabic says over its text that it is in English, and it is Arabic; its date stays "January 1, 2027". German says "Sie" in the bar and on Prayers, "du" on Today, Plus and What's new. So in 121.
- Words spelled two ways in the app's English: "Centre", "favourite this verse", "honours him", "in its own colours" beside "color", "favorite" and "center" everywhere else.

## Not checked

- Before and after (`BeforeAfter`): no page in this repository has such a pair of pictures, so there was nothing to touch. Read in the code, it moves its line for a finger that only scrolls past; so in 2.0.
- Everything here is Chromium with real touch events, not a phone. The iPhone's own engine is looked at in the gate's walks (part 4), not by this thumb.
