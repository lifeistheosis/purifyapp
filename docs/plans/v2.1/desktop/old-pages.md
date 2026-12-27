# The pages nobody has redone yet

His word, December 26, 2026, 22:48 UTC: "can you look through the other pages that we haven't done yet for like that we can make better? Like the terms". Looked at the same evening on purifyapp.net, on a computer (1440 wide) and a phone (390), signed out, by a helper of the Overseer. The Overseer looked again at the first five, and at the fault marked "seen twice".

**What they share:** one old look, a serif title, grey italics, and a phone's column in the middle of a computer's screen. So the first step is **one new page frame, made once**: title in the app's sans, a picture where it helps, two columns on a computer, a list of parts that stays in sight. It mends most of the rows below with little work each. It is drawn with Theology on a computer (`../suggestions/notes/75-theology-computer/`), which has the same old look.

**State: a list. Nothing here is drawn or has his yes.**

## In this order

| # | Page | Weak today | Better | Size and risk |
|---|---|---|---|---|
| 1 | The Bible's front, `/bible` | No picture on a computer, 78 small boxes with white dots nobody explains, the day's readings missing on a computer. On a phone the New Testament starts almost four screens down | Today's readings first, a switch for Old and New, the books in plain rows, one of his pictures | Medium; the apps share it |
| 2 | About, `/about` | A wall of words, no picture, no sight of the app. It says "It is not an app" and "not a company", over a foot that names the company | What Purify is in one line, who makes it, three real screens, four short parts | Medium; low, but the words are his |
| 3 | A piece in the shop, `/shop/jewelry/icxc-bracelet`, on a computer | Price and Buy come after about four screens of pictures. Nothing says what IC XC NIKA means | The story stays. Price and Buy stand beside its first picture, with two lines on the meaning | Small; low |
| 4 | Making an account, `/signup`, `/signin` | A bare form. Google and Apple stand last, below a phone's first screen | Google and Apple first, his picture, what an account keeps. The consent is not touched | Medium; medium |
| 5 | Apologetics and the heresies | The real questions ("Did Jesus really rise from the dead?") are small italics under stiff titles. None of the 31 heresies says what was taught | The question as the title, its answer in one line, two columns | Medium; new lines go to the clergy check |
| 6 | Topics, `/topics` | Four pictures serve 12 of 15 topics. One topic is 21 phone screens long | A picture each, and each Father folded to a few lines | Medium; low |
| 7 | Find a parish, `/parishes` | 25 names in one column, North America first for everyone. The Greek Archdiocese of America is not there: its site turned our check away, so its address waits for someone to open it by hand (`lib/parishes/finders.ts`) | The reader's own country first, "Your first Liturgy" as the big door | Small; low. Each name is his word |
| 8 | Questions and help, `/faq`, `/support` | 35 questions with no groups and no search. "Write to us" leads back to the questions | Groups, a search, one button to the help form | Small; low |
| 9 | The dictionary, and long works such as On the Incarnation | One endless page each, 29 and 85 computer screens, with no way to jump | Letters A to Z, or the chapters, that stay in sight | Small; low |
| 10 | Terms and Privacy | Walls of serif, 18 and 27 phone screens. Their contents lists are good | The same words in sans, in parts that fold | Small; low. Not one word changes without his yes |
| 11 | Saved and the Florilegium | Two pages for one thing. Saved is empty, and its only door is Plus | One page, with examples and free doors | Medium; it touches Plus |
| 12 | Settings | Labels of 10 to 11.5 points. Six of seven reading colours look the same black | Larger labels, each colour shown on a line of Scripture | Small; low |

After them, small: the page for an address that does not exist (no bar, no search), `/plans` (says "Purify Plus" eight times), `/journal`, and the first card on `/saints` (says "Mother of God" four times).

**Two drawings of December 15 belong here too,** and never had his answer: Today's first card (`../fifty-13/`), which goes with note 21, and the computer's month in the calendar, with the names out of the small squares (`../fifty-39/`). Both are drawn anew: they carry the glow he has refused since.

**Good as they are:** What's New, Credits, Start, the calendar, the councils, the chants, the prayers, the prayer rope, the saints, a chapter of the Bible, Community, search. The shop's front, the Reading Room and Pray Together have drawings with his yes.

## Faults found on the way

Each section mends its own, with its next work.

| Section | What |
|---|---|
| Saint Additions | **On the Incarnation, chapter 5** opens with St. Athanasius's own words set as the editor's summary, small and grey (seen twice). It is the only one: 180 chapter headings in six works were read. The edition has no summary there; the file's paragraph opens with "§5.", which the rule in `lib/saints/divisions.ts` takes for one. Readers' marks are kept by the paragraph's number, so it is not split in two |
| Saint Additions | The chart of centuries shows one saint in the first, under "Apostles 24": only saints with a full year are counted |
| Saint Additions | St. Ignatius is the "second bishop of Antioch" in his Life and the "third" over his letter to the Romans. Both can be said, with St. Peter counted or not; the two pages should say one |
| Updates | `/calendar` on a computer: "Wonderwork-er" breaks, eleven names are cut in the squares, and on the 27th St. Stephen's own is gone |
| Updates | `/calendar` in Georgian and Nepali (found by Saint Additions on December 27, live today): the server writes the month and the weekdays in the reader's language, then Chrome, which has no date words for the two, turns them into English (`lib/i18n/deviceDates.ts`). The app can carry its own twelve months and seven weekdays for them, taken from Node's own data and never from memory. In Russian, Ukrainian and Bulgarian the two differ by an unseen space, so the page is drawn twice. Goes with the calendar's month |
| Updates | `/about`: a space before a comma, "practice , most often". `/privacy`: "lat/long ," and "tag(the" (spacing alone, and still his yes). `/support/contact`: Send touches the foot's line |
| Updates | **The last of the light** (his "no glow"). It still stands behind the marks of Topics, the heresies, Apologetics and the Florilegium, on Today's verse, Remember the verse, the speaker's band, the evening card's bead, the red flame in the rope's window, Follow, the name day card and the favorite verse on an open profile, and the Plus button in the top bar. The profile of round 1 is flat already. One pass over all of them, with one picture for him, after December 29 |
| Updates | Every page: a phone loads the six small pictures of the sounds sheet, 98 KB, though nobody has opened it (`lib/ambience/warmPhotos.ts`; counted on five live pages, December 27). In the apps they are inside and cost nothing. On the website they can wait until something plays or a sound button is on the screen |
| Theology | `/councils`: the line on the seven councils is cut on a phone, and two of our own working words show, "EO position" and "See /about" |
| Theology | `/topics/prayer`: the card of the Didache has no quotation, and says its name twice |
| Theology | `/prayers` on a phone: "examination of th…" is cut |
| Commentaries | `/bible` on a computer: the box of sources touches the line above it. `/bible/john/1`: "Sermon 67" three times in a row |

**Not looked at:** anything behind sign-in, light mode, the apps, and the plans on `/pricing`, which do not load from these machines.
