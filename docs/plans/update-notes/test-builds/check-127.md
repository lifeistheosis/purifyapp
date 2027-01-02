# The check of Android 127

**May Ven go on using Android 127, cut from `aea0204d4f19b50d54ae6739195453a63403444f`: yes.** Nothing in it should make him stop. The six new pages are each new at one look beside 126. Two faults matter most, finds 1 and 2. Both are old: 122 has them too. (January 2, 2027, 05:00 UTC.)

It was with him before its check began, at his word. What 127 did not touch was not walked again; that is in `check-126.md`. What is left goes on with 128.

Checker: the chat of `gate-123.md` and `check-126.md`. It built none of it and mends nothing. His phone's measure: 434 by 964 at 2.8125, by touch, with a thumb that rolls back 4 px as it lifts. The commit was cut here as the build is cut. What the app asks of the website was asked of the live website's own code (`74e1dd3ae`) on this machine, with made-up readers.

## Found, and sent

| | Where, and how to see it | What should happen | Since | Mended? |
|---|---|---|---|---|
| 1 | Discover, Theology, Doctrine, a treatise, Begin: the reading page opens as far down as the page before it stood, 445 to 784 px. Its title and first paragraphs are out of sight. Each of the 25 treatises whose Begin has to be scrolled to. The address says `#part-1`, the sections are named `study-part-1` (`components/theology/StudyContents.tsx:75`), and for a name that is not on the page Next leaves the scroll alone. One link of every other kind was pressed, and each opens where it should | It opens at the part's title | Old, on the live site too | Open |
| 2 | The bar over a chapter that is read aloud, on a phone 360 wide: when its second row breaks onto two lines, the speed and the timer fall out of the card, over the tab bar, and a tap there opens Prayers or You. 1 Thessalonians 3 at 360 by 780: in Greek, Filipino, Hungarian, Georgian, Polish and Russian at once; after one press on "1×" in English, German, Spanish, French, Portuguese and Serbian. At his width in Georgian alone. Cause: `app/globals.css`, `--reader-dock-card-h` is registered with `inherits: false`, and `ReaderDock.tsx` writes it on the card's parent | The card grows with its row | Old | Open |
| 3 | The Library's search is not left by the phone's Back: it stays, with its words (`components/reading/ReadingRoom.tsx:143`, `pushState` with Next's own state) | Back closes the search | Old | Open |
| 4 | The Community profile's editor is 401 px wide on every phone narrower than that: its right edge is cut | It fits | 127 | The editor is a new page in 128 |
| 5 | The Library, "See all" on a row: the list opens in its middle | At its top | Old | Open |
| 6 | To weigh, with his priest: Chants opens with "For the feast · The Paschal Canon · This is a day of Resurrection" from seven days before Pascha, so on Great Friday too (April 30, 2027). Its own file says "the Matins of Pascha, begun at midnight" (`lib/chants/select.ts`, `FEAST_AHEAD_DAYS`) | His word | Old, but 127 makes it the one chant of the page | Open |
| 7 | To weigh: the Forerunner's story ends with "Then today's Gospel" and opens Luke 18:31-34. The feast's own is John 1:29-34. The same on other feasts of a saint in January | His word | 127 | Open |
| 8 | The Florilegium: "From the Fathers: Open a doctrine, then Gather under a passage". The first doctrine, The Holy Trinity with seven passages of the Fathers, has no Gather; of the 25 treatises 13 have none on the page Begin opens | The line says where it is, or Gather stands there | 127 | Open |
| 9 | Words: "Thematic collections · Florilegia, the witnesses of the Fathers gathered on one theme" opens one single work. "Your collections are part of Purify Plus" stands beside "Your gatherings". Today says "Learn by heart", its Plus sheet "Remember the verse". "It was the day of The Most Holy Theotokos." | One name for one thing | Old, and 127 | Open |
| 10 | The head of "Fear and worry" in the Library cuts off the Angel's head over the Three Youths | The whole head | Old | Open |
| 11 | The story of the day: a card that was rolled leaves the next one rolled. On its last card at 360 by 640 with the largest letters the verse lies under its button, and nothing says that the card rolls | Each card from its top | Old | Open |
| 12 | Wrapped, "Your own": with an account and no network one stone stands alone for 7 to 9 seconds. At 360 by 640 with the largest letters the kept verse runs out of its frame | At once; whole | 127 | Open |
| 13 | At 360 by 640 with the largest letters: on Prayers "Evening" goes behind the middle icon; the Lord's Prayer has its name over Christ's face | Beside it | 127 | Open |
| 14 | A note in the Florilegium opens with the writing mark before its first letter. The sheet of "For the living" has the old pair of buttons, a round Save and a bare Cancel | After the last letter; one wide plate | 127; old | Open |

A picture of 2, before and after one press on "1×": `checks-127/pics/dock.jpg`.

**Seen mended, of my finds in 126:** every door of the 222 saints' pages that have them, at 434, 390 and 360, in Light and in Arabic too; the tabs of Your rule at their very top; the rows "In Orthodox history"; the reader's own year.

## What was looked at

| What | Word | Seen |
|---|---|---|
| New at one look | **yes** | Prayers, Chants, the Library, the picker, the profile, the Florilegium, beside 126: nobody would take one for the other |
| Every control on its whole height | **yes** | The new pages and their sheets in 19 states, in Dark, Light and Roses, at 434 and at 360 by 640, with the largest letters, in Arabic and with motion off: none dead anywhere on its height, none under 40 px |
| Every control pressed | **yes** | 357 presses on the new pages and their neighbours, 18 pages. What the tool doubted was pressed again by hand: no fault |
| No page wider than the phone | **yes**, but for 4 | 112 pages at 360 and 390 |
| Prayers | **yes**, but for 13 | Its icon at every hour, in Great Lent and at Pascha; the days of a rule of one's own; twenty rows, each to its own page; a name added to those one prays for |
| Chants | **yes**, but for 6 | Play, the words as they are sung, the full player, the languages; today, on Theophany, on Clean Monday, in Holy Week, at Pascha |
| The Library | **yes**, but for 3, 5 and 10 | The book where one stopped, the search, the answers to how one feels, every row |
| The picker | **yes** | Two taps to anywhere, the search, the versions; its two sides take turns from letters 1.3 on; Arabic; Back to the chapter it was opened from |
| The profile | **yes**, but for 4 | A member's page in Dark, Light, Roses and Arabic, to its end and back. The editor: words, private, banner, theme, frame, effect, the name's color, each saved, read in the database, and there after a fresh start |
| The Florilegium | **yes**, but for 8 and 14 | With Plus: a new gathering, a verse gathered from the Bible, a line from a Father, a gathering of ours kept. Without: what was kept is read, nothing can be added, and the way to Plus opens |
| His own 2026 | **yes**, but for 12 | Each number against a count in the database: the same. Dark, Light, Arabic, motion off, on its side, a year with one of everything, an empty year, no network, and then with it again. In from You, out by Close and by Back |
| The stories of the Prophet Malachi and the Forerunner | **yes**, but for 7 and 11 | Card by card by finger, back, share, each road out of them, closed and opened again where one was; 434, 360, on its side, Arabic, German, Light, motion off |
| Today from top to end | **yes** | January 3, 6 and 7, beside 126 |
| A verse learned by heart | **yes** | Three steps, "I know it" and "Not yet", each with its next day; without Plus the way to Plus |
| A chapter read aloud | **yes**, but for 2 | Card, pill, pause, speed, timer, next chapter, full player, Back |
| The first week's card | **yes** | With the largest letters in English, German and Russian, at 434 and 360 |
| What the live site does not have | **yes** | 109 pages opened and rolled to their end: the app asks it for no picture and no sound that it does not have |

## Not checked here

- The older pages by eye in Light, Roses and 2026 Christmas, beyond the new ones.
- The same commit cut without the test switch, by eye.
- 126's finds 11, 12 and 15 on 127.
- The widgets through a whole year; they are 126's.

**Not to be proved here:** a phone in the hand, a notification, a purchase, a real keyboard, an iPhone. The gate's own walk over this commit is read in `../../v2.1/build-127.md`. The tools of this check: `checks-127/`.
