# A reader's own pages: the Florilegium, the journal, the page of Purify Plus, the users' Vault

Notes N12, N13, N72 and N86, built straight on the branch by [`all-in.md`](../all-in.md), on the one design's pieces. On the screen the users' Vault is "Your Vault"; "the Vault" alone is his name for unused work.

| Note | Stands |
|---|---|
| N12, the Florilegium | Built, January 2 |
| N13, the journal | Built, January 2 |
| N72, the page of Purify Plus | Built, January 2 |
| N86, the users' Vault | Built, January 2 |

`checks/samples.mjs` is the made-up reader's own pages (four gatherings, word for word from our library, and some months of a journal), so each page can be photographed as it stands after some months.

## The keyboard under these pages

His word of build 97: "and it's a jump and a flash for the typing bug". It was still so on the sheets with a field, and no check had seen it: since build 98 the Android app moves the page in every frame of the keys' slide, and the sheet's rule was written when they came in one step. "Begin a new gathering" stood still and then went up 225 points in one frame; a note on a line stopped half way, its Save under the keys; in between, the field went up under the sheet's head and came back.

**Now** a sheet that will stand whole above the keys goes up with them, a step with each of theirs, and a tall one (For the living) keeps its edge, as it did. It is asked once, at the first step. One rule for every sheet with a field, an email's and a password's too: `lib/ui/sheetKeyboard.ts`, with its test, which says that in no step does a sheet move further than the keys did.

`checks/keyboard.mjs` films every frame of eight of them on the app's export: one movement, never back, the field in its place in its sheet, and the field with its button whole above the keys.

## N12, the Florilegium

His words: "better florigelium design and system. and design system".

**What it is now.** The first page opens on the reader's own lines, one card each, beside the face of who said it, in the form Today's last card has. Under them each gathering is a cover made of the faces who speak in it, upright and side by side, as the saints stand in an iconostasis. Then the whole passages to keep, and where a line is gathered from. A gathering opens with its tile's faces growing into its head.

| What his pictures showed | Now |
|---|---|
| Some gatherings have a picture and some do not | Each has one, made of what is in it. A line of a Father wears his portrait, a verse the saint of its book. Only an empty gathering has the flower |
| "Begin a new gathering" and "Begin with a gathering" read alike | "New" beside Your gatherings, and "Whole passages to keep" for the four the app has ready. A passage already kept is not offered again |
| Three buttons stand under every line, and a long name drops them to a second row | One button on a line opens all that can be done with it: read it where it stands, a note, a page on it, a picture of it, take it out |
| "Write in this gathering" and Share are large, plain boxes | Two quiet buttons at the head, and More |
| Claude's reading: saving a line | The sheet shows the line and who said it, a new gathering first, each gathering with its face. One tap: the row takes a check, its count goes up, and the sheet closes itself |
| Naming | A gathering can be given another name (the app knew how, and no screen did). Its journal pages go with it |
| Notes | In the card, in the reader's own words, written over the keyboard in the same sheet |
| Pages | "Write a page" at the head and on a line. The pages written in a gathering stand at its foot |
| Sharing | A line as a picture from its card, a gathering as words |

Also: verses kept one after another are one passage and not one card each (Psalm 50 was nineteen cards with three buttons each); a line taken out comes back at Undo; a reader with nothing yet is given a first line to gather, St. John Chrysostom's from the Paschal homily; a reader without Plus sees one of those lines and one button; the preview on the page of Purify Plus is the same card.

**Nothing of what a reader keeps has moved.** The store, its keys and its tables are as they were.

**Open.** His "design system" is read as this: one set of rules for the card on Today, the first page and each gathering, which are the app's own pieces.

**For others, by message:** the Bible's chat (Gather stands behind Study in a held verse's tools), the Library's (a Father's own book has no Gather button yet; a doctrine's passages do).

## N13, the journal

His words: "same prompt with the your journal system", so what he asked of the Florilegium: its design, its system, and one set of rules for both. From his picture: the title and today's card fill the first screen, and what was written before starts too low.

**What it is now.** The journal opens on today: its name, how many entries and since when, the date, the day's saint with his icon, and one button, Write. Under it, still on the first screen, what was written. Each day is a leaf with its saint or its feast, so a day is known by whom the Church kept. A page opens with its cover growing out of its row, and goes back into it.

| What his picture showed | Now |
|---|---|
| What was written before starts at the foot of the first screen: the first past day at 686 points of 964, its words at 775, under a floating button | The first leaf starts at 430 and its words at 510 |
| A card with two readings stands at the top of every visit | What there is to write about waits on the new page, where it is wanted: today's Epistle and Gospel with their writers, the question of a reading plan, one question for the day. It goes with the first letter written |
| One long list between hairlines | A leaf for each day: its saint's icon, the day, and every page of it |
| Claude's reading: writing | One calm page. The day it is of, in its head; the kind; the title with its cover whole beside it; the words with no box. One Done. Everything else (a cover, a notebook, a verse, a list) behind one round plus |
| Keeping | Done goes back to the list, and the page just kept draws its check there |
| A page opened again | It says the day it was written, not today. It can be removed from its own page too, and asks first |
| Finding | The search and the kinds in one row, and the notebooks beside them. From a tablet's width, today and the notebooks stand at the side |

