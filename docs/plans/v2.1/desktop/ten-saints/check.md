# The ten saints and the share button: the checker's word

**Yes, as it stands.** The three faults are mended and nothing new is wrong with either patch. The third patch, the saint in our history, is right too, now seen in a browser.

December 27, 2026, 06:10 UTC, by a fresh checker who built none of it and mends nothing. Checked on tree `613f5feded8168cd962248f44d72bd622af2601b`, round 2 as it stood at 05:52 UTC, with `ten-saints.patch` of `dbd234496`, `share-button/held.patch` and `saint-in-history.patch`. The machines ran on `0a3276ff19aa182d9e4a9d0d0e2b25a0a2df349d`, the round of 05:33 UTC: between the two stand Traffic, the shop's mends and one line of the month's names, whose tests and whose month I ran again on the newer one.

**That newer tree does not build as it is, for a reason outside these patches:** Traffic's new test (`lib/admin/__tests__/trafficPhoneTells.test.ts`, line 169) stops the type check. I left that one test out of my copy, and then it builds. The Overseer has it.

## What was mended, and how I saw it

| | The fault | Now |
|---|---|---|
| F1 | Three icons of Mount Athos could go into our letter and onto the front page | On the heritage list, each with its reason. `SHAREABLE_ICONS` and that list share nothing any more: the six pictures stand in `APP_ONLY_ICONS`, and a test holds it |
| F2 | St. Olga's page put 988 "during this saint's life" | "In Orthodox History", seen on St. Olga, St. Photius and St. Theodora, on a phone and a computer, St. Olga and St. Theodora in Arabic too. Hagia Sophia's story opens no wrong Theodora: she stands there named, without a door. The Triumph of Orthodoxy opens the right one |
| F3 | Names in the computer's month broken in two though they fit | Every day of 2027 measured: English at 1024, 1280, 1440 and 1920, Arabic at 1024 and 1440, German and Russian at 1440, the Old Calendar at 1024 and 1440. No name that fits is parted, none is parted without a hyphen, none is cut by the square, and each of the names too long for it (182 at 1024, 119 wider) ends in its dots, inside, and is said whole to a screen reader |

