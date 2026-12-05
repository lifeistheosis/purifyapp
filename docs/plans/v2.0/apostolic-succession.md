# Apostolic succession: Bartholomew back to Christ

His word, 2026-12-02: "i want you to make a full entire lineage from one of our patriarchs all the way back to jesus".

A page of History, `/history/apostolic-succession`: every bishop of Constantinople from Patriarch Bartholomew today back to the Apostle Andrew, and Christ who called him. Asked after 2.0's scope froze (`SCOPE.md`), so it is the website's alone until 2.1: the apps' export leaves the page out (`scripts/native-build.mjs`, the last entry of `STASH_PATHS`), and History's door to it shows only on the website (`IS_STATIC_EXPORT`).

## Which Patriarch, and why

The Ecumenical Patriarch, because his Church publishes its own list of every bishop back to the Apostle, with years, and marks its saints. A line from Bartholomew is one line from one see; Antioch's and Alexandria's lists are not published that way in English by the Churches themselves.

## The source

- **The Ecumenical Patriarchate's own list:** "List of Ecumenical Patriarchs", on its site for the Holy and Great Council, https://orthodoxcouncil.org/list-of-ecumenical-patriarchs.html, read 2026-12-02. Its copy for the 2014 Jerusalem pilgrimage (https://apostolicpilgrimage.org/list-of-ecumenical-patriarchs.html) has the same rows less three (Agathangelos, and the first terms of Pachomios I and Germanos IV), so the fuller one is used.
- All 328 rows are kept word for word in `data/history/succession/constantinople.json`: the name, the years, the feast day, and the list's cross for a saint ("Patriarchs who are honored as Saints are indicated by a cross", in the pilgrimage copy's words). 62 rows carry the cross. Nothing in that file is corrected.
- **Christ's call:** Matthew 4:18-20 in the King James Version, exactly as the app's own Bible prints it (a test compares the two).

## What the page reads from the list, and why (`lib/history/succession.ts`)

1. **Order by years.** A long stretch of the list's rows stands out of date order on the page (Laurentios, 154 to 166, stands among the 600s). Every row is set by its years, newest first. Five pairs begin in the same year; each is set in the order of succession. That order was checked against a second list, Wikipedia's "List of bishops and Ecumenical Patriarchs of Constantinople", which agrees on all five (for 1466 with two of the three successions it cites; Laurent's of 1968 swaps Mark II and Symeon I). Dometios has no years in the list; he stays where the list puts him, between Titos and Ruphinos I.
2. **One place per man.** A Patriarch who served more than once (Cyril I Lucaris six times, Parthenius IV five) stands once, at his first term, with every term after his name. The list writes three men two ways (Parthenios IV and Parthenius IV, Cyril I and Cyril I Lucaris, Gennadios II and Gennadios II Scholarios); each is one man. 328 rows make 268 men.
3. **No numbers.** The list numbers nobody, and the numbers in print disagree (Wikipedia's page says 269 patriarchs in all; Bartholomew is often called the 270th). A number on the page would be ours, not the Church's.
4. **The list's Greek in English.** "Α´ αἰών" is "1st century", "(12 ἡμέραι)" is "(12 days)", "(ὀλίγαι ἡμέραι)" is "(a few days)", "ἔαρ" is "spring".
5. **Tradition, said once.** Metrophanes I (306 to 314) is the first bishop known from writings of his own time. Before him the line is the Church's tradition, from later lists, and the page says so once, where it begins, under the History timeline's own label ("Traditional account").
6. **Saints.** A saint is "St." before his name with his feast day, written as the reader's phone writes a date. Bartholomew's date in the list is his name day, not a feast, so it is left out.
7. **Doors.** The 13 men the app already has a saint's page for open it, named as the list names them: St Andrew the Apostle, St Alexandros, St Paul I, St Gregory the Theologian, St Nectarius, St John I Chrysostom, St Proclus, St Anatolios, St Eutychius, St John IV the Fasting, St Paul IV, St Tarasios and St Photios I (Alexandros, John IV and Paul IV share one page, as they share a feast). A test fails if the library gains a bishop of Constantinople the line does not open.

## The design, each choice and its reason (for his yes)

1. **One door on History, under its lead:** the Apostle Andrew's icon, the page's name and one line, as a row like the app's other doors (no pill, no card). History is where the Church's story is; the line belongs to it.
2. **Bartholomew first:** "Today", his name large, his title and "Since 1991". The reader starts from the Church as it is and walks back.
3. **History's own eras, pinned under the bar:** the same names and years the timeline uses, so the two pages speak one language and the reader always knows which age he is in. A row's icon passes under the pinned name.
4. **Plain rows:** the name, and the years at the end of the line. 268 names stand as a quiet list a phone scrolls fast, with no boxes, stripes or pills.
5. **Saints with a page are doors:** the icon, the name, the years and the chevron; a tap opens the saint. Everyone else is words only, so no tap leads nowhere.
6. **The tradition note once:** honest about what is history and what is the Church's memory, said once and only there (each thing once on a screen).
7. **The end is a moment of its own:** St Andrew with his icon, "Founder of the Church of Constantinople", then "Called by Jesus Christ" and His words to Andrew, which open in the Bible. With motion on, the call rises softly into place as it is reached (one steady move with the scroll, no bounce); with motion off it simply stands.
8. **Sources at the foot:** the Patriarchate's list and the King James Version.
9. **The house's faces:** the app's own heading face and DM Sans, as History's pages are; the names and years are the list's English, marked as English for a reader in Arabic or Urdu. The page's own words are in all 21 languages.

## Checks

- `lib/history/__tests__/succession.test.ts` (14): the list row for row, the order, one place per man, the Greek notes, today and the first, the tradition line, the eras, the doors, the verse word for word, the page website-only, the words in every language, the motion only with motion on.
- The house's tests that read History hold it too (`calmHistory.test.ts`: motion behind the switch, one h1; `touchTargets.test.ts`; `hardcodedScan.test.ts`; `rootFrame.test.ts`, the stash list's order).
- checkMock on the page and on History's door at 390: every rule passes (contrast on five palettes, 44px, glyphs, palette, gold, stripes, mirroring, em dashes, rays, sparkle, pictures).
- No sideways scroll at 390 or at 1440.

## The pictures

`docs/plans/v2.0/apostolic-succession/`: History's door, the top, the fourth century's saints, the tradition note and the end on a phone (390 wide, at 2x), and the top and the end on a computer (1440).

## In the apps with 2.0 (his word, 2026-12-05)

Asked for the next build, "yes this next build include everything and also include the lineage of the patriarchs all the way down to the according apostles (but add all of the saints thats in their lineage)", and then, offered build 107 with Constantinople's line and the other patriarchates in 108, "107 now, 9 lines in 108". So the page and History's door are in the apps from build 107, though asked after 2.0's scope froze. The export no longer sets the page aside: its slot in `STASH_PATHS` stands retired (`null`), so every entry after it keeps its place (`scripts/lib/export-stash.mjs` skips a retired slot and sets aside anything found in it on recovery, never deleting it; `lib/build/__tests__/exportStash.test.ts`). `succession.test.ts` holds the page in the apps and fails on build 106's code. The other patriarchates and their saints: `patriarchs-lineages.md`.

## Risks

- **Spellings are the list's own,** so a few differ from the app's saint pages (Alexandros here, Alexander there). Changing them would change the Church's words; the page links to each saint's page all the same.
- **The list can change** (a new Patriarch, a corrected year). The file records the day it was read; a new reading replaces the rows whole, and the tests say what moved.