**Mended on the way.** A page opened from its row inside the app came up with nothing on it (its words were safe on the phone); the switch check now opens one and reads it. With no signal the day's number moved under its icon.

**Nothing of what a reader wrote has moved.** The store, its keys and its tables are as they were, and nothing new leaves the phone.

**Measured.** All 22 looks by pixels at 390, 800 and 1032 wide, no fault. On an older phone it opens in 737 ms beside 720 in Android 123, and stands still for less. Arabic, German, large letters, 360 wide, a phone on its side, iOS 15, nobody signed in, nothing written yet: drawn and looked at.

**Open.** `scripts/mock-journal.mjs` was made for the writing sheet of build 93 and no longer fits; no gate runs it.

## N72, the page of Purify Plus

His words: "a revamped purify plus paywall page". No picture came with them. Claude's reading, for him to confirm: make it clear what a reader gets, and show it.

**What it is now.** The page opens on what Plus is. Each of its parts is a tile that shows the part itself: the Greek of a verse with its words underlined, three reading modes, the covers of a journal. A tap, and the tile grows into that part at work; its close folds it back into the tile. The two plans stand at the foot as two cards, both prices in sight. As the reader goes down they step behind the button, and the price, its terms and the button stay.

| In Android 123 | Now | Why |
|---|---|---|
| The library filled the first screen with words laid over it. What Plus is began under the plans, out of sight | Plus's name, and its first parts at once | A reader asks what they get before they ask why |
| A long list, one part under another, a small arrow on each | A wall of tiles, and each shows its part | Seen in a second, read in none |
| A tap opened a part as a screen that came from nowhere | The tile grows into it, and folds back | The reader never loses their place |
| One price in sight; the other behind a switch | Both, side by side, the chosen one with its check | Nobody has to look for a price |
| The plans took the lower half of the screen the whole time | They step behind the button going down and while a part is tried. They are back going up, at the end and at the top | Room to read. What the stores ask (the price with its period, the renewal, Restore, Terms, Privacy) never leaves |
| His words "Purify is kept by those it helps" over the picture | The same words under the whole picture, after the tiles | Nothing is written on a picture |
| A member met the library, and on Your plan three posters of fourteen | The plan's facts and the way to manage it, then the same wall as theirs, each with a door to the real thing | A member sees what they have and goes to it |
| While the store was asked, nothing was drawn | The page comes whole, and the plans' room is kept | Nothing jumps |
| With no signal, a reader who is signed in was told to sign in | It says there is no signal, offers Try again, and asks by itself when it is back | It was not true |
| The sheet a lock opens began on the library too | The same tiles, that lock's own part first and wide | They asked about one thing, so that stands first |

The order he locked on October 27 (the library first) changed because of this note. The words on the plans, the prices, the trial, the terms, Restore and how anything is bought are as they were.

**To see it on his phone.** His account has Plus, so the Plus button opens his plan. In a build for his phone alone that page has one more line, "What a reader without Plus sees": the page that sells Plus, with the approved prices. Nothing can be bought there, and the button says so. No store build has the line.

**Also.** Pro is a calm group of rows, with no invented picture of the Box. With large letters, and with the phone on its side, the plans stand at the page's end and not over it. The website's page is the same one. On a wide screen, a computer or a tablet on its side, the plans stand in a card beside the tiles and over nothing, on the website and in the app. Three names said two ways are one now: gatherings, "Learn by heart", and how a line is gathered.

**Measured.** The page, an opened part, Pro and Your plan in all looks by pixels at 390, 800 and 1032 wide, and the sheet in all looks at 390: no fault. On an older phone the sheet is there after 437 ms beside 417 in Android 123, with less work on the way; a tile opens after 443 beside 433. Dark, Light, Black, Rose and Jordan, Arabic, German at 360 wide, large letters, a phone on its side, a tablet, a computer, iOS 15, no signal, a store that does not answer, a member of Plus and of Pro, motion off: drawn and looked at. A tile growing and folding back was looked at moment by moment, ten times slower. Nothing was bought: the store was stood in for (`checks/phone-store.mjs`).