![The computer's month, live above and mended below](month-mended.jpg)

- **The one word left:** January 1, "Circumcision", is exactly as wide as its square and is parted there, as on the live site.
- **As the page opens** the names stand for a tenth to a third of a second as the live site shows them all the time, then right. The squares do not move.
- **St. Demetrius's cover** is mended with them: his face is whole over the title, on a phone, on a computer and in Arabic.
- **Share:** the builder's walk once more, 84 of 84.

**Machines, on the mended patches:** types 0 errors; lint 0 errors; the whole unit suite 19,205 passed, 10 skipped, 0 failed; the website builds, 6,932 pages; `apps-compat.mjs` passes for 1.9 and 2.0; `page-dates.mjs` still writes the day of 23 pages.

## One thing Edgar should know

The mend goes one step further than I asked: **no picture on the heritage list stands on any card a reader sends** (`lib/share/cardFace.ts`). It is his own rule to the letter (`.claude/rules/posts.md`), and it takes something away that readers have today.

- **What changes:** of the 114 saints whose face can stand over their words on a card, 14 lose it, three of them from these ten, who never had it. Seen live beside new: St. Justin (June 1), St. Ignatius (January 29), the sayings of Abba Moses (50 days of 2027), the Creed of the First Council. The icon goes, and the card is whole and quiet, with the cross over the words. The app's own screens keep every icon.
- **Some of those icons are his own picks.** I would keep it as built, since the rule is his and it is the safe side. Should he want them on readers' own cards, it is a small change, and his word on the rule.
- The apps already in readers' hands go on sending them as before.

## What is left, all small

None holds the patches back.

- The builder's record is a step behind ("108 files", ten page dates where it is 23).
- `saints.eventsDuringLife` stays in 21 files and nobody reads it.
- On the cards above the layout is still named "Portrait" while no portrait is there.
- An empty Timeline on two of the ten pages, St. Macrina's year said in two ways, ten older saints without a door in our stories: below, as they were.

---

## The first word, 04:33 UTC

It was **no, until three things are mended.** What follows is that check as it was written, on tree `ce43584416e1ae2ef7cf24cf165ab4650289b3ba`, all of round 2 as it stood at 03:44 UTC. "The live site" is `main` at `5002467f2`, before the first round went up.

## The faults

**F1. Three icons held on Mount Athos are not on the heritage list, so they would go out by themselves.** Must be mended.

- **Which:** St. Demetrius (Vatopedi), St. John Climacus (Dionysiou), St. Andrew of Crete (Stavronikita). `public/saints/icons/demetrius-of-thessalonica.jpg`, `john-climacus.jpg`, `andrew-of-crete.jpg`; the holders are named in our own `lib/saints/iconRights.ts`.
- **What happens:** `lib/marketing/heritagePictures.ts` does not name them. The front page's row of the day (`lib/marketing/frontDays.ts`, `frontFace`) and the Sunday letter (`lib/email/saintCard.ts`, `saintCardOf`) leave a picture out only when that list has it. So St. Demetrius stands on the front page on October 26, 2027, St. Andrew on July 4 and St. John on March 30 (thirteen days later for the Old Calendar), and each goes into the letter. The rule (`.claude/rules/posts.md`): works held in Greece and Italy stay in the app, never in a post, a letter or an advert.
- **Mend:** three rows in the list, each with its `why` (more than 60 characters, or `heritagePictures.test.ts` refuses it).
- **See it:** ask `frontDay("2027-10-26")` for its face, and `saintCardOf()` for the three: each gives a picture's address, where St. Justin, who is on the list, gives none.
- **To weigh with it:** the same three were added to `SHAREABLE_ICONS` (`lib/today/saintFaces.ts`), the pictures a reader's own quote card may show. Three of the pictures already on the heritage list are there today, twenty-seven are not. That one was a question, and the Overseer has answered it at 04:18 UTC: they leave that list too, with St. John Chrysostom, St. Justinian and St. Moses the Black, who stood on both, and a test holds that the two lists share nothing.

**F2. St. Olga's page puts an event of 988 "during this saint's life". She reposed in 969.** Must be mended: it is an untrue statement about a saint, in every language, and it contradicts the date on the same page.

- **Where:** her Life, the last list: "Events during this saint's life · 988 · The Baptism of Kievan Rus". The patch adds her to `rel.saints` of `conversion-of-kievan-rus` (`lib/history/events.ts`), and `components/saints/SaintLife.tsx:162` puts that heading (`saints.eventsDuringLife`) over every event that names a saint.
- **Mend:** under that heading, only the events that fall within the saint's years. That heals the older pages too. Or she comes out of `rel.saints` (her name and link in the event's own list of people can stay), and then her web loses St. Vladimir and Sts. Cyril and Methodius by that road.
- **Older, and on the live site today, twelve pages:** Sts. Photius (1054), Maximus, Martin and Sophronius (680 to 681), John of Damascus (787), Theodore the Studite and Aemilian of Cyzicus (843), Cyril and Methodius (988), the Apostle John (about 155), Polycarp (about 180), Theodora the Empress (532 to 537, which is the other Theodora) and Theophan the Recluse (1782, before he was born). St. Eustratius ("about 302" against 303 to 313) is within what "about" allows.

**F3. In the computer's month the mend breaks names that stand whole on the live site.** Must be mended: nothing may be worse than on the website today. It is the least of the three.

