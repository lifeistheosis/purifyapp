# Learn by heart, by topic: sets (2.0, his word of 2026-11-29)

His word, 2026-11-29: "realistically, we can use it to guess anything, right? They could choose a topic that they're actively inquiring in ... If they're learning about the councils, then it could pop up and say something like, we believe in blank almighty ... or a certain theological concept, like energies ... So like, it can realistically be universal, but I still think there should be presets so the system's more clear on what it shows. and schedule this for version 2.0."

Status: planned for 2.0 (`SCOPE.md`, C.16). Nothing is built. His picks, 2026-11-29 ("sure plus"): sets are in Plus, and the Creed is learned as prayed. The next step is the mock-up, for his yes before the build.

## The answer: yes, with one line

The machine is already universal. Remember (Plus, from 1.7; `lib/remember/`) blanks the words of any line and brings it back in five boxes (1, 2, 4, 8, 16 days) until it is known, and since build 93 it takes three kinds of line (`lib/remember/items.ts`): a verse by its place, a quote from a text the app carries, and a reader's own words, marked "Added by you".

What a set adds is the curated path: a topic a reader picks, made of lines we chose. The line that does not move is the editorial one (`docs/editorial-standards.md`). **Every card is the Church's own words, verbatim, opening at its place in a text the app carries. No card is a sentence of ours.** "The energies of God are ___ from His essence", written by us, is a doctrinal claim in our words, and it never becomes a card. The same idea, in a Father's own words, does.

## What the app already carries