**Mended the same day.** The Overseer saw it in the built app: from 1024 wide the price, the renewal line, Restore, Terms and Privacy stood see-through over the tiles. There the foot gives up its ground to the column beside the tiles, and in the app there was no such column. Now there is, as on the website and in the sheet, so a tile keeps its whole face with a tablet on its side. Looking at the sheet with it, two small faults of its foot on a tablet: it stood out of the sheet's round corners, and a hairline of a tile was seen under it. The pixel check had passed all three, since it measures how light a word is and not what lies under it; section 99 of the walk asks that of every word in the foot, from 360 to 1280 wide, on the page, on Pro and in the sheet.

**Open.**
- The privacy policy still says "Remember the verse's schedule". It is legal text, so it waits for his yes.
- The website's comparison of plans keeps his approved words "Remember a verse" and "Custom collections & Florilegium".
- The new short lines under the tiles stand in English in the other languages until Admin's chat brings them.

## N86, the users' Vault

His words: "this is going to go alongside their little collection, I guess, of things they can view. We should call it something. Don't call it achievements, because achievements is too small. Maybe inventory ... there's their achievements, their stats, the books they've read, the books they've saved, the 2026 Christmas, right? The 2026 recap, just things of that nature ... Something like an inventory system where they can keep track of all that stuff." Then its name, by voice: the Vault. On the screen "Your Vault". There was nothing of it in Android 123.

**What it is.** A vault, as the word says: an arch of stone, and it is built of the reader's own days. Each day they were here is one stone, laid from the ground up, left and right in turn. The three hundred and sixty-fifth closes the crown. A day missed takes nothing away. In the arch stands one thing, the newest they have. The rest wait under it, each in a niche of its own. Tap one and it goes up into the arch, and the one that stood there goes back.

| What | Why |
|---|---|
| One stone for each day, and the whole arch stands there faintly from the first day | It is theirs at a glance, and it only ever grows. No run to lose, no count of what is missing |
| The stones laid since they were last here go in before their eyes. The first time all of them rise | The joy of opening it, and a reason to come back that asks for nothing |
| One thing large, and the rest small around it | It is a thing to take in the hand, not a list |
| A badge turns over: on its back their own first name and the month it came | It was given to them, and not to everybody |
| A book can be opened again, a plan too, a look put on, a walk walked again | Everything there does something |
| What their own practice can still bring stands at the end of its row, faint, and says how it comes | It shows a way, and never what they lack |
| Their figures: the longest run of days, lines known by heart, catechisms finished, verses marked. Each only when there is one | His "stats". Nothing of prayer: never which one, never how many |
| Four windows at the foot: the Florilegium, the journal, what they saved, their books, each with its newest picture | "the books they've saved", and the two pages that are theirs already |
| Purify Wrapped stands in it, from the day it opens | His "2026 recap" |
| The 2026 Christmas stands among their looks, with its month, and can be put on | His "2026 Christmas" |
| "Only you can see this page." | His note says private unless he says otherwise |

**The way in.** One card on You, right under the days: the same arch, small, with the same thing in it. A tap, and the arch itself grows into the page; Back, and it goes home. The card stands for a new reader too, with one line of what it is for. A computer has no You, so the same card stands on the reader's own page there. It is found in Search too. Wrapped's card left You for it.

**What it is made of.** Nothing new is kept in the account and there is no new table. The days, the plans read to their end and the badges come from the account, asked for at most every ten minutes and then only for the last weeks; the rest is on the phone. It stands whole at the tap and without a signal. A reader without Plus sees on one line that what they keep lives on the device and that Plus carries it, with nothing to press. Who is not signed in has the days of the phone, and the way to sign in.

**Names.** In code and papers "the users' Vault" (`lib/usersVault`, `components/usersVault`); "the Vault" alone stays his name for unused work.

**Measured.** The page, a badge turned over, what is still to come, a first day and You in all looks by pixels at 390 wide, the page at 800 and 1032: no fault. On an older phone it opens in 700 ms, as the journal does (737); You opens in 1091 beside 1003 in Android 123. It took 1477 at first, and half of that was the "2026" of Wrapped laying its stones far down the page: it lays them now once it is less than a screen away and a few at a time, and what lies under a phone's first look is drawn the moment after the page is open. Arabic, German, large letters, 320 and 360 wide, a phone on its side, a tablet both ways, iOS 15, no signal, a slow account, nobody signed in, no Plus, a first day, a whole arch, motion off: drawn and looked at. A thing going up into the arch and back was looked at moment by moment, ten times slower, near and from the foot of the page. The walk's section 100 opens it by a finger and reads what the account is asked. The website builds with it, and the app with everyone's work of 08:46 UTC in it was walked through once more: You, Settings, the journal, the page of Plus, the Vault, 298 checks, all pass.

**Open.**
- The words wait for the other twenty languages (`lib/i18n/waiting/vaultNew`), with Admin's chat.
- Where the website keeps no day for a badge (First Year), its back has the name alone.
- Settings has no row for it, as the journal and the Florilegium have none: it is a reader's own page, with its door on You and in Search. One line if he asks for one.