![The computer's month, July 2027: today and with the patch](month.jpg)

- **What a reader sees:** July 22 "Mary Mag-dalene", July 17 "Marina (Mar-garet)", July 30 "Silas, Silva-nus, Cres-cens", October 22 "of the Theo-tokos", October 5 "Dumitru Stă-niloae", October 3 "the Areopa-gite", February 16 "the Presby-ter".
- **How many**, all of 2027 by the New Calendar: at 1280, 1440 and 1920 wide 46 words are parted though each fits a line whole, and 45 of them stand whole on the live site. At 1024 wide, 27, all of them whole on the live site.
- **Why:** `lib/calendar/cellName.ts`, `cellNameHyphenated`, puts a soft hyphen in every word of eight letters or more. The browser then uses it to fill a line, not only when the word is wider than its square.
- **What the mend cures, and must keep:** no name is broken without a hyphen any more (on the live site 20 are at 1440 and 101 at 1024, "Charalampu / s" among them), the five titles are gone, and in Arabic a name keeps its beginning. At 1024 wide it is better than today on the whole. In German, where the browser parted the names by German rules ("Bi-shop", "Ja-mes"), it is better but for the same few words.
- **Mend:** the house has it already, for the names of the saint's Web (`lib/saints/webLayout.ts`, `WIDE_WORDS`): each long word stands as a block of its own, no wider than its square, so it breaks only where it does not fit. Or the hyphens wait for a later round, and the month goes up with the five titles alone.
- **In Arabic and Urdu, the same line of `CalendarCell.tsx`:** the dots of a name cut short are drawn outside the square. July 8 reads "Appearance of the Kazan Icon of the" and stops. 99 of the year's 118 cut names at 1440 wide have lost them; today they stand, on the wrong side.
- **Small, with it:** a few English words are parted in the wrong place ("Revea-led", "Righ-teous", "Recei-ver", "Enligh-te-ner"), and a name cut short can end in a hyphen and dots ("Taurome-…", "Constanti-…").
- **See it:** `/calendar?m=2027-07&d=2027-07-01&style=new` at 1440 wide, English, then Arabic, beside the same page of purifyapp.net.

## Point by point

| | Asked | At first | Now |
|---|---|---|---|
| 1 | The facts in English | Yes, but for F2 | **Yes** |
| 2 | The old writers' words | Yes | **Yes** |
| 3 | The nine icons | Yes as pictures and rights, no for F1 | **Yes** |
| 4 | The pages by eye, their days, their books | Yes, but for F2 | **Yes** |
| 5 | What changes for everyone | No for F3, the rest the same or better | **Yes** |
| 6 | Share | Yes | **Yes** |
| 7 | Beside 2.1 | Yes | **Yes** |
| 8 | Machines | Yes | **Yes** |

### 1. The facts in English

Each entry read sentence by sentence against its own named source and against the Orthodox Church in America, the Church of Greece and the Russian Church's calendar. No wrong fact in the ten. "St." and the pronouns are right.

**Feast days, both calendars:** all eleven agree with the three Churches. The Church of Greece's list has no St. Vladimir on July 15, as the builder's record says.

No sentence of ours frames doctrine: what rests on tradition is given as tradition.

### 2. The old writers' words

All eight books were laid beside the printed page, every word and not samples, and all match.

| Book | Against |
|---|---|
| St. Macrina, all 33 sections | Clarke, 1916, the scan |
| St. Olga and St. Vladimir, whole | Cross, 1930, the scan |
| St. Demetrius | Baring-Gould XI (1898), pp. 165 to 166; Hapgood (1906), pp. 342, 608 to 609 |
| St. Panteleimon | Hapgood, pp. 342, 609; Procopius (1888), pp. 32 to 33 |
| St. John Climacus | The Divine Liturgy (1914), p. 88; Shann (1891), p. 267 |
| Sts. Joachim and Anna | Allies (1898); Salmond (1899); 1914, pp. 109, 110, 155 |
| St. Andrew of Crete | Shann, pp. 267 to 269; Tillyard (1923), p. 22; Littledale (1863), pp. 205 to 207 |

Sts. Charalampus and Blaise have no book.

### 3. The nine icons

Each was laid beside the picture it was cut from. Each is that saint, his or her name read on it where it stands, and each source page gives the rights we claim: public domain on Commons for five, CC0 at the museums of Paris for St. Panteleimon, St. Charalampus, St. Blaise and St. Vladimir. St. Vladimir stands on a calendar icon of July: his name is over him, and the museum's own text puts him on July 15. St. Macrina has no icon.

**Held in Greece, so in the app and never in a post:** St. Demetrius, St. John Climacus, St. Andrew (F1). None is held in Italy.

### 4. The pages, their days, their books

- **English, by eye:** all ten whole at 390 and 1440, and at 360. Right words, right icon, nothing cut.
- **Arabic:** St. John Climacus, Sts. Joachim and Anna. **Russian:** St. Olga, St. Vladimir. **Greek, my choice:** St. Demetrius, St. Charalampus. Each on a phone and a computer. The six entries were read against the English: faithful.
- **Their days:** all eleven at 390 by the New Calendar and by the Old, nine of them on a computer too. Each line stands on its day, with its picture, and opens.
- **Their books:** all eight opened, their covers side by side, St. Macrina's and St. Andrew's read on a phone and a computer; the Hymns of the four; the Web and Timeline of the seven who have one.
- **The builder's walk, run once, whole:** the pages 80 of 80, the days 88 of 88, the Old Calendar 22 of 22, the books 16 of 16, all 21 languages 420 of 420, the tabs 42 of 42, the month 36 of 36, Share 84 of 84, the look on seven palettes 160 of 160.
- **Its month passed and mine did not:** it asks that no word is broken without a hyphen, and none is. It does not ask whether the word had to be broken.

### 5. What changes for everyone

The live website beside this tree, the same page at the same width, picture over picture.

- **Ten older saints, English and Arabic, 390 and 1440.** With an icon: Sts. Cyril and Methodius, Basil, Gregory of Nyssa, John Chrysostom, Anysia. Without: Symeon the New Theologian, Xenia, Constantine Leichoudes, Zacchaeus and Alphaeus, Hermione. On a phone each page is 68 pixels shorter, which is the Share row. On a computer eight of the ten are the same to the pixel in English; St. Basil and St. Gregory differ in their mended words alone. In Arabic each is better: the name stands beside its picture, the facts under their labels.
- **The tabs**, on St. Gregory Palamas, who has all four: English, Arabic, Russian, Georgian and Hungarian at 320, 360, 390 and 1440. Where every word fitted before, no tab has moved by a pixel. The words that were broken in two are whole from 360 up. At 320 as before.
- **The computer's month**, English, Arabic and German, 1024 and 1440, February, July and October: F3.
- **Names that now open one of the ten in older texts,** eight places: each is the right person. The other St. Andrew of Crete (October 17, the martyr) opens nothing, as he should.

### 6. Share

- **By keyboard and by finger, 30 of 30:** St. Demetrius, St. Macrina and St. John Chrysostom at 360, 390, 820, 1032 and 1440 wide, English and Arabic. Tab reaches it in its place (on a phone: back, search, Share, Save, the menu; on a computer: Save, Share, the tabs) and the ring shows. Enter and Space each share once. A finger in the middle and at each of its four edges shares. A sheet that is closed again says nothing, and the next tap shares. Scrolled, it stands in the bar and still shares.
- **What the link opens for somebody new,** signed out, with an empty browser, at 390, 820 and 1440, English and Arabic: the saint's page at once, in their language, with nothing over it.
- **What a chat shows under the link:** the saint's name, the first words, and the house's own picture. The icon does not go out that way.
- **Somebody with the app:** the link opens the website, as the builder says. The two store builds take one address of ours, the gift's (`AndroidManifest.xml` at both commits), and no iPhone link is claimed.

### 7. Beside 2.1

- **Today and until December 31:** the ten stand unmarked, 2.1's thirty and eleven are not yet marked, What's New names none of them.
- **On January 1** (the server on that day): on a phone and a computer 30 of 30 saints and 11 of 11 books of 2.1 are marked, none of the ten is, and What's New says "Saints 30 new, Reading 11 new". The house's own walk finds a marked door to each of 2.1's 47 new things. (The builder's 49 had the two prayers in it, which this round leaves out.)
- **The list and the note:** `data/library/new.json` is the same as on `main` to the letter, neither patch touches the note (`data/changelog/entries.json`), and `new-in-release.mjs --check` passes.