- **The councils' own texts:** 38 documents of 19 councils, from Schaff and Wace, NPNF II vol. 14 (public domain), in `data/councils/`.
- **The Creed:** as the reader prays it, in Morning Prayers (public domain prayer book); and as the councils wrote it ("We believe"), in `data/councils/first-nicaea/` and `first-constantinople/`.
- **The theology pages:** 14 (`data/theology/`), 293 cited lines between them. 181 open at their place in a text the app carries (72 Fathers' lines traced to a work or a council, 10 council lines, 99 Scripture). 64 name an edition but are not yet linked to the app's copy. 48 are marked untraced, and those stay off cards until they are traced.

## How a set reads (sample cards, verbatim)

**The Creed** (Morning Prayers):
> I believe in one God, the Father [Almighty], Maker of heaven and [earth], and of all things visible and [invisible].

**The councils** (the Sixth Council, 681, the Definition of Faith; NPNF II 14):
> ... we likewise declare that in him are two natural [wills] and two natural [operations] indivisibly, inconvertibly, inseparably, inconfusedly, according to the teaching of the holy Fathers

**The essence and the energies** (St John of Damascus, Exposition of the Orthodox Faith, I.4; NPNF II 9):
> It is plain, then, that there is a God. But what He is in His [essence] and nature is absolutely [incomprehensible] and [unknowable].

## The design, and why each choice

- **Sets, not a free topic box.** His presets. A topic typed by a reader would need lines found or written for it on the spot, and that is where words of ours would creep in. A set is chosen ahead, cited, and checked.
- **The first four:** The Symbol of Faith (the Creed, 12 lines), The Seven Councils (one defining line each), The Essence and the Energies, The Theotokos. Each is drawn from texts listed above, and more sets follow the theology pages as their lines are traced.
- **The set names its blanks.** Today the blanks are the longer words, spread through the line (`lib/remember/blanks.ts`). For doctrine, the point is the word that carries the teaching ("one God", "two natures", "Theotokos"), so a set picks its blanks, and a line with no pick falls back to today's rule.
- **One new line a day.** A set enters the boxes a line at a time (the Creed is all in after 12 days), and the boxes do the rest. Today's Remember card stays the one place it shows, naming its set and place ("The Creed, 3 of 12"): each thing once.
- **From the page, not a pop-up.** His "it could pop up": a quiet "Learn these words" at the end of a council's page or a theology page opens that set. A pop-up over a page someone is reading breaks the reading; a door at its end is there when they finish. Nothing about what a reader reads is tracked.
- **A finish of its own** when every line of a set is known (his rule of 2026-11-22), drawn with the mock-up.
- **Stored as kinds the phones already read.** A set's lines are kept as quotes and verses, the kinds 1.9 knows, so a reader whose phone is still on 1.9 keeps them through sync (his crucial rule: the website on 2.0 never interferes with the store builds). A 1.9 phone rebuilds each line from the fields it knows (`cleanItem`) and drops any other, so nothing new is stored on a line: a quote's key names its set (`q:screed03`, within the key's 16 letters), a verse belongs to the sets that list it, and which sets a reader follows is read from the lines they hold.
- **Within the 60 lines a reader keeps.** `ITEMS_MAX` is 60, and a 1.9 phone trims to it. The four sets come to about 55 lines, so lines enter one a day and a set can be put down; the cap rises only when no 1.9 phone is left. Checked at the build, against the merge (`lib/sync/keptMerge.ts`).

## His to decide

1. **Plus or free.** Remember is Plus. Recommended: sets are part of Remember, in Plus, and Plus's "Try it" shows a Creed card. A free Creed set is the other way.
2. **The Creed's words:** as prayed ("I believe", Morning Prayers) or as the council wrote it ("We believe", as in his example). Recommended: as prayed, since it is what a reader says every day.
3. **The Eighth Council example.** The words of the council of 879 to 880 on the Filioque page are marked untraced: no edition is named for them. So they cannot be a card under the council's name until a public-domain edition is found. Its name stays as the app prints it: "acclaimed in the East as the Eighth Ecumenical."

## The mock-up (2026-11-29), for his yes

Drawn from the app itself at phone size (390), dark, with the sets switched on in the dev server only (`NEXT_PUBLIC_LEARN_SETS=1`); on the website and in the apps they stay off until his yes and the priest check. `checkMock` passes on all three (contrast on five palettes, 44 pixel targets, stripes, sparkle, rays, em dashes, mirroring).

- **`learn-sets/1-door.jpg`, the way in.** At the end of the Creed's page, under its twelfth article: "Learn by heart", and the set's name with its size. *What it does:* someone who just read the Creed can start learning it in one tap. *Why a row, not a pop-up:* it never covers what they are reading. *Look:* the house's soft row, no icon (the scroll read as a battery at this size, and the sheet's rows and Today's card carry none), the chevron saying it opens something. The same row stands at the end of the seven councils' documents that give the set a line, and of the Essence and Energies and Theotokos pages.
- **`learn-sets/2-sheet.jpg`, choosing.** The Learn sheet he knows ("What will you learn?") with a fourth choice, A set, beside A verse, A quote and Your own words. Each set is its name, one plain line saying what it is, and its size ("12 lines"), or how far the reader is ("3 of 12 begun"). The set from the page you came from stands first. *Why:* one place to choose what to learn, as now, so nothing new to find. *Look:* the sheet's own rows, nothing drawn by hand.
- **`learn-sets/3-card.jpg`, the daily card.** Today's card, unchanged in its look, with the set's place above ("2 of 12") and the words that carry the teaching blanked: Only-begotten, ages, made, essence. *Why these blanks:* for doctrine the point is the word that teaches, so each set names its blanks; the rest keep the card's own rule. *Each thing once:* the card names the Symbol of Faith in its title, so its top line gives only the place. On a council's line it reads "The Seven Councils, 3 of 7", with whose words they are as the title. Plus stays marked on the card as today.

What is built behind the switch, and kept when he says yes: the four sets as data (34 lines: the Symbol of Faith 12, the Seven Councils 7, the Essence and the Energies 7, the Theotokos 8), cut from the texts by `scripts/remember-sets.mjs` and held to them word for word by `lib/remember/__tests__/sets.test.ts`; the named blanks (`lib/remember/blanks.ts`); A set in the Learn sheet; the card's place; the page doors; the sheet's words in all 21 languages. Still to build after his yes: one new line a day, the finish when a set is known, the widget's blanks, and the priest check.

The Creed's set is named the Symbol of Faith, as Morning Prayers names it, with "The Nicene Creed, as it is prayed" under it. On the Creed's page the text is the councils' "We believe"; the set is the prayer book's "I believe", as his "sure" took the recommendation.

## The priest check (before anything ships)

Each set's title, its one-line description and its blank picks are framing of doctrine, so they go to the clergy queue (`clergy-check.md`), as the editorial standards require. One example of why: the old English translations print the Greek energeiai as "operations", so a line on the energies may need a word of explanation, and that word is framing too.

## Steps after his yes, and the cost

1. **Mock-up** of the Learn sheet's "A set" door, the card on Today and the page's door. Drawn from the app's own components, `checkMock` passed, each choice justified, for his yes.
2. **The sets as data** (`data/remember/sets/`): each line by its place, its words read from the carried text when the app is built, never typed, and a test holding every line to its source word for word.
3. **The priest check.**
4. **The build:** the set in the Learn sheet, one line a day, the card's label, the doors on the pages, the finish. Then tests, both exports and the pre-build gate.

The cost: no paid compute and no SQL (sets ride the existing sync). Only chat time.