### 8. Machines

| | |
|---|---|
| The website's build | builds, 6,932 pages |
| Types | 0 errors |
| Lint | 0 errors |
| The whole unit suite | 19,096 passed, 10 skipped, 0 failed |
| `apps-compat.mjs` | passes for 1.9 and 2.0: no file they stream is missing or changed, every address they call has its route |
| Changed routes | One, `/api/admin/next-update`, and no store build asks for it. The routes that answer from the longer list of saints keep their shape. In 2.0's own code the patron's list leaves out a saint the app does not have, and his row shows the name the website sends |
| `page-dates.mjs` | writes the day of **23** pages into `data/seo/page-dates.json`: the ten, their eight books, and five older pages whose words changed (Sts. Basil, Gregory of Nyssa and Lupus, the Baptism of Kievan Rus, the Great Persecution). The record says ten. Run on the finished tree, it goes into the same commit. I kept none of it |

## Small points

None of these holds the ten back. The first is mended.

- **St. Demetrius's cover:** the title stands over his chin, and his mouth is in its shade. On the other seven it stands below the face. His icon goes on below our cut, so a cut that sits lower on it, for the book alone, gives the title its room. On St. Andrew's cover "Canon" stands alone on its line.

![St. Demetrius's cover, beside St. Panteleimon's](covers.jpg)

- **An empty Timeline:** Sts. Joachim and Anna and St. Andrew have the switch, and nothing stands on the line. Two older saints are the same.
- **St. Macrina's year:** "c. 379" on the Timeline, "379 or 380" among her facts.
- **Three older entries are mended, not two:** St. Lupus too (his day is the leavetaking of the Dormition, not the day after). All three are right.
- **A patron the app does not have** is named in the app, but its widget and the card of a name day stay empty until the app has the saint. So it is with every saint the website has first.

## Older faults met on the way

On the live site today, and not this work's.

- **The pinned row of tabs that the builder saw once:** seen here too, and the cause is found. On a busy page the browser hands over "left" and "came back" together, and `components/saints/SaintDoors.tsx:129` reads the first of the two, so the row stays over the saint's name until the next scroll. `components/nav/MobileTopBar.tsx:202` and `:217` do the same with the bar over a picture. Reading the last one (`entries.at(-1)`) mends the three. In ordinary use it leaves within a third of a second, 32 tries of 32.
- **"Born" and "Reposed" are said of a man on every woman's page** in Russian, Ukrainian, Bulgarian, Serbian, Arabic, French, Spanish and Italian (`saints.born`, `saints.reposed`). St. Olga and St. Macrina join them. Greek and Polish use a noun, "birth" and "falling asleep", which fits everyone.
- **Three older icons of Mount Athos** are not on the heritage list either: `eutychius-of-constantinople.v2.jpg` (Hilandar), `metrophanes-of-constantinople.jpg` (Dionysiou), `symeon-of-thessalonica.jpg` (a book of Vatopedi).

- **Ten saints whom the stories of our history name have a page, and no link to it**, in twelve places of `data/history/*.json` (`people`): Sts. Theodore the Studite (two stories), Germanus (two), Nicephorus, Methodius and Ignatius of Constantinople, Flavian, Stephen the New ("the Younger"), Peter of Alexandria, Clement of Rome and the Apostle Timothy. A door each, for whoever takes it.

## The third patch: the saint in our history

`saint-in-history.patch`, whose code is commit `78fd62eb5` on the branch. It mends F2 for every saint, and one more fault, the builder's find with the Overseer: the story of Hagia Sophia opened the wrong Theodora.

**Right by reading at 04:41 UTC, and seen in a browser since** (at the top, F2). It went live by itself that morning (`711110531`), and the live pages say the same: "In Orthodox History" on St. Theodora and St. Photius, and Hagia Sophia's story opens no wrong Theodora.

- **The fault, seen on the live site at 04:41 UTC:** St. Theodora, "born about 812", has "Events during this saint's life: 532 to 537, Justinian Builds Hagia Sophia". That was Justinian's wife, who reposed in 548 and has no page.
- **The heading** is now "In Orthodox History", true of every saint, and there in all 21 languages: read in each file.
- **The right Theodora:** she stands under the Triumph of Orthodoxy (843), and both stories of the icons open her page. Her Connections, and those of Sts. Justinian, Menas and Eutychius, lost the wrong tie with it.
- **All 92 links from our 42 stories to a saint's page, read one by one:** each goes to the right person. No other place in the app leads to her by mistake.
- **Tests:** 27 files of history and saints, 418 passed. The new one refuses a link to an event that was over before the saint was born, with St. Theophan (the Philokalia of 1782) as the one named exception.
- **Small:** the old heading, `saints.eventsDuringLife`, stays in 21 files and nobody reads it any more.

## Two risks to know

- **Six languages without a reader of their own.** The languages' checker would sign Urdu, Nepali, Filipino, Turkish, Georgian and Indonesian only after an Orthodox reader of each has seen them, and nobody has. The way out, if he wants it: those six stay in English, as every older saint's page is there today.
- **Two translators died in 1968** (St. Macrina's Life, one part of St. Andrew's). Free in the United States, which is the house's rule; in Britain and the European Union their English may be protected until the end of 2038. The builder says so too.

## The twelve questions for a priest

**None of them should hold a saint back.** In each the page says nothing untrue meanwhile: what is in question is either left out or given as one account. They stay questions.

## Not checked

A real phone, Safari and Firefox: none here. The apps' own builds with these patches: they come with the version after 2.1, and the builder built Android's. The twenty languages by a native reader. The rest of round 2, which has its own checkers.
