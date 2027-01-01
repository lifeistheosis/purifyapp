# The lines of bishops of twelve Churches

Every bishop of each Church, from the one who serves today back to the first. Gathered on December 27, 2026, for the design in `../../v2.1/suggestions/notes/72-orthodox-history/`. The twelve are Edgar's choice (`../../v2.0/patriarchs-lineages.md`, "Now"). They stand by age, never by rank, and nothing here says who is in communion with whom.

**Nothing goes into `data/` before 2.1's final build is named on December 29.** Constantinople's line is done and stays where it is: `data/history/succession/constantinople.json`.

| File | What it is |
|---|---|
| `<church>.json` | One Church's line |
| `for-a-priest.md` | Ten questions on one sheet of paper, each with our recommendation and a box to tick. **They are answered before the page goes live.** `for-a-priest.pdf` is the same sheet, to print (`node docs/plans/theology/lines/for-a-priest.mjs`): make it anew when a word changes |
| `for-later.md` | The smaller questions, by Church. The careful answer to each stands in the line already, so nothing waits for them |
| `check.mjs` | Checks every line, and writes the tables below: `node docs/plans/theology/lines/check.mjs --write` |

## How a line is made

1. **The Church's own list** where it publishes one, in any language, kept as it prints it. Where it publishes none, or only a part, two named lists that do not copy each other. Eusebius for the first centuries. Wikipedia and Wikidata may lead to a source, and never stand as one.
2. **Checked against a second list,** row by row: what the second list prints stands beside each man.
3. **Where the two disagree, the line keeps the first list's words,** and the table below shows both. Where it does not keep them (a misprint, a man who is not in the line), the reason stands beside it.
4. **A saint has his mark.** No mark, no "St."
   - **One is enough** when it is his own Church's: its list, its calendar, or an act of its Synod. Or another Orthodox Church's own calendar: the Church of Greece's and its publishing house's, the Russian, the Orthodox Church in America's, Georgia's, Serbia's. For Rome its own list and its Martyrology count too, until a priest says otherwise (question 4).
   - **Two are needed** of the lesser witnesses, and the second must not copy the first: an encyclopedia, a book, a private site (saint.gr, azbyka.ru), and the paragraph apart that the English edition of the Russian calendar prints after the calendar's own names. Three men stand on two of these alone: Theophilus and Flavian of Antioch, and Abilios of Alexandria. `check.mjs` refuses a saint who has only one.
   - **Where his own Church marks the saints in its list,** its list decides (Jerusalem, Constantinople, Georgia, Bulgaria, Russia, Serbia, Romania). A man whom only others call a saint stands without "St.", and is asked about. One stands with it: Gavriil of Wallachia, whom a later Synod glorified for the Orthodox Church of Moldova (question 9).
   - **A printed list can be older than the last act of a Synod,** so new glorifications were looked for in each Church, on December 27, 2026: Alexandria's Synod has glorified two of its Patriarchs since its list was made (2009, 2025), and that of Georgia, three days before, six hymn writers, none of them a Catholicos.
5. **An empty field is right, and a guess never is.**
6. **Held against its pages once more, at the end** (December 27, 2026): every `own` letter for letter, or by its numbers where the page is a scan, and the years of every `second`. Nothing was wrong. Of Bishop Sava's book, Serbia's second list, whose pages are pictures, 28 of the 54 entries were read a second time.

## The shape

As Constantinople's file, newest first, with these differences: one row for each man, all his terms in it, and the rows already in order, so nothing needs sorting.

| Field | What it holds |
|---|---|
| `see`, `church`, `backTo` | The file's name; the Church's own name in English; whom its line goes back to |
| `source`, `second` | The list the line follows, and the list or lists it was checked against: publisher, title, address, the day it was read |
| `then`, `also` | Only where they are needed: the list followed for the rows the first does not have, and which rows; a list read for the names alone |
| `marks` | Whose marks the saints carry: a short key, and its source |
| `rows[].saint`, `name`, `served`, `feast` | As in Constantinople's file. `name` is the Church's own English form where it has one, without "St." `served`: "559-570, 593-598"; "2004-" for today; "c. 62" where the source says about; "420s", "late 420s", "320s-360s" where it gives only decades; "748-?" where it knows one end; "before 1313-1334", "after 917" and "9th century" where it says only that; "1472?" where the source itself doubts the year; "" where it gives no years. `feast` ("June 29") only where a source gives it: his own day in the calendar of his first mark, the day he died where it keeps that one. The day of a synaxis only where he has no day of his own |
| `rows[].within` | Only where the list gives one stretch of years for several men together: that stretch. `served` is then empty |
| `rows[].mark` | For a saint: the keys of those who mark him, the first being the one his day comes from |
| `rows[].elsewhere` | A saint's other days: the translation of his relics, a synaxis, or his day in another calendar where it is not the same |
| `rows[].page` | A saint's page in the app, where he has one already |
| `rows[].own` | What the first list prints for him, letter for letter |
| `rows[].second` | What the second list prints for him, his name in English letters, its months and its "about" in English; "" where it does not have him |
| `rows[].why` | Only where the line does not keep the first list's words: the reason |
| `gaps` | The years when nobody is named, and why |
| `overlaps` | Two men at once, and why |
| `outOfOrder` | A man who stands out of the order of his years, and why |
| `sameName` | Two men of one name, to whom the lists give no number: who they are |
| `left` | Men a list names who are not in the line, and why |
| `notMarked` | A man whom somebody marks as a saint and the line does not: whose mark, and why it was not taken |
| `sure` | What a source itself says of a stretch of years: how sure its men and years are, or that they lived in another city |
| `ends` | Only where a line stops before today: the year, and why |

`own`, `second`, `why`, `overlaps`, `outOfOrder`, `sameName`, `left` and `notMarked` are the record. The page needs none of them.

## The twelve

<!-- the twelve: written by check.mjs -->
| The Church | Its line goes back to | Bishops | Saints | With a page | With an icon |
|---|---|---|---|---|---|
| The Greek Orthodox Patriarchate of Jerusalem | St. James the Brother of the Lord | 141 | 24 | 5 | 5 |
| The Greek Orthodox Patriarchate of Antioch and All the East | St. Peter | 165 | 18 | 5 | 5 |
| The Greek Orthodox Patriarchate of Alexandria and All Africa | St. Mark | 124 | 20 | 7 | 7 |
| The Church of Rome | St. Peter | 150 | 70 | 10 | 9 |
| Constantinople | St. Andrew | 268 | 62 | 62 | 24 |
| The Church of Cyprus | St. Barnabas | 76 | 10 | 1 | 1 |
| The Church of Greece | St. Dionysius | 119 | 8 | 2 | 2 |
| The Georgian Orthodox Church | Its first bishop, in the time of St. Nino | 150 | 16 | 0 | 0 |
| The Bulgarian Orthodox Church | Constantinople, 870 | 33 | 2 | 0 | 0 |
| The Russian Orthodox Church | Constantinople, 988 | 65 | 23 | 2 | 2 |
| The Serbian Orthodox Church | Constantinople, by St. Sava, 1219 | 57 | 17 | 1 | 1 |
| The Romanian Orthodox Church | Constantinople, 1359 | 60 | 7 | 1 | 1 |
| **All twelve** |  | 1408 | 277 | 96 | 57 |
<!-- the twelve: end -->

## For whoever builds the page

**What must be answered first:** the ten questions of `for-a-priest.md`, before the page goes live. Nothing in `for-later.md` holds it back: the careful answer to each already stands in the line. If one Church's line should go before the others, it waits only for its own:

| The Church | Its questions | The rows that a "no" would change |
|---|---|---|
| Jerusalem | 3 | "Marks not taken", in its part below |
| Antioch | 1, 2, 3, 5, 6 | Macarius; eleven of its saints; "Marks not taken"; Peter the Fuller and Severus; Paulinus and Evagrius, who are left out |
| Alexandria | 1, 2, 3, 5, 9 | Dioscorus; five of its saints; "Marks not taken"; the men of 457 to 537; Kyrillos Loukaris |
| Rome | 1, 2, 4, 6 | Honorius I; Liberius and Theodore I; the thirty-five whom only Rome has, and the six; the men of 963 to 965 and of 1044 to 1048 |
| Constantinople | 1, 9, 10 | Nestorius; Cyril I Loukaris and the nine, whom the app's file has without "St." today: here a "yes" changes it |
| Cyprus | 2, 3, 7 | Sabinos I, Theophanes, Plutarch and Arkadios II; "Marks not taken"; the years 1260 to 1571 |
| Greece | 6, 8 | Chrysanthos and Damaskinos; whether St. Hierotheus or St. Dionysius stands first |
| Georgia | 7, 8 | The years 1811 to 1917; St. John I |
| Bulgaria | 3, 7, 8 | Macarius and Joachim III; the years 1394 to 1872; Joseph |
| Russia | 6, 7, 8 | Cyprian, Pimen and Dionysius I; Ignatius, who is left out; the years 1700 to 1917; St. Michael |
| Serbia | 3, 7 | Joanikije I; the years 1766 to 1920 |
| Romania | 2, 6, 8, 9 | St. Gavriil, for two of them; Dositei and Ignatie; St. Iachint |

**How far back each list is sure.** One honest sentence for each page, in the place where Constantinople's stands. Each says only what its sources say, in its part below.

| The Church | The sentence |
|---|---|
| Jerusalem | From about 107 to 185 the names of its bishops come from Eusebius, the Church's first historian, who had no years for them. |
| Antioch | In the first three centuries most of the years are a guess of scholars, and from 742 to 1543 its Church keeps an old count whose years are not certain. |
| Alexandria | Almost nothing is known of its Patriarchs from 652 to 727, and from the late 11th century to the 15th many years, and even some names, are not certain. |
| Rome | In the first two centuries the years when each bishop began and ended are not certain, as Rome's own list says. |
| Cyprus | The Church names every Archbishop found in the sources, so an empty stretch does not mean that there was none. |
| Greece | Few of the bishops of Athens before 693 are known by name. From then to 1182 they are known from words written on the Parthenon, then their cathedral, which are hard to read. |
| Georgia | Until the 12th century most of the years are approximate, and many of the bishops are dated only to a decade. |
| Bulgaria | The names of many of its Patriarchs before 1394 are lost, as the Church itself says, and most of the years before then are not certain. |
| Russia | Its first Metropolitan, St. Michael, is known from the Church's tradition, and some of the years before 1281 are not certain. |
| Serbia | Of the Patriarchs between 1391 and 1463 little is known beyond their names. |
| Romania | Few papers of the 15th century name its Metropolitans, so some of their names and years are not certain. |

**The years without a head,** one quiet line each, in the place of the empty years:

| The Church | Years | The line |
|---|---|---|
| Antioch | 702-742 | For forty years, under the caliphs, no Patriarch could be chosen. |
| Cyprus | 1260-1571 | In 1260 the Pope abolished the Archbishop's seat. It was set up again in 1571. |
| Georgia | 1811-1917 | In 1811 the office of Catholicos-Patriarch was abolished, and exarchs under the Holy Synod of Russia governed the Church until 1917. |
| Bulgaria | 1018-1186 | In 1018 the Emperor took Ohrid, and set an archbishop there. The line goes on in Tarnovo in 1186. |
| Bulgaria | 1394-1872 | The Ottomans had taken Tarnovo, and St. Euthymius was sent into exile. There was no Bulgarian Patriarch or Exarch again until 1872. |
| Bulgaria | 1915-1945, 1948-1953 | The Holy Synod governed the Church, under a president whom it elected. |
| Russia | 1700-1917 | No Patriarch was chosen, by the will of Tsar Peter. A locum tenens kept the see until 1721, and then the Most Holy Synod governed the Church. |
| Russia | 1925-1943 | After St. Tikhon no Patriarch was chosen until 1943. St. Peter (Polyansky), hieromartyr, was the locum tenens of the see, and was shot in 1937. His day is September 27. |
| Serbia | 1766-1920 | The Patriarchate was abolished, and the Serbian Church lived in several parts, each with its own head. |

Where a line goes on but its bishops lived in another city, the file says so under `sure`: Jerusalem (1099 to 1187, in Constantinople), Cyprus (691 to 698, by the Hellespont), Athens (1205 to 1387) and Bulgaria (870 to 1018).

**Georgia's mother.** Its own list names none, and its line begins with its own first bishop, so we recommend no door to another line. What the Orthodox Encyclopedia tells: the Emperor Constantine sent the first bishop, St. John, by Leonti Mroveli's account; by that of St. Ephraim the Lesser it was St. Eustathius of Antioch who ordained him, in Georgia, which most historians deny, though the tradition of both Churches keeps it ([its article on him](https://www.pravenc.ru/text/469648.html)). The first Catholicos, St. Peter, was ordained in the 5th century by the Patriarch of Antioch, to whom the Patriarch of Constantinople had sent him, by the Life of Vakhtang Gorgasali ([its article on the see](https://www.pravenc.ru/text/2564526.html)).

**One saint, several days.** Where calendars keep a saint on different days, `feast` has the day of the calendar his mark comes from, and `elsewhere` has the others. None of them is wrong. **St. Clement of Rome:** November 24 in the Greek calendars, here, and on his page in the app; November 25 in the Russian calendar and the Orthodox Church in America's; November 23 in Rome's. His page needs no change.

**Constantinople's file keeps its list word for word,** as its `_note` says. What a priest's answer adds to it (questions 9 and 10) goes into `lib/history/succession.ts`, with its reason.

**Two men stand in two lines,** and must be called the same in both. In the app's Constantinople file both are without "St." today.
- **St. Meletios Pigas** was Patriarch of Alexandria (1590 to 1601), and kept the see of Constantinople as its overseer (1597 to 1598). Alexandria's own list says that he is honored as a saint, and the Church of Greece keeps him on October 13. That is enough: he is "St." in both.
- **Cyril Loukaris** was Patriarch of Alexandria (1601 to 1620), and then of Constantinople. Here he has "St.". Question 9 settles both.

**The first of Greece.** The line begins with St. Hierotheus, and the design's front page with St. Dionysius. Question 8 settles both.

## Who has no page or icon yet

The next job is a life and an icon for each. The order of the best known is our own judgment. Of the eleven Churches' saints, everyone who has a page has an icon of his own too, but St. Linus of Rome, who shares both with other Apostles of the Seventy.

<!-- who is missing: written by check.mjs -->
**181 saints of eleven Churches have no page and no icon.** 56 of them wait for a priest's answer first.

**The best known, 43 of them:**

| Who | Church | Years | Day | Waits for question |
|---|---|---|---|---|
| Barnabas the Apostle | Cyprus | 48-57 | June 11 |  |
| Tikhon | Russia | 1917-1925 | March 25 |  |
| Alexis | Russia | 1354-1378 | February 12 |  |
| Hermogenes | Russia | 1606-1612 | February 17 |  |
| Job | Russia | 1587-1605 | June 19 |  |
| Jonah | Russia | 1448-1461 | March 31 |  |
| Symeon | Jerusalem | ?-c. 107 | April 27 |  |
| Babylas | Antioch | 238-250 | September 4 |  |
| Dionysios | Alexandria | 248-264 | October 3 |  |
| Makarios I | Jerusalem | 314-333 | August 16 |  |
| Hierotheus | Greece | before 52 | October 4 |  |
| Macarius | Russia | 1542-1563 | December 30 |  |
| Antim the Iberian | Romania | 1708-1716 | September 27 |  |
| Euthymius | Bulgaria | 1375-1394 | January 20 |  |
| Michael | Russia | 988-992 | June 15 |  |
| Arsenije I | Serbia | 1233-1263 | October 28 |  |
| Narcissos I | Jerusalem | 185-211 | August 7 |  |
| Alexander | Jerusalem | 213-251 | May 16 |  |
| Euodius | Antioch | no years | September 7 | 2 |
| Ambrosi | Georgia | 1921-1927 | March 16 |  |
| Damasus I | Rome | 366-384 | December 11 | 4 |
| Callistus I | Rome | 218-222 | October 14 | 4 |
| Cornelius | Rome | 251-253 | September 16 | 4 |
| Julius I | Rome | 337-352 | April 12 | 4 |
| Stephen I | Rome | 254-257 | August 2 |  |
| Innocent I | Rome | 401-417 | March 12 | 4 |
| Agapetus I | Rome | 535-536 | April 17 |  |
| Flavian | Antioch | 381-404 | September 27 | 2 |
| Philogonius | Antioch | 319-324 | December 20 | 2 |
| Ephraim | Antioch | 527-545 | June 8 | 2 |
| Eulogius | Alexandria | 581-608 | February 13 |  |
| Proterius | Alexandria | 451-457 | February 28 |  |
| Elijah I | Jerusalem | 494-516 | July 20 |  |
| Zacharias | Jerusalem | 609-632 | February 21 |  |
| Hilarion | Russia | 1051-1054 | October 5 |  |
| Cyprian | Russia | 1375-1406 | September 16 |  |
| Photius | Russia | 1408-1431 | July 2 |  |
| Kirion II (Sadzaglishvili) | Georgia | 1917-1918 | June 27 |  |
| Herakleidios | Cyprus | 57-? | September 17 |  |
| Danilo II | Serbia | 1324-1337 | December 20 |  |
| Jevstatije I | Serbia | 1279-1286 | January 4 |  |
| Iachint | Romania | 1359-1372 | October 28 |  |
| Michael Choniates | Greece | 1182-c. 1222 | July 4 |  |

**The rest, by Church, the oldest first.** A number in brackets is the question he waits for.

- **Jerusalem** (13): Maximos II, within 134-185, September 26; Maximus, 333-348, August 26; Praylios, 417-422, August 27; Peter, 524-552, April 18; Anastasios II, ?-706, February 10; Elijah II, 770-797, January 7; George, 797-807, April 7; Thomas I, 807-820, May 16; Basilios, 820-838, July 2; John VII, 964-966, March 30; Leontios II, 1170-1190, May 14; Euthymios II, before 1223, May 12; Athanasios II, 1224-1236, August 24.
- **Antioch** (8): Serapion, 191-212, October 30; Demetrian, 252-260, November 10 [2]; Cyril, 279-303, July 22 [2]; Flavian II, 498-512, July 20 [2]; Anastasius the Sinaite, 559-570, 593-598, April 20; Gregory, 570-593, April 20 [2]; Anastasius II, 599-609, April 20 [2]; Christopher I, 960-966, May 21 [2].
- **Alexandria** (10): Abilios, 83-95, February 22 [2]; Theonas, 282-300, no day; Achillas, 311-313, June 3 [2]; Theodoros I, 608-610, December 3; Arsenios, 1000-1010, July 11 [2]; Joachim I Pany, 1487-1567, September 17; Sylvester, 1569-1590, February 19; Meletios Pigas, 1590-1601, October 13; Kyrillos III Loukaris, 1601-1620, June 27 [9]; Gerasimos II Palladas, 1688-1710, January 15.
- **Rome** (53): Anacletus (Cletus), 80-92, June 7; Evaristus, c. 99-108, October 27 [4]; Alexander I, c. 108-c. 116, March 16; Sixtus I, c. 117-c. 126, April 3 [4]; Telesphorus, c. 127-c. 137, February 22; Hyginus, 138-c. 142, January 11; Pius I, c. 142-c. 157, July 11; Anicetus, c. 157-c. 168, April 17; Soter, c. 168-c. 177, April 22 [4]; Eleutherius, c. 177-c. 185, May 26; Victor I, c. 186-c. 197, July 28; Zephyrinus, 198-c. 217, December 20 [4]; Urban I, 222-230, February 12; Pontian, 230-235, August 13 [4]; Anterus, 235-236, August 5; Fabian, 236-250, August 5; Lucius I, 253-254, March 5 [4]; Dionysius, 259-268, December 26 [4]; Felix I, 269-274, December 30 [4]; Eutychian, 275-283, December 8 [4]; Caius, 283-296, August 11; Marcellinus, 296-304, June 7; Marcellus I, 306-309, June 7; Eusebius, 309, August 17 [4]; Miltiades (Melchiades), 311-314, April 10; Mark, 336, October 7; Liberius, 352-366, August 27 [2]; Siricius, 384-399, November 26 [4]; Anastasius I, 399-401, December 19 [4]; Zosimus, 417-418, December 26 [4]; Boniface I, 418-422, September 4 [4]; Sixtus III, 432-440, August 19 [4]; Hilarius, 461-468, February 28 [4]; Simplicius, 468-483, March 10 [4]; Felix III, 483-492, March 1 [4]; Gelasius I, 492-496, November 21 [4]; Symmachus, 498-514, July 19; Hormisdas, 514-523, August 6 [4]; John I, 523-526, May 18 [4]; Felix IV, 526-530, October 12 [4]; Silverius, 536-537, June 20; Boniface IV, 608-615, May 8 [4]; Deusdedit (Adeodatus I), 615-618, November 8 [4]; Theodore I, 642-649, May 18 [2]; Eugene I, 654-657, June 2; Vitalian, 657-672, January 27 [4]; Leo II, 682-683, July 3; Benedict II, 684-685, May 8 [4]; Sergius I, 687-701, September 8 [4]; Gregory II, 715-731, February 11 [4]; Gregory III, 731-741, December 10 [4]; Zachary, 741-752, March 15; Leo IV, 847-855, July 17 [4].
- **Cyprus** (7): Sabinos I, 403-?, May 12 [2]; Gregory I, 6th century, March 5; Plutarch, before 620-627, June 5 [2]; Arkadios II, 627-641, August 29 [2]; Damianos, 8th century, December 8; Sophronios I, 8th century, December 8; Theophanes, 9th century, May 12 [2].
- **Greece** (4): Narcissus, 2nd century, October 31; Publius, 2nd century, March 13; Leonides, ?-c. 250, April 15; Anthimos I the Confessor, ?-1366, no day.
- **Georgia** (14): John I, 320s-360s, May 23; Peter I, 460s-?, November 30; Samuel I, c. 500, November 30; Mamai, c. 720-744, May 3; Sarmean, 770s, August 21; Hilarion, late 850s, October 5; Arsenius I the Great, c. 860-887, September 25; John IV, c. 980-1001, March 3; Melchizedek I, c. 1010-1033, January 24; Nicholas VIII, 1584-1589, February 18; Evdemoz I, 1632-1642, October 4; Joseph, 1755-1764, October 17; Anton II, 1788-1811, December 21; Callistratus, 1932-1952, January 21.
- **Bulgaria** (1): Joachim I, before 1235-1246, January 18.
- **Russia** (11): John II, 1076-1089, October 5; Constantine I, 1156-1159, June 5; Cyril II, 1242-1281, October 5; Maximus, 1283-1305, December 6; Theognostus, 1328-1353, March 14; Dionysius I, 1384-1385, June 26; Theodosius, 1461-1464, October 5; Philip I, 1464-1473, October 5; Gerontius, 1473-1489, May 28; Simon, 1495-1511, October 5; Joasaph, 1539-1542, July 27.
- **Serbia** (13): Sava II, 1263-1271, February 8; Jakov, 1286-1292, February 3; Jevstatije II, 1292-1309, August 16; Sava III, 1309-1316, July 26; Nikodim, 1317-1324, May 11; Joanikije II, 1338-1354, September 3; Jefrem, 1375-1380, 1389-1390, June 15; Spiridon, 1380-1389, June 15; Kirilo I, 1409-1418, August 30; Nikon, 1418-after 1435, August 30; Makarije, 1557-1571, August 30; Pajsije, 1614-1648, October 2; Gavrilo I, 1648-1655, December 13.
- **Romania** (4): Maxim Brancovici, 1505-1508, January 18; Neofit the Cretan, 1738-1753, June 16; Gavriil Bănulescu-Bodoni, 1808-1812, March 30 [9]; Grigorie IV Dascălul, 1823-1829, 1833-1834, June 22.

**Constantinople:** each of its saints has a page. 38 have no icon of their own in the app: Castinos, Nectarius*, Arsacius*, Atticus*, Sisinius I, Maximian*, Flavian*, Gennadios I*, Macedonius II, John II, Epiphanius, John III Scholastikos, John IV the Fasting*, Cyriacus (Cyril), Thomas I, Thomas II, John V, Constantine I, Theodore I, George I, Paul III, Callinicus I, Cyrus, Antonios II Kauleas, Stephanos II, Tryphon, Nicholas II Chrysovergis, Sergius II, Efstathius, Constantine III Leichoudis, John VIII Xifilinos, Kosmas I of Jerusalem, Leo Styppis, Arsenios Autoreianos, Joseph I, Athanasius I, Philotheos Kokkinos, Dionysios I. A star: the new design has found one for him (`../../v2.1/suggestions/notes/72-orthodox-history/README.md`, "The saints' icons").
<!-- who is missing: end -->

## Jerusalem

<!-- jerusalem: written by check.mjs -->
**141 bishops, 24 saints.** From James the Brother of God, ?-62, to Theophilos III, 2005-.

- **The line follows:** [The Greek Orthodox Patriarchate of Jerusalem, "Επίσκοποι Ιεροσολύμων - Ἀποστολική Διαδοχή"](https://jerusalem-patriarchate.info/%CF%80%CE%B1%CF%84%CF%81%CE%B9%CE%AC%CF%81%CF%87%CE%B7%CF%82/%CE%B5%CF%80%CE%B9%CF%83%CE%BA%CE%BF%CF%80%CE%BF%CE%B9-%CE%B9%CE%B5%CF%81%CE%BF%CF%83%CE%BF%CE%BB%CF%85%CE%BC%CF%89%CE%BD-%CE%B1%CF%80%CE%BF%CF%83%CF%84%CE%BF%CE%BB%CE%B9%CE%BA%CE%B7-%CE%B4%CE%B9/) ([2](https://en.jerusalem-patriarchate.info/patriarch/apostolic-succession/)), read 2026-12-27. "Bishops of Jerusalem, Apostolic Succession", 141 of them, numbered, in Greek and in English. The first forty-three are its bishops, the rest its patriarchs. It gives one stretch of years for the 4th to the 15th together, one for the 16th to the 29th, and one year for the 31st to the 33rd
- **Checked against:** [Orthodox Encyclopedia (Moscow), "Иерусалимская Православная Церковь: Список Иерусалимских патриархов"](https://www.pravenc.ru/text/293788.html), read 2026-12-27. For most of the first thirty it gives only how long each served
- **Also read:** [Eusebius of Caesarea, "Church History, Book IV, chapter 5; Book V, chapter 12; Book VI, chapter 10"](https://www.ccel.org/ccel/schaff/npnf201.iii.ix.v.html) ([2](https://www.ccel.org/ccel/schaff/npnf201.iii.x.xiii.html), [3](https://www.ccel.org/ccel/schaff/npnf201.iii.xi.x.html), [4](https://www.ccel.org/ccel/schaff/npnf201.iii.xvii.xxvii.html)), read 2026-12-27. Translated by A. C. McGiffert, 1890, in the public domain. For the names and the order of the first thirty-eight. He has them all in the line's order but one, Symmachos before Gaius II; the second Maximus and Antoninus only in his Chronicle, as the translator notes
- **Also read:** [The Greek Orthodox Patriarchate of Jerusalem, "Ἁγιοταφιτικόν Ἡμερολόγιον 2025"](https://jerusalem-patriarchate.info/wp-content/uploads/2025/03/GREEK_CALENDAR_OF_PATRIARCHATE_2025_R.pdf), read 2026-12-27. Its short history of the see. For its list and its calendar see "marks"
- **Whose mark, "jerusalem"** (24): [The Greek Orthodox Patriarchate of Jerusalem, "Ἁγιοταφιτικόν Ἡμερολόγιον 2025"](https://jerusalem-patriarchate.info/wp-content/uploads/2025/03/GREEK_CALENDAR_OF_PATRIARCHATE_2025_R.pdf) ([2](https://ar.jerusalem-patriarchate.info/wp-content/uploads/2025/03/ARABIC_CALENDAR_OF_PATRIARCHATE-2025_R.pdf)), read 2026-12-27. The Patriarchate's own yearbook for 2025, in Greek and in Arabic. It prints the same list of its 141 bishops (pages 154 to 159; in the Arabic, 196 to 204), with "Saint" and a day beside twenty-four of them. They are the saints of this line, on those days. Its calendar was read whole too: it names a few saints for each day, and has eight of them, on the same days. The days are the church's own. Two of the twenty-four have no mark but this one: Maximos II and Elijah II
- **Whose mark, "greece"** (14): [The Church of Greece, "Συναξαριστής"](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/dekembrios) ([2](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/phebrouarios), [3](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/martios), [4](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/aprilios), [5](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/maios), [6](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/ioulios), [7](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/augoustos), [8](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/septembrios), [9](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/oktobrios), [10](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/noembrios)), read 2026-12-27. Its own calendar of saints, on its own site. The whole year was read. It names a John (March 30), an Anastasius (February 10), a Euthymius (May 12) and a Peter (November 26) without a number; they are taken here as the Patriarchate's list has them. It has the Leontios of May 14 die in 929, which would be the first of the name; the Patriarchate's list has the second. On August 16 it has a Makarios, Archbishop, without a city, who is not taken for its mark
- **Whose mark, "greek"** (13): [saint.gr, a Greek synaxarion, "Ορθόδοξος Συναξαριστής"](https://www.saint.gr/searchalphabet.aspx), read 2026-12-27. It has Peter (November 26) and Euthymius (May 12) out of the old calendar of Jerusalem (the Kanonarion), without a number. They are taken here as the Patriarchate's list has them, though the encyclopedia dates that calendar to the 7th century, long before Euthymios II. For a priest. Its John of March 30 and its Anastasius of February 10 seem to be other men than those of the Patriarchate's list, so they are no mark here (see "notMarked"). It puts an asterisk on a saint whom it could not confirm; the page of each man marked here was read, and none has one
- **Whose mark, "english"** (20): [Sretensky Monastery, Moscow, "Orthodox Calendar"](https://orthochristian.com/calendar/20261023.html), read 2026-12-27. The Russian calendar in its English edition, by the church's own date. The whole year was read; the page of a day is https://orthochristian.com/calendar/2026MMDD.html. After the calendar's own names it prints, nearly every day, a paragraph apart with more saints, some of them Western. Its Russian edition has no such paragraph. In that paragraph alone it has Narcissos I, Makarios I, Maximus, Praylios, Elijah I, Peter, Zacharias, Modestos, Anastasios II, George, Thomas I, Basilios and Athanasios II
- **Whose mark, "synaxaristes"** (15): [synaxarion.gr, after the publishing house of the Church of Greece, "ΜΕΓΑΣ ΣΥΝΑΞΑΡΙΣΤΗΣ"](https://www.synaxarion.gr/gr/index.aspx) ([2](https://www.synaxarion.gr/gr/sid/961/sxsaintinfo.aspx), [3](https://www.synaxarion.gr/gr/sid/2792/sxsaintinfo.aspx), [4](https://www.synaxarion.gr/gr/sid/311/sxsaintinfo.aspx), [5](https://www.synaxarion.gr/gr/sid/3194/sxsaintinfo.aspx), [6](https://www.synaxarion.gr/gr/sid/3080/sxsaintinfo.aspx), [7](https://www.synaxarion.gr/gr/sid/2967/sxsaintinfo.aspx), [8](https://www.synaxarion.gr/gr/sid/4125/sxsaintinfo.aspx), [9](https://www.synaxarion.gr/gr/sid/4441/sxsaintinfo.aspx), [10](https://www.synaxarion.gr/gr/sid/1288/sxsaintinfo.aspx), [11](https://www.synaxarion.gr/gr/sid/2210/sxsaintinfo.aspx), [12](https://www.synaxarion.gr/gr/sid/1483/sxsaintinfo.aspx), [13](https://www.synaxarion.gr/gr/sid/2402/sxsaintinfo.aspx), [14](https://www.synaxarion.gr/gr/sid/2083/sxsaintinfo.aspx), [15](https://www.synaxarion.gr/gr/sid/3163/sxsaintinfo.aspx), [16](https://www.synaxarion.gr/gr/sid/3129/sxsaintinfo.aspx)), read 2026-12-27. "Great Synaxaristes". The site says that its lives are copied, with his blessing, from the book of this name by Bishop Agathangelos of Fanarion, which Apostoliki Diakonia, the publishing house of the Church of Greece, publishes. Its whole list of names was read. It does not have Maximos II, Makarios I, Praylios, Elijah II, George, Thomas I, Basilios, John VII and Athanasios II. It has Peter and Euthymius out of the old calendar of Jerusalem too, without a number. Its Anastasius of February 10 is the one of 706. Its John of March 30 is "one of the ancient Patriarchs", as on saint.gr, and is no mark here (see "notMarked"). On August 16 it has a Makarios without a city, who it says is perhaps one of the Archbishops of Jerusalem: no mark either. The other links are their own pages, in the order of the line, oldest first
- **Whose mark, "encyclopedia"** (12): [Orthodox Encyclopedia (Moscow), "The same list"](https://www.pravenc.ru/text/293788.html) ([2](https://www.pravenc.ru/text/114856.html), [3](https://www.pravenc.ru/text/2463535.html)), read 2026-12-27. It says that it marks the Patriarchs who are honored in the Orthodox Church of Jerusalem, eleven of them, and gives a day only for those in the Russian calendar. Nobody here is a saint by its mark alone. Leontios II is not marked in the list; its own article on him calls him a saint, with the day May 14 (the third address). Its own article on Anastasios II (the second address) does not call him a saint, and says that many scholars doubt that there was such a Patriarch; it tells that Patriarch Constantius I of Constantinople took the Anastasius of February 10 for him
- **Of the years 107-185:** Eusebius had the names and not the years. He says of the bishops before the siege under Hadrian: "The chronology of the bishops of Jerusalem I have nowhere found preserved in writing; for tradition says that they were all short lived." Of those after it he gives the names alone (Book V, chapter 12).
- **Of the years 638-706:** The second list says that after St. Sophronios the see was kept by locum tenentes: Sergius of Joppa, Stephen of Dor, John of Philadelphia.
- **Of the years 1099-1187:** The Patriarchate's calendar says that its Patriarchs were then in exile in Constantinople for 88 years, and that the Abbot of the Lavra of St. Sabbas stood in their place in Jerusalem.

**The saints:** James the Brother of God (October 23) [jerusalem, greece, greek, synaxaristes, encyclopedia, english]; Symeon (April 27; September 18 also in the Church of Greece's calendar) [jerusalem, greece, greek, synaxaristes, encyclopedia, english]; Maximos II (September 26) [jerusalem]; Narcissos I (August 7) [jerusalem, greece, greek, synaxaristes, encyclopedia, english]; Alexander (May 16; December 12 also in the Greek and the Russian calendars) [jerusalem, greece, greek, synaxaristes, encyclopedia, english]; Makarios I (August 16; February 27 in the English edition of the Russian calendar) [jerusalem, encyclopedia, english]; Maximus (August 26; May 9 in the Great Synaxaristes, on saint.gr and, beside August 26, in the English edition of the Russian calendar) [jerusalem, greek, synaxaristes, english]; Kyrill I (March 18) [jerusalem, greece, greek, synaxaristes, encyclopedia, english]; Praylios (August 27) [jerusalem, english]; Juvenalios (July 2) [jerusalem, greece, greek, synaxaristes, encyclopedia, english]; Elijah I (July 20) [jerusalem, synaxaristes, english]; Peter (April 18; November 26 in the Greek calendars and in the English edition of the Russian one) [jerusalem, greece, greek, synaxaristes, english]; Zacharias (February 21; January 31 and October 28 in the old calendar of Jerusalem) [jerusalem, greece, greek, synaxaristes, encyclopedia, english]; Modestos (December 18; December 16 in the Greek calendars and in the English edition of the Russian one) [jerusalem, encyclopedia, greece, greek, synaxaristes, english]; Sophronios I (March 11) [jerusalem, greece, greek, synaxaristes, encyclopedia, english]; Anastasios II (February 10) [jerusalem, greece, synaxaristes, encyclopedia, english]; Elijah II (January 7) [jerusalem]; George (April 7) [jerusalem, english]; Thomas I (May 16) [jerusalem, english]; Basilios (July 2) [jerusalem, english]; John VII (March 30) [jerusalem, greece]; Leontios II (May 14) [jerusalem, greece, greek, synaxaristes, encyclopedia, english]; Euthymios II (May 12) [jerusalem, greece, greek, synaxaristes]; Athanasios II (August 24) [jerusalem, english].

**Marks not taken**

| Who | Whose mark | Why he is not a saint in the line |
|---|---|---|
| Euthymios I | The English edition of the Russian calendar, May 13 | It has "Euthymius, patriarch of Jerusalem (1084)", only in its paragraph apart. The Patriarchate's own list has him without "Saint", and keeps the second of the name on the day before. For a priest. |
| Sallustios | The Great Synaxaristes, July 23 (https://www.synaxarion.gr/gr/sid/4483/sxsaintinfo.aspx) | It tells that he was Patriarch from 486 to 494, and that he ordained St. Sabbas a priest. No other calendar we read has him. The Patriarchate's own list has him without "Saint". For a priest. |
| Martyrios | The English edition of the Russian calendar, April 13 | It has "Martyrius, patriarch of Jerusalem (486)", only in its paragraph apart. No other calendar we read has him. The Patriarchate's own list has him without "Saint". For a priest. |
| Anastasios I | The Greek calendar on saint.gr, February 10 | It says that its Anastasius lost his throne for standing by the Council of 451, which would be the first of the name. The Patriarchate's own list has him without "Saint", and keeps this day for Anastasios II, as the encyclopedia, the Great Synaxaristes and the English edition of the Russian calendar do. For a priest. |
| John II | saint.gr, the Great Synaxaristes and the English edition of the Russian calendar, March 30, and the Orthodox Encyclopedia's own article on him | The two Greek ones have a John who was one of the first Patriarchs of Jerusalem and died in peace. The third has "John II, patriarch of Jerusalem (5th c.)", in its paragraph apart. The encyclopedia (https://www.pravenc.ru/text/469632.html) calls John II a saint, with days in old Georgian and Armenian calendars, March 19, 20 and 29; its list does not. The Patriarchate's own list has him without "Saint", and keeps March 30 for John VII. For a priest. |
| Zambdas | The Orthodox Encyclopedia's heading for him | A Western calendar only, February 19. |
| Ephraim | The Orthodox Encyclopedia's heading for him | Old Byzantine books, May 12 and November 7, and a Western calendar, April 4. The Patriarchate's own list has him without "Saint", and no calendar of today that we read has him. |
| Zacheos | The Orthodox Encyclopedia's heading for him | A Western calendar only, August 23. |

**Years with nobody**

| Years | Why |
|---|---|
| 62-107 | Symeon stands here. The list gives only the year he died. |
| 107-111 | Justus stands here. The list gives only his last year. |
| 211-213 | Narcissos had withdrawn, as Eusebius tells (Church History VI.9 and 10), and Dios, Germanion and Gordios were bishops one after another. The list has the three under the one year 213. |
| 348-350 | The list ends Maximus in 348 and begins St. Kyrill I in 350. The second list has both in 350 or 351. |
| 638-706 | Anastasios II stands here. The list gives only his last year. The second list has three locum tenentes after St. Sophronios, then a Theodore, and Anastasius named in 692. |
| 735-745 | The list ends John V in 735 and begins Theodoros in 745. The second list says only that Theodore began after 735. |
| 844-855 | The list ends Sergios I in 844 and begins Solomon in 855. The second list has Sergius until 859. |
| 860-862 | The list ends Solomon in 860 and begins Theodosios in 862. The second list has Solomon until about 865. |
| 937-950 | The list ends Christodoulos in 937 and begins Agathon in 950. The second list begins Christodulus in 936 or 937, and has him until 950. |
| 978-980 | The list ends Thomas II in 978 and begins Joseph II in 980. The second list has 979, and 980 or 981. |
| 1005-1012 | By the second list, Patriarch Arsenius of Alexandria kept the see as its locum tenens from 1005 to 1010, and Theophilus began in 1011 or 1012. |
| 1191-1223 | Mark II stands here from 1191, and Euthymios II before 1223. The list does not say when the one ended and the other began. |
| 1236-1298 | Sophronios III stands here from 1236, and Gregorios I until 1298. The list does not say when the one ended and the other began. |
| 1298-1313 | The list has Thaddeos in the one year 1298, and says of Athanasios III only "prior to 1313". The second list has Athanasius from before 1303. |
| 1368-1376 | The list ends Lazaros in 1368 and begins Dorotheos I in 1376. The second list has Arsenius here, from about 1360 to 1370, whom the first has in 1344. |
| 1460-1468 | The list has James II about 1460 and Abraham in 1468. The second list has Joachim until 1463 or 1464. |
| 1493-1503 | The list ends Gregorios III in 1493 and has Markos III in the one year 1503. The second list begins Dorotheus II in 1491. |
| 1931-1935 | Damianos I died in 1931 and Timotheos I began in 1935, by both lists. The second gives the days: August 14, 1931 and July 22, 1935. |
| 1955-1957 | Timotheos I ended in 1955 and Benedictos I began in 1957, by both lists. The second gives the days: December 31, 1955 and March 1, 1957. |

**Two at once**

| Who | Why |
|---|---|
| Joannicios, Sophronios II | The list prints these years, and they cross. The second list has Nicephorus from 1020 to after 1048, Joannicius without years, and Sophronius from before 1059 to after 1064. |

**Named in a list, and not in the line**

| Who | Years | In | Why he is not in the line |
|---|---|---|---|
| Gerasimus | 1346 - Oct. 1349 | the Orthodox Encyclopedia | Only the second list has him. |
| Gabriel Vrula | c. 1309 | the Orthodox Encyclopedia | Only the second list has him. |
| Sophronius, of 1291 | 1291-1303 | the Orthodox Encyclopedia | Only the second list has him, as the fourth of the name. |
| Theophanes, of the 13th century | beginning of the 13th century | the Orthodox Encyclopedia | Only the second list has him, as the first of the name. |
| Sabas, before Symeon II | no years | the Orthodox Encyclopedia | Only the second list has him, as the first of the name. |
| Arsenius | 1005 - 4 July 1010 | the Orthodox Encyclopedia | The second list says that he was Patriarch of Alexandria, and kept the see as its locum tenens. He stands in Alexandria's line. |
| Agapius | 984-985 | the Orthodox Encyclopedia | Only the second list has him, between Joseph II and Orestis. |
| Theodore, before 787 | before 787 | the Orthodox Encyclopedia | Only the second list has him. |
| Theodore, of the 7th century | c. 668 or before 681 | the Orthodox Encyclopedia | Only the second list has him. |
| John of Philadelphia | after 649 | the Orthodox Encyclopedia | The second list says that he kept the see as its locum tenens. The first list does not have him. |
| Stephen of Dor | before 649 | the Orthodox Encyclopedia | The second list says that he kept the see as its locum tenens. The first list does not have him. |
| Sergius of Joppa | no years | the Orthodox Encyclopedia | The second list says that he kept the see as its locum tenens. The first list does not have him. |
| Theodosius, of 451 | end of 451 - 453 | the Orthodox Encyclopedia | The second list calls him a Monophysite, and has him between the two terms of Juvenalios. The first list does not have him. |
| Hilarius | the 360s to c. 378 | the Orthodox Encyclopedia | The second list calls him an Arian, in the years when St. Kyrill I was away from his see. The first list does not have him. |
| Heraclius | the 360s or 370s | the Orthodox Encyclopedia | The second list calls him an Arian, in the years when St. Kyrill I was away from his see. The first list does not have him. |
| Irenaeus | c. 355 - c. 362 | the Orthodox Encyclopedia | The second list calls him an Arian, in the years when St. Kyrill I was away from his see. The first list does not have him. |
| Elias, of the 2nd century | c. 3 years | the Orthodox Encyclopedia | Only the second list has him, between Julian II and Capito. Eusebius does not have him. |
| Kyriakos, hieromartyr | under Julian, 361-363 | the Greek and the Russian calendar | The Greek calendar names him on October 28 as the Bishop of Jerusalem who had shown St. Helena the Cross, and the Russian calendar has him on the same day as Patriarch of Jerusalem (363). Its English edition calls him a chorepiscopus, a bishop of the country. No list of Jerusalem has him in that time, when St. Kyrill I was its bishop. The second list gives the name Cyriacus beside the fifteenth bishop, Judas. For a priest. |
| Paphnutius, hieromartyr | no years | the Russian calendar | It has him as Bishop of Jerusalem on April 19. The encyclopedia says that no list of its bishops has him. |
| Silvester | no years | the Greek calendar | The Greek calendar names a Patriarch Silvester on March 1, out of the old calendar of Jerusalem, and says that it is not known of which city. The encyclopedia says that no list of Jerusalem has him. |
| Salomptinos | no years | the Greek calendar | The Greek calendar names him as Bishop of Jerusalem on July 24, out of the old calendar of Jerusalem, and calls him unknown. No list has him. |
| Aer | no years | the Church of Greece's calendar | It names him on December 6 as Bishop of Jerusalem. The Greek calendar on saint.gr has an Archbishop Aeros on December 8, out of the old calendar of Jerusalem, and thinks that the two are one man. No list has him. |
| Modestos, hieromartyr | died in 389, by this calendar | the Church of Greece's calendar, and the English edition of the Russian one | The first names him on December 18 as Archbishop of Jerusalem, beside the Modestos of December 16, who is in the line, and so does the second ("Modestus I, archbishop of Jerusalem", 4th century). By both lists John II was the bishop in 389. |

**Where the line does not keep the first list's own words**

| In the line | The list prints | Why |
|---|---|---|
| Gerasimos I, 1891-1897 | Γεράσιμος Α΄ 1891-1897 / Gerasimos I 1891-1896 | The English of the list ends him in 1896, its Greek in 1897. The Greek is kept, and the second list agrees with it. |
| Theophanis III, 1608-1644 | Θεοφάνης Γ΄ 1608-1644 / Thephanis III 1608-1644 | The English of the list prints "Thephanis". Its Greek has Theophanis. |
| Euthymios II, before 1223 | Εὐθύμιος Β΄ πρό τοῦ 1223 / Euthimios II prior to 1223 | The English of the list prints "Euthimios" here, and "Euthymios" for the first of the name. |
| Theophilos I, 1012-1020 | Θεόφιλος Α΄ 1012-1020 / Thephilos II 1012-1020 | The English of the list prints "Thephilos II". Its Greek has Theophilos the First, and the Second stands in it from 1417. |
| Christodoulos, ?-937 | Χριστόδουλος …. – 937 / Christdoulos… …..-937 | The English of the list prints "Christdoulos". Its Greek has Christodoulos. |
| Elijah II, 770-797 | Ἠλίας Ε΄ 770-797 / Elijah V 770-797 | The list prints "the Fifth" (Ε΄), in Greek and in English, between Elijah I and Elijah III. He is the second of the name in it, and the second list and the Patriarchate's yearbook have him so. |
| Peter, 524-552 | Πέτρος 524-552 / Peter 534-552 | The English of the list begins him in 534, its Greek in 524. The Greek is kept, and the second list agrees with it. |
| Gaius II, within 134-185 | Γάϊος Β΄ «» / Guius II “” | The English of the list prints "Guius". Its Greek has Γάϊος, Gaius. |
| Gaius I, within 134-185 | Γάϊος Α΄ «» / Guius I “” | The English of the list prints "Guius". Its Greek has Γάϊος, Gaius. |

**Where the second list differs**

| The line | The second list |
|---|---|
| Procopios II, 1873-1875 | Procopius II, Dec. 1872 - 26 Feb. 1875 |
| Athanasios V, 1827-1845 | Athanasius V, 15 Jan. 1827 - 16 Dec. 1844 |
| Sophronios V, 1771-1775 | Sophronius VI, 17 Apr. 1770/71 - 24 Dec. 1774 |
| Nektarios, 1660-1669 | Nectarius, 7 Apr. 1661 - 19 Jan. 1669 |
| Herman, 1537-1579 | Germanus, 1534 - 3 May 1579 |
| Dorotheos II, after 1506-1537 | Dorotheus II (Atallah), 1491-1534 |
| Markos III, 1503 | Mark, named in Sept. 1469, before James II |
| Gregorios III, 1468-1493 | Gregory III, end of the 15th century, after James II |
| James II, c. 1460 | James II, died 1482, after Abraham and Mark |
| Athanasios IV, 1452-1460 | Athanasius IV, c. 1452-1460, before Theophanes III |
| Theophanis II, 1450-1452 | Theophanes III, the 1450s, after Athanasius IV |
| Joachim, 1431-1450 | Joachim, before 1437-1463/64 |
| Theophanis I, 1424-1431 | Theophanes II, died after 1430 |
| Theophilos II, 1417-1424 | Theophilus II, before 1419 - c. 1424 |
| Dorotheos I, 1376-1417 | Dorotheus I, before 1377/78 - between 1405 and 1419 |
| Arsenios, 1344 | Arsenius, c. 1360-1370 |
| Lazaros, after 1334-1368 | Lazarus, before 1340 - c. 1342, Oct. 1349 - after 1368 |
| Gregorios II, 1332 | Gregory II, c. 1316 - before 1340 |
| Athanasios III, before 1313-1334 | Athanasius III, before 1303 - after 1308, with a break |
| Gregorios I, ?-1298 | Gregory I, before 1274 - beginning of 1291 |
| Sophronios III, 1236-? | Sophronius III, c. 1254 |
| Athanasios II, 1224-1236 | Athanasius II, before 1229 - 23 Aug. 1244 |
| Euthymios II, before 1223 | Euthymius II, after 1204 - 13 Dec. 1223 |
| Mark II, 1191-? | Mark II, end of 1189/beginning of 1190 - after 24 Feb. 1195 |
| Dositheos I, 1191 | Dositheus I, c. 1185 - Sept./Oct. 1189 |
| Leontios II, 1170-1190 | Leontius II, c. 1174/75 - 14 May 1185 |
| Nicephoros II, 1166-1170 | Nicephorus II, before 2 Mar. 1166 - after 11 July 1173 |
| John IX, 1156-1166 | John IX, named 12 May 1157 |
| Nicolaos, ?-1156 | Nicholas, before Feb. 1122 - 26 Jan. 1156 |
| John VIII, 1106-1156 | John VIII, from 1106/07, before Sabas II |
| Savvas, 1106-? | Sabas II, named in 1117/18, after John VIII |
| Symeon II, 1084-1106 | Symeon, before 1092 - July 1099 or 1106 |
| Euthymios I, ?-1084 | Euthymius I, after 1083 |
| Sophronios II, 1040-1059 | Sophronius II, before 1059 - after 1064 |
| Joannicios, 1020-1084 | Joannicius, no years |
| Nicephoros I, 1020-? | Nicephorus, 11 July 1020 - after 1048 |
| Orestis, 983-1005 | Orestes, Jan./Feb. 986 - June/July 1005 |
| Joseph II, 980-983 | Joseph, 980/1-984 |
| Thomas II, 969-978 | Thomas II, 969-979 |
| Agathon, 950-964 | Agathon, 951-964 |
| Christodoulos, ?-937 | Christopher (Christodulus), May 936/Mar. 937-950 |
| Leontios I, 912-929 | Leontius, probably 911-928 |
| Elijah III, 878-907 | Elias III (IV), c. 880-907 |
| Theodosios, 862-878 | Theodosius, before 867-880 |
| Solomon, 855-860 | Solomon, c. 860-865 |
| Sergios I, 842-844 | Sergius, 843-859 |
| John VI, 838-842 | John VI, 839-843 |
| Basilios, 820-838 | Basil, 821-839 |
| Thomas I, 807-820 | Thomas, 807-821 |
| Theodoros, 745-770 | Theodore I, after 735 - after 767 |
| John V, 706-735 | John V, 705-735 |
| Anastasios II, ?-706 | Anastasius II, named in 692 |
| Sophronios I, 634-638 | Sophronius I, 634 - 639 |
| Modestos, 632-634 | Modestus, 632 - end of 633/beginning of 634, locum tenens from 614 |
| Zacharias, 609-632 | Zacharias, 609 - before 631, from 614 a captive in Persia |
| Isaacios, 601-608 | Hesychius (Isaacius), 601-609 |
| Amos, 594-601 | Amos, 595-601 |
| John III, 516-523 | John III, 1 Sept. 516 - 20 Apr. 524 |
| Sallustios, 486-493 | Sallustius, 486 - 23 July 494 |
| Juvenalios, 422-458 | Juvenal, 422 - end of 451, 453 - 2 July 458 |
| Kyrill I, 350-386 | Cyril I, 350/1 - c. 355, 362-366, 378-386 |
| Maximus, 333-348 | Maximus III, 333-350/1 |
| Mazavanis, 251-260 | Marzabanes, 250-260 |
| Alexander, 213-251 | Alexander, hieromartyr, from the 200s to 250 |
| Narcissos I, 185-211 | Narcissus, from the 180s to 212 |
| Symmachos, within 134-185 | Symmachus, c. 2 years, before Gaius II |
| Gaius II, within 134-185 | Gaius II, c. 1 year, after Symmachus |
| Mark, within 134-185 | Mark I, c. 135 - c. 143 or 156 |
| Judas, within 111-134 | Judas (Cyriacus), c. 135 |
| Philip, within 111-134 | Philip (Benjamin II), c. 124 |
| Justus I or Judas, ?-111 | Justus (Judas), c. 107 - c. 111 |
| Symeon, ?-c. 107 | Symeon, kinsman of the Lord, hieromartyr, c. 62 - c. 106/7 |
| James the Brother of God, ?-62 | James, brother of the Lord, c. 33 - c. 61/62 |

**Not in the second list:** Thaddeos, 1298.
<!-- jerusalem: end -->

## Antioch

<!-- antioch: written by check.mjs -->
**165 bishops, 18 saints.** From Peter the Apostle, to John X, 2012-.

- **The line follows:** [Asad Rustum, historian of the See of Antioch, "كنيسة مدينة الله أنطاكية العظمى"](https://www.safahat.org/books/25308516/0.2/) ([2](https://www.safahat.org/books/70353805/0/), [3](https://www.safahat.org/books/17413716/0/)), read 2026-12-27. "The Church of the City of God, Great Antioch", three parts, printed in 1958; the text is in the public domain, as the edition of the Hindawi Foundation (2021) says itself. Each part ends with a list: 34 to 634, 634 to 1511, 1453 to 1928
- **And then:** [The Greek Orthodox Patriarchate of Antioch and All the East, "Predecessor Patriarchs"](https://antiochpatriarchate.org/en/patriarchs/), read 2026-12-27. For: Alexander III, Theodosius VI, Elias IV and Ignatius IV
- **And then:** [The Greek Orthodox Patriarchate of Antioch and All the East, "Election as Patriarch and Enthronement"](https://antiochpatriarchate.org/category/election-and-enthronement-of-patriarch-john-x/), read 2026-12-27. For: John X
- **Checked against:** [Orthodox Encyclopedia (Moscow), "Антиохийская Православная Церковь: Хронологический список Антиохийских Патриархов"](https://www.pravenc.ru/text/115764.html), read 2026-12-27. It rests on the lists of C. Karalevsky and V. Grumel, checked against the sources and the years of Archimandrite Porphyrius (Uspensky)
- **Also read:** [Eusebius of Caesarea, "Church History, Book III, chapters 22 and 36"](https://www.ccel.org/ccel/schaff/npnf201.iii.viii.xxii.html) ([2](https://www.ccel.org/ccel/schaff/npnf201.iii.viii.xxxvi.html), [3](https://www.ccel.org/ccel/schaff/npnf201.iii.xvii.xxvi.html)), read 2026-12-27. Translated by A. C. McGiffert, 1890, in the public domain. He names the nineteen from Euodius to Tyrannus, in the order of the line (the translator's table of them). He calls Euodius the first bishop, and St. Ignatius "second in succession to Peter"
- **Also read:** [Bishop Demetri (Khoury) of the Antiochian Orthodox Archdiocese of North America, "Primates of the Apostolic See of Antioch (Orthodox Succession)"](https://almoutran.com/2021/05/5755/), read 2026-12-27. For the English form of the names. From 742 on it has the first list's own count, so it is no second witness
- **Whose mark, "antioch"** (7): [The Greek Orthodox Patriarchate of Antioch and All the East, "Guide of the See of Antioch for 2026 (الدليل الأنطاكي)"](https://antiochpatriarchate.org/wp-content/uploads/2025/12/dalil-2026-full2025-11-23-07-04-09.pdf), read 2026-12-27. Its calendar, and its page of the feasts of the saints of Antioch. On April 20 it has "Anastasius the Confessor", taken here as the first of the two
- **Whose mark, "encyclopedia"** (15): [Orthodox Encyclopedia (Moscow), "The same list"](https://www.pravenc.ru/text/115764.html), read 2026-12-27. It says that it marks the Patriarchs who are honored in the Orthodox Church of Antioch, and gives a day only for those in the Russian calendar. Nobody here is a saint by its mark alone. Its own articles on Theophilus and Flavian are not printed yet
- **Whose mark, "greece"** (9): [The Church of Greece, "Συναξαριστής"](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/dekembrios) ([2](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/phebrouarios), [3](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/martios), [4](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/aprilios), [5](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/iounios), [6](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/septembrios)), read 2026-12-27. Its own calendar of saints, on its own site. The whole year was read, and it has nine of them. It has Euodius on September 7 as an Apostle of the Seventy, without a city. On April 20 it has "the hieromartyr Anastasios, Bishop of Antioch", taken here as the second of the two. It does not have Theophilus, Serapion, Demetrian, Cyril, Flavian, Flavian II, Anastasius the Sinaite, Gregory and Christopher
- **Whose mark, "greek"** (5): [saint.gr, a Greek synaxarion, "Ορθόδοξος Συναξαριστής"](https://www.saint.gr/searchalphabet.aspx), read 2026-12-27. It puts an asterisk on a saint whom it could not confirm; the page of each man marked here was read, and none has one
- **Whose mark, "synaxaristes"** (13): [synaxarion.gr, after the publishing house of the Church of Greece, "ΜΕΓΑΣ ΣΥΝΑΞΑΡΙΣΤΗΣ"](https://www.synaxarion.gr/gr/index.aspx) ([2](https://www.synaxarion.gr/gr/sid/4018/sxsaintinfo.aspx), [3](https://www.synaxarion.gr/gr/sid/585/sxsaintinfo.aspx), [4](https://www.synaxarion.gr/gr/sid/1492/sxsaintinfo.aspx), [5](https://www.synaxarion.gr/gr/sid/551/sxsaintinfo.aspx), [6](https://www.synaxarion.gr/gr/sid/1147/sxsaintinfo.aspx), [7](https://www.synaxarion.gr/gr/sid/4473/sxsaintinfo.aspx), [8](https://www.synaxarion.gr/gr/sid/1493/sxsaintinfo.aspx), [9](https://www.synaxarion.gr/gr/sid/2205/sxsaintinfo.aspx), [10](https://www.synaxarion.gr/gr/sid/2102/sxsaintinfo.aspx), [11](https://www.synaxarion.gr/gr/sid/4442/sxsaintinfo.aspx), [12](https://www.synaxarion.gr/gr/sid/2374/sxsaintinfo.aspx), [13](https://www.synaxarion.gr/gr/sid/2724/sxsaintinfo.aspx), [14](https://www.synaxarion.gr/gr/sid/3301/sxsaintinfo.aspx)), read 2026-12-27. "Great Synaxaristes". The site says that its lives are copied, with his blessing, from the book of this name by Bishop Agathangelos of Fanarion, which Apostoliki Diakonia, the publishing house of the Church of Greece, publishes. Its whole list of names was read. It does not have Theophilus, Serapion, Flavian, Gregory and Anastasius II. Of Cyril it says that he was a hieromartyr, chosen after Timaeus, and that he died in prison under Diocletian; of Flavian II, whom it calls the Confessor, that in 511 he would not renounce the Fourth Council, and was sent into exile at Petra in 512. On April 20 it tells of the first Anastasius, who came back in 593. The other links are their own pages, in the order of the line, oldest first
- **Whose mark, "russian"** (4): [Pravoslavie.ru, "Православный Церковный календарь"](https://days.pravoslavie.ru/Days/20260420.html) ([2](https://days.pravoslavie.ru/Days/20260608.html), [3](https://days.pravoslavie.ru/Days/20261220.html)), read 2026-12-27
- **Whose mark, "english"** (15): [Sretensky Monastery, Moscow, "Orthodox Calendar"](https://orthochristian.com/calendar/20260629.html), read 2026-12-27. The Russian calendar in its English edition, by the church's own date. The whole year was read; the page of a day is https://orthochristian.com/calendar/2026MMDD.html. After the calendar's own names it prints, nearly every day, a paragraph apart with more saints, some of them Western. Its Russian edition has no such paragraph. In that paragraph alone it has Theophilus, Cyril, Flavian, Flavian II and Anastasius II
- **Whose mark, "greek-books"** (1): [Orthodox Encyclopedia (Moscow), "Анастасий II Синаит"](https://www.pravenc.ru/text/114862.html), read 2026-12-27. It says that the service books of the Greek Churches keep him today, on April 20, and the Russian calendar does not
- **Of the years 34-300:** The first list gives the bishops before 190 one year at most, with a "perhaps". The second gives years for all, and says itself that in the first three centuries they are mostly a guess of scholars.
- **Of the years 742-1543:** The book keeps here the old count of Patriarch Constantius of Constantinople, from that Patriarchate's papers, and says so (part 2, chapters 7, 10, 13, 14 and 16). It says too that where writers of the time differ, as Yahya of Antioch does, they are to be preferred, and that the count is kept "until one arises from the sons of our Church who will check this matter and establish the truth". The second list follows those writers: other years, and some other men. The line keeps the first list's count because the Church does: by it alone the Patriarch of today is the tenth John. George IV Lascaris may be one man with Theodore III: the book itself says that Theodore was called George Lascaris before he was Patriarch.

**The saints:** Peter the Apostle (June 29) [antioch, encyclopedia, greece, synaxaristes, english]; Euodius (September 7) [greece, greek, synaxaristes, encyclopedia, english]; Ignatius the God-bearer (December 20) [antioch, encyclopedia, greece, synaxaristes, english]; Theophilus (December 6) [english, encyclopedia]; Serapion (October 30) [antioch, encyclopedia]; Babylas (September 4) [antioch, encyclopedia, greece, synaxaristes, english]; Demetrian (November 10) [greek, synaxaristes, encyclopedia]; Cyril (July 22) [synaxaristes, english]; Philogonius (December 20) [greece, greek, synaxaristes, russian, encyclopedia, english]; Eustathius (February 21) [antioch, encyclopedia, greece, synaxaristes, english]; Meletius (February 12) [antioch, encyclopedia, greece, synaxaristes, english]; Flavian (September 27) [english, encyclopedia]; Flavian II (July 20) [synaxaristes, english]; Ephraim (June 8; March 7 in the Greek calendars) [russian, encyclopedia, greece, greek, synaxaristes, english]; Anastasius the Sinaite (April 20) [antioch, russian, encyclopedia, synaxaristes, english]; Gregory (April 20) [russian, encyclopedia, english]; Anastasius II (April 20) [greek-books, encyclopedia, greece, english]; Christopher I (May 21) [greek, synaxaristes].

**Marks not taken**

| Who | Whose mark | Why he is not a saint in the line |
|---|---|---|
| Domnus | The Orthodox Encyclopedia's list | Its own article on him (https://www.pravenc.ru/text/178862.html) does not call him a saint. No Orthodox calendar we read has him. For a priest. |
| Asclepiades | The Orthodox Encyclopedia's list | Its own article on him (https://www.pravenc.ru/text/76628.html) does not call him a saint. No Orthodox calendar we read has him. For a priest. |
| Heros | The Orthodox Encyclopedia's article on him (https://www.pravenc.ru/text/164849.html) | It calls him a hieromartyr whom the Greeks keep on October 17. None of the three Greek calendars of today that we read has him, the Church of Greece's own, the Great Synaxaristes and saint.gr, nor the English edition of the Russian one. For a priest. |
| Stephen II | The Orthodox Encyclopedia's heading for him, and the English edition of the Russian calendar, April 25 | The first has the day from a Western calendar only. The second has "Hieromartyr Stephen, patriarch of Antioch (479)" only in its paragraph apart. No other Orthodox calendar we read has him. For a priest. |
| Severus | The Orthodox Encyclopedia's heading for him | The Syriac and Coptic calendars only. |

**Years with nobody**

| Years | Why |
|---|---|
| 107-191 | Heros, Cornelius, Eros, Theophilus and Maximinus stand here in this order. The list gives each of them one year at most. |
| 376-378 | Dorotheus stands here, without years. |
| 449-451 | The list ends Domnus II in 449 and begins Maximus in 451. The second list has 450 and 451. |
| 455-457 | Maximus was deposed in 455, and both lists begin Basil in 457. |
| 471-475 | The list gives Julian the one year 471. The second list has him until 475. |
| 702-742 | No Patriarch could be chosen for forty years under the caliphs. Both lists leave the see empty. |
| 748-767 | Theophylact stands here from 748. The list does not know his last year; the second list ends him in 750 and begins Theodore I in 751. |
| 787-798 | The list names nobody. The second list has Theodoret, from about 777 to about 794, and then an empty see until 813. |
| 890-902 | Zacharias stands here from 890. The list does not know his last year. |
| 1028-1034 | The list names nobody. The second list has Nicholas II until 1030 and Elias II from 1031 to 1032, whom the first has earlier. |
| 1042-1056 | Basil II stands here without years, and Peter III, whose first year the list does not know. |
| 1672-1674 | Macarius died in June 1672. By the second list Cyril was chosen in July and Neophytus in November; the first begins Neophytus in 1674. |
| 1684-1686 | The list ends Neophytus in 1684 and begins Athanasius IV in 1686. By the second list Cyril held the see from 1672 to 1720, with the two beside him. |
| 1928-1933 | Gregory IV died in December 1928. The Patriarchate's page begins Alexander III in 1933, and the second list on January 31, 1931. |

**Two at once**

| Who | Why |
|---|---|
| Flacillus, Stephen | The list prints both to 344. The second list ends Flacillus in 342, when it begins Stephen. |
| Peter the Fuller, Martyrius | Peter took the see from Martyrius for a time, and the list prints both. |

**Named in a list, and not in the line**

| Who | Years | In | Why he is not in the line |
|---|---|---|---|
| Cyril VI Tanas | from 1724 | the Orthodox Encyclopedia | The second list marks him as a claimant beside Sylvester, and sends the reader to the Melkite Church. The first list does not have him. |
| Cyril IV Dabbas | 1619-1627 | the Orthodox Encyclopedia | The second list marks him as a claimant beside Ignatius III. The first list does not have him. |
| Macarius II ibn Hilal | c. 1543-c. 1550 | the Orthodox Encyclopedia | The second list marks him as a claimant beside Joachim IV. The first list does not have him. |
| Michael VI Sabbagh | before 10 Nov. 1534-1542 or 1543 | the Orthodox Encyclopedia | Only the second list has him. The line keeps the first list's count ("How sure", above). The encyclopedia's own later article puts Michael Sabbagh in 1577, where the line has him. |
| Joachim III, of the encyclopedia | 1530 or 1531 - before Nov. 1534 | the Orthodox Encyclopedia | Only the second list has him. The line keeps the first list's count ("How sure", above). |
| Michael IV, of the encyclopedia | c. 1470 or 1474 - before 1484 | the Orthodox Encyclopedia | Only the second list has him. The line keeps the first list's count ("How sure", above). |
| Mark I, of the encyclopedia | 1376-1378 | the Orthodox Encyclopedia | Only the second list has him. The line keeps the first list's count ("How sure", above). |
| John VI, of the encyclopedia | no years, after 1322 | the Orthodox Encyclopedia | Only the second list has him. The line keeps the first list's count ("How sure", above). |
| Sophronius | from 1322 | the Orthodox Encyclopedia | Only the second list has him. The line keeps the first list's count ("How sure", above). |
| Dionysius II | to 1322 | the Orthodox Encyclopedia | Only the second list has him. The line keeps the first list's count ("How sure", above). |
| Cyril III, of the encyclopedia | no years, after 1316 | the Orthodox Encyclopedia | Only the second list has him. The line keeps the first list's count ("How sure", above). |
| Cyril II | 1287-1308 | the Orthodox Encyclopedia | Only the second list has him. The line keeps the first list's count ("How sure", above). |
| David | after 1240 - after 1247 | the Orthodox Encyclopedia | Only the second list has him. The line keeps the first list's count ("How sure", above). |
| Soterichus Panteugenus | 1156-1157 | the Orthodox Encyclopedia | Only the second list has him. The line keeps the first list's count ("How sure", above). |
| Aristarchus | no years, after 1100 | the Orthodox Encyclopedia | Only the second list has him. The line keeps the first list's count ("How sure", above). |
| Theodosius IV, of the encyclopedia | no years, after 1100 | the Orthodox Encyclopedia | Only the second list has him. The line keeps the first list's count ("How sure", above). |
| Agapius I, of the encyclopedia | 953-960 | the Orthodox Encyclopedia | Only the second list has him. The line keeps the first list's count ("How sure", above). |
| Theocharistus | c. 943 or 944 - c. 946 or 948 | the Orthodox Encyclopedia | Only the second list has him. The line keeps the first list's count ("How sure", above). |
| Macarius, of the encyclopedia | no years, after 942 | the Orthodox Encyclopedia | Only the second list has him. The line keeps the first list's count ("How sure", above). |
| Theodosius II, of the encyclopedia | 936-c. 942 | the Orthodox Encyclopedia | Only the second list has him. The line keeps the first list's count ("How sure", above). |
| Eustathius, of the encyclopedia | no years, after 844 | the Orthodox Encyclopedia | Only the second list has him. The line keeps the first list's count ("How sure", above). |
| Theodoret | c. 777-c. 794 | the Orthodox Encyclopedia | Only the second list has him. The line keeps the first list's count ("How sure", above). |
| Thomas | to c. 685, in Constantinople | the Orthodox Encyclopedia | Only the second list has him. The line keeps the first list's count ("How sure", above). |
| Athanasius the Camel-driver | 631 | the first list | The first list counts him as its 64th: the Patriarch of those who did not receive the Council of Chalcedon, whom the Emperor Heraclius acknowledged for one year. The second list and the English list do not have him. For a priest. |
| Sergius of Tella | c. 550 | the Orthodox Encyclopedia | The second list names him among those who did not receive the Council of Chalcedon. The first list does not have him. |
| John III (Codonatus) | no years, between 484 and 490 | the Orthodox Encyclopedia | The second list and the English list have him. The encyclopedia's own later article makes him one man with John II. The first list goes from John II to John IV without him. |
| Evagrius | 388-392 or 393 | both lists | He followed Paulinus, beside Flavian. The first list names him only within the row of Flavian, without a number. For a priest. |
| Vitalius, of the encyclopedia | 375? | the Orthodox Encyclopedia | The second list and the English list have him, beside Meletius and Paulinus. The first list does not. |
| Paulinus, beside Meletius | 362-388 | both lists | The bishop of those in Antioch who held to St. Eustathius, beside Meletius and Flavian. The first list names him only within the row of Flavian, without a number. For a priest. |
| Amphilochius | no years, after 260 | the Orthodox Encyclopedia | The second list and the English list have him. The first list does not. |
| Symeon | no years | the Greek calendars | The Church of Greece's own calendar, the Great Synaxaristes and saint.gr name an Archbishop of Antioch of this name on December 16. None of them says when he lived. The line has two of the name, and nothing says that he is one of them. For a priest. |
| Eulogius | no years | the Greek calendars | The Church of Greece's own calendar names a Patriarch of Antioch of this name on June 12, and saint.gr on June 13, where it says itself that no list of Antioch has him. The Great Synaxaristes has him on June 13 as Archbishop of Alexandria, and tells that others take him for a Patriarch of Antioch. |

**Where the line does not keep the first list's own words**

| In the line | The list prints | Why |
|---|---|---|
| Methodius, 1823-1850 | (١٦١) مثوديوس الأول ١٨٧٣–١٨٥٩. | The list prints 1873 to 1859, which is no term at all. The same book's chapter on him says 1823 to 1850 (part 3, chapter 5), and so does the second list. |
| Anthimus, 1792-1813 | (١٥٩) أفتيميوس الأول ١٧٩٢–١٨١٣. | The list prints "Euthymius I", whom it already has in 1159. The same book's chapter on him calls him Anthimus (part 3, chapter 5), and so does the second list. |
| Dorotheus III, 1497-1523 | (١٣٨) ذوروثيوس الثالث ١٤٩٧–١٥١١.  (١٣٩) دوروثيوس الثالث ١٤٩٧–١٥٢٣. | The second part of the book ends with the year 1511 and prints him to that year; the third part has him whole. |
| Athanasius II, 1166-1180 | (١١١) أثناسيوس الأول، أو الثاني ١١٦٦–١١٨٠. | The list prints "Athanasius I, or II". The same book's chapter on him calls him the second (part 2, chapter 13). |
| Flavian II, 498-512 | (٥١) فلافيانوس الثاني: ٤١٨–٥١٢، خُلِع ونُفِي إلى البتراء. | The list prints 418 for 498: he stands after Palladius, who ends in 498, and the second list has 498. |
| Dorotheus | (٣٣) إفظويوس Euzoios: ٣٦١–٣٧٦، ثم دوروثيوس. | The list names him in the row of Euzoius, "then Dorotheus", with no number and no years of his own. |
| Ignatius the God-bearer, ?-c. 107 | (٣) أغناطيوس ثيوفورس المتوشح بالله: ولعله توفي بين السنة ١٠٦ والسنة ١٠٨، أو في السنة ١١٥. | The list says that he died "perhaps between the year 106 and the year 108, or in the year 115". The second list has about 107. |

**Where the second list differs**

| The line | The second list |
|---|---|
| Alexander III, 1933-1958 | Alexander III, 31 Jan. 1931 - 17 June 1958 |
| Spyridon, 1892-1898 | Spyridon, 2 Oct. 1891-1898 |
| Anthimus, 1792-1813 | Anthimus, end of Dec. 1791 - 20 July 1813 |
| Cyril III, 1694-1720 | Cyril V Zaim, 2 July 1672 - 6 Jan. (?) 1720 |
| Neophytus, 1674-1684 | Neophytus of Chios, a claimant, Nov. 1672-1681/82 |
| Makarios III, 1648-1672 | Macarius III Zaim, 12 Dec. 1647 - 12 June (?) 1672 |
| Euthymius IV, 1636-1648 | Euthymius III, beginning of 1635 - 11 Nov. 1647 |
| Euthymius III, 1635-1636 | Euthymius II (Meletius Karama), 1 May 1634 - 1 Jan. 1635 |
| Ignatius III, 1619-1634 | Ignatius III Atiyah, 2 May 1619 - end of 1633/beginning of 1634 |
| Athanasius III, 1611-1619 | Athanasius II Dabbas, 1612 - Feb. or Mar. 1619 |
| Michael VI, 1577-1581 | Michael VII, before 17 June 1576 - c. 1583 |
| Dorotheus IV, 1541-1543 | Dorotheus III, 1529/30-1530/31 |
| Michael V, 1523-1541 | Michael V ibn al-Mawardi, before 1523/24 - after July 1529 |
| Dorotheus III, 1497-1523 | Dorotheus II ibn as-Sabuni, before 1484 - after 1500 |
| Gregory III, 1483-1497 | Gregory III, no years |
| Joachim III, 1476-1483 | Joachim II, before 20 June 1458 - after 1 June 1459 |
| Mark III, 1462-1476 | Mark III, c. 1456-1457/58 |
| Michael IV, 1454-1462 | Michael III (Mark), 14 Sept. 1451-1456? |
| Dorotheus II, 1436-1454 | Dorotheus I, 1434/35 - 8 Sept. 1451 |
| Mark II, 1426-1436 | Mark II, 1426/27-1433/34 |
| Joachim II, 1411-1426 | Joachim I, 1413-1425 |
| Pachomius II, 1410-1411 | Pachomius II, 1 June 1412 - 9 Oct. 1412 |
| Michael III, 1401-1410 | Michael II, 7 Feb. 1395 - 8 Apr. 1404 (?) |
| Nilus, 1393-1401 | Nilus, no years; Nikon, beginning of 1387 - 11 Jan. 1395 (one man, by the encyclopedia's own article on him) |
| Pachomius I, 1386-1393 | Pachomius I, not later than 1359-1365; Aug. 1373 - 1375 or 1376; Apr. 1378 - 19 Dec. 1386 |
| Michael II, 1353-1386 | Michael I, 1368 - 17 Aug. 1375 |
| Ignatius II, 1342-1353 | Ignatius II, before Nov. 1344 - before 1359, who moved to Damascus |
| Mark I, 1308-1342 | Mark, no years |
| Dionysius, 1293-1308 | Dionysius I, c. 1309 - after 1316 |
| Arsenius, 1285-1293 | Arsenius I, c. 1284/85-1285/86 |
| Theodosius V, 1276-1285 | Theodosius V Villehardouin, June 1275 - c. 1283/84 |
| Euthymius II, 1260-1269 | Euthymius I, after 1247-1273/74 |
| Symeon II, 1245-1260 | Symeon II ibn Abi Shaibah, 1206 - c. 1240 |
| Dorotheus I, 1219-1245 | Dorotheus (Hierotheus), no years |
| Joachim I, 1199-1219 | Joachim (I), no years |
| Theodore IV Balsamon, 1185-1199 | Theodore IV Balsamon, 1185 - c. 1203 |
| Christopher II, 1184-1185 | Christopher II, no years |
| Elias III, 1182-1184 | Elias III, no years, in Constantinople |
| Athanasius II, 1166-1180 | Athanasius I Manasses, 1157 - 22 June 1171 |
| Luke, 1137-1155 | Luke, 1137/38-1156 |
| John VIII, 1106-1137 | John V, 1106 - after 1134 |
| John VII, 1088-1106 | John IV the Oxite, Sept. 1089 - Oct. 1100 |
| Nicephorus, 1084-1088 | Nicephorus the Black, 1079/80-? |
| Theodosius II, 1075-1084 | Theodosius III Chrysoberges, before Aemilian, before 30 Aug. 1057 - after 1059 |
| Aemilian, 1062-1075 | Aemilian, before 1074-1079/80 |
| John VI, 1057-1062 | John (Dionysius), 1056 - before 15 Aug. 1057 |
| Peter III, ?-1056 | Peter III, after June 1052 - after Aug. 1056 |
| Basil II, no years | Basil II, c. 1043 - c. 1052 |
| Elias II, 1003-1010 | Elias II, 1 Apr. 1031 - 8 Sept. 1032 |
| Nicholas III, 1000-1003 | Nicholas II, 17 Feb. 1025 - 7 Nov. 1030 |
| John V, 995-1000 | John III, 4 Oct. 996 - June 1021 |
| Agapius, 977-995 | Agapius II, 22 Jan. 978 - Sept. 996 |
| Theodore II, 966-977 | Theodore II, 23 Jan. 970 - 29 May 976 |
| Christopher I, 960-966 | Christopher, 960 - 22 May 967 |
| Stephen (871), ?-871 | Stephen IV, 870 |
| Nicholas II, 860-871, 871-879 | Nicholas I, 847-869 |
| Theodosius I, 852-860 | Theodosius I, 870-890 |
| Elias I, 840-852 | Elias I, c. 905 - 24 July 934 |
| Symeon I, 834-840 | Symeon I ibn Zarnaq, 892 - c. 904 |
| Job I, 811-826 | Job, 813-844 |
| Theodore I, 767-787 | Theodore I, 751 - c. 773 |
| Theophylact, 748-? | Theophylact bar Qanbara, 744-750 |
| Stephen IV, 742-748 | Stephen III, 742-744 |
| Alexander II, 695-702 | Alexander II, no years |
| George II, 690-695 | George II, c. 695 - c. 702 |
| Sebastian, 687-690 | Sebastian, no years |
| Theophanes, 681-687 | Theophanes, in Constantinople, 31 Mar. 681 - ? |
| Macarius, 656-681 | Macarius I, in Constantinople, c. 655 - between 8 Mar. and 5 Apr. 681 |
| George I, 640-655 | George I, in Constantinople, ? - c. 655 |
| Macedonius, 628-631, 632-640 | Macedonius, in Constantinople, c. 639/40 - after 649 |
| Anastasius III, 620-628 | Anastasius III, no years |
| Gregory II, 610-620 | Gregory II, no years |
| Calandion, 481-485 | Calandion, 479-484 |
| Stephen II, 477-481 | Stephen II, spring 477-479 |
| John II, 477 | John II, end of 476 - beginning of 477 |
| Julian, 471 | Julian, 471-475 |
| Peter the Fuller, 464-467, 475-476, 485-490 | Peter the Fuller, a Monophysite, c. 469-471; 475-476; 478-479; 485-489 |
| Martyrius, 458-471 | Martyrius, c. 459 - c. 470 |
| Domnus II, 441-449 | Domnus II (Domninus I), 441/42-450 |
| Dorotheus, no years | Dorotheus, 376-381? |
| Meletius, 360-361, 378-381 | Meletius, end of 360 - 381, with breaks |
| Leontius, 344-358 | Leontius, 344-357 |
| Flacillus, 333-344 | Flacillus (Placentius), 333-342 |
| Eulalius, no years | Eulalius, 331-332 |
| Paulinus, 330-331 | Paulinus of Tyre, 330, for 6 months |
| Philogonius, 319-324 | Philogonius, c. 320-324 |
| Vitalius, 314-319 | Vitalius, c. 314 - c. 320 |
| Timaeus, 271-279 | Timaeus, c. 274 - c. 279 |
| Domnus, 268-271 | Domnus I, c. 268 - c. 272 |
| Paul of Samosata, 260-268 | Paul of Samosata, c. 260-272, deposed in 268 |
| Demetrian, 252-260 | Demetrian (Demetrius), c. 255 - c. 260? |
| Fabius, 250-252 | Fabius, 251-253 |
| Zebinus, 231-238 | Zebinus, c. 236 - c. 238 |
| Philetus, 218-231 | Philetus, c. 234 - c. 235 |
| Asclepiades, 212-218 | Asclepiades, c. 227 - c. 233 |
| Serapion, 191-212 | Serapion, before 202 - after 211 |
| Theophilus, ?-c. 181 | Theophilus, c. 176 - c. 188 |
| Eros, c. 142-? | Eros, c. 150 - c. 175 |
| Cornelius, c. 128-? | Cornelius, c. 137 - c. 149 |
| Heros, no years | Heros, ? - c. 136 |
| Ignatius the God-bearer, ?-c. 107 | Ignatius the God-bearer, hieromartyr, c. 68 - c. 107 |
| Euodius, no years | Euodius, c. 53 - c. 68 |
| Peter the Apostle, no years | Peter the Apostle, c. 45 - c. 53 |

**Not in the second list:** Theodosius IV, 1269-1276; Theodosius III, 1180-1182; Macarius II, 1164-1166; Euthymius I, 1159-1164; John IX, 1155-1159; Eleutherius the Pious, 1023-1028; Macarius I the Virtuous, 1015-1023; George IV Lascaris, 1010-1015; Eustratius, 939-960; Job II, 917-939; George III, 902-917; Zacharias, 890-?; Michael I, 879-890; Nicholas I, 826-834; John IV, 798-811.
<!-- antioch: end -->

## Alexandria

<!-- alexandria: written by check.mjs -->
**124 bishops, 20 saints.** From Mark the Apostle and Evangelist, 40-63, to Theodoros II, 2004-.

- **The line follows:** [The Greek Orthodox Patriarchate of Alexandria and All Africa, "Προηγούμενοι Πατριάρχες"](https://www.patriarchateofalexandria.com/patriarch_category/progoumenoi-patriarches/) ([2](https://www.patriarchateofalexandria.com/patriarch_category/previous-patriarchs/?lang=en)), read 2026-12-27. "Previous Patriarchs", 123 of them, in Greek and in English, with a few lines on each
- **And then:** [The Greek Orthodox Patriarchate of Alexandria and All Africa, "Βιογραφικό"](https://www.patriarchateofalexandria.com/o-patriarchis/viografiko/) ([2](https://www.patriarchateofalexandria.com/o-patriarchis/viografiko/?lang=en)), read 2026-12-27. For: Theodoros II
- **Checked against:** [Orthodox Encyclopedia (Moscow), "Александрийская Православная Церковь: Хронологический список Александрийских Патриархов"](https://www.pravenc.ru/text/82070.html), read 2026-12-27. It rests on the lists of V. Grumel, J. M. Neale, H.-G. Beck and I. I. Sokolov, and on the Patriarchate's own printed books, so it is not wholly apart from the first
- **Also read:** [Eusebius of Caesarea, "Church History, Book II, chapter 24"](https://www.ccel.org/ccel/schaff/npnf201.iii.vii.xxv.html) ([2](https://www.ccel.org/ccel/schaff/npnf201.iii.xvii.xxv.html)), read 2026-12-27. Translated by A. C. McGiffert, 1890, in the public domain. He names the sixteen from Anianos to Petros I, in the order of the line (the translator's table of them). He has Annianus as the first after St. Mark, in the eighth year of Nero, which is 62
- **Whose mark, "greece"** (13): [The Church of Greece, "Συναξαριστής"](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/ioulios) ([2](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/ianouarios), [3](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/phebrouarios), [4](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/aprilios), [5](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/maios), [6](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/iounios), [7](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/oktobrios), [8](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/noembrios), [9](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/dekembrios)), read 2026-12-27. Its own calendar of saints, on its own site. The whole year was read. On July 11 it has among the hieromartyrs "Arsenios, Patriarch of Alexandria, 'the slain'". It does not have Anianos, Abilios, Theonas, Achillas, Joachim, Sylvester and Kyrillos Loukaris
- **Whose mark, "greek"** (17): [saint.gr, a Greek synaxarion, "Ορθόδοξος Συναξαριστής"](https://www.saint.gr/searchalphabet.aspx) ([2](https://www.saint.gr/2128/saint.aspx), [3](https://www.saint.gr/4188/saint.aspx)), read 2026-12-27. It puts an asterisk on a saint whom it could not confirm; the page of each man marked here was read, and only Arsenios has one. It has him from a manuscript in Paris (Coislin 402), which has his slaying on July 11. The Church of Greece's own calendar has him on that day too, as a hieromartyr. The encyclopedia tells that he was killed in secret by order of the caliph; its list calls him a saint, and its own article does not. For a priest. The last address is the page of Kyrillos Loukaris, whom its index has as Patriarch of Constantinople
- **Whose mark, "synaxaristes"** (15): [synaxarion.gr, after the publishing house of the Church of Greece, "ΜΕΓΑΣ ΣΥΝΑΞΑΡΙΣΤΗΣ"](https://www.synaxarion.gr/gr/index.aspx) ([2](https://www.synaxarion.gr/gr/sid/2773/sxsaintinfo.aspx), [3](https://www.synaxarion.gr/gr/sid/2774/sxsaintinfo.aspx), [4](https://www.synaxarion.gr/gr/sid/797/sxsaintinfo.aspx), [5](https://www.synaxarion.gr/gr/sid/1260/sxsaintinfo.aspx), [6](https://www.synaxarion.gr/gr/sid/3540/sxsaintinfo.aspx), [7](https://www.synaxarion.gr/gr/sid/3450/sxsaintinfo.aspx), [8](https://www.synaxarion.gr/gr/sid/1783/sxsaintinfo.aspx), [9](https://www.synaxarion.gr/gr/sid/3688/sxsaintinfo.aspx), [10](https://www.synaxarion.gr/gr/sid/2274/sxsaintinfo.aspx), [11](https://www.synaxarion.gr/gr/sid/2122/sxsaintinfo.aspx), [12](https://www.synaxarion.gr/gr/sid/1342/sxsaintinfo.aspx), [13](https://www.synaxarion.gr/gr/sid/1157/sxsaintinfo.aspx), [14](https://www.synaxarion.gr/gr/sid/4295/sxsaintinfo.aspx), [15](https://www.synaxarion.gr/gr/sid/640/sxsaintinfo.aspx), [16](https://www.synaxarion.gr/gr/sid/1769/sxsaintinfo.aspx)), read 2026-12-27. "Great Synaxaristes". The site says that its lives are copied, with his blessing, from the book of this name by Bishop Agathangelos of Fanarion, which Apostoliki Diakonia, the publishing house of the Church of Greece, publishes. Its whole list of names was read. It does not have Abilios, Theonas, Joachim I Pany, Sylvester and Kyrillos III Loukaris. The other links are their own pages, in the order of the line, oldest first
- **Whose mark, "alexandria"** (15): [The Greek Orthodox Patriarchate of Alexandria and All Africa, "The same list, and the acts of its Synod"](https://www.patriarchateofalexandria.com/patriarch_category/progoumenoi-patriarches/) ([2](https://www.patriarchateofalexandria.com/patriarchiki-kai-synodiki-praxi-agiokatataxeos-toy-agioy-ieromartyros-kyrilloy-loykareos-patriarchoy-alexandreias/), [3](https://www.patriarchateofalexandria.com/to-patriarcheio-alexandreias-tima-ton-ieromartyra-kyrillo-loykari/), [4](https://www.orthodoxianewsagency.gr/pdf.php?id=1361267), [5](https://www.orthodoxianewsagency.gr/pdf.php?id=1433918), [6](https://www.orthodoxianewsagency.gr/pdf.php?id=714246), [7](https://www.orthodoxianewsagency.gr/pdf.php?id=936514), [8](https://www.patriarchateofalexandria.com/dipli-eorti-sto-patriarcheion-alexandreias/), [9](https://www.patriarchateofalexandria.com/o-eortasmos-tis-mnimis-toy-agioy-patriarchoy-ioakeim-toy-pany-sto-palaifato-patriarcheio-alexandreias/)), read 2026-12-27. The list says of twelve that each "is honored as a saint of the Church", and calls the first St. Mark. It gives no days. It does not say it of John the Merciful, so where it is silent it denies nothing. Nor does it say it yet of two whom the Synod of Alexandria has glorified since: Kyrillos Loukaris, by its act of October 6, 2009, with his day, June 27 (the second address), kept in 2020 (the third); and Sylvester, on October 8, 2025 (the fourth), first kept on his day, February 19, in 2026 (the fifth). The act of September 17, 2002 moved the day of Meletios Pigas from September 13, when he died, to October 13 (the sixth); the Patriarch kept it then in 2023 (the seventh). The last two are the feasts of Gerasimos Palladas and of Joachim, whose acts are of 2002
- **Whose mark, "encyclopedia"** (15): [Orthodox Encyclopedia (Moscow), "The same list"](https://www.pravenc.ru/text/82070.html), read 2026-12-27. It says that it marks the Patriarchs who are honored in the Orthodox Church of Alexandria. Nobody here is a saint by its mark alone. Of Abilios its own article says that the Greeks keep him on February 22
- **Whose mark, "english"** (15): [Sretensky Monastery, Moscow, "Orthodox Calendar"](https://orthochristian.com/calendar/20260425.html), read 2026-12-27. The Russian calendar in its English edition, by the church's own date. The whole year was read; the page of a day is https://orthochristian.com/calendar/2026MMDD.html. After the calendar's own names it prints, nearly every day, a paragraph apart with more saints, some of them Western. Its Russian edition has no such paragraph. In that paragraph alone it has Anianos, Abilios, Achillas, Alexander I and Gerasimos II Palladas
- **Of the years 652-727:** The list says that the see was then kept by its locum tenentes under Arab rule, and that almost nothing is known of its Patriarchs. It names two, without years.
- **Of the years 1062-1486:** The second list says that from the late eleventh century to the fifteenth neither the years nor even the names can be fixed for certain. It prints two sets of years for most men of that time.

**The saints:** Mark the Apostle and Evangelist (April 25) [greece, greek, synaxaristes, alexandria, encyclopedia, english]; Anianos (April 25) [greek, synaxaristes, encyclopedia, english]; Abilios (February 22) [english, encyclopedia]; Dionysios (October 3; October 5 in the Russian calendar) [greece, greek, synaxaristes, alexandria, encyclopedia, english]; Theonas [alexandria, encyclopedia]; Petros I (November 24; November 25 in the Russian calendar) [greece, greek, synaxaristes, alexandria, encyclopedia, english]; Achillas (June 3) [greek, synaxaristes, english]; Alexander I (May 29) [greece, greek, synaxaristes, alexandria, encyclopedia, english]; Athanasios I the Great (January 18; May 2 also) [greece, greek, synaxaristes, alexandria, encyclopedia, english]; Cyril I (June 9; January 18 also) [greece, greek, synaxaristes, alexandria, encyclopedia, english]; Proterius (February 28) [greece, greek, synaxaristes, alexandria, encyclopedia, english]; Eulogius (February 13) [greece, greek, synaxaristes, alexandria, encyclopedia, english]; Theodoros I (December 3) [greece, greek, synaxaristes, alexandria, english]; John V the Merciful (November 12) [greece, greek, synaxaristes, encyclopedia, english]; Arsenios (July 11) [greece, greek, synaxaristes, encyclopedia]; Joachim I Pany (September 17) [greek, alexandria, encyclopedia, english]; Sylvester (February 19) [alexandria]; Meletios Pigas (October 13; September 13, the day he died, on saint.gr and in the Great Synaxaristes) [alexandria, greece, greek, synaxaristes]; Kyrillos III Loukaris (June 27) [alexandria, greek]; Gerasimos II Palladas (January 15; January 16 in the Great Synaxaristes and in the English edition of the Russian calendar) [greece, greek, synaxaristes, alexandria, encyclopedia, english].

**Saints with no day in a source we read:** Theonas.

**Marks not taken**

| Who | Whose mark | Why he is not a saint in the line |
|---|---|---|
| Elias I | The Orthodox Encyclopedia's list | Its own article on him (https://www.pravenc.ru/text/389369.html) does not call him a saint. No calendar we read has him. For a priest. |
| Apollinarius | The Orthodox Encyclopedia's list, and its own article on him (https://www.pravenc.ru/text/75614.html) | No calendar we read has him, and the Patriarchate's own list does not say it of him. For a priest. |
| Timotheos I the Destitute | The Orthodox Encyclopedia's list, and the English edition of the Russian calendar, February 13 | Its own article on him (https://www.pravenc.ru/text/2904178.html) says that only the Coptic Church came to honor him. The calendar has him only in its paragraph apart. For a priest. |
| Petros II | The English edition of the Russian calendar, February 14 | It has him only in its paragraph apart. No other Orthodox calendar we read has him as a saint, and the Patriarchate's own list does not say it of him. For a priest. |
| Maximus | The Orthodox Encyclopedia's list, and the English edition of the Russian calendar, December 27 | Its own article on him (https://www.pravenc.ru/text/2561594.html) gives him a Western day and a Coptic one, and says that the Byzantine books do not have him. The calendar has him only in its paragraph apart. For a priest. |
| Timotheos IV | The Orthodox Encyclopedia's heading for him | The Coptic calendar only. |
| John III of Nicaea | The Orthodox Encyclopedia's heading for him | The Coptic calendar only. |
| John II the Monk | The Orthodox Encyclopedia's heading for him | The Coptic calendar only. |
| Heraklas | The Orthodox Encyclopedia's heading for him, and the English edition of the Russian calendar | The first has him from a Western calendar, July 14, and the Coptic one only. The second has him on that day only in its paragraph apart. |
| Dimitrios | The Orthodox Encyclopedia's heading for him, and the English edition of the Russian calendar, October 9 | The first has him from the Coptic calendar only. The second has him only in its paragraph apart. |
| Julian | The English edition of the Russian calendar, March 4 | It has him only in its paragraph apart. No other Orthodox calendar we read has him as a saint, and the Patriarchate's own list does not say it of him. For a priest. |
| Agrippinos | The Orthodox Encyclopedia's heading for him | The Coptic calendar only. |
| John I Talaias | The English edition of the Russian calendar, April 29 | It has him only in its paragraph apart. No other Orthodox calendar we read has him as a saint, and the Patriarchate's own list does not say it of him. For a priest. |
| Keladion | The English edition of the Russian calendar, September 3 | It has on this day "Hieromartyr Aristion (Kelladion), bishop of Alexandria (ca. 167)", and so takes the two for one man. Its Russian edition has the same Aristion, with the same year, as Bishop of Alexandria in Syria. No list of Alexandria gives Keladion that name. For a priest. |
| Justus | The English edition of the Russian calendar, June 6 | It has him only in its paragraph apart. No other Orthodox calendar we read has him as a saint, and the Patriarchate's own list does not say it of him. For a priest. |
| Kedron | The English edition of the Russian calendar, June 15 | It has him only in its paragraph apart. No other Orthodox calendar we read has him as a saint, and the Patriarchate's own list does not say it of him. For a priest. |

**Years with nobody**

| Years | Why |
|---|---|
| 579-581 | The list ends John IV in 579 and begins Eulogius in 581. The second list has both about these years. |
| 651-727 | The see was kept by its locum tenentes under Arab rule, the list says. Petros V stands here, who signed the Acts of the Sixth Council (680-681), and Petros VI, who signed those of the Quinisext Council (691). |
| 903-907 | Both lists end Michael II in 903 and begin Christodoulus in 907. |
| 960-963 | Both lists end Job in 960. The first begins Elias I in 963, the second in June or July 964. |
| 1100-1117 | Kyrillos II stands here from 1100. The list does not know his last year. |
| 1117-1137 | Savvas stands here from 1117. The list does not know his last year. The second list has Theodosius II from 1122 to 1137. |
| 1567-1569 | The list ends Joachim I in 1567 and begins Sylvester in 1569. The second list ends Joachim in 1565 or 1567. |

**Named in a list, and not in the line**

| Who | Years | In | Why he is not in the line |
|---|---|---|---|
| Neilos | 21 Mar. 1869 - June 1870 | the Orthodox Encyclopedia | The second list marks him as a claimant. The first list does not have him. |
| Joachim II | c. 1665-c. 1667 | the Orthodox Encyclopedia | The second list marks him as a claimant. The first list does not have him. It has Paisios before him and after him. |
| Gregory VI | no years, after 1523 | the Orthodox Encyclopedia | The second list marks him as a claimant. The first list does not have him. |
| Philotheus II | named in 1523 | the Orthodox Encyclopedia | The second list marks him as a claimant. The first list does not have him. |
| Eulogius II | no years, before 1166 | the Orthodox Encyclopedia | Only the second list has him, and calls him doubtful. |
| Theodosius II | 1122-1137 | the Orthodox Encyclopedia | Only the second list has him, between Savvas and Kyrillos II. |
| John VII of Maiuma | no years, after 903 | the Orthodox Encyclopedia | Only the second list has him, and calls him doubtful. The first list says that Michael II was himself the John, Bishop of Maiuma, who took the name Michael. |
| Athanasius II, of the encyclopedia | no years, about 805 | the Orthodox Encyclopedia | Only the second list has him, and calls him doubtful. |
| Eutychius, of the 7th century | no years | the Orthodox Encyclopedia | Only the second list has him, and calls him doubtful. |
| John VI, of the encyclopedia | no years, 7th century | the Orthodox Encyclopedia | Only the second list has him, and calls him doubtful. |
| Lucius | 361, 365, 375-378 | the Orthodox Encyclopedia | The second list marks him as a claimant whom the Arians set up while St. Athanasius or Petros II was in exile. The first list does not have him. |
| George | 24 Feb. 357 - 24 Dec. 361 | the Orthodox Encyclopedia | The second list marks him as a claimant whom the Arians set up while St. Athanasius or Petros II was in exile. The first list does not have him. |
| Gregory | between 339 and 346 | the Orthodox Encyclopedia | The second list marks him as a claimant whom the Arians set up while St. Athanasius or Petros II was in exile. The first list does not have him. |
| Pistus | c. 337-c. 338 | the Orthodox Encyclopedia | The second list marks him as a claimant whom the Arians set up while St. Athanasius or Petros II was in exile. The first list does not have him. |
| Gregory the Confessor | 9th century | the Greek and the Russian calendars | They have him on November 5: saint.gr as Pope of Alexandria, the Russian calendar as its Archbishop (about 813 to 820). The encyclopedia has him under the same day. No list of Alexandria has him. |
| Theodore, hieromartyr | no years | the Greek and the Russian calendars | They name a hieromartyr Theodore, Bishop of Alexandria, on September 12, beside the Theodore of December 3 who is in the line. They do not say when he lived. The English edition of the Russian one calls him a martyr, and no bishop. Neither list of Alexandria has him. |
| Aristion, hieromartyr | no years | the Greek and the Russian calendars | The Church of Greece's own calendar, saint.gr and the Great Synaxaristes name him as Bishop of Alexandria on September 3. No list of Alexandria has him. The Russian calendar has him on that day as Bishop of Alexandria in Syria, and its English edition takes him for the Keladion of the line (see "notMarked"). |
| Hermogenes, martyr | no years | the Church of Greece's calendar | It names on December 10, with the martyrs Menas and Eugraphos, a Hermogenes, Bishop of Alexandria. No list of Alexandria has him. |

**Where the line does not keep the first list's own words**

| In the line | The list prints | Why |
|---|---|---|
| Theophilos III Pankostas, 1805-1825 | ΘΕΟΦΙΛΟΣ Γ’ ΠΑΓΚΩΣΤΑΣ (1805-1825) / THEOPHILOS II PANKOSTAS (1805-1825) | The list has him as the Third in Greek and the Second in English. The Greek is kept: Theophilos II stands in the list already, from 1010. |
| Mitrophanes Kritopoulos, 1636-1639 | ΜΗΤΡΟΦΑΝΗΣ ΚΡΙΤΟΠΟΥΛΟΣ (1636-1639) / MITROPHANES KRITIKOPOULOS (1636-1639) | The English of the list prints "Kritikopoulos". Its Greek, and the second list, have Kritopoulos. |
| Athanasius IV, 1417-1425 | ΑΘΑΝΑΣΙΟΣ Γ’ (1417-1425) / ATHANASIUS III (1417-1425) | The list prints "the Third" twice, here and in 1276. The second list has him as the Fourth. |
| Eutychius, 933-940 | ΕΥΤΥΧΙΟΣ (933-940) / EYTYCHIUS (933-940) | The English of the list prints "Eytychius", which is only its Greek letters. |
| Dioscorus, 444-451 | ΔΙΟΣΚΟΡΟΣ (444-451) / DIOSCURUS (444-451) | The English of the list prints "Dioscurus" here and "Dioscorus" for the second of the name. |
| Agrippinos, 166-178 | ΑΓΡΙΠΠΙΝΟΣ (166-178) / AGGRIPINOS (166-178) | The English of the list prints "Aggripinos". Its Greek has Agrippinos. |
| Abilios, 83-95 | ΑΒΙΛΙΟΣ (83-95) / ABELIOS (83-95) | The English of the list prints "Abelios". Its Greek has Abilios. |

**Where the second list differs**

| The line | The second list |
|---|---|
| Petros VII, 1996-2004 | Peter VII (Papapetrou), 21 Feb. 1997 - 11 Sept. 2004 |
| Nicholas V, 1935-1939 | Nicholas V (Evangelidis), 11 Feb. 1936 - 3 Mar. 1939 |
| Kosmas III, 1736-1746 | Cosmas III, 5 Mar. 1737 - 3 June 1746 |
| Kosmas II, 1723-1736 | Cosmas II, 1712-1714; 12 Sept. 1723 - 28 Nov. 1736 |
| Samuel Kapasoulis, 1710-1723 | Samuel Kapasoulis, 22 Jan. 1710 - 1712; 1714 - beginning of Sept. 1723 |
| Paisios, 1657-1677 | Paisius, 15 Oct. 1657 - c. 1665; 1668-1677/78 |
| Joachim I Pany, 1487-1567 | Joachim I of Athens, 6 Aug. 1487 - 1565 or 1567, with a break |
| Philotheus, 1435-1459 | Philotheus I (Theophilus), c. 1435 or 1437 - c. 1459 |
| Mark V, 1425-1435 | Mark V, c. 1425 or 1428 - c. 1435 or 1437 |
| Athanasius IV, 1417-1425 | Athanasius IV, c. 1417 - c. 1425 or 1428 |
| Nicholas III, 1389-1398 | Nicholas III, c. 1385 or 89 - c. 1397/98 |
| Mark IV, 1385-1389 | Mark IV, c. 1371 or 1385 - c. 1385 or 1389 |
| Niphon, 1366-1385 | Niphon, c. 1350 or 1366 - c. 1371 or 1385 |
| Gregory III, 1354-1366 | Gregory III, c. 1332 or 1354 - c. 1350 or 1366 |
| Gregory II, 1316-1354 | Gregory II, c. 1308 or 1316 - c. 1332 or 1354 |
| Athanasius III, 1276-1316 | Athanasius III of Sinai, 1276 - c. 1308 or 1316 |
| Nicholas II, 1263-1276 | Nicholas II, c. 1243 or 1263-1276 |
| Gregory I, 1243-1263 | Gregory I, c. 1235 or 1243 - c. 1243 or 1263 |
| Nicholas I, 1210-1243 | Nicholas I, before Feb. 1210 - c. 1235 or 1243 |
| Elias II, 1171-1175 | Elias II, after Eleutherius, c. 1180 |
| Sophronius III, 1137-1171 | Sophronius III, named in 1166 |
| Savvas, 1117-? | Sabas, before Cyril II, after 1100-1122 |
| Kyrillos II, 1100-? | Cyril II, after Sabas and Theodosius II, no years |
| George II, 1021-1052 | George II, 2 Apr. 1021 - 1036 or 1052 |
| Elias I, 963-1000 | Elias I, June or July 964 - 12 May 1000 |
| Sophronius II, 941 | Sophronius II, no years, and doubtful |
| Eutychius, 933-940 | Eutychius II (Said), 6 or 7 Feb. 933 - 11 or 12 May 940 |
| Michael II, 870-903 | Michael II, 871/72 - 21 Aug. 903 |
| Michael I, 860-870 | Michael I (Siail), end of 859-871/72 |
| Sophronius I, 841-860 | Sophronius I, between 836 and 841 - 17 Nov. 859 |
| Christophorus I, 817-841 | Christopher I, c. 805 - between 836 and 841 |
| Eustathius, 813-817 | Eustathius, c. 801 - c. 805 |
| Politianus, 768-813 | Politianus, before 787 - c. 801 |
| Cosmas I, 727-768 | Cosmas I, between 727 and 731 - after 767 |
| Petros IV, 642-651 | Peter IV, between 642 and 644 - between 651 and 654 |
| Cyrus, 631-641 | Cyrus, 630/31 - between 642 and 644 |
| John V the Merciful, 610-621 | John V the Merciful, 610-619/20 |
| Theodoros I, 608-610 | Theodore (Theodosius) Scribo, 607/08 - 3 Dec. 609 |
| Eulogius, 581-608 | Eulogius, c. 580 - 13 Feb. 607/08 |
| Apollinarius, 551-569 | Apollinaris, 551 - c. 568 |
| Zoilos, 542-551 | Zoilus, c. 541 - July 551 |
| Paul, 537-542 | Paul of Tabennisi, c. 539-540/41 |
| Gainas, 536-537 | Gaianus, a Monophysite, from between 535 and 537 |
| Theodosius I, 536 | Theodosius I, a Monophysite, from between 535 and 537 |
| Timotheos IV, 517-535 | Timothy IV, a Monophysite, c. 520 - 7 Feb. between 535 and 537 |
| Dioscorus II the Younger, 516-517 | Dioscorus II, a Monophysite, 516/17 - 9 Oct. between 517 and 520 |
| John III of Nicaea, 505-516 | John III of Nikiu, a Monophysite, c. 507 - 22 May 516/17 |
| John II the Monk, 496-505 | John II Melas, a Monophysite, 496 - 29 Apr. between 505 and 507 |
| Petros III Mongos, 482-490 | Peter III Mongus, a Monophysite, summer 477 - 4 Sept. 477; Dec. 482 - 29 or 31 Oct. 489 |
| John I Talaias, 482 | John I Talaia, June 482 - Dec. 482 |
| Timotheos III Salophakiolus, 460-482 | Timothy III Salofaciolus, June 460 - Dec. 475; Sept. 477 - June 482 |
| Timotheos II Ailuros, 457-460 | Timothy II Aelurus, a Monophysite, Mar. 457 - Jan. 460; end of 475 - 31 July 477 |
| Theophilos, 385-412 | Theophilus, 384 - 15 Oct. 412 |
| Timotheos I the Destitute, 381-385 | Timothy I, 380 - 20 July 384 |
| Petros II, 373-381 | Peter II, 373-374; 379-14 or 15 Feb. 380 |
| Athanasios I the Great, 328-373 | Athanasius the Great, 328-336; 23 Nov. 337 - 19 Mar. 339; 23 Oct. 346 - 9 Feb. 356; 21 Feb. 362 - 24 Oct. 362; beginning of 364 - 4 May 365; 1 Feb. 366 - 2 May 373 |
| Achillas, 311-313 | Achillas, c. 312 - June 313 |
| Heraklas, 232-248 | Heraclas, 230 or 231 - 5 Dec. 246/48 |
| Dimitrios, 189-232 | Demetrius, 189 - 8 Oct. 231 |
| Julian, 178-189 | Julian (Julius), 180 - 4 Mar. 189 |
| Agrippinos, 166-178 | Agrippinus (Agrippa), c. 167 - 30 Jan. 180 |
| Keladion, 152-166 | Celadion (Caladion), c. 153-167 |
| Mark II, 141-152 | Mark II (Marcian), c. 144 - 1 Jan. between 149 and 154 |
| Eumenis, 129-141 | Eumenes, c. 131 - 7 Oct. between 139 and 144 |
| Justus, 118-129 | Justus (Justin), c. 121 - 11 Aug. 130 |
| Primus, 106-118 | Primus, c. 110 - 17 July 121 |
| Kedron, 96-106 | Cerdo, c. 98 - 5 June between 105 and 109 |
| Abilios, 83-95 | Avilius, c. 84 - 22 Feb. 95 or 98 |
| Anianos, 62-82 | Anianus, c. 62/3 - 16 Nov. 83/84 |
| Mark the Apostle and Evangelist, 40-63 | Mark the Apostle and Evangelist, c. 42 - 4 Apr. 62/63 |
<!-- alexandria: end -->

## Rome, until 1054

<!-- rome: written by check.mjs -->
**150 bishops, 70 saints.** From Peter the Apostle, ?-c. 67, to Leo IX, 1049-1054.

- **The line follows:** [The Holy See, "I Sommi Pontefici Romani"](https://www.vatican.va/holy_father/archivio_papi/documents/elencopapi_it.html), read 2026-12-27. "The Supreme Roman Pontiffs", the Church of Rome's own list, in Italian, out of its yearbook (Annuario Pontificio 2014). It has 152 numbers up to Leo IX, and prints "S." (saint) before 74 of them
- **Checked against:** [The Catholic Encyclopedia, volume XII (New York, 1911), "Pope: Chronological List of the Popes"](https://archive.org/details/catholicencyclo19herbgoog) ([2](https://archive.org/download/catholicencyclo19herbgoog/page/leaf318_w1400.jpg), [3](https://archive.org/download/catholicencyclo19herbgoog/page/leaf319_w1400.jpg), [4](https://archive.org/download/catholicencyclo19herbgoog/page/leaf320_w1400.jpg)), read 2026-12-27. Pages 272 to 274, read from the pictures of the pages themselves, which are the other three links. In the public domain. It counts 151 men up to Leo IX: Christopher and Boniface VII with them, and neither Sylvester III nor the return of Benedict IX, which it prints in italics without a number. The copy of this article on newadvent.org has been brought into line with the Holy See's list since then, so it is not a second witness
- **Also read:** [The Holy See, "Pontiffs"](https://www.vatican.va/content/vatican/en/holy-father.html) ([2](https://www.vaticannews.va/en/saints/04/22.html), [3](https://www.vaticannews.va/en/saints/08/13.html), [4](https://www.vaticannews.va/en/saints/11/08.html)), read 2026-12-27. The same list in English, for the names. The other three links are its news service's pages of St. Soter, St. Pontian and St. Adeodatus I
- **Also read:** [Louis Duchesne (Paris, 1886 and 1892), "Le Liber Pontificalis"](https://archive.org/stream/duchesne01/duchesne1_djvu.txt) ([2](https://archive.org/stream/duchesne02/duchesne2_djvu.txt)), read 2026-12-27. Its tables of the popes (volume I, pages CCLX to CCLXII, and volume II, pages LXXV and LXXVI), to which the Holy See's list itself sends the reader. From Pontian on they have the years of the line, but for Marcellus I (from 308), Martin I (to his arrest in 653), Gregory IV (from 827), Stephen VII (from the end of 928 or the beginning of 929), John XI (to the end of 935) and John XVIII (from January 1004). Volume I, pages 10 to 12, prints the days kept in the Roman Church in the year 354. In the public domain
- **Also read:** [Orthodox Encyclopedia (Moscow), "Its articles on the men themselves"](https://www.pravenc.ru/text/2110513.html), read 2026-12-27. It has no single list, and an article on each man: 79 were read whole, and of 63 more the opening words. It takes most of its years from the Holy See's yearbook, so it stands here for the men, their rivals and the saints' days, and not for the years. Eight were not found on the web: Peter, Urban I, Fabian, Felix I, Julius I, Felix III, Felix IV and Formosus
- **Also read:** [Eusebius of Caesarea, "Church History, Book V, chapter 6, and the translator's table of the bishops of Rome"](https://www.ccel.org/ccel/schaff/npnf201.iii.x.vii.html) ([2](https://www.ccel.org/ccel/schaff/npnf201.iii.xvii.xxiv.html)), read 2026-12-27. Translated by A. C. McGiffert, 1890, in the public domain. He names the thirty-one from Linus to Miltiades, in the order of the line
- **Also read:** [St. Irenaeus of Lyons, "Against Heresies, Book III, chapter 3"](https://www.ccel.org/ccel/schaff/anf01.ix.iv.iv.html), read 2026-12-27. In the Ante-Nicene Fathers, volume I, in the public domain. He names the twelve from Linus to Eleutherius, in the order of the line. He and Eusebius count from Linus, and the Church of Rome's own list from St. Peter
- **Also read:** [Henri Quentin (Paris, 1908), "Les martyrologes historiques du moyen âge"](https://archive.org/stream/lesmartyrologesh00quen/lesmartyrologesh00quen_djvu.txt), read 2026-12-27. For how old the honor of each saint is: pages 102 to 104 on Bede, and 466 to 473 on the popes added in the old copies of Ado. In the public domain
- **Also read:** [The Catholic Encyclopedia (New York, 1907 to 1912), "Its articles on the men themselves"](https://www.newadvent.org/cathen/09157b.htm) ([2](https://www.newadvent.org/cathen/11577a.htm), [3](https://www.newadvent.org/cathen/01156b.htm), [4](https://www.newadvent.org/cathen/11054a.htm), [5](https://www.newadvent.org/cathen/09159a.htm), [6](https://www.newadvent.org/cathen/06031a.htm)), read 2026-12-27. Leo III, Paul I, Adrian III, Nicholas I, Leo IV and Felix IV: for their days, and since when they are honored. In the public domain
- **Whose mark, "russian"** (19): [Sretensky Monastery, Moscow, "Православный Церковный календарь"](https://days.pravoslavie.ru/) ([2](https://days.pravoslavie.ru/name/1785.html), [3](https://days.pravoslavie.ru/name/1360.html), [4](https://days.pravoslavie.ru/name/6969.html), [5](https://days.pravoslavie.ru/name/124.html), [6](https://days.pravoslavie.ru/name/234.html), [7](https://days.pravoslavie.ru/name/2145.html), [8](https://days.pravoslavie.ru/name/2066.html), [9](https://days.pravoslavie.ru/name/1981.html), [10](https://days.pravoslavie.ru/name/457.html), [11](https://days.pravoslavie.ru/name/1477.html), [12](https://days.pravoslavie.ru/name/1473.html), [13](https://days.pravoslavie.ru/name/1996.html), [14](https://days.pravoslavie.ru/name/1357.html), [15](https://days.pravoslavie.ru/name/1192.html), [16](https://days.pravoslavie.ru/name/1333.html), [17](https://days.pravoslavie.ru/name/55.html), [18](https://days.pravoslavie.ru/name/536.html), [19](https://days.pravoslavie.ru/name/1488.html), [20](https://days.pravoslavie.ru/name/61.html)), read 2026-12-27. The Russian calendar, by the church's own date. Its whole list of names was read, and these are all the men of the line whom it has. The other links are their own pages, in the order of the line, oldest first
- **Whose mark, "english"** (26): [Sretensky Monastery, Moscow, "Orthodox Calendar"](https://orthochristian.com/calendar/20260629.html), read 2026-12-27. The Russian calendar in its English edition, by the church's own date. The whole year was read; the page of a day is https://orthochristian.com/calendar/2026MMDD.html. After the calendar's own names it prints, nearly every day, a paragraph apart with more saints, some of them Western. Its Russian edition has no such paragraph. In that paragraph alone it has Telesphorus, Hyginus, Miltiades (Melchiades), Mark, Theodore I and Zachary
- **Whose mark, "encyclopedia"** (16): [Orthodox Encyclopedia (Moscow), "Its articles on the men themselves"](https://www.pravenc.ru/text/2110513.html) ([2](https://www.pravenc.ru/text/114682.html), [3](https://www.pravenc.ru/text/1841337.html), [4](https://www.pravenc.ru/text/64300.html), [5](https://www.pravenc.ru/text/115698.html), [6](https://www.pravenc.ru/text/161445.html), [7](https://www.pravenc.ru/text/2562328.html), [8](https://www.pravenc.ru/text/2562318.html), [9](https://www.pravenc.ru/text/2663022.html), [10](https://www.pravenc.ru/text/2463649.html), [11](https://www.pravenc.ru/text/1684145.html), [12](https://www.pravenc.ru/text/2463253.html), [13](https://www.pravenc.ru/text/63148.html), [14](https://www.pravenc.ru/text/166740.html), [15](https://www.pravenc.ru/text/2562416.html), [16](https://www.pravenc.ru/text/63240.html)), read 2026-12-27. Only those to whom its heading gives an Orthodox day. A Western day alone is not taken for its mark. The links are in the order of the line, oldest first
- **Whose mark, "azbyka"** (11): [Azbyka.ru, Moscow, "Православный церковный календарь"](https://azbyka.ru/days/) ([2](https://azbyka.ru/days/menology/name/lin), [3](https://azbyka.ru/days/menology/name/anaklet), [4](https://azbyka.ru/days/menology/name/kliment), [5](https://azbyka.ru/days/menology/name/aleksandr), [6](https://azbyka.ru/days/menology/name/telesfor), [7](https://azbyka.ru/days/menology/name/anfir), [8](https://azbyka.ru/days/menology/name/favij), [9](https://azbyka.ru/days/menology/name/stefan), [10](https://azbyka.ru/days/menology/name/sikst), [11](https://azbyka.ru/days/menology/name/lev), [12](https://azbyka.ru/days/menology/name/agapit)), read 2026-12-27. A Russian calendar. It prints the civil day, and the days here are the church's own. Not all its pages opened to us, so where it is silent it denies nothing. The other links are their own pages, in the order of the line, oldest first
- **Whose mark, "oca"** (16): [The Orthodox Church in America, "Lives of the Saints"](https://www.oca.org/saints/lives) ([2](https://www.oca.org/saints/lives/2026/11/05/103179-apostles-patrobus-hermes-linus-gaius-and-philologus-of-the-seven), [3](https://www.oca.org/saints/lives/2026/11/25/103393-hieromartyr-clement-pope-of-rome), [4](https://www.oca.org/saints/lives/2026/03/16/100817-hieromartyr-alexander-pope-of-rome), [5](https://www.oca.org/saints/lives/2026/08/05/102208-hieromartyr-antherus-antheros-pope-of-rome), [6](https://www.oca.org/saints/lives/2026/08/05/102209-hieromartyr-fabian-pope-of-rome-and-martyr-pontious), [7](https://www.oca.org/saints/lives/2026/08/02/102187-hieromartyr-stephen-pope-of-rome-and-those-with-him), [8](https://www.oca.org/saints/lives/2026/08/10/102258-martyr-and-archdeacon-laurence-and-those-with-him-of-rome), [9](https://www.oca.org/saints/lives/2026/06/07/101642-hieromartyr-marcellinus-pope-of-rome-and-those-with-him), [10](https://www.oca.org/saints/lives/2026/01/02/100007-saint-sylvester-pope-of-rome), [11](https://www.oca.org/saints/lives/2026/08/27/102408-saint-liberius-pope-of-rome), [12](https://www.oca.org/saints/lives/2026/04/08/101033-saint-celestine-pope-of-rome), [13](https://www.oca.org/saints/lives/2026/02/18/100553-saint-leo-the-great-pope-of-rome), [14](https://www.oca.org/saints/lives/2026/04/17/101133-saint-agapitus-pope-of-rome), [15](https://www.oca.org/saints/lives/2026/03/12/100789-saint-gregory-dialogus-pope-of-rome), [16](https://www.oca.org/saints/lives/2026/04/14/101075-saint-martin-the-confessor-pope-of-rome), [17](https://www.oca.org/saints/lives/2026/02/20/100574-saint-agathon-pope-of-rome)), read 2026-12-27. Read only on the days when another calendar has a bishop of Rome, so where it is silent it denies nothing. The other links are their own pages, in the order of the line, oldest first
- **Whose mark, "greece"** (17): [The Church of Greece, "Συναξαριστής"](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/ianouarios) ([2](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/phebrouarios), [3](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/martios), [4](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/aprilios), [5](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/maios), [6](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/iounios), [7](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/ioulios), [8](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/augoustos), [9](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/septembrios), [10](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/oktobrios), [11](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/noembrios), [12](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/dekembrios)), read 2026-12-27. Its own calendar of saints, on its own site, a line for each day. The whole year was read, and these are all the men of the line whom it has. The other links are the months after January
- **Whose mark, "diakonia"** (23): [Apostoliki Diakonia, the publishing house of the Church of Greece, "Εορτολόγιο Αγίων"](https://apostoliki-diakonia.gr/eortologio-agion/) ([2](https://apostoliki-diakonia.gr/eortologio-agion?month=february), [3](https://apostoliki-diakonia.gr/eortologio-agion?month=march), [4](https://apostoliki-diakonia.gr/eortologio-agion?month=april), [5](https://apostoliki-diakonia.gr/eortologio-agion?month=may), [6](https://apostoliki-diakonia.gr/eortologio-agion?month=june), [7](https://apostoliki-diakonia.gr/eortologio-agion?month=july), [8](https://apostoliki-diakonia.gr/eortologio-agion?month=august), [9](https://apostoliki-diakonia.gr/eortologio-agion?month=september), [10](https://apostoliki-diakonia.gr/eortologio-agion?month=october), [11](https://apostoliki-diakonia.gr/eortologio-agion?month=november), [12](https://apostoliki-diakonia.gr/eortologio-agion?month=december), [13](https://apostoliki-diakonia.gr/eortologio/january/11-january/), [14](https://apostoliki-diakonia.gr/eortologio/february/22-february/), [15](https://apostoliki-diakonia.gr/eortologio/april/10-april/), [16](https://apostoliki-diakonia.gr/eortologio/april/17-april/), [17](https://apostoliki-diakonia.gr/eortologio/april/22-april/), [18](https://apostoliki-diakonia.gr/eortologio/may/18-may/), [19](https://apostoliki-diakonia.gr/eortologio/may/26-may/), [20](https://apostoliki-diakonia.gr/eortologio/june/2-june/), [21](https://apostoliki-diakonia.gr/eortologio/june/7-june/), [22](https://apostoliki-diakonia.gr/eortologio/june/20-june/)), read 2026-12-27. Its calendar of saints, with their lives. January to June are full, and from July on it prints only the few names of a wall calendar, so there it denies nothing. The other links are the months after January, and then ten days, with the lives of twelve of these men
- **Whose mark, "greek"** (22): [saint.gr, a Greek synaxarion, "Ορθόδοξος Συναξαριστής"](https://www.saint.gr/searchalphabet.aspx) ([2](https://www.saint.gr/642/saint.aspx), [3](https://www.saint.gr/2889/saint.aspx), [4](https://www.saint.gr/3000/saint.aspx), [5](https://www.saint.gr/3902/saint.aspx), [6](https://www.saint.gr/3675/saint.aspx), [7](https://www.saint.gr/1094/saint.aspx), [8](https://www.saint.gr/1955/saint.aspx), [9](https://www.saint.gr/2229/saint.aspx), [10](https://www.saint.gr/2200/saint.aspx), [11](https://www.saint.gr/776/saint.aspx), [12](https://www.saint.gr/1354/saint.aspx), [13](https://www.saint.gr/1309/saint.aspx), [14](https://www.saint.gr/20/saint.aspx), [15](https://www.saint.gr/912/saint.aspx), [16](https://www.saint.gr/208/saint.aspx), [17](https://www.saint.gr/3734/saint.aspx), [18](https://www.saint.gr/294/saint.aspx), [19](https://www.saint.gr/3826/saint.aspx), [20](https://www.saint.gr/511/saint.aspx), [21](https://www.saint.gr/261/saint.aspx), [22](https://www.saint.gr/4406/saint.aspx), [23](https://www.saint.gr/3763/saint.aspx)), read 2026-12-27. A private site, as it says itself. Its whole list of names was read, and these are all the men of the line whom it has. It puts an asterisk on Theodore I: it has not been able to confirm the saint, his life or his day. None of the others has one. The other links are their own pages, in the order of the line, oldest first
- **Whose mark, "synaxaristes"** (31): [synaxarion.gr, after the publishing house of the Church of Greece, "ΜΕΓΑΣ ΣΥΝΑΞΑΡΙΣΤΗΣ"](https://www.synaxarion.gr/gr/index.aspx) ([2](https://www.synaxarion.gr/gr/sid/4018/sxsaintinfo.aspx), [3](https://www.synaxarion.gr/gr/sid/1097/sxsaintinfo.aspx), [4](https://www.synaxarion.gr/gr/sid/4328/sxsaintinfo.aspx), [5](https://www.synaxarion.gr/gr/sid/1259/sxsaintinfo.aspx), [6](https://www.synaxarion.gr/gr/sid/2949/sxsaintinfo.aspx), [7](https://www.synaxarion.gr/gr/sid/2214/sxsaintinfo.aspx), [8](https://www.synaxarion.gr/gr/sid/1699/sxsaintinfo.aspx), [9](https://www.synaxarion.gr/gr/sid/4283/sxsaintinfo.aspx), [10](https://www.synaxarion.gr/gr/sid/2682/sxsaintinfo.aspx), [11](https://www.synaxarion.gr/gr/sid/3394/sxsaintinfo.aspx), [12](https://www.synaxarion.gr/gr/sid/4553/sxsaintinfo.aspx), [13](https://www.synaxarion.gr/gr/sid/299/sxsaintinfo.aspx), [14](https://www.synaxarion.gr/gr/sid/282/sxsaintinfo.aspx), [15](https://www.synaxarion.gr/gr/sid/342/sxsaintinfo.aspx), [16](https://www.synaxarion.gr/gr/sid/2741/sxsaintinfo.aspx), [17](https://www.synaxarion.gr/gr/sid/3635/sxsaintinfo.aspx), [18](https://www.synaxarion.gr/gr/sid/3636/sxsaintinfo.aspx), [19](https://www.synaxarion.gr/gr/sid/2609/sxsaintinfo.aspx), [20](https://www.synaxarion.gr/gr/sid/1590/sxsaintinfo.aspx), [21](https://www.synaxarion.gr/gr/sid/469/sxsaintinfo.aspx), [22](https://www.synaxarion.gr/gr/sid/2595/sxsaintinfo.aspx), [23](https://www.synaxarion.gr/gr/sid/2174/sxsaintinfo.aspx), [24](https://www.synaxarion.gr/gr/sid/4428/sxsaintinfo.aspx), [25](https://www.synaxarion.gr/gr/sid/2686/sxsaintinfo.aspx), [26](https://www.synaxarion.gr/gr/sid/3904/sxsaintinfo.aspx), [27](https://www.synaxarion.gr/gr/sid/2908/sxsaintinfo.aspx), [28](https://www.synaxarion.gr/gr/sid/3247/sxsaintinfo.aspx), [29](https://www.synaxarion.gr/gr/sid/2641/sxsaintinfo.aspx), [30](https://www.synaxarion.gr/gr/sid/3529/sxsaintinfo.aspx), [31](https://www.synaxarion.gr/gr/sid/2198/sxsaintinfo.aspx), [32](https://www.synaxarion.gr/gr/sid/4147/sxsaintinfo.aspx), [33](https://www.synaxarion.gr/gr/sid/4111/sxsaintinfo.aspx)), read 2026-12-27. "Great Synaxaristes". The site says that its lives are copied, with his blessing, from the book of this name by Bishop Agathangelos of Fanarion, which Apostoliki Diakonia publishes. Six lives were compared with that house's own pages, and the words are the same: so it and "diakonia" are one witness, and this one has the whole year. Its whole list of names was read. The bishop of Rome of July 11 it calls Eusebius: by the years it gives him (140 to 155) and by his place (the ninth after St. Peter) he is Pius I. Leo II has two pages there, July 1 and July 3. The other links are their own pages, in the order of the line, oldest first
- **Whose mark, "martyrology"** (66): [The Holy See (Libreria Editrice Vaticana, 2004), "Martyrologium Romanum"](https://archive.org/details/MartRom2004) ([2](https://archive.org/stream/MartRom2004/Martyrologium%20Romanum%20%282004%29_djvu.txt)), read 2026-12-27. The Church of Rome's own calendar of saints, in Latin. It does not have Alexander I, Marcellinus, Liberius and Theodore I as bishops of Rome
- **Whose mark, "rome"** (68): [The Holy See, "The same list"](https://www.vatican.va/holy_father/archivio_papi/documents/elencopapi_it.html), read 2026-12-27. Its "S." before the name. It gives no days. Its note says that the Church of Rome's books hold as martyrs all the popes before Sylvester I, and as saints all from Sylvester I to Felix IV, but Liberius and Anastasius II
- **Of the years 67-200:** The list says that for the first two centuries the years when each began and ended are not certain.
- **Of the years 200-1050:** The list says that until the middle of the 11th century doubts remain about the day and the month.
- **Of the years 536-537:** Silverius was removed and banished in March 537, and died in exile at the end of the year. Vigilius was enthroned on March 29. The Orthodox Encyclopedia tells it so, and the list has both men in 537.
- **Of the years 653-655:** Martin I was arrested on June 17, 653, and died in exile at Cherson on September 16, 655. Eugene I was ordained on August 10, 654, while he lived. The Orthodox Encyclopedia tells it so. The list has both, and gives Martin his years until his death.
- **Of the years 963-965:** In December 963 a council called by the Emperor Otto I removed John XII and chose Leo VIII. John came back in February 964, and died on May 14. Benedict V was chosen on May 22, and a council removed him on June 23. Leo held the see until March 965. The Orthodox Encyclopedia tells it so, and the list has all three.
- **Of the years 1044-1048:** The list says that the intrusion of Sylvester III interrupted the years of Benedict IX, that Benedict then gave up the see and Gregory VI followed him, and that Benedict came back a third time when Clement II had died. It has all of them, and gives Benedict three numbers.

**The saints:** Peter the Apostle (June 29; January 16 and June 30 also) [russian, greece, diakonia, greek, synaxaristes, martyrology, rome, english]; Linus (November 5; January 4 also, with the Seventy; November 4 in the Great Synaxaristes; September 23 in the Roman Martyrology) [russian, encyclopedia, azbyka, greece, diakonia, greek, oca, synaxaristes, martyrology, rome, english]; Anacletus (Cletus) (June 7; July 13 in the Great Synaxaristes; April 26 in the Roman Martyrology) [azbyka, encyclopedia, synaxaristes, martyrology, rome]; Clement (November 24; November 25 in the Russian calendar and the Orthodox Church in America's; November 23 in the Roman Martyrology; January 4 also, with the Seventy, and December 15, with the saints of the Crimea) [greece, russian, encyclopedia, azbyka, oca, diakonia, greek, synaxaristes, martyrology, rome, english]; Evaristus (October 27; October 26 by the encyclopedia) [martyrology, rome]; Alexander I (March 16; May 3 in the West, by the encyclopedia) [russian, encyclopedia, azbyka, oca, greece, diakonia, greek, synaxaristes, rome, english]; Sixtus I (April 3) [martyrology, rome]; Telesphorus (February 22; January 2 in the Roman Martyrology) [greece, diakonia, greek, azbyka, synaxaristes, martyrology, rome, english]; Hyginus (January 11) [diakonia, greek, synaxaristes, martyrology, rome, english]; Pius I (July 11) [synaxaristes, martyrology, rome]; Anicetus (April 17; April 20 in the Roman Martyrology) [diakonia, greek, synaxaristes, martyrology, rome]; Soter (April 22) [martyrology, rome]; Eleutherius (May 26) [diakonia, synaxaristes, martyrology, rome]; Victor I (July 28) [synaxaristes, martyrology, rome]; Zephyrinus (December 20; August 26 by the encyclopedia) [martyrology, rome]; Callistus I (October 14) [martyrology, rome]; Urban I (February 12; May 19 in the Roman Martyrology) [english, martyrology, rome]; Pontian (August 13) [martyrology, rome]; Anterus (August 5; January 3 in the Roman Martyrology) [russian, encyclopedia, azbyka, oca, martyrology, rome, english]; Fabian (August 5; January 20 in the Roman Martyrology) [russian, azbyka, oca, greece, greek, synaxaristes, martyrology, rome, english]; Cornelius (September 16; September 14, the day of his burial, in the same book) [martyrology, rome]; Lucius I (March 5) [martyrology, rome]; Stephen I (August 2; August 3 in the Greek calendars; September 7 also, in the Church of Greece's) [russian, azbyka, oca, greece, greek, synaxaristes, martyrology, rome, english]; Sixtus II (August 10; August 7 in the Roman Martyrology) [russian, azbyka, oca, greece, diakonia, greek, synaxaristes, martyrology, rome, english]; Dionysius (December 26) [martyrology, rome]; Felix I (December 30) [martyrology, rome]; Eutychian (December 8; December 7 by the encyclopedia) [martyrology, rome]; Caius (August 11; April 22 in the Greek calendars and in the Roman Martyrology) [russian, encyclopedia, diakonia, greek, synaxaristes, martyrology, rome, english]; Marcellinus (June 7) [russian, encyclopedia, oca, diakonia, synaxaristes, rome, english]; Marcellus I (June 7; January 16 in the Roman Martyrology) [russian, encyclopedia, diakonia, synaxaristes, martyrology, rome, english]; Eusebius (August 17) [martyrology, rome]; Miltiades (Melchiades) (April 10; January 10 in the Roman Martyrology) [diakonia, greek, synaxaristes, martyrology, rome, english]; Sylvester I (January 2; December 31 in the Roman Martyrology) [russian, encyclopedia, oca, greece, diakonia, greek, synaxaristes, martyrology, rome, english]; Mark (October 7) [martyrology, rome, english]; Julius I (April 12) [martyrology, rome]; Liberius (August 27) [russian, encyclopedia, oca, greece, greek, synaxaristes, english]; Damasus I (December 11) [martyrology, rome]; Siricius (November 26) [martyrology, rome]; Anastasius I (December 19) [martyrology, rome]; Innocent I (March 12; July 28 by the encyclopedia) [martyrology, rome]; Zosimus (December 26) [martyrology, rome]; Boniface I (September 4) [martyrology, rome]; Celestine I (April 8; July 27 in the Roman Martyrology) [russian, encyclopedia, oca, greece, diakonia, greek, synaxaristes, martyrology, rome, english]; Sixtus III (August 19) [martyrology, rome]; Leo I the Great (February 18; November 12 also in the Russian calendar; November 10 in the Roman Martyrology) [russian, encyclopedia, azbyka, oca, greece, diakonia, greek, synaxaristes, martyrology, rome, english]; Hilarius (February 28; February 29 in leap years) [martyrology, rome]; Simplicius (March 10) [martyrology, rome]; Felix III (March 1) [martyrology, rome]; Gelasius I (November 21) [martyrology, rome]; Symmachus (July 19) [synaxaristes, martyrology, rome]; Hormisdas (August 6) [martyrology, rome]; John I (May 18; May 27 by the encyclopedia) [martyrology, rome]; Felix IV (October 12; January 30 by the Catholic Encyclopedia) [martyrology, rome]; Agapetus I (April 17; April 22 in the Roman Martyrology) [russian, encyclopedia, azbyka, oca, greece, diakonia, greek, synaxaristes, martyrology, rome, english]; Silverius (June 20; December 2 in the Roman Martyrology) [diakonia, synaxaristes, martyrology, rome]; Gregory I the Great (March 12; September 3 in the Roman Martyrology) [russian, encyclopedia, oca, greece, diakonia, greek, synaxaristes, martyrology, rome, english]; Boniface IV (May 8; May 25 by the encyclopedia) [martyrology, rome]; Deusdedit (Adeodatus I) (November 8) [martyrology, rome]; Theodore I (May 18) [greece, diakonia, greek, synaxaristes, english]; Martin I (April 14; April 13 in the Greek calendars and in the Roman Martyrology; September 16 and 20 also, in the Church of Greece's) [russian, encyclopedia, oca, greece, diakonia, greek, synaxaristes, martyrology, rome, english]; Eugene I (June 2) [diakonia, greek, synaxaristes, martyrology, rome]; Vitalian (January 27; January 28 in Rome, by the encyclopedia) [martyrology, rome]; Agatho (February 20; January 10 in the Roman Martyrology) [russian, encyclopedia, oca, greece, diakonia, greek, synaxaristes, martyrology, rome, english]; Leo II (July 3; July 1 also, in the same calendar) [synaxaristes, martyrology, rome]; Benedict II (May 8; May 7 by the encyclopedia) [martyrology, rome]; Sergius I (September 8) [martyrology, rome]; Gregory II (February 11) [martyrology, rome]; Gregory III (December 10) [martyrology, rome]; Zachary (March 15; March 22 also, by the encyclopedia) [martyrology, rome, english]; Leo IV (July 17) [martyrology, rome].

**Marks not taken**

| Who | Whose mark | Why he is not a saint in the line |
|---|---|---|
| Leo IX | The Holy See's list, and the Roman Martyrology, April 19 | He died on April 19, 1054, in the very year of the Schism, and was honored as a saint only after his death (https://www.pravenc.ru/text/2537627.html). No Orthodox calendar we read has him. |
| Adrian III | The Holy See's list, and the Roman Martyrology, July 8 | He was put among the saints in 1891, after the Schism (https://www.pravenc.ru/text/63596.html). The Catholic Encyclopedia says that the monastery of Nonantola, where he is buried, has honored him ever since he died (https://www.newadvent.org/cathen/01156b.htm). No Orthodox calendar we read has him. For a priest. |
| Nicholas I | The Holy See's list, and the Roman Martyrology, November 13 | The Orthodox Encyclopedia finds his honor only from about 1370, after the Schism (https://www.pravenc.ru/text/2566078.html). The Catholic Encyclopedia says that he was held a saint after his death (https://www.newadvent.org/cathen/11054a.htm). No Orthodox calendar we read has him. For a priest. |
| Paschal I | The Holy See's list, and the Roman Martyrology, February 11 | The Orthodox Encyclopedia finds no word of his honor in the Middle Ages. He came into the Roman Martyrology in the 16th century, after the Schism (https://www.pravenc.ru/text/2579157.html). No Orthodox calendar we read has him. For a priest. |
| Leo III | The Holy See's list, and the Roman Martyrology, June 12 | He came into the Roman Martyrology in 1673, after the Schism (https://www.pravenc.ru/text/2463257.html, https://www.newadvent.org/cathen/09157b.htm). No Orthodox calendar we read has him. For a priest. |
| Adrian I | The app's own page, "St. Adrian of Rome", October 11 | Neither the Holy See's list nor the Roman Martyrology calls him a saint, and no Orthodox calendar we read has him by name. The app keeps him with the Fathers of the Seventh Council, to whom he wrote in defense of the holy icons. For a priest. |
| Paul I | The Holy See's list, and the Roman Martyrology, June 28 | The Orthodox Encyclopedia finds his honor only from the 14th century, after the Schism (https://www.pravenc.ru/text/2578523.html). No Orthodox calendar we read has him. For a priest. |
| Anastasius II | The second list, which prints "St." before him | The first list does not. Its note names him and Liberius as the two whom the Church of Rome's books do not hold as saints. No calendar we read has him. |

**Years with nobody**

| Years | Why |
|---|---|
| 304-306 | The persecution of Diocletian. The list ends Marcellinus in October 304 and begins Marcellus I in 306. The second list and Duchesne's table begin him in 308, and the list of the year 354 leaves the see empty here for more than seven years. |
| 309-311 | Eusebius was banished, and died in exile in Sicily. The list ends him in August 309 and begins Miltiades in July 311. |
| 638-640 | Severinus was chosen in October 638, and was ordained only on May 28, 640, when the Emperor had given his consent. The second list counts him from 638. |

**Named in a list, and not in the line**

| Who | Years | In | Why he is not in the line |
|---|---|---|---|
| Gregory, of 1012 | May-December 1012 | the Orthodox Encyclopedia | Part of the clergy set him up when Sergius IV died, and Benedict VIII drove him out that summer (https://www.pravenc.ru/text/166753.html). Neither list has him. |
| John XVI | 997-998 | the second list, in italics and without a number | He stands inside the years of Gregory V, 996 to 999. The first list does not have him, and still counts the Johns as if he stood: after John XV comes John XVII. |
| Boniface VII | 974, 984-985 | the second list, number 138 | The first list does not have him, and the Orthodox Encyclopedia calls him an antipope (https://www.pravenc.ru/text/153087.html). The second list counts him because in 984, it says, the Church of Rome seems to have received him. |
| Christopher | 903-904 | the second list, number 119 | The first list goes from Leo V to Sergius III. Duchesne's table has him too. |
| Anastasius, of 855 | August-September 855 | the second list, in italics and without a number | The Emperor's side set him up when Benedict III was already chosen, and then gave way (https://www.pravenc.ru/text/114882.html). The first list does not have him. |
| John, of 844 | January 844 | the Orthodox Encyclopedia | A deacon who took the Lateran palace and called himself pope, when Sergius II was already chosen (https://www.pravenc.ru/text/469684.html). Neither list has him. |
| Philip | July 31, 768 | the Orthodox Encyclopedia | Set up when Constantine had fallen, and sent back to his monastery unharmed (https://www.pravenc.ru/text/1842056.html). Neither list has him. |
| Constantine, of 767 | 767-768 | the second list, in italics and without a number | A layman, whom his brother, Duke Toto, set up by force of arms. A council at the Lateran judged him in April 769 (https://www.pravenc.ru/text/1842056.html). The first list does not have him. |
| Stephen, of 752 | 752 | the second list, in italics and without a number | Chosen after Zachary, he died before his consecration, the second list says. Neither list counts him. Those who do give each later Stephen one number more. |
| Theodore, of 687 | 687 | the Orthodox Encyclopedia | When Conon died, one party held to him and another to Paschal. Sergius I was chosen instead of both (https://www.pravenc.ru/text/2904014.html). Neither list has him. |
| Paschal, of 687 | 687 | the Orthodox Encyclopedia | The archdeacon to whom the other party held. Sergius I was chosen instead of both (https://www.pravenc.ru/text/2662814.html). Neither list has him. |
| Dioscorus | September 22 - October 14, 530 | the Orthodox Encyclopedia | Sixty of the sixty-seven priests chose him, and the others Boniface II. He died within a month, and his side then received Boniface. The encyclopedia calls him pope or antipope (https://www.pravenc.ru/text/178509.html). Neither list has him. |
| Laurentius | 498-499, 502-506 | the Orthodox Encyclopedia | Another party chose him on the day when Symmachus was chosen. King Theodoric received Symmachus (https://www.pravenc.ru/text/2462455.html). Neither list has him. |
| Eulalius | December 418 - April 419 | the Orthodox Encyclopedia | Part of the clergy chose and ordained him. The Emperor Honorius at last received Boniface I (https://www.pravenc.ru/text/187150.html). Neither list has him. |
| Ursinus | 366-367 | the Orthodox Encyclopedia | Set up against Damasus I, and banished by the Emperor (https://www.pravenc.ru/text/168690.html). Neither list has him. |
| Felix II | 355-365 | the second list, in italics and without a number | Put in the place of Liberius, whom the Emperor had banished (https://www.pravenc.ru/text/2463649.html). The first list does not have him, and still counts the Felixes as if he stood: after Felix I comes Felix III. |
| Novatian | 251-258 | the second list, in italics and without a number | Set up against Cornelius, he led the division that has his name (https://www.pravenc.ru/text/2577751.html). The first list does not have him. |
| Hippolytus |  | the Russian and the Greek calendars, January 30, as Pope of Rome | No list has him. The Church of Greece's own calendar calls him an antipope (https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/ianouarios), and saint.gr says that there was never a Pope of Rome of this name (https://www.saint.gr/3568/saint.aspx). He keeps his own day. |
| Apollonius |  | saint.gr, July 23, as a hieromartyr, bishop of Rome | No list has him, and saint.gr itself says that there was no bishop of Rome of this name (https://www.saint.gr/2037/saint.aspx). The Church of Greece's own calendar has an Apollonius on that day, and does not call him a bishop. He keeps his own day. |
| Cletus |  | the list of the year 354 | It makes two men of Anacletus, Cletus and Anacletus, and puts Clement before them, as the second list tells. St. Irenaeus and Eusebius have one man, and Clement after him, and so does the line. |

**Where the line does not keep the first list's own words**

| In the line | The list prints | Why |
|---|---|---|
| Benedict VI, 973-974 | 134. Benedetto VI, ... XII.972, 19.I.973 - ... VII.974 | The list prints two days for his beginning: he was chosen in December 972, and ordained on January 19, 973. The line counts from the ordination, as the second list does. |
| Benedict V, 964 | 132. Benedetto V, ... V.964 - 4.VII.964 o 965 | The list ends him on "4.VII.964 o 965". The Orthodox Encyclopedia and Duchesne's table end him on June 23, 964, when a council removed him. By the encyclopedia he died in exile on July 4, 966. The second list has 964. |
| Leo VI, 928 | 123. Leone VI, ... V o VI. 928 - ... XII.928 o I.929 | The list ends him in December 928 or January 929. The second list has 928, and so has Duchesne's table. |
| John IX, 898-900 | 116. Giovanni IX, ...XII.897 o I.898 - ...I-V.900 | The list begins him in December 897 or January 898. The second list has 898, and so has Duchesne's table. |
| Theodore II, 897 | 115. Teodoro II, ...XII.897 - ...XII.897 o I.898 | The list ends him in December 897 or January 898. The second list has 897, and so has Duchesne's table. |
| Gregory IV, 828-844 | 101. Gregorio IV, ... IX.827,29.III.828 - 25.I.844 | The list prints two days for his beginning: he was chosen in September 827, and ordained on March 29, 828. The line counts from the ordination, as it does for the others. The second list has 827. |
| Leo II, 682-683 | 80. S. Leone II, ... I.681,17.VIII.682 - 3.VII.683 | The list prints two days for his beginning: he was chosen in January 681, and ordained on August 17, 682. The line counts from the ordination, as the second list does. |
| Severinus, 640 | 71. Severino, ... X.638,28.V.640 - 2.VIII.640 | The list prints two days for his beginning: he was chosen in October 638, and ordained on May 28, 640. The line counts from the ordination. The second list counts him from 638. |
| Gregory I the Great, 590-604 | 64. S. Gregorio I, 3.IX.590 - 12.III.604 | The list prints "Gregorio I". The Roman Martyrology calls him "the Great", as it does Leo I. |
| John II, 533-535 | 56. Giovanni II, 31.XII.532,2.I.533 - 8.V.535 | The list prints two days for his beginning: he was chosen on December 31, 532, and ordained on January 2, 533. The line counts from the ordination, as the second list does. |
| Eutychian, 275-283 | 27. S. Eutichiano, 4.I.275 - 7.XII.283 | The Holy See's English list prints "Eutichianus". The second list has Eutychian. |
| Pontian, 230-235 | 18. S. Ponziano, 21.VII.230 - 28.IX.235 | The Holy See's English list prints "Pontianus". Its news service and the second list have Pontian. |
| Zephyrinus, 198-c. 217 | 15. S. Zefirino, 198 - 217 o 218 | The list prints 217 or 218 for his last year. It begins Callistus I in 218. |
| Victor I, c. 186-c. 197 | 14. S. Vittore I, 186 o 189 - 197 o 201 | The list prints 186 or 189, and 197 or 201. It begins Zephyrinus in 198. |
| Eleutherius, c. 177-c. 185 | 13. S. Eleuterio, 171 o 177 - 185 o 193 | The list prints 171 or 177, and 185 or 193. The line keeps the years between Soter and Victor I. |
| Soter, c. 168-c. 177 | 12. S. Sotero, 162 o 168 - 170 o 177 | The Holy See's English list prints "Soterus". Its news service and the second list have Soter. The list prints 162 or 168, and 170 or 177. The line keeps the years that follow on Anicetus. |
| Anicetus, c. 157-c. 168 | 11. S. Aniceto, 150 o 157 - 153 o 168 | The list prints 150 or 157, and 153 or 168. The line keeps the years that follow on Pius I. |
| Pius I, c. 142-c. 157 | 10. S. Pio I, 142 o 146 - 157 o 161 | The list prints 142 or 146, and 157 or 161. |
| Hyginus, 138-c. 142 | 9. S. Igino, 138 - 142 o 149 | The list prints 142 or 149 for his last year. |
| Telesphorus, c. 127-c. 137 | 8. S. Telesforo, 127 o 128 - 137 o 138 | The list prints 127 or 128, and 137 or 138. |
| Sixtus I, c. 117-c. 126 | 7. S. Sisto I, 117 o 119 - 126 o 128 | The list prints 117 or 119, and 126 or 128. |
| Alexander I, c. 108-c. 116 | 6. S. Alessandro I, 108 o 109 - 116 o 119 | The list prints 108 or 109, and 116 or 119. |
| Evaristus, c. 99-108 | 5. S. Evaristo, 99 o 96 - 108 | The list prints 99 or 96 for his first year. It ends Clement in 99. |
| Peter the Apostle, ?-c. 67 | 1. S. Pietro, - 64 o 67 | The list gives him no first year, and 64 or 67 for his last. Linus follows him in 68. |

**Where the second list differs**

| The line | The second list |
|---|---|
| Sylvester III, 1045 | Silvester III, 1045, in italics and without a number |
| Benedict IX, 1032-1044, 1045, 1047-1048 | Benedict IX (a), 1032-1045; (b), 1047-1048, the second time in italics and without a number |
| Stephen VII, 929-931 | Stephen VII (VIII), 928-931 |
| Gregory IV, 828-844 | Gregory IV, 827-844 |
| Severinus, 640 | Severinus, 638-640 |
| Vigilius, 537-555 | Vigilius, 538(?)-555 |
| Silverius, 536-537 | St. Silverius, 536-538(?) |
| Innocent I, 401-417 | St. Innocent I, 402-417 |
| Anastasius I, 399-401 | St. Anastasius I, 398-401 |
| Siricius, 384-399 | St. Siricius, 384-398 |
| Eusebius, 309 | St. Eusebius, 309(310) |
| Marcellus I, 306-309 | St. Marcellus I, 308-309 |
| Callistus I, 218-222 | St. Callistus I, 217-222 |
| Victor I, c. 186-c. 197 | St. Victor, 189-198 |
| Eleutherius, c. 177-c. 185 | St. Eleutherius, 174-189 |
| Soter, c. 168-c. 177 | St. Soter, 165-174 |
| Anicetus, c. 157-c. 168 | St. Anicetus, 154-165(?) |
| Pius I, c. 142-c. 157 | St. Pius, 140-154(?) |
| Hyginus, 138-c. 142 | St. Hyginus, 136-140(?) |
| Telesphorus, c. 127-c. 137 | St. Telesphorus, 125-136(?) |
| Sixtus I, c. 117-c. 126 | St. Sixtus (Xystus) I, 116-125(?) |
| Alexander I, c. 108-c. 116 | St. Alexander I, 107-116(?) |
| Evaristus, c. 99-108 | St. Evaristus, 99-107(?) |
| Clement, 92-99 | St. Clement I, 90-99(?) |
| Anacletus (Cletus), 80-92 | St. Anacletus I, 79-90(?) |
| Linus, 68-79 | St. Linus, 67-79(?) |
<!-- rome: end -->

## Constantinople

Done, and not gathered again: `data/history/succession/constantinople.json`, `lib/history/succession.ts` and `../../v2.0/apostolic-succession.md`.

**Honored as saints, and not marked in its file.** The file is the Patriarchate's own list, and nothing in it was changed. The list stands on its site for the Council of 2016, with the marks of its copy of 2014, so it is older than the last acts of its Synod. Calendars in use have others whom it does not mark. All of them are asked in `for-a-priest.md`. Read on December 27, 2026.

| Name | His years in the file | His day | Who honors him |
|---|---|---|---|
| Jeremias I | 1522-1545 | January 13 | Constantinople's own Synod, by its act of [January 10, 2023](https://orthochristian.com/150439.html) |
| Cyril I Loukaris | six terms, 1612-1638 | June 27 | Constantinople's own Synod, by its act of [January 11, 2022](https://www.orthodoxianewsagency.gr/pdf.php?id=552190), and Alexandria's (2009), which set the day |
| Cyril VI | 1813-1818 | April 18 | The same act of January 11, 2022. It was the day he was hanged, in 1821; Adrianople [kept him first](https://www.orthodoxianewsagency.gr/pdf.php?id=614162) on April 30, 2022. The [Orthodox Encyclopedia](https://www.pravenc.ru/text/1840373.html) says that the Synod of the Church of Greece had glorified him in 1993 |
| Gregory V | 1797-1798, 1806-1808, 1818-1821 | April 10 | The [Church of Greece's calendar](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/aprilios) and the [Russian](https://days.pravoslavie.ru/Days/20260410.html) |
| Parthenius III | 1656-1657 | March 24 | The [Church of Greece's calendar](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/martios); the [Orthodox Encyclopedia](https://www.pravenc.ru/text/2579101.html) calls him a hieromartyr |
| Gabriel II | 1657 | December 3 | The [Church of Greece's calendar](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/dekembrios), as a hieromartyr of 1659 |
| Athanasius III | 1634, 1652 | May 2 | The [Russian calendar](https://days.pravoslavie.ru/Days/20260502.html), as the wonderworker of Lubny |

**Less sure, and best left as they are:**

| Name | The day | What stands for it, and what against |
|---|---|---|
| Paul IV, 780-784 | August 30 | The [Church of Greece's calendar](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/augoustos) and the [Russian](https://days.pravoslavie.ru/Days/20260830.html) have Paul the New, of the year 784. [saint.gr](https://www.saint.gr/848/saint.aspx) says that some take him for Paul III, whom the Patriarchate's list marks, on September 2. The [Orthodox Encyclopedia](https://www.pravenc.ru/text/2578515.html) finds almost no sign that Paul IV was glorified |
| John IX, 1111-1134 | July 18 | The [Church of Greece's calendar](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/ioulios) alone. [saint.gr](https://www.saint.gr/2155/saint.aspx) has him with its asterisk: it could not confirm him |
| Kallistos II, 1397 | November 22 | The Patriarchate's list prints the day, and no cross. The [Orthodox Encyclopedia](https://www.pravenc.ru/text/1320097.html) finds no honor before the 18th century, and holds that the day belongs to an older Kallistos |
| Maximos III, 1476-1481 | November 17 | The Patriarchate's list prints the day, and no cross. The [Church of Greece's calendar](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/noembrios) has a Maximos, Patriarch. [saint.gr](https://www.saint.gr/3028/saint.aspx) says that it is not certain which Maximos he is, most likely the third |
| Gennadios II, 1454-1464 | August 25 | The [Church of Greece's calendar](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/augoustos) alone |

Meletios Pigas of Alexandria, who kept the see in 1597 and 1598, is a saint of Alexandria and stands in its line.

## Cyprus

<!-- cyprus: written by check.mjs -->
**76 bishops, 10 saints.** From Barnabas the Apostle, 48-57, to Georgios, 2022-.

- **The line follows:** [The Church of Cyprus, "Εορτολόγιον, Τυπικαί Διατάξεις Ιερών Ακολουθιών και Διοικητική Συγκρότησις 2026"](https://immorfou.org.cy/wp-content/uploads/2025/12/%CE%A4%CE%A5%CE%A0%CE%99%CE%9A%CE%9F%CE%9D-%CE%9A%CE%A5%CE%A0%CE%A1%CE%9F%CE%A5-20262-copy.pdf), read 2026-12-27. The Church's yearbook for 2026, 543 pages, on the site of its Metropolis of Morphou. Its list of the Archbishops is on pages 23 to 25: 76 of them, numbered, put together by the Byzantinist Athanasios Papageorgiou. It says that it has every name that could be found in the historical sources, and that an empty stretch does not mean that there was no Archbishop. A short history of the Church by Andreas N. Mitsides stands before it, on pages 15 to 21
- **Checked against:** [Orthodox Encyclopedia (Moscow), "Кипрская Православная Церковь: Предстоятели КПЦ"](https://www.pravenc.ru/text/1840111.html), read 2026-12-27. It has 70 of the 76, and some of the 7th to the 9th century in another order. It says that of many of the Byzantine time only fragments are known, some of them by seals and by lists of commemoration alone, and that scholars' dates for them differ widely. One of its articles names the first list, so it is not wholly apart from it
- **Also read:** [The Church of Cyprus, "Εορτολόγιον, Τυπικαί Διατάξεις Ιερών Ακολουθιών και Διοικητική Συγκρότησις 2025"](https://immorfou.org.cy/wp-content/uploads/2025/01/%CE%A4%CE%A5%CE%A0%CE%99%CE%9A%CE%9F%CE%9D-2025-1.pdf) ([2](https://impaphou.org/wp-content/uploads/2024/03/%CE%94%CE%B9%CE%BF%CE%B9%CE%BA%CE%B7%CF%84%CE%B9%CE%BA%CE%AE-%CE%A3%CF%85%CE%B3%CE%BA%CF%81%CF%8C%CF%84%CE%B7%CF%83%CE%B7-2017.pdf)), read 2026-12-27. Its yearbooks for 2025 and for 2017. They print the same list, man for man and year for year, but for the two latest
- **Also read:** [John Hackett, "A History of the Orthodox Church of Cyprus (London, 1901)"](https://archive.org/details/historyoforthodo00hack), read 2026-12-27. In the public domain. It prints the list of Philippos Georgiou, of 1875, with fifty Archbishops (pages 651 and 652), and the names that three old chronicles have (page 310)
- **Also read:** [Leontios Machairas, "Chronique de Chypre, translated by E. Miller and C. Sathas (Paris, 1882)"](https://archive.org/details/chroniquedechypr00mach), read 2026-12-27. The chronicle of the 15th century, in the public domain. It names twenty-two bishops of Cyprus without years (page 18), and some later lists of the saints of Cyprus have names from it alone
- **Also read:** [saint.gr, a Greek synaxarion, "Εκκλησία της Κύπρου"](https://www.saint.gr/7/hierarchesdetails.aspx), read 2026-12-27. Its own list of the Archbishops, for one thing only: it ties the saints of its calendar to men of the list, Gregory (March 4) to the one before Arkadios I, and Arkadios (March 6) to Arkadios I
- **Also read:** [Orthodox Times, "Archbishop of Cyprus meets with Israeli Ambassador to discuss interreligious relations"](https://orthodoxtimes.com/archbishop-of-cyprus-meets-with-israeli-ambassador-to-discuss-interreligious-relations/), read 2026-12-27. Of December 3, 2026: Archbishop Georgios serves today
- **Whose mark, "cyprus"** (6): [The Church of Cyprus, "The same yearbook"](https://immorfou.org.cy/wp-content/uploads/2025/12/%CE%A4%CE%A5%CE%A0%CE%99%CE%9A%CE%9F%CE%9D-%CE%9A%CE%A5%CE%A0%CE%A1%CE%9F%CE%A5-20262-copy.pdf) ([2](https://melodos.com/bibliothiki/wp-content/uploads/2019/07/05-10-2025-%CE%9F%CF%81%CE%B8%CF%81%CE%BF%CF%82-%CE%96-%CE%9A%CF%85%CF%81.-%CE%97%CF%87%CE%BF%CF%82-%CE%A0%CE%BB.-%CE%B4%CE%84%CE%95%CF%89%CE%B8.-%CE%A3%CF%84.-%CF%84%CF%89%CE%BD-%CE%91%CE%B3%CE%AF%CF%89%CE%BD-%CE%9A%CF%85%CF%80%CF%81%CE%AF%CF%89%CE%BD-1.pdf)), read 2026-12-27. Its calendar for 2026, pages 88 to 428, read whole. It names a few saints for each day, so where it is silent it denies nothing. On March 5 it has a Gregory, Archbishop of Constantia of Cyprus, without a number. He is taken here as the first of the two, as the list on saint.gr has him; the encyclopedia says that it is not known when he lived. For a priest. On the first Sunday of October it keeps all the saints of Cyprus together (page 370), with a service that stands in the eleventh volume of the Cypriot Menaia. We found only a part of that service, in a chant book for 2025 (the second address): it names Barnabas, Epiphanios, a Bishop Gregory and "the two Arkadioi", one of them the Bishop of Arsinoe, and none of the five whom Archbishop Makarios III's book and the encyclopedia have, and no calendar (see "notMarked"). The whole of it may name them
- **Whose mark, "makarios"** (9): [Archbishop Makarios III of Cyprus, "Κύπρος, ἡ Ἁγία Νῆσος"](http://users.uoa.gr/~nektar/orthodoxy/agiologion/kypros_h_agia_nhsos.htm), read 2026-12-27. His book of the saints of Cyprus, 239 of them (Athens, 1968; reissued without change at Nicosia in 1997). The preface of 1997 says that he wrote it for the faithful, and not as a strict study. Many he has from the chronicle of Machairas, and he says when the calendars do not know a man. A man whom he alone calls a saint has no mark here, nor one whom only the encyclopedia has too (see "notMarked"). Of Arkadios and Theophanes too he says that the calendars do not know them; they are marked, because a calendar here has each of them. His Arkadios served from 626 to 642, so he is the second of the two. The day he gives him, August 29, is on saint.gr the day of another, Arkadios, Bishop of Arsinoe; the Church of Greece's own calendar has on it "Arkadios, Bishop of Salamis in Cyprus, the wonderworker". For a priest
- **Whose mark, "encyclopedia"** (8): [Orthodox Encyclopedia (Moscow), "The same list"](https://www.pravenc.ru/text/1840111.html) ([2](https://www.pravenc.ru/text/166515.html), [3](https://www.pravenc.ru/text/168746.html), [4](https://www.pravenc.ru/text/76050.html), [5](https://www.pravenc.ru/text/2875751.html), [6](https://www.pravenc.ru/text/2663440.html)), read 2026-12-27. Its list marks seven of them, and its own article calls Gregory a saint too. Nobody here is a saint by its mark alone. Its article on Damianos names Archbishop Makarios III's book, so there the two are not two witnesses. It has five more, in its list or in an article, and no calendar has them (see "notMarked"). Its Arcadius I is the line's Arkadios II
- **Whose mark, "greece"** (8): [The Church of Greece, "Συναξαριστής"](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/maios) ([2](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/martios), [3](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/iounios), [4](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/augoustos), [5](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/septembrios), [6](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/dekembrios), [7](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/phebrouarios), [8](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/oktobrios)), read 2026-12-27. Its own calendar of saints, on its own site. The whole year was read, and it has eight of them. On May 12 it names "the bishops Epiphanios, at Constantia of Cyprus, and Theophanes", on March 5 a Gregory without a number, and on August 29 an Arkadios without a number. On June 5 it has a martyr Plutarch, and not the Archbishop
- **Whose mark, "diakonia"** (2): [Apostoliki Diakonia, the publishing house of the Church of Greece, "Εορτολόγιο Αγίων"](https://apostoliki-diakonia.gr/eortologio/june/5-june/) ([2](https://apostoliki-diakonia.gr/eortologio/may/12-may/)), read 2026-12-27. It has Plutarch and Theophanes on the same days as saint.gr, each as Archbishop of Cyprus, out of the same two books. The Great Synaxaristes is its own book, so the two are one witness. For a priest
- **Whose mark, "greek"** (7): [saint.gr, a Greek synaxarion, "Ορθόδοξος Συναξαριστής"](https://www.saint.gr/searchalphabet.aspx) ([2](https://www.saint.gr/1815/saint.aspx), [3](https://www.saint.gr/1564/saint.aspx)), read 2026-12-27. Its index was read whole. It puts an asterisk on Plutarch and on Theophanes: it has not been able to confirm the saint, his life or his day. It has Plutarch from the chronicle of Machairas, and Theophanes from a codex of Jerusalem of the 12th or 13th century
- **Whose mark, "synaxaristes"** (8): [synaxarion.gr, after the publishing house of the Church of Greece, "ΜΕΓΑΣ ΣΥΝΑΞΑΡΙΣΤΗΣ"](https://www.synaxarion.gr/gr/index.aspx) ([2](https://www.synaxarion.gr/gr/sid/3748/sxsaintinfo.aspx), [3](https://www.synaxarion.gr/gr/sid/680/sxsaintinfo.aspx), [4](https://www.synaxarion.gr/gr/sid/3117/sxsaintinfo.aspx), [5](https://www.synaxarion.gr/gr/sid/2334/sxsaintinfo.aspx), [6](https://www.synaxarion.gr/gr/sid/3583/sxsaintinfo.aspx), [7](https://www.synaxarion.gr/gr/sid/1400/sxsaintinfo.aspx), [8](https://www.synaxarion.gr/gr/sid/3126/sxsaintinfo.aspx)), read 2026-12-27. "Great Synaxaristes". The site says that its lives are copied, with his blessing, from the book of this name by Bishop Agathangelos of Fanarion, which Apostoliki Diakonia, the publishing house of the Church of Greece, publishes. Its whole list of names was read. It does not have Sabinos I and Arkadios II. On August 29 it has Arkadios, Bishop of Arsinoe, and on March 6 an Archbishop Arkadios, without saying which of the two: no mark for either. The other links are their own pages, in the order of the line, oldest first
- **Whose mark, "russian"** (5): [Pravoslavie.ru, "Православный Церковный календарь"](https://days.pravoslavie.ru/name/1912.html) ([2](https://days.pravoslavie.ru/name/358.html), [3](https://days.pravoslavie.ru/name/784.html), [4](https://days.pravoslavie.ru/name/540.html), [5](https://days.pravoslavie.ru/name/2044.html)), read 2026-12-27. Its index of names was read whole. The days are the church's own, by the old calendar
- **Whose mark, "english"** (6): [Sretensky Monastery, Moscow, "Orthodox Calendar"](https://orthochristian.com/calendar/20260611.html), read 2026-12-27. The Russian calendar in its English edition, by the church's own date. The whole year was read; the page of a day is https://orthochristian.com/calendar/2026MMDD.html. After the calendar's own names it prints, nearly every day, a paragraph apart with more saints, some of them Western. Its Russian edition has no such paragraph. In that paragraph alone it has Herakleidios
- **Of the years 57-1260:** The list says that it has every name that could be found in the historical sources, and that an empty stretch does not mean that there was no Archbishop. The second list says that of many of these men only fragments are known, and that scholars' dates for them differ widely.
- **Of the years 478-488:** The same yearbook's history says that Archbishop Anthemios found the tomb of St. Barnabas in 478. Its list begins him in 487 or 488, after Sabinos II. The line keeps the list.
- **Of the years 691-698:** The yearbook's history says that in the time of the Arab raids the Archbishop took his people to the country of Cyzicus, by the Hellespont, which was named New Justiniana. The Council of 691 acknowledged his seat there, and in 698 they came home. Since then his title is "of New Justiniana and All Cyprus".

**The saints:** Barnabas the Apostle (June 11; January 4 also in the Russian calendar, with the Seventy) [cyprus, makarios, encyclopedia, greece, greek, synaxaristes, russian, english]; Herakleidios (September 17) [cyprus, makarios, encyclopedia, greece, greek, synaxaristes, english]; Epiphanios (May 12) [cyprus, makarios, encyclopedia, greece, greek, synaxaristes, russian, english]; Sabinos I (May 12) [russian, encyclopedia, english]; Gregory I (March 5; March 4 in the Great Synaxaristes, on saint.gr and in the Russian calendar) [cyprus, makarios, encyclopedia, greece, greek, synaxaristes, russian, english]; Plutarch (June 5) [greek, diakonia, synaxaristes, makarios]; Arkadios II (August 29; March 6 in the Great Synaxaristes and on saint.gr, if they mean him) [makarios, greece, encyclopedia]; Damianos (December 8) [cyprus, makarios, encyclopedia, greece, synaxaristes]; Sophronios I (December 8; December 9 in the Russian calendar) [cyprus, makarios, encyclopedia, greece, greek, synaxaristes, russian, english]; Theophanes (May 12) [greece, greek, diakonia, synaxaristes, makarios].

**Marks not taken**

| Who | Whose mark | Why he is not a saint in the line |
|---|---|---|
| Kyprianos | The Church of Cyprus, as an ethnomartyr | He was hanged on July 9, 1821, and the Church calls him an ethnomartyr, a martyr of the nation. In December 2020 one of its bishops, Porphyrios of Neapolis, wrote that the Synod would go on to name him a saint at a coming session (http://ikivotos.gr/post/14130/agiokatataksh-gia-ton-arxiepiskopo-kypriano-poy-kremasan-oi-toyrkoi-kai-enas-dromos). We found no such decision: in 2026 the Synod still set the day of his memorial service (https://www.orthodoxianewsagency.gr/aytokefales_ekklisies/ekklisia_kiprou/deyteri-taktiki-synedria-tis-ieras-synodou-tis-ekklisias-tis-kyprou/), which the same yearbook has too, page 300. For a priest. |
| Isaiah | Archbishop Makarios III's book | He has an Archbishop Isaiah out of the chronicle of Leontios Machairas, of the 15th century, and says that the calendars of saints do not know him. No one else we read has him as a saint. For a priest. |
| Barnabas II | Archbishop Makarios III's book | He has an Archbishop Barnabas, the second of the name, out of the chronicle of Leontios Machairas, of the 15th century, and says that the calendars of saints do not know him. No one else we read has him as a saint. For a priest. |
| Basil | Archbishop Makarios III's book | He has an Archbishop Basil out of the chronicle of Leontios Machairas, of the 15th century, and says that the calendars of saints do not know him. The encyclopedia takes the Basil of the chronicle for another man, of the 9th century, and has that one as a saint. The Great Synaxaristes keeps a Basil the Bishop on October 12 (https://www.synaxarion.gr/gr/sid/872/sxsaintinfo.aspx), among many saints of Cyprus of whom it knows nothing more. For a priest. |
| Eustathios | Archbishop Makarios III's book, and the Orthodox Encyclopedia's list and its own article on him (https://www.pravenc.ru/text/187410.html) | The article names the Archbishop's book, so the two are one witness. The book says that the calendars of saints do not know him. No calendar we read has him. For a priest. |
| Alexios | Archbishop Makarios III's book | He has an Archbishop Alexios out of the chronicle of Leontios Machairas, of the 15th century, and says that the calendars of saints do not know him. No one else we read has him as a saint. For a priest. |
| Constantine II | Archbishop Makarios III's book, and the Orthodox Encyclopedia's own article on him (https://www.pravenc.ru/text/2057032.html) | The article names the Archbishop's book, so the two are one witness. It says that he has no day. No calendar we read has him. For a priest. |
| Theodore II | Archbishop Makarios III's book | He has an Archbishop Theodore, the second of the name, out of the chronicle of Leontios Machairas, of the 15th century, and says that the calendars of saints do not know him. No one else we read has him as a saint. For a priest. |
| John I | Archbishop Makarios III's book, and the Orthodox Encyclopedia's list and its own article on him (https://www.pravenc.ru/text/469718.html) | The article names the Archbishop's book, so the two are one witness. The book says that the calendars of saints do not know him, and its note 42 ties its John to the Archbishop of the Council of 691. No calendar we read has him. For a priest. |
| Theodore I | Archbishop Makarios III's book | He has an Archbishop Theodore, the first of the name, out of the chronicle of Leontios Machairas, of the 15th century, and says that the calendars of saints do not know him. No one else we read has him as a saint. For a priest. |
| Sergios | Archbishop Makarios III's book | He has an Archbishop Sergios, probably this one, out of the chronicle of Leontios Machairas, of the 15th century, and says that the calendars of saints do not know him. No one else we read has him as a saint. For a priest. |
| Arkadios I | The Great Synaxaristes and saint.gr, March 6 | They have an Arkadios, Archbishop of Cyprus (https://www.synaxarion.gr/gr/sid/2363/sxsaintinfo.aspx, https://www.saint.gr/3858/saint.aspx), the first of them out of the chronicle of Machairas, and do not say which of the two. The list of the Archbishops on saint.gr ties the day to this one; Archbishop Makarios III's book and the encyclopedia have the other as a saint. On the same day they also have a monk of this name, a venerable Arkadios of Cyprus, of the 4th century, as the Russian calendar has. For a priest. |
| Rheginos | Archbishop Makarios III's book, and the Orthodox Encyclopedia's list | The encyclopedia's own article on him (https://www.pravenc.ru/text/2661582.html) does not call him a saint in its words, and is filed under the saints of Cyprus. No calendar we read has him: the Rheginos whom the Great Synaxaristes keeps in Cyprus on August 20, with Orestes, is a martyr. For a priest. |
| Gelasios | Archbishop Makarios III's book, and the Orthodox Encyclopedia's own article on him (https://www.pravenc.ru/text/161930.html) | The article names the Archbishop's book, so the two are one witness. No calendar we read has him. For a priest. |

**Years with nobody**

| Years | Why |
|---|---|
| 57-325 | Herakleidios stands here from 57, and the list does not know his last year. It has nobody else before the First Ecumenical Council. |
| 325-368 | Gelasios stands here, and the list knows him only in 325. The second list has two other bishops here, one named in 343 and one in 346. |
| 403-431 | Sabinos I and Troilos stand here. The list gives only the first year of the one and the last year of the other. |
| 431-449 | Rheginos and Olympios I stand here. The list gives only the first year of the one, and knows the other first in 449. The second list has him already in 446. |
| 487-500 | Anthemios and Olympios II stand here. The list gives only the first year of the one, and has the other at the end of the 5th century and the beginning of the 6th. |
| 600-620 | Arkadios I and Plutarch stand here. The list has the one at the end of the 6th century and the beginning of the 7th, and knows the other first in 620. The second list has Plutarch from before 590. |
| 900-1000 | The list has nobody in the 10th century. The second list has an Euthymius and a John. |
| 1000-1107 | The list has nobody between Basil and Nicholas Mouzalon. The second list has two men without a name, in 1054 and in 1094. |
| 1171-1175 | The list knows John the Cretan last in 1171, and Barnabas II in 1175. The second list has the one to 1174, and the other from 1174. |
| 1175-1191 | The list knows Barnabas II only in 1175, and Sophronios II only in 1191. The second list has an Epiphanius between them. |
| 1191-1195 | The list knows Sophronios II only in 1191, and Isaiah first in 1195. The second list has Sophronius still in 1196. |
| 1209-1221 | Isaiah, Hilarion and Neophytos I stand here. The list knows Isaiah last in 1209 and Neophytos I first in 1221, and gives Hilarion no years. |
| 1260-1572 | The list says that Pope Alexander IV abolished the Archbishop's seat in 1260 by his Bulla Cypria, that there was no Orthodox Archbishop in all the time of the Franks and the Venetians, and that the seat was set up again in 1571. The second list has the title abolished from 1274 to 1571. The first list's own book says on page 31 that the successors of Germanos I bore the title of Solea, and names fourteen of them. For a priest. |
| 1685-1691 | Christodoulos II and James I stand here. The list knows the one last in 1685 and the other first in 1691. The second list has James I from about 1679. |
| 1900-1909 | The second list says that the see was empty. Sophronios III had died in May 1900, and the people were divided between two Metropolitans, Cyril of Kition and Cyril of Kyrenia, until the election of April 1909. Both became Archbishop in the end, as Cyril II and Cyril III. |
| 1933-1947 | Cyril III died in November 1933. One hierarch was left, Leontios, Metropolitan of Paphos, who kept the see as its locum tenens. The yearbook's history says that the British government of the island had put limits on the election of an Archbishop, and lifted them in 1946. |

**Two at once**

| Who | Why |
|---|---|
| Sergios, Constantine I, Theodore I, Gregory II, Epiphanios II | Of Constantine I, Theodore I and Gregory II the list says only that they were of the second half of the 7th century, in this order. Their years are not known. |
| Damianos, Sophronios I, Theodore II, Thomas, Constantine II | Of the first four the list says only that they were of the 8th century, in this order. Their years are not known. |
| Theophanes, Alexios | The list says only that they were of the 9th century, in this order. Their years are not known. |

**Out of the order of their years**

| Who | Why |
|---|---|
| Philoxenos | The list has Gregory I after him, and says of Gregory I only that he was of the 6th century. |

**Named in a list, and not in the line**

| Who | Years | In | Why he is not in the line |
|---|---|---|---|
| Parthenios | Aug. or Sept. 1639 - beginning of Mar. 1640 | the Orthodox Encyclopedia | Only the second list has him, between two terms of Christodoulos I. |
| A Serbian monk without a name | Oct. - Nov. or Dec. 1571 | the Orthodox Encyclopedia | Only the second list has him, before Timothy. |
| The bishops of Solea, Leon to Symeon | 1287-1570 | the first list's own book, page 31 | It says that the successors of Germanos I bore the title of Solea, and names these fourteen. It does not count them among the Archbishops, and says that there was none in those years. For a priest. |
| Theophanes of Solea | before 1532-1550 | the Greek calendar, May 17 | He is one of the fourteen. The Greek calendar (https://www.saint.gr/506/saint.aspx) calls him Bishop of Solea and Archbishop of Cyprus. The Church's own calendar and its list of the bishops of Solea call him Bishop of Solea. |
| Marinos | 1395-1396 | the first list's own book, page 32 | Its list of the bishops of Constantia and Famagusta calls him "of Karpasia, Famagusta and Constantia, and Archbishop of Cyprus". Its list of the Archbishops does not have him. |
| George II | elected in 1251 | the Orthodox Encyclopedia | Only the second list has him. It says that the Pope did not confirm him. |
| Simeon | no years, after Isaiah | the Orthodox Encyclopedia | The second list says that historians today do not accept that there was such a man. The first list does not have him. |
| Epiphanius IV | 2nd half of the 12th century | the Orthodox Encyclopedia | Only the second list has him, between Barnabas II and Sophronius II. |
| A man without a name, of 1094 | named in 1094 | the Orthodox Encyclopedia | Only the second list has him. It says that he and its Basil II may be one man. |
| A man without a name, of 1054 | named in 1054 | the Orthodox Encyclopedia | Only the second list has him. It says that he was perhaps a Porphyrius. |
| John III | 10th century | the Orthodox Encyclopedia | Only the second list has him. |
| Euthymius I | end of the 9th, beginning of the 10th, or end of the 10th - beginning of the 11th century | the Orthodox Encyclopedia | Only the second list has him, as a saint. Archbishop Makarios III's book has him too, from the chronicle of Machairas. No calendar we read has him. |
| Basil I, of the encyclopedia | named in 867 | the Orthodox Encyclopedia | Only the second list has him. Its own article on him (https://www.pravenc.ru/text/150745.html) calls him a saint honored locally, and has him from the chronicle of Machairas. The Great Synaxaristes keeps a Basil the Bishop on October 12 (https://www.synaxarion.gr/gr/sid/872/sxsaintinfo.aspx), among many saints of Cyprus of whom it knows nothing more. No other calendar we read has him. |
| George I | named in 750-754 | the Orthodox Encyclopedia | Only the second list has him, as a saint. Its article on St. Gregory (https://www.pravenc.ru/text/166515.html) thinks that this is the Gregory whom the calendars have in March. |
| Arcadius II, of the encyclopedia | before 680 | the Orthodox Encyclopedia | Only the second list has him. Its Arcadius I is the line's Arkadios II. |
| Hilary | end of the 6th century (?) | the Orthodox Encyclopedia | Only the second list has him, as a saint. Archbishop Makarios III's book has him too. Both have him from one book of the 16th century, that of Stephen of Lusignan. No calendar we read has him. |
| Dometios | 6th or 7th century (?) | the Orthodox Encyclopedia | Only the second list has him, as a saint. Archbishop Makarios III's book has him too, from the chronicle of Machairas. No calendar we read has him. |
| Theodoros, before Rheginos | before 431 | the list of Philippos Georgiou, 1875, in Hackett's book | Hackett (page 305) has him after Troilos, out of the acts of the Council of Ephesus. Neither list has him. |
| Ophellius of Salamis | named in 346 | the Orthodox Encyclopedia | Only the second list has him. |
| Auxibius or Photius of Paphos | named in 343 | the Orthodox Encyclopedia | Only the second list has him. |
| Cyril or Cyriacus of Paphos | named in 325 | the Orthodox Encyclopedia | The second list has him where the first has Gelasios. The first list's own book has him among the bishops of Paphos, page 25. |
| Niphon | 4th century | the Russian calendar, December 23 | It calls him Bishop of Constantia on Cyprus (https://days.pravoslavie.ru/Life/life3169.htm). The Greek calendar (https://www.saint.gr/3308/saint.aspx) has him, out of old Greek books, as Bishop of Constantiana by Alexandria. No list and no calendar of Cyprus has him. The app has a page for him, niphon-of-cyprus. |
| Epaphras, Tychikos and Auxibios | no years | the first list's own book, pages 25, 30 and 31 | It has them as the first bishops of Paphos, Neapolis and Soloi. |
| Philagrios, Therapon, Isaac and Mnason | no years | the Greek calendar, February 9, May 14, September 21 and October 18 | It calls each of them Bishop of Cyprus, and does not name his city. The first list's own book has the first at Paphos, the next two at Kition and the last at Tamassos (pages 25, 27 and 33). |
| Aprion, Meletios and Eulalios | no years | the Greek calendars, February 7, September 20 and August 30 | They call each of them Bishop of Cyprus, and do not name his city; of Eulalios the Great Synaxaristes says that he was perhaps a Cypriot (https://www.synaxarion.gr/gr/sid/496/sxsaintinfo.aspx), and the English edition of the Russian calendar puts him in the 4th century. No list we read has them. |
| Aristos, martyr, and the Sabinos of October 15 | no years; died in 760 | the Church of Greece's calendar, February 22 and October 15 | It calls each of them Bishop of Cyprus, and does not name his city. No list we read has Aristos. The Russian calendar has the same Sabinos, with the same year, as Bishop of Catania (https://days.pravoslavie.ru/Days/20261015.html). |
| Akakios | no years | the chronicle of Florio Boustron, in Hackett's book, page 310 | Neither list has him. The encyclopedia (https://www.pravenc.ru/text/63770.html) has a saint of this name, "Bishop of Cyprus (?)", September 21. |
| Another Barnabas, Neilos, another Neophytos and Porphyrios | no years | Archbishop Makarios III's book | He has them out of the chronicle of Machairas, and says that the calendars of saints do not know them. Neither list has them. |

**Where the line does not keep the first list's own words**

| In the line | The list prints | Why |
|---|---|---|
| Sophronios III, 1865-1900 | 68. Σωφρόνιος Β΄ 1865–1900 | The list prints "the Second" twice, in 1191 and here. The second list has this one as the Third, and so does a page of the Metropolis of Trimythous (https://imtrimythountos.org.cy/i-simvuli-tou-arxiepiskou-kiprou-sofroniou-g-18865-1900-sti-diatirisi-tis-ellinikis-pedias-stin-kipro-to-19o-aiona-ena-istoriko-paradigma-gia-ton-episkopo-tou-21ou-aiona/). |
| Athanasios of Antioch, 1705-1708 | 55. Ἀθανάσιος Ἀντιοχείας, Πρόεδρος Κύπρου 1705–1708 | The list calls him "Athanasios of Antioch, President of Cyprus": he was Patriarch of Antioch before and after, and stands in Antioch's line as Athanasius IV. |
| Theodoretos, after 1110-before 1150 | 36. Θεοδώρητος α΄ ἥμισυ 12ου αἰ. | The list says "first half of the 12th century", and has him after Nicholas Mouzalon, who ends in 1110. |
| Basil, c. 1000 | 34. Βασίλειος τέλη τοῦ 10ου – ἀρχαὶ τοῦ 11ου αἰ. | The list says "end of the 10th - beginning of the 11th century". The second list has a Basil in the same place, the last before Nicholas Mouzalon, a hundred years later. |
| John II, c. 800 | 29. Ἰωάννης Β΄ 8ος – 9ος αἰ. | The list says only "8th - 9th century", and has him after Constantine II, whom it knows still in 787. |
| Christopher, c. 800 | 28. Χριστοφόρος 8ος – 9ος αἰ. | The list says only "8th - 9th century", and has him after Constantine II, whom it knows still in 787. |
| Gregory II, after 650-before 700 | 20. Γρηγόριος Β΄ β΄ ἥμισυ τοῦ 7ου αἰ. | The list says only "second half of the 7th century". |
| Theodore I, after 650-before 700 | 19. Θεόδωρος Α΄ β΄ ἥμισυ τοῦ 7ου αἰ. | The list says only "second half of the 7th century". |
| Constantine I, after 650-before 700 | 18. Κωνσταντῖνος Α΄ β΄ ἥμισυ τοῦ 7ου αἰ. | The list says only "second half of the 7th century". |
| Arkadios I, c. 600 | 14. Ἀρκάδιος Α΄ τέλη τοῦ 6ου – ἀρχαὶ τοῦ 7ου αἰ. | The list says "end of the 6th - beginning of the 7th century". |
| Olympios II, c. 500 | 11. Ὀλύμπιος Β΄ τέλη τοῦ 5ου – ἀρχαὶ τοῦ 6ου αἰ. | The list says "end of the 5th - beginning of the 6th century". |
| Sabinos II, 451-487 | 9. Σαβῖνος 451–487 | The list prints "Sabinos" twice, here and in 403, without a number. The second list has them as the First and the Second. |
| Sabinos I, 403-? | 5. Σαβῖνος 403–; | The list prints "Sabinos" twice, here and in 451, without a number. The second list has them as the First and the Second. |

**Where the second list differs**

| The line | The second list |
|---|---|
| Georgios, 2022- | Georgios III (Papachrysostomou), from 24 Dec. 2022 |
| Joachim, 1821-1824 | Joachim II, 1821-1824 |
| James II, 1709-1718 | James II, 1707-1718 |
| Athanasios of Antioch, 1705-1708 | Athanasios II Dabbas, 1705-1707 (Athanasius III, Patriarch of Antioch, 1685 or 1686-1694, 1720-1724) |
| Germanos II, before 1695-1705 | Germanos II, c. 1690-1705 |
| James I, before 1691-after 1692 | James I, c. 1679 - c. 1689 |
| Christodoulos II, 1682-after 1685 | Christodoulos II, (?) |
| Hilarion Kigalas, 1674-1682 | Hilarion (Kigalas), 1674-1679 |
| Christodoulos I, 1606-1640 | Christodoulos I (Lusignan?), 1606/07-1639; 1640-1641 |
| Athanasios, 1592-1600 | Athanasios I, 1592-1602 |
| Neophytos II, ?-1592 | Neophytos II (Ursinios Doukatarios), 1587-1592 |
| Laurentios, c. 1590 | Laurentios (Palaiologos), 1587 (?) |
| Germanos I Pesimandros, 1251-after 1260 | Germanos I Pesimandros, 1254-1274 |
| Isaiah, before 1195-after 1209 | Isaiah, not later than 1204 - between 17 June 1209 and 14 Sept. 1222 |
| Sophronios II, c. 1191 | Sophronios II, named in 1190/91 and 1196 |
| Barnabas II, c. 1175 | Barnabas II, 1174-? |
| John the Cretan, before 1151-after 1171 | John IV the Cretan, 1152-1174 (?) (not before 1170) |
| Theodoretos, after 1110-before 1150 | Theodoretos, after 1110/11 - 1152 |
| Nicholas Mouzalon, 1107-1110 | Nicholas Mouzalon, 1106/07-1110/11 (later Patriarch of Constantinople, 1147-1151) |
| Basil, c. 1000 | Basil II, before 1106/07 |
| Eustathios, c. 890 | Eustathios, 888-? |
| Epiphanios III, c. 870 | Epiphanios III, named in 869-870 |
| Alexios, 9th century | Alexios, named in 849 |
| Theophanes, 9th century | Theophanes, after 754, before Damianos |
| John II, c. 800 | John II, end of the 8th - beginning of the 9th century, named in 805/6 (?) |
| Christopher, c. 800 | Christopher, 8th century, before Constantine II |
| John I, c. 691 | John I, before 691 - after 698 |
| Epiphanios II, before 681-after 685 | Epiphanios II, named in 680-681 |
| Gregory II, after 650-before 700 | Gregory, after the middle of the 7th century |
| Theodore I, after 650-before 700 | Theodore, the 680s, after Epiphanios II |
| Constantine I, after 650-before 700 | Constantine I, middle of the 7th century |
| Sergios, c. 641-after 655 | Sergios, 642 - after 655 |
| Arkadios II, 627-641 | Arkadios I, 625/6-641/2 |
| Plutarch, before 620-627 | Plutarch, before 590 - 625/6 |
| Anthemios, c. 487-? | Anthemios, named in 488 |
| Sabinos II, 451-487 | Sabinos II, 457-? |
| Olympios I, before 449-451 | Olympios I, named in 446, 449, 451 |
| Herakleidios, 57-? | Herakleidios, hieromartyr, Bishop of Tamassos, c. 57 or c. 68 - end of the 1st century |
| Barnabas the Apostle, 48-57 | Barnabas the Apostle, died c. 57 or c. 68 |

**Not in the second list:** Hilarion; Theodore II, 8th century; Arkadios I, c. 600; Gregory I, 6th century; Olympios II, c. 500; Gelasios, c. 325.
<!-- cyprus: end -->

## Greece (Athens)

<!-- greece: written by check.mjs -->
**119 bishops, 8 saints.** From Hierotheus, before 52, to Ieronymos II, 2008-.

- **The line follows:** [The Church of Greece, "Αρχιεπίσκοποι Αθηνών, Πρόεδροι Ιεράς Συνόδου"](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/archiepiskopos) ([2](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/archiepiskopos/archiepiskopos-ieronymos/diatelesantes-proedroi-i-synodou), [3](https://ecclesiagreece.gr/greek/archbishop/arch_list.html)), read 2026-12-27. For: Neophytos V to Ieronymos II (1833 to today). The Church's own list, on its own site: twenty men, with their surnames and years, under the heading "Archbishops of Athens, Presidents of the Holy Synod". It begins in 1833, and we found no list of those before on the site
- **And then:** [Orthodox Encyclopedia (Moscow), "Афины: Епископы, митрополиты и архиепископы А."](https://www.pravenc.ru/text/77100.html), read 2026-12-27. For: Hierotheus to Neophytos IV, and Dionysius II, Gregory IV and Anthimos VII. In its article on Athens (volume 4, pages 92 to 103), by A. M. Kriukov and O. E. Petrunina. It has 117 entries, from Hierotheus to Christodoulos, and nobody between 1780 and 1820. It gives a numeral only to a few. The men stand here in its order, but for Anthimos I
- **And then:** [Manuel Gedeon, "Letter of January 31, 1891, in D. Kampouroglous, Μνημεία της ιστορίας των Αθηναίων, volume II, pages 254 to 260"](https://archive.org/details/mnemeiateshistor02kamp), read 2026-12-27. For: Benedict, Athanasios III and Gregory III (1781 to 1820). Out of the minutes of the Synod of Constantinople, in the codices of its Patriarchate, which he looked through for the metropolitans of Athens. The three stand on page 259. He says there that the series is broken, and that papers found later may correct much of it
- **Checked against:** [Orthodoxia News Agency, "Σαν σήμερα το 1850: Η Εκκλησία της Ελλάδος λαμβάνει την Αυτοκεφαλία"](https://www.orthodoxianewsagency.gr/pdf.php?id=874094), read 2026-12-27. For: Neophytos V to Ieronymos II. Of June 29, 2023, with its own list of the Metropolitans and Archbishops since 1850. It does not copy the first list: it gives numerals, and other years for Theophilos and Ieronymos I
- **Checked against:** [Grpolitika, "Ιστορικός επισκοπικός κατάλογος Αθηνών"](https://grpolitika.webnode.gr/l/episkopo-athinon/), read 2026-12-27. For: Theocharistos to Anthimos VII, with John I and Olympios. Of March 23, 2020. A private site, and the list is not signed. It names what it is made from: the Archdiocese of Athens's own page (iaath.gr, closed to us), Georgios Konstantinidis's History of Athens (1887), and Dimitrios Kampouroglous's History of Athens, volume I (1889). It does not copy the encyclopedia: many of its years are others, and so are some of its men, and it puts Dionysius before Hierotheus. It is the fullest list we could open beside it, and it is used to compare, never to correct
- **Checked against:** [The Archdiocese of Athens, "Ιστορία της Εκκλησίας των Αθηνών από το 50 έως το 733"](https://www.orthodoxianewsagency.gr/pdf.php?id=57668), read 2026-12-27. For: Hierotheus to Andrew, but for Olympios, John I and Theophylact I. Its own short history of the first centuries, signed "From the Holy Archdiocese of Athens", as the Orthodoxia News Agency printed it on April 4, 2019. It names thirteen of the sixteen from Hierotheus to Andrew, and does not say which of the first two came first
- **Also read:** [Eusebius of Caesarea, "Church History, Book III, chapter 4; Book IV, chapters 3 and 23"](https://www.ccel.org/ccel/schaff/npnf201.iii.viii.iv.html) ([2](https://www.ccel.org/ccel/schaff/npnf201.iii.ix.iii.html), [3](https://www.ccel.org/ccel/schaff/npnf201.iii.ix.xxiii.html)), read 2026-12-27. Translated by A. C. McGiffert, 1890, in the public domain. He calls Dionysius the Areopagite the first bishop of Athens. He names Publius, who died a martyr, and Quadratus after him. All three he has from Dionysius, bishop of Corinth. In another place he tells of a Quadratus who wrote to the Emperor Hadrian in defense of the Christians, and does not call that one a bishop. He does not name Hierotheus or Narcissus there
- **Also read:** [Orthodox Encyclopedia (Moscow), "Иаков I, митр. Афинский; Иаков II; Мелетий II; Неофит II"](https://www.pravenc.ru/text/200299.html) ([2](https://www.pravenc.ru/text/200301.html), [3](https://www.pravenc.ru/text/2562864.html), [4](https://www.pravenc.ru/text/2565000.html)), read 2026-12-27. Its own articles on Iakovos I, Iakovos II, Meletios II and Neophytos III (Patriarch of Constantinople from 1602). They have the same years as its list. The first two rest on Chrysostomos Papadopoulos, Η Εκκλησία Αθηνών (Athens, 1928), himself Archbishop of Athens, a book we could not open
- **Also read:** [Dimitrios Kampouroglous, "Μνημεία της ιστορίας των Αθηναίων, volume I (Athens, 1889)"](https://archive.org/details/mnemeiateshistor01kamp), read 2026-12-27. Papers on the history of Athens. A chronicle written in August 1606 (pages 89 and 90): Laurentios came on January 2, 1528, Kallistos in August 1550, Sophronios I in April 1565. The so-called Chronicle of Anthimos (page 98): Meletios II after Cyril II in 1703, Iakovos II in 1714, Zacharias in 1736, Anthimos VI in 1741. The diary of Ioannis Benizelos, kept in the city from 1754 (pages 99 to 131): the comings and goings of Anthimos VI, Bartholomew, Benedict, Athanasios III and Gregory III
- **Also read:** [Dimitrios Kampouroglous, "Μνημεία της ιστορίας των Αθηναίων, volume II (Athens, 1890)"](https://archive.org/details/mnemeiateshistor02kamp), read 2026-12-27. The acts of election out of the codices of the Patriarchate of Constantinople (pages 262 to 269): Samuel on April 3, 1602, Nathanael on December 3, 1602, Sophronios II on December 9, 1633, Daniel in 1636, Anthimos IV in June 1655, Iakovos I on June 6, 1676. A study by T. D. Neroutsos (pages 171 to 178), a note by A. Papadopoulos-Kerameus on the years about 1593 (pages 198 to 201), and acts that name bishops of the 15th century (pages 224 to 229)
- **Also read:** [Dimitrios Kampouroglous, "Μνημεία της ιστορίας των Αθηναίων, volume III (Athens, 1892)"](https://archive.org/details/mnemeiateshistor03kamp), read 2026-12-27. Notes written in an old book in Athens (pages 240 and 241): Anthimos VI died on January 12, 1764, Bartholomew on November 4, 1781; Benedict came on February 14, 1782; Athanasios III died on September 7, 1799; Anthimos VII was Metropolitan from April 4, 1828
- **Also read:** [The Church of Greece, "Ι. Χ. Κωνσταντινίδης, Θεόφιλος Βλαχοπαπαδόπουλος; Προκόπιος Α' Γεωργιάδης"](https://www.ecclesiagreece.gr/greek/press/theologia/material/1972_3_4_8_Konstantinidis.pdf) ([2](https://www.ecclesiagreece.gr/greek/press/theologia/material/1973_1_2_9_Konstantinidis.pdf)), read 2026-12-27. In its journal Θεολογία, 1972 and 1973: the lives of the two Metropolitans, out of the acts of the Synod, with the election of 1873 that was held void
- **Also read:** [Antonia Kyriatzi, "Οι προσπάθειες της Ι. Μητροπόλεως Θεσσαλονίκης για την αντιμετώπιση της οικονομικής και κοινωνικής κρίσης κατά την περίοδο της Κατοχής"](https://ejournals.lib.auth.gr/synthesis/article/download/4632/4730), read 2026-12-27. In the journal Synthesis of the University of Thessaloniki, volume 3, number 2: pages 32 to 34, on the elections of 1938 and what followed in 1941
- **Also read:** [F. Miklosich and J. Müller, "Acta patriarchatus Constantinopolitani, volume I (Vienna, 1860)"](https://archive.org/details/actaetdiplomata00graegoog), read 2026-12-27. Act 224, before May 1366 (pages 483 and 484), on the hieromonk Neophytos, and the Synods in which a metropolitan of Athens sits without his name (1365, January 1368, May 1371)
- **Also read:** [Spyridon Lambros, "Αι Αθήναι περί τα τέλη του δωδεκάτου αιώνος (Athens, 1878)"](https://archive.org/details/haiathnaiperita00lampgoog), read 2026-12-27. Pages 20 to 24, on the year in which Michael Choniates came to Athens
- **Also read:** [Jean Darrouzès, "Obit de deux métropolites d'Athènes, Léon Xéros et Georges Bourtzès, d'après les inscriptions du Parthénon"](https://www.persee.fr/doc/rebyz_0766-5598_1962_num_20_1_1287), read 2026-12-27. In the Revue des études byzantines, volume 20 (1962), pages 190 to 196. Only its first page could be read
- **Also read:** [August Mommsen, "Athenae Christianae (Leipzig, 1868)"](https://archive.org/details/athenaechristia00mommgoog), read 2026-12-27. Page 37: the words written on the columns of the Parthenon name many of the bishops and their years. They call them bishops first (about the 9th century), then archbishops (about the 10th), and at last metropolitans
- **Also read:** [saint.gr, a Greek synaxarion, "Κατάλογοι ιεραρχών: Εκκλησία της Ελλάδος"](https://www.saint.gr/5/hierarchesdetails.aspx), read 2026-12-27. Its own list of the bishops of Athens. It goes together with lists that anyone may change, down to a slip (Michael for Misail), so nothing here rests on it. It is the only other one that has Phantinos (1440 to 1443), and its numerals are the line's
- **Also read:** [Orthodoxia News Agency, "22 Νοεμβρίου: Εορτάζει ο Άγιος Άνθιμος Μητροπολίτης Αθηνών και Ευρίπου, ο νέος Ομολογητής"](https://www.orthodoxianewsagency.gr/pdf.php?id=1385347), read 2026-12-27. Of November 22, 2025, by the theologian Lambros Skontzos. It says that the day Anthimos died is not known, and that November 22 was set for him. It does not say by whom. The Church's calendar has another Anthimos on that day, a martyr
- **Also read:** [The Church of Greece, "Archbishop Ieronymos: Biographical Note"](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/en/archbishop/archbishop-ieronymos/biographical-note), read 2026-12-27. For the English form of his name. He was elected on February 7, 2008
- **Also read:** [Orthodox Times, "Archbishop of Athens: May Christ guide us through the challenges of the new year"](https://orthodoxtimes.com/archbishop-of-athens-may-christ-guide-us-through-the-challenges-of-the-new-year/), read 2026-12-27. Of December 25, 2026: Archbishop Ieronymos serves today
- **Whose mark, "greece"** (7): [The Church of Greece, "Συναξαριστής"](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/oktobrios) ([2](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/?option=com_content&view=article&id=746), [3](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/?option=com_content&view=article&id=747), [4](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/?option=com_content&view=article&id=774), [5](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/?option=com_content&view=article&id=541), [6](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/?option=com_content&view=article&id=574), [7](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/?option=com_content&view=article&id=655), [8](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/?option=com_content&view=article&id=734)), read 2026-12-27. Its own calendar of saints, on its own site, all twelve months read. The addresses after the first are the days of Dionysius, Hierotheus, Narcissus, Publius, Leonides, Michael and Quadratus. On September 21 it has the Apostle Quadratus the Apologist, who died in 130, and does not call him a bishop of Athens; the Archdiocese of Athens, in its own history, counts him among its bishops. For a priest. It has Michael die in 1220, where the lists have 1222. It does not have Anthimos
- **Whose mark, "diakonia"** (5): [Apostoliki Diakonia, the Church of Greece's own publisher, "Εορτολόγιο Αγίων"](https://apostoliki-diakonia.gr/eortologio-agion?month=october) ([2](https://apostoliki-diakonia.gr/eortologio-agion?month=march), [3](https://apostoliki-diakonia.gr/eortologio-agion?month=april), [4](https://apostoliki-diakonia.gr/eortologio-agion?month=september), [5](https://apostoliki-diakonia.gr/eortologio/october/3-october/), [6](https://apostoliki-diakonia.gr/eortologio/march/13-march/), [7](https://apostoliki-diakonia.gr/eortologio/april/15-april/)), read 2026-12-27. A second calendar of the Church, all twelve months read. It has five of them: Hierotheus on October 4, Publius on March 13 and Leonides on April 15, each as bishop of Athens; Dionysius on October 3, who was ordained bishop of Athens after Hierotheus; and the Apostle Quadratus on September 21, with no city. It puts Publius after Narcissus, and has Leonides die in peace in 250. From July on it is short, and it does not have Narcissus, Michael or Anthimos
- **Whose mark, "chalkida"** (2): [The Metropolis of Chalkida, of the Church of Greece, "Τοπική Αγιολογία"](https://imchalkidos.gr/Site/wSite/PageUser.asp?Lang=1&Rec=97&PageRecID=63) ([2](https://www.orthodoxianewsagency.gr/pdf.php?id=1473336)), read 2026-12-27. Its own list of the saints of Euboea. It has Michael Choniates (July 4), and Anthimos the Confessor, Metropolitan of Athens and Euripus, with no day of his own. It keeps all the saints of Euboea together on the Sunday of the Paralytic, and the report of that feast on May 3, 2026 (the second address) names both
- **Whose mark, "encyclopedia"** (8): [Orthodox Encyclopedia (Moscow), "The same list"](https://www.pravenc.ru/text/77100.html) ([2](https://www.pravenc.ru/text/293742.html), [3](https://www.pravenc.ru/text/178443.html), [4](https://www.pravenc.ru/text/2564686.html), [5](https://www.pravenc.ru/text/2661204.html), [6](https://www.pravenc.ru/text/1841648.html), [7](https://www.pravenc.ru/text/1841660.html), [8](https://www.pravenc.ru/text/2463405.html), [9](https://www.pravenc.ru/text/2563778.html), [10](https://www.pravenc.ru/text/114116.html)), read 2026-12-27. Its list marks five of them: Hierotheus, Dionysius, Narcissus, Quadratus and Leonides. Its own articles have the other three too: Publius, whom the Greek calendar keeps on March 13, Michael, on July 4, and Anthimos, whom it calls a confessor and gives no day. Its article on the Quadratus of September 21 calls him Bishop of Magnesia, and has a second tale by which he preached in Athens first; another is on the Quadratus who wrote to Hadrian
- **Whose mark, "greek"** (8): [saint.gr, a Greek synaxarion, "Ορθόδοξος Συναξαριστής"](https://www.saint.gr/searchalphabet.aspx) ([2](https://www.saint.gr/2587/saint.aspx), [3](https://www.saint.gr/2579/saint.aspx), [4](https://www.saint.gr/1048/saint.aspx), [5](https://www.saint.gr/35/saint.aspx), [6](https://www.saint.gr/1012/saint.aspx), [7](https://www.saint.gr/1318/saint.aspx), [8](https://www.saint.gr/1998/saint.aspx), [9](https://www.saint.gr/43/saint.aspx), [10](https://www.saint.gr/2712/saint.aspx)), read 2026-12-27. The page of each man marked here was read, and none has the asterisk that it puts on a saint whom it could not confirm. It has Quadratus as "the one in Magnesia", and says that he became bishop of Athens. It gives Anthimos no day. Its page for October 12 (the last address) has the circular of the Archdiocese of Athens
- **Whose mark, "russian"** (4): [Pravoslavie.ru, "Православный Церковный календарь"](https://days.pravoslavie.ru/Days/20261003.html) ([2](https://days.pravoslavie.ru/Days/20261004.html), [3](https://days.pravoslavie.ru/Days/20261031.html), [4](https://days.pravoslavie.ru/Days/20260921.html), [5](https://days.pravoslavie.ru/Days/20260104.html)), read 2026-12-27. The days are the church's own, by the old calendar. It has four of them, Hierotheus, Dionysius, Narcissus and Quadratus, and keeps the last three with the Seventy Apostles on January 4 as well. On March 13, April 15 and July 4 it does not have Publius, Leonides and Michael
- **Whose mark, "english"** (7): [Sretensky Monastery, Moscow, "Orthodox Calendar"](https://orthochristian.com/calendar/20261004.html), read 2026-12-27. The Russian calendar in its English edition, by the church's own date. The whole year was read; the page of a day is https://orthochristian.com/calendar/2026MMDD.html. After the calendar's own names it prints, nearly every day, a paragraph apart with more saints, some of them Western. Its Russian edition has no such paragraph. In that paragraph alone it has Publius, Leonides and Michael Choniates. It does not have Anthimos
- **Of the years 52-96:** The Church's calendar calls Hierotheus the first bishop of Athens, and says that Dionysius followed him. The calendar of its publisher, Apostoliki Diakonia, has the two in the same order. Eusebius calls Dionysius the first, and does not name Hierotheus. The line has the two as the Church's calendars have them. For a priest.
- **Of the years 52-200:** Eusebius names three of these men, Dionysius, Publius and Quadratus. The years of Narcissus, Publius and Quadratus differ from one source to the next, so the line gives only their century.
- **Of the years 250-693:** The encyclopedia says that very little is known of the Church of Athens in late Roman times. The list has long empty stretches here.
- **Of the years 693-1182:** From here on the men, and many of their years, are known from words written on the Parthenon, then the cathedral of Athens. The encyclopedia says that they are hard to read, and that what they mean is still debated. Jean Darrouzès says that they raise many difficulties about the years, since the writing is worn and was often misread.
- **Of the years 1157-1182:** The sources do not agree on the men just before Michael Choniates. Jean Darrouzès reads on a column that George Bourtzes died on May 16, 1160, the last year of George II here; the second list has Bourtzes in 1180, as George IV. Spyridon Lambros reads that George Xeros died in January 1182, and holds that Michael came straight after him; the encyclopedia has a John from 1180 to 1182.
- **Of the years 1205-1387:** The crusaders took Athens early in 1205, and Michael Choniates had to leave it. Later there was a Latin archbishop in the city. The encyclopedia says that the Metropolitans of Athens named in the later 13th and the 14th century had only the title, and that in 1387 Dorotheos I could come to the city.
- **Of the years 1456-1528:** T. D. Neroutsos held that the city had no bishop in these 72 years (Mnemeia, volume II, page 173). The line keeps those whom the encyclopedia names. Two acts of the Patriarchate of Constantinople speak of two of them: of Dorotheos, in 1492 or 1493, as once exarch of Athens, and of Neophytos, in 1572, as its Metropolitan in the time of the Patriarch Niphon (pages 225 to 229).
- **Of the years 1606-1633:** The codices of the Patriarchate, as Manuel Gedeon read them, have Anthimos III in 1606, and Theophanes after him, most likely from June 1612. They name neither Cyril I nor Metrophanes.
- **Of the years 1770-1776:** The diary of Ioannis Benizelos, kept in the city, has Bartholomew away for seven years, until June 10, 1776, and does not name Neophytos IV. The codices of the Patriarchate have Neophytos resign in September 1774, and a hieromonk Gabriel elected after him.
- **Of the years 1938-1941:** In 1938 the bishops elected Damaskinos by 31 votes to 30. The Council of State held the election void, and in December Chrysanthos was chosen. In 1941 a synod held the first election good, and Damaskinos took the throne (A. Kyriatzi, pages 32 to 34). The Church's own list has the two one after the other, and so does the line.

**The saints:** Hierotheus (October 4) [greece, diakonia, encyclopedia, greek, russian, english]; Dionysius the Areopagite (October 3; October 12, with the saints of Athens, by a circular of its Archdiocese (1999); January 4, with the Seventy Apostles, in the Russian calendar) [greece, diakonia, encyclopedia, greek, russian, english]; Narcissus (October 31; January 4, with the Seventy Apostles, in the Russian calendar) [greece, encyclopedia, greek, russian, english]; Publius (March 13) [greece, diakonia, encyclopedia, greek, english]; Quadratus (September 21; September 22 also in Greek books, by the encyclopedia; January 4, with the Seventy Apostles, in the Russian calendar) [greece, diakonia, encyclopedia, greek, russian, english]; Leonides (April 15) [greece, diakonia, encyclopedia, greek, english]; Michael Choniates (July 4; the Sunday of the Paralytic, with all the saints of Euboea) [greece, chalkida, encyclopedia, greek, english]; Anthimos I the Confessor (the Sunday of the Paralytic, with all the saints of Euboea; November 22 by the Orthodoxia News Agency, which does not say who set that day) [chalkida, encyclopedia, greek].

**Saints with no day in a source we read:** Anthimos I the Confessor.

**Marks not taken**

| Who | Whose mark | Why he is not a saint in the line |
|---|---|---|
| Klematios | The Archdiocese of Athens, in its own history of the first centuries | It says that he left behind him the name of a holy man. No calendar we read has him. For a priest. |

**Years with nobody**

| Years | Why |
|---|---|
| 96-101 | Of the three who come next, Narcissus, Publius and Quadratus, only the century is sure. |
| 200-250 | Leonides stands here. The list knows only the year he died. |
| 250-301 | Olympios stands here. The list gives him no years. |
| 500-601 | The list has nobody in the 6th century. |
| 702-704 | The list knows Theocharistos only in 702, and Marinos only in 704. The second list has Marinos from 702. |
| 704-713 | John III stands here. The list knows only the year he died. The second list has him from 704. |
| 713-780 | The list has nobody here. The second list has a Theodosios in the 8th century, without years. |
| 780-801 | The list knows Gregory I only in 780, and of the next only that they were of the 9th century. |
| 913-922 | George I stands here. The list knows only the year he died. |
| 926-945 | The list has nobody between Niketas II and Constantine. |
| 945-981 | Constantine and Philip stand here. The list gives the one two years, about 945 or 975, and knows only the year the other died. |
| 981-997 | The list has nobody between Philip and Theodegios. |
| 1006-1027 | The list has nobody between Theodegios and Michael I. |
| 1030-1038 | The list has nobody between Michael I and Leo I. |
| 1060-1069 | Leo II stands here. The list knows only the year he died. |
| 1069-1086 | The list has nobody between Leo II and John V Blachernites. |
| 1086-1089 | The list knows John V Blachernites only in 1086. The second list has him still in 1087. |
| 1222-1280 | The crusaders held the city, and there was a Latin archbishop in it. The list has a metropolitan in 1274, and does not know his name. |
| 1280-1320 | The list has an Anthimos here, about 1300. He stands in the line by his own years, the last of them 1366. |
| 1320-1366 | Anthimos I stands here. Only his last year is sure. The second list and the Metropolis of Chalkida have him from 1339. |
| 1366-1371 | The Synod of Constantinople gave Athens into the care of a hieromonk, Neophytos, until a bishop was ordained. A metropolitan of Athens sits in the Synod in January 1368, and his name is not written. |
| 1371-1387 | The list has nobody between Nikodemos and Dorotheos I. |
| 1395-1432 | The list has nobody between Makarios I and Gervasios. The second list has Makarios until 1404. |
| 1432-1440 | The list knows Gervasios only in 1432. |
| 1440-1453 | The list knows Phantinos only about 1440, and Theodore about 1453. The second list has Theodore from 1438. |
| 1453-1458 | The list knows Theodore only about 1453, and Isidore in 1458. The second list has Isidore in 1456. |
| 1458-1472 | The list has nobody between Isidore and Dorotheos II. |
| 1472-1489 | The list knows Dorotheos II only in 1472, and is not sure of that year. |
| 1489-1498 | The list knows Anthimos II only in 1489, and Neophytos II only in 1498. The second list has Neophytos from 1492. |
| 1498-1528 | The list has nobody between Neophytos II and Laurentios, who came to the city on January 2, 1528. |
| 1606-1611 | The list has Anthimos III only in 1606. The second list has him until 1612, and the codices of the Patriarchate have Theophanes follow him in that year, most likely in June. |
| 1611-1619 | The list knows Cyril I only about 1611, and Metrophanes about 1619. The codices of the Patriarchate have Theophanes here, most likely from June 1612. |
| 1823-1827 | In the war for the freedom of Greece men who held the place of a bishop kept the see: Samuel of Elassona for a time, and Neophytos of Talantion, who is Neophytos V here. The codices of the Patriarchate have Dionysius II die in September, perhaps of 1827. |
| 1830-1833 | The list ends Anthimos VII in 1830. The second list has him until July 27, 1833. |

**Two at once**

| Who | Why |
|---|---|
| Theodosios, Hypatios, Demetrios I, Savvas II | Of the first three the list says only that they were of the 9th century, in this order. Their years are not known. |
| Theophylact II, Nicholas Hagiotheodorites, Michael Choniates | Of Theophylact II the list says only that he was of the 12th century, before Leo Xeros. His years are not known. |
| Narcissus, Publius, Quadratus | They came one after another, in this order. The line gives only their century, since the sources do not agree on their years. |

**Out of the order of their years**

| Who | Why |
|---|---|
| Nikephoros | The list has him here. Of Theophylact II, above him, it says only that he was of the 12th century. |
| John IV | The list has him here. Of Theodosios, Hypatios and Demetrios I, above him, it says only that they were of the 9th century. |
| Adamantios | The list has him here. Of Theodosios, Hypatios and Demetrios I, above him, it says only that they were of the 9th century. |
| Anatolios | The list has him here. Of John I, above him, it says only that he was of the 5th century. |
| Athanasios I | The list has him here. Of John I, above him, it says only that he was of the 5th century. |
| Modestos | The list has him here. Of John I, above him, it says only that he was of the 5th century. |
| Pistos | The list has him here. Of Klematios, above him, it says only that he was of the 4th century. |

**Named in a list, and not in the line**

| Who | Years | In | Why he is not in the line |
|---|---|---|---|
| Antonios of Corfu | elected in 1873 | the Church's journal Θεολογία, 1973, pages 278 to 280 | The Synod elected him on July 28, 1873. The government did not accept it, he resigned, and on December 12 the government held the election void. The Church's own list does not have him. For a priest. |
| Gabriel, of 1774 | elected in September 1774 | the codices of the Patriarchate of Constantinople (Gedeon, page 259) | The codices have him elected when Neophytos IV resigned, and the list on saint.gr has a Gabriel in 1781. Neither the first list nor the second has him. The diary kept in the city does not name him, and has Bartholomew back in 1776. |
| Athanasios, of 1756 | 1756-1760 | the second list (Grpolitika) | Only the second list has him, between two times of Anthimos VI. The diary of Ioannis Benizelos names a hierarch Athanasios in July 1756, and has Anthimos again in 1758 and in 1760. The first list and the codices have Anthimos alone, from 1741 to 1764. |
| Metrophanes, of 1593 | 1593 | the second list (Grpolitika) | Only the second list has him. A. Papadopoulos-Kerameus showed that there was no such man: the name of Theophanes had been misread (Mnemeia, volume II, pages 198 to 201). |
| Gervasios, of 1462 | 1462 | the second list (Grpolitika) | Only the second list has him. |
| Theophanes, of 1458 | 1458 | the second list (Grpolitika) | Only the second list has him, as the first of the name. |
| Two men without a name | between 1364 and 1376; 1465-1466 | the second list (Grpolitika) | Only the second list has them. A metropolitan of Athens sits in the Synod of Constantinople in 1365, 1368 and 1371, and his name is not written. |
| Neophytos, of 1366 | c. 1366 | the Orthodox Encyclopedia, and the second list (Grpolitika) | He was not the bishop. The act of the Synod of Constantinople gives him, a hieromonk, the care of Athens and Euripus only until a bishop of Athens is ordained (Acta, volume I, act 224). |
| Kosmas, of 1339 | 1339 | the second list (Grpolitika) | Only the second list has him. |
| A metropolitan without a name | 1274 | the Orthodox Encyclopedia | The list has him, and does not know his name. |
| Michael, of the 12th century | 12th century | the second list (Grpolitika) | The first list does not have him. The second has him between Gerasimos and Theophylact II, without years. |
| Theodosios, of the 8th century | 8th century | the second list (Grpolitika) | Only the second list has him, as the first of the name. |
| Gregory, of the 7th century | 7th century | the second list (Grpolitika) | Only the second list has him, as the first of the name. |
| Paul the Apostle | no years | the list on saint.gr | It puts him first. He brought the Gospel to Athens (Acts 17). No other list we read counts him as its bishop. |

**Where the line does not keep the first list's own words**

| In the line | The list prints | Why |
|---|---|---|
| Theophilos, 1862-1873 | Θεόφιλος Βλαχοπαπαδόπουλος, 1862-1871 | The list prints 1871 for his end. The Church's own journal has him Metropolitan until he died in 1873, and the Synod chose a successor on July 28 of that year (Θεολογία, 1972, pages 671 to 681, and 1973, page 278). |
| Gregory III, 1799-1820 | 1799 κατὰ ὀκτώβριον, θανόντος τοῦ Ἀθηνῶν Ἀθανασίου ψηφίζεται ὁ ἱερομόναχος Γρηγόριος· οὗτος τὸν φεβρουάριον τοῦ 1820, θανόντος τοῦ Χαλκηδόνος Γερασίμου, μετετέθη εἰς τὴν μητρόπολιν Χαλκηδόνος. | The encyclopedia's list has nobody from 1780 to 1820. The codices have him elected in October 1799, and moved to Chalcedon in February 1820. |
| Athanasios III, 1785-1787, 1796-1799 | 1781 κατὰ νοέμβριον, θανόντος τοῦ Ἀθηνῶν Βαρθολομαίου ψηφίζεται ὁ πρώην Πισσιδείας Βενέδικτος, ὅστις καθαιρεῖται τὸν ἰούλιον τοῦ 1785 καὶ ψηφίζεται ὁ πρώην μέγας πρωτοσύγκελλος Ἀθανάσιος. / 1799 κατὰ ὀκτώβριον, θανόντος τοῦ Ἀθηνῶν Ἀθανασίου ψηφίζεται ὁ ἱερομόναχος Γρηγόριος | The encyclopedia's list has nobody from 1780 to 1820. The codices have him elected in July 1785, and dead by October 1799. That he was away from 1787 to 1796, while Benedict had the see again, is from the diary of Ioannis Benizelos, written in Athens. The second list calls him the fourth of the name, since it counts an Athanasios of 1756. |
| Benedict, 1781-1785, 1787-1796 | 1781 κατὰ νοέμβριον, θανόντος τοῦ Ἀθηνῶν Βαρθολομαίου ψηφίζεται ὁ πρώην Πισσιδείας Βενέδικτος, ὅστις καθαιρεῖται τὸν ἰούλιον τοῦ 1785 καὶ ψηφίζεται ὁ πρώην μέγας πρωτοσύγκελλος Ἀθανάσιος. Ὁ Βενέδικτος τὸν ἰούνιον τοῦ 1801 μετετέθη εἰς τὴν μητρόπολιν Βιδύνης. | The encyclopedia's list has nobody from 1780 to 1820. The codices have him elected in November 1781, and deposed in July 1785. His second time, from November 22, 1787 to 1796, is from the diary of Ioannis Benizelos, written in Athens. |
| Bartholomew, 1764-1771, 1775-1781 | Варфоломей (1764-1771, 1775-1780) | The list prints 1780 for his end. A note of the time has him die on November 4, 1781, and the codices have his successor elected in that month, after his death. |
| Anthimos IV, 1655-1676 | Анфим (1665-1676) | The list prints 1665 for his beginning. Daniel, before him, resigned in his favor on April 8, 1655, the act of his election is of June 1655, and the list itself ends Daniel in that year. Manuel Gedeon's letter has an Anthimos already in July 1652. |
| Neophytos II, 1498 | Неофит (1498) | The numeral is the second list's. The first Neophytos it counts kept the see for a time about 1366, and was never its bishop, so he is not in this line. |
| Anthimos I the Confessor, ?-1366 | Анфим (ок. 1300) | The list prints "about 1300", before Lazarus, and has no other Anthimos in that century. The encyclopedia's own article on him has him born about 1325, sent from the see of Athens to Crete in 1366, and dead about 1370. The Metropolis of Chalkida gives him 1339 to 1366. All agree on 1366 alone. He stands here after Lazarus. |
| Constantine, c. 945 | Константин (ок. 945 или 975) | The list gives him two years, about 945 or 975. The first stands here. |
| Savvas II, 894-913 | Савва (894/95-913) | The list gives two years for his beginning, 894/95. The first stands here. |
| Gregory II | Григорий | The list gives him no numeral. The second list calls him the third of the name, since it counts a Gregory of the 7th century. |
| Gabriel, c. 850 | Гавриил (ок. 850 или 860) | The list gives him two years, about 850 or 860. The first stands here. |
| Demetrios II, c. 846 | Димитрий (ок. 846 или 857) | The list gives him two years, about 846 or 857. The first stands here. |
| Gregory I, 780 | Григорий (780) | The list gives him no numeral. The second list calls him the second of the name, since it counts a Gregory of the 7th century. |
| John III, ?-713 | Иоанн (Ɨ 713/14) | The list gives two years for his death, 713/14. The first stands here. |
| Andrew, ?-693 | Андрей (Ɨ 693/94) | The list gives two years for his death, 693/94. The Archdiocese of Athens, in its own history, gives the day: October 19, 693. |
| Athanasios I, c. 457 | Афанасий (457 или 458) | The list gives him two years, 457 or 458. The first stands here. |
| Quadratus, 2nd century | сщмч. Кодрат (ок. 200; пам. 21 сент.) | The list prints "about 200". The Archdiocese of Athens, in its own history, takes him for the Quadratus who wrote to the Emperor Hadrian in defense of the Christians, about 124-125 or 129, and the Church's calendar has that Quadratus die in 130. The encyclopedia's own article on the apologist holds them to be two men. All of it falls in the 2nd century, and only that stands here. For a priest. |
| Publius, 2nd century | Публий (ок. 170) | The list prints "about 170", and the Archdiocese of Athens, in its own history, has him die in the first quarter of the century. The Church's calendar says only the 2nd century, and so does the line. |
| Narcissus, 2nd century | свт. Наркисс (ок. 125; пам. 31 окт.) | The list prints "about 125". The Archdiocese of Athens, in its own history, has him die early in the 2nd century, and the encyclopedia's own article on him puts him in the 1st, as one of the Seventy Apostles. The years of these three bishops are not agreed, so only the century that the lists give stands here. |

**Where the second list differs**

| The line | The second list |
|---|---|
| Ieronymos I, 1967-1973 | Ieronymos I Kotsonis, 1967-1974 |
| Theophilos, 1862-1873 | Theophilos I Vlachopapadopoulos, 1862-1874 |
| Neophytos V, 1833-1861 | Neophytos Metaxas, the first Metropolitan of Athens, died Dec. 29, 1861 |
| Anthimos VII, 1828-1830 | Anthimos VII, March 1828 - July 27, 1833 |
| Neophytos IV, 1771-1775 | Neophytos IV, 1774-1775 |
| Bartholomew, 1764-1771, 1775-1781 | Bartholomew, 1764-1780, with breaks |
| Anthimos VI, 1741-1764 | Anthimos VI, 1741-1756, 1760-1764 |
| Athanasios II, 1687-1689 | Athanasios II, 1686-1689 |
| Cyril I, c. 1611 | Cyril I, about 1612 |
| Anthimos III, 1606 | Anthimos III, 1604-1612 |
| Nathanael, 1602-1606 | Nathanael Emporos, 1602-1604 |
| Neophytos III, 1596-1602 | Neophytos III, 1597-1602 |
| Theophanes Karykes, 1592-1596 | Theophanes II Karykes, 1592-1597 |
| Nikanor, 1570-1592 | Nikanor, 1574-1592 |
| Sophronios I, 1564-1570 | Sophronios I, 1565-1570 |
| Neophytos II, 1498 | Neophytos II, 1492-1498 |
| Isidore, 1458 | Isidore, 1456 |
| Theodore, c. 1453 | Theodore, 1438-1453 |
| Makarios I, 1394-1395 | Makarios I, 1394-1404 |
| Dorotheos I, 1387-1394 | Dorotheos I, 1387-1393 |
| Anthimos I the Confessor, ?-1366 | Anthimos I, 1339-1366 |
| Lazarus, c. 1320 | Lazarus, before that bishop of Sinai, early 14th century |
| Meletios I, 1280 | Meletios I, 1275-1289 |
| George III, c. 1172 | George III Xeros, 1175-1179 |
| George II, 1157-1160 | George II, 1145-1160 |
| Nikephoros, ?-1121 | Nikephoros, 1112-1121 |
| Niketas III, 1089-1103 | Niketas III Kourtes, 1099-1103 |
| John V Blachernites, 1086 | John V Blachernites, 1086-1087 |
| Leo I, 1038-1060 | Leo I the Synkellos, 1054-1061 |
| Theodegios, 997-1006 | Theodegios, 997-1007 |
| Constantine, c. 945 | Constantine, 965 |
| Niketas II, 922-926 | Niketas II, 927 |
| Savvas II, 894-913 | Savvas II, 895-914 |
| Anastasios, ?-889 | Anastasios, 880-889 |
| Savvas I, 879 | Savvas I, 877-880 |
| Niketas I, 870 | Niketas I, or David, 867-877 |
| Kosmas, no years | Kosmas, 867 |
| Gregory II, no years | Gregory III, 860-867 |
| Gabriel, c. 850 | Gabriel I, 858-860 |
| Demetrios II, c. 846 | Demetrios II, between 846 and 857 |
| John IV, ?-819 | John IV, 810-819 |
| John III, ?-713 | John III, 704-714 |
| Marinos, 704 | Marinos, 702-704 |
| Theocharistos, 702 | Theocharistos, 694-702 |
| Andrew, ?-693 | Andrew, at the Council of 692, died Oct. 19, 693 |
| John II, 680-681 | John, at the Council of 680 |
| Athanasios I, c. 457 | Athanasios, at the Council of 451 |
| Quadratus, 2nd century | Quadratus, wrote to Hadrian about 124-125 or 129 |
| Dionysius the Areopagite, 52-96 | Dionysius the Areopagite, died at the end of the 1st century |
| Hierotheus, before 52 | Hierotheus, died at the end of the 1st century |

**Not in the second list:** Phantinos, c. 1440; John VI, 1180-1182; Leo Xeros, ?-1153; Theophylact I, 7th century.
<!-- greece: end -->

## Georgia

<!-- georgia: written by check.mjs -->
**150 bishops, 16 saints.** From John I, 320s-360s, to Shio III, 2026-.

- **The line follows:** [The Patriarchate of Georgia, "კათალიკოსები და პატრიარქები"](https://patriarchate.ge/pages/page/6), read 2026-12-27. "Catholicoi and Patriarchs", the Church's own list, in Georgian only, under five headings: 62 bishops and catholicoi of Kartli, 42 catholicoi and catholicos-patriarchs of united Georgia, 36 after the united kingdom fell apart, 10 since the autocephaly was restored in 1917, and, apart from these 150, 23 of Abkhazia (western Georgia), who are not in this line. It prints Sarmean, Talale and Michael II twice
- **Checked against:** [Orthodox Encyclopedia (Moscow), "Грузинская Православная Церковь. Часть II: Предстоятели ГПЦ"](https://www.pravenc.ru/text/639853.html), read 2026-12-27. This is the one in "second": 149 men, to Ilia II. It has the same men in the same order. It has none of the first list's misprints, but its articles cite a Georgian book of 2000 on the Catholicos-Patriarchs, so it may stand on the same work and is not wholly apart
- **Checked against:** [Priest Polievktos Karbelashvili (Tiflis, 1900), "იერარქია საქართველოს ეკკლესიისა: კათალიკოსნი და მღვდელთ-მთავარნი"](https://openlibrary.ge/handle/123456789/6495?mode=full) ([2](https://openlibrary.ge/bitstream/123456789/6495/4/Katalikosni%20da%20mgvdelT-Mtavarni-1900.pdf), [3](https://openlibrary.ge/bitstream/123456789/6495/9/katalikosni%20da%20mgvdelmtavarni.pdf)), read 2026-12-27. "The Hierarchy of the Church of Georgia: catholicoi and hierarchs", an older history of the line. It has most of the same men, with years of its own. It says of itself (page 16) that "it is impossible to set out the whole chronology with certainty"
- **Also read:** [The Patriarchate of Georgia, "სრულიად საქართველოს კათოლიკოს-პატრიარქის ბიოგრაფია"](https://patriarchate.ge/news/category/44) ([2](https://patriarchate.ge/news/category/43), [3](https://patriarchate.ge/news/1501), [4](https://patriarchate.ge/news/1504), [5](https://patriarchate.ge/news/1503), [6](https://patriarchate.ge/news/1505), [7](https://patriarchate.ge/news/1502), [8](https://patriarchate.ge/news/1506), [9](https://patriarchate.ge/news/1507), [10](https://patriarchate.ge/news/1508)), read 2026-12-27. Its pages on Shio III (elected on 11 May 2026, enthroned on 12 May), on Ilia II, and on the eight before him since 1917. Its page on Christopher III (link 6) tells of the years 1811-1917
- **Also read:** [Iveron Icon Parish, Toronto (the Church of Georgia), "Our Patriarch"](https://georgianchurch.ca/about-us/our-patriarch/) ([2](https://georgianchurch.ca/lives-of-georgian-saints/)), read 2026-12-27. For the Church's name and the names in English. It calls Shio III the 142nd Catholicos-Patriarch, a number that no part of the printed list comes to, so no number is given here. Its lives of the saints have eleven of the sixteen, on the same days
- **Also read:** [Orthodox Encyclopedia (Moscow), "Мцхетский (Восточногрузинский) Католикосат"](https://www.pravenc.ru/text/2564526.html), read 2026-12-27. Its later list, Peter I to Anton II, 127 men. It gives eleven of them other years than its first, and has one man more, a Shio of 1481-1482
- **Also read:** [TITUS, University of Frankfurt, "The Shatberd Codex: მოქცევაჲ ქართლისაჲ (The Conversion of Kartli)"](https://titus.uni-frankfurt.de/texte/etcs/cauc/ageo/satberd/satbe306.htm), read 2026-12-27. The oldest list, in a book copied in 973-976. For the names and the order of the first sixty-two: it has fifty-four of them, and no years
- **Also read:** [Georgian National Academy of Sciences (Tbilisi, 2014), "Kartlis Tskhovreba: A History of Georgia"](https://archive.org/stream/kartlis-tskhovreba-english-2014/Kartlis_Tskhovreba_English_2014_djvu.txt), read 2026-12-27. The Life of Kartli in English. For Mobidan
- **Also read:** [Orthodox Church in America, "Lives of the Saints"](https://www.oca.org/saints/lives/2026/03/12/205331-hieromartyr-kirion-ii-catholicos-patriarch-of-all-georgia) ([2](https://www.oca.org/saints/lives/2026/03/03)), read 2026-12-27. It has twelve of the sixteen, on the same days. It has Kirion II on March 12 as well as on June 27, and gives March 3 to John IV
- **Whose mark, "georgia"** (16): [The Patriarchate of Georgia, "Church calendar, 2026"](https://patriarchate.ge/calendar/2026/1) ([2](https://patriarchate.ge/calendar/day/2026-06-05), [3](https://patriarchate.ge/calendar/day/2026-12-13), [4](https://patriarchate.ge/calendar/day/2026-05-16), [5](https://patriarchate.ge/calendar/day/2026-09-03), [6](https://patriarchate.ge/calendar/day/2026-10-18), [7](https://patriarchate.ge/calendar/day/2026-10-08), [8](https://patriarchate.ge/calendar/day/2026-03-16), [9](https://patriarchate.ge/calendar/day/2026-02-06), [10](https://patriarchate.ge/calendar/day/2026-10-14), [11](https://patriarchate.ge/calendar/day/2026-03-03), [12](https://patriarchate.ge/calendar/day/2026-10-17), [13](https://patriarchate.ge/calendar/day/2026-10-30), [14](https://patriarchate.ge/calendar/day/2026-01-03), [15](https://patriarchate.ge/calendar/day/2026-07-10), [16](https://patriarchate.ge/calendar/day/2026-03-29), [17](https://patriarchate.ge/calendar/day/2026-10-20), [18](https://patriarchate.ge/calendar/day/2026-02-03)), read 2026-12-27. The Church's own calendar, read whole, all 365 days: sixteen men of this line, and no more. It is kept by the old calendar, and the days here are the church's own; its pages open by the civil day. The links from 2 to 18 are the days of the sixteen, in the order of the line
- **Whose mark, "encyclopedia"** (13): [Orthodox Encyclopedia (Moscow), "Its articles on the men themselves"](https://www.pravenc.ru/text/2663588.html) ([2](https://www.pravenc.ru/text/2561770.html), [3](https://www.pravenc.ru/text/2663736.html), [4](https://www.pravenc.ru/text/389117.html), [5](https://www.pravenc.ru/text/76258.html), [6](https://www.pravenc.ru/text/469654.html), [7](https://www.pravenc.ru/text/2562936.html), [8](https://www.pravenc.ru/text/2566068.html), [9](https://www.pravenc.ru/text/187045.html), [10](https://www.pravenc.ru/text/578463.html), [11](https://www.pravenc.ru/text/1840501.html), [12](https://www.pravenc.ru/text/114372.html)), read 2026-12-27. Each gives the same day as the Church's calendar, and most say that it is the Georgian one. The first is on Samuel I, and gives the day to Peter I with him. It gives no day to John I, Anton II or Callistratus
- **Whose mark, "english"** (14): [Sretensky Monastery, Moscow, "Orthodox Calendar"](https://orthochristian.com/calendar/20261130.html), read 2026-12-27. The Russian calendar in its English edition, by the church's own date. The whole year was read; the page of a day is https://orthochristian.com/calendar/2026MMDD.html. After the calendar's own names it prints, nearly every day, a paragraph apart with more saints, some of them Western. Its Russian edition has no such paragraph. In that paragraph alone it has Peter I, Samuel I, Mamai, Sarmean, Arsenius I the Great, John IV, Melchizedek I, Nicholas VIII, Evdemoz I, Anton II and Callistratus. It does not have John I and Hilarion
- **Of the years 320-980:** The oldest list, in "The Conversion of Kartli", stands in a book copied in 973-976. It has fifty-four of these sixty-two men, in nearly the same order, and no years. It does not name Moses, Jeremiah, Gregory I, Basil I, Mobidan, Gabriel I, Kirion I and Michael II.
- **Of the years 320-1178:** Most of these years are approximate. Of the seventy-six men from John I to Nicholas I, the Church's list dates forty-two by a decade or a part of a century alone, thirty-two with "about", and one not at all. Polievktos Karbelashvili, a priest who wrote their history in 1900, gives most of them other years, and says that the whole chronology cannot be set out with certainty.

**The saints:** John I (May 23) [georgia]; Peter I (November 30) [georgia, encyclopedia, english]; Samuel I (November 30) [georgia, encyclopedia, english]; Mamai (May 3) [georgia, encyclopedia, english]; Sarmean (August 21) [georgia, encyclopedia, english]; Hilarion (October 5) [georgia, encyclopedia]; Arsenius I the Great (September 25) [georgia, encyclopedia, english]; John IV (March 3) [georgia, encyclopedia, english]; Melchizedek I (January 24; October 1 also in the same calendar, the only day he has in the English edition of the Russian one) [georgia, encyclopedia, english]; Nicholas VIII (February 18) [georgia, encyclopedia, english]; Evdemoz I (October 4) [georgia, encyclopedia, english]; Joseph (October 17) [georgia, encyclopedia, english]; Anton II (December 21) [georgia, english]; Kirion II (Sadzaglishvili) (June 27; March 12 also in the calendar of the Orthodox Church in America) [georgia, encyclopedia, english]; Ambrosi (March 16; October 7 also in the same calendar) [georgia, encyclopedia, english]; Callistratus (January 21) [georgia, english].

**Marks not taken**

| Who | Whose mark | Why he is not a saint in the line |
|---|---|---|
| John V | The year 1049 in the heading of March 3 in the Church's calendar, and the Orthodox Encyclopedia in passing (https://www.pravenc.ru/text/638558.html) | The life printed under March 3 (https://patriarchate.ge/calendar/day/2026-03-16?text=3818) is John IV's, "approximately 980-1001". It says that John V's life was holy too, and that the two are often taken for one another. The encyclopedia's own articles give the day to John IV (https://www.pravenc.ru/text/469654.html) and none to John V (https://www.pravenc.ru/text/469656.html). For a priest. |
| Nicholas I | The Orthodox Encyclopedia in passing, in its article on the see (https://www.pravenc.ru/text/2564526.html) | Its own article on him (https://www.pravenc.ru/text/2566054.html) does not call him a saint, and the Church's calendar does not have him. |
| Leonid | The Orthodox Encyclopedia in passing, in its article on Kirion (https://www.pravenc.ru/text/1840501.html), as a hieromartyr | Its own article on him (https://www.pravenc.ru/text/2463431.html) does not call him a saint, and says that he died of cholera in 1921. The Church's calendar does not have him. |

**Years with nobody**

| Years | Why |
|---|---|
| 469-505 | Peter I and Samuel I stand here, in this order. The list has Peter from about the 460s, with no last year, and Samuel at the beginning of the 6th century. The Church's life of Peter has him until then too. |
| 614-629 | The list ends Kirion I in 614 or 616 and begins John II at the end of the 620s. The oldest list has Bartholomew here, a second time. |
| 1159-1178 | Nicholas I stands here, from the second half of the 1150s. The list does not give his last year. The encyclopedia's article on him says that he gave up the throne to Michael IV in 1177 or 1178, and went to Mount Athos and Jerusalem. |
| 1675-1678 | The list ends Domenti III in 1675 and begins Nicholas IX in 1678. Karbelashvili writes that Domenti died in September 1675, and that the archimandrite Nicholas Maghaladze governed for a short time, until Nicholas IX was elected. |
| 1811-1917 | In 1811 Anton II was exiled to Russia. By order of Emperor Alexander I the Church of Georgia's autocephaly and the office of Catholicos-Patriarch were abolished, and exarchs under the Holy Synod of Russia governed until 1917. So the Church's own page tells it. Its list names none of them, and goes on with Kirion II, "since the autocephaly was restored". |

**Two at once**

| Who | Why |
|---|---|
| Simeon IV, Saba II | The list has Simeon in the second quarter of the 12th century, and after him Saba, about the 1140s and the 1150s. |
| Evagrius, Ephraim I | The list prints both. Of Evagrius's second time the encyclopedia's article (https://www.pravenc.ru/text/180859.html) tells one thing: in 1500 or 1503 a bishop gave him a letter of loyalty. Its article on Ephraim (https://www.pravenc.ru/text/182139.html) names papers of 1500 to 1502. |
| Melchizedek II, Germanus, Nicholas VI | The list prints these years, and they cross. The encyclopedia's article on Melchizedek (https://www.pravenc.ru/text/2562938.html) says that his years are worked out from the years of the others, and that a letter of 1545 names him as catholicos. Its article on Nicholas (https://www.pravenc.ru/text/2566064.html) begins him in 1546 or 1547. |
| Domenti IV, Bessarion, Cyril II | The list prints these years, and they cross. The Turks took Tbilisi in 1723, and in 1724 King Vakhtang VI left for Russia. Domenti had to hide, and the new ruler, Iese, set Bessarion in his place. Domenti went to Constantinople, where he was arrested in December 1727 and sent into exile. Cyril is named as catholicos in one deed, of 2 February 1738. In that year Domenti was freed and came back. So the encyclopedia's articles on the three (https://www.pravenc.ru/text/178808.html, https://www.pravenc.ru/text/158766.html, https://www.pravenc.ru/text/1840401.html). |

**Out of the order of their years**

| Who | Why |
|---|---|
| Jeremiah | The list has him at the end of the 420s, and after him Gregory I in the 420s and 430s. |
| Talale | The list has him at the end of the 770s, and after him Michael II from about 774. |
| Dorotheus I | The list has him in the 1360s, and after him Shio I from 1356. The encyclopedia's article on him (https://www.pravenc.ru/text/180291.html) says that two historians of the 18th century put him after Basil V. |

**Named in a list, and not in the line**

| Who | Years | In | Why he is not in the line |
|---|---|---|---|
| The 23 catholicoi of Abkhazia (western Georgia) | from the end of the 11th or the beginning of the 12th century to 1814 | the Church's own list | The Church prints them under a heading of their own, beside this line: Simeon (the end of the 11th or the beginning of the 12th century), Nicholas (the end of the 13th), Daniel (the second half of the 14th), Arsenius (1390), Joachim (about the 1470s), Stephen (1490-1516), Malachi I (1519 to the 1540s), Evdemon I (1557-1578), Euthymius I (1578-1616), Malachi II (1616-1639), Gregory I (1639), Maximus I (1639-1657), Zachariah (1657-1660), Simeon (1660-1666), Evdemon II (1666-1669), Euthymius II (1669-1673), David (1673-1696), Gregory II (1696-1742), Bessarion (1742-1769), Germanus (the middle of the 18th century), Joseph (1769-1776), Maximus II (1776-1795), Dositheus (1795-1814). The last, Dositheus, is a hieromartyr of its calendar (March 6). For a priest. |
| Shio, of 1481 to 1482 | 1481-1482 | the Orthodox Encyclopedia's later list | Only that list has him, as the third Shio, inside the years of Nicholas V. The encyclopedia's own article on Nicholas V (https://www.pravenc.ru/text/2566062.html) does not name him. The Church's Shio III is the Patriarch of today. |
| John, of 416 to 418 | 416-418 | Karbelashvili, 1900, page 20 | Only this book has him, between Jonah and Gregory I. |
| Michael, of 689 to 702 | 689-702 | Karbelashvili, 1900, page 42 | Only this book has him, after Peter II. |
| Michael, David and Arsenius, of 856 to 865 | 856-858, 859-861, 862-865 | Karbelashvili, 1900, page 55 | This book has the three here, and three of the same names again in 918-972. The line has them once, as Michael III, David I and Arsenius II (about 930 to 980). |
| John, of 865 to 867 | 865-867 | Karbelashvili, 1900, page 55 | Only this book has him. It tells of him what the Church's life of John IV tells of that John: a child given to his parents by the prayers of St. Shio of Mgvime. |
| Simeon, of 867 to 878 | 867-878 | Karbelashvili, 1900, page 56 | Only this book has him. |
| Basil, of 879 to 901 | 879-901 | Karbelashvili, 1900, page 56 | Only this book has him. |
| Malachi, of 901 to 917 | 901-917 | Karbelashvili, 1900, page 57 | Only this book has him. |
| Basil, of 973 to 983 | 973-983 | Karbelashvili, 1900, page 60 | Only this book has him, before John IV. |
| Hilarion, of 996 to 1002 | 996-1002 | Karbelashvili, 1900, page 60 | Only this book has him, after John IV. |
| Ilia, of 1145 to 1149 | 1145-1149 | Karbelashvili, 1900, page 67 | Only this book has him, before Nicholas I. |
| Michael, of 1310 to 1318 | 1310-1318 | Karbelashvili, 1900, page 79 | Only this book has him, between the two times it gives Euthymius III. |
| Basil, of 1495 to 1497 | 1495-1497 | Karbelashvili, 1900, page 99 | Only this book has him. It says that he was catholicos for two years alone, and would not give the throne up when others were set on it. |
| Theodore or Theodosius, of 1614 to 1616 | 1614-1616 | Karbelashvili, 1900, page 119 | Only this book has him. It says that he was made catholicos when Shah Abbas had driven John IX out. |
| Nicholas Maghaladze | 1677 | Karbelashvili, 1900, page 126 | An archimandrite who governed for a short time after the death of Domenti III, until Nicholas IX was elected. |

**Where the line does not keep the first list's own words**

| In the line | The list prints | Why |
|---|---|---|
| Kirion II (Sadzaglishvili), 1917-1918 | † კირიონ II (საძაგლიშვილი) – 1917 წლის 17 სექტემბრიდან – 27 მაისამდე. | The list prints him "from 17 September 1917 to 27 May", with no second year. The Church's own page on him is headed 1917-1918, and its page on Leonid says that he died on 27 June 1918. The list has two men as Kirion II. The second list's article on Kirion I says why: for a long time he was not in the Church's lists, so the Kirion of 678 was counted the first, and this one the second. The surname, which the list prints too, tells them apart here. |
| David IV, 1443-1459 | † დავით IV (ჭავჭავაძე) – 1443/47-1459 წწ. | The list gives two years for his beginning, 1443/47. The first stands here. |
| Shio II, c. 1439-1443 | † შიო II – დაახ. 1439-1443/47 წწ. | The list gives two years for his end, 1443/47. The first stands here. |
| David III, c. 1435-1438 | † დავით III – დაახ. 1435/36-1438/39 წწ. | The list gives two years for his beginning, 1435/36, and for his end, 1438/39. The first of each stands here. |
| David II, 1425-1428 | † დავით II (მეფე ალექსანდრე I-ის ძე) – 1425/26-1428 წწ. | The list gives two years for his beginning, 1425/26. The first stands here. |
| Arsenius IV, 1241-1249 | † არსენ IV (ბულმაისიმისძე) – 1241/42-1249/50 წწ. | The list gives two years for his beginning, 1241/42, and for his end, 1249/50. The first of each stands here. |
| John VII, c. 1205-1210 | † იოანე VII – დაახ. 1205/1206-1210 წწ. (თამარ მეფის თანამედროვე) | The list gives two years for his beginning, 1205/1206. The first stands here. |
| Basil IV, c. 1204 | † ბასილ IV – დაახ. 1204/1205 წ. | The list gives two years for him, 1204/1205. The first stands here. |
| Theodore II, c. 1188-1204 | † თეოდორე II – დაახ. 1188-1204/1205 წწ. (თამარ მეფის თანამედროვე) | The list gives two years for his end, 1204/1205. The first stands here. |
| Nicholas I, late 1150s-? | † ნიკოლოზ I (გულაბერისძე) – დაახ. XII ს-ის 50-იანი წლების მეორე ნახევრიდან | The second list's own article on him has him until 1177 or 1178. |
| Simeon IV, c. 1125-1150 | † სჳმონ IV (გულაბერისძე) – XII ს-ის მეორე მეოთხედი | The list says: the second quarter of the 12th century. |
| John VI, c. 1100-1125 | † იოანე VI – XII ს-ის პირველი მეოთხედი (მეფე დავით აღმაშენებლის თანამედროვე) | The list says: the first quarter of the 12th century. |
| Euthymius I, 1049-1055 | † ექვთიმე I – 1049-1955 წწ. | The list prints 1049-1955, a slip for 1055: George III follows him in the 1050s, and the second list has 1055. |
| Michael II, c. 774-780 | † მიქელ II – დაახ. 774-780 წწ. | The list prints him twice. The second list's article on him says that no known source tells of him, and that he stands in the Church's calendars since 1947. |
| Talale, late 770s | † თალალე – VIII ს-ის 70-იანი წლების ბოლო | The list prints him twice. |
| Sarmean, 770s | † სარმეანე – VIII ს-ის 70-იანი წლები | The list prints him twice. |
| Kirion I, c. 599-614 | † კირიონ (კირონ) I – დაახ. 599-614/16 წწ. | The list gives two years for his end, 614/16. The first stands here. |
| Samuel I, c. 500 | † სამოელ I – VI ს-ის დასაწყისი | The list says: the beginning of the 6th century. The second list has him from the 470s to the 490s. The Church's life of him agrees with its list. |
| Peter I, 460s-? | † პეტრე I – ქართლის პირველი კათოლიკოსი. დაახ. V ს-ის 60-იანი წლებიდან | The Church's life of him has him until the beginning of the 6th century. The second list's article on him says that historians put his coming in 466-468 or in 472-484. |
| Glonokor, 440s | † გლონოქორ – დაახ. V ს-ის 40-იანი წლები (მეფე მირდატის დრო) | The list gives both the 440s, and has Joel first. Its own notes put Glonokor in King Mirdat's time and Joel at the beginning of King Vakhtang's, and the oldest list has Glonokor first, under Mirdat, and Joel after him, under Vakhtang. |
| Mobidan, late 430s | † მობიდანი – დაახ. V ს-ის 30-იანი წლების ბოლო | The Life of Kartli says that he "outwardly observed Orthodoxy" and was "a faithless man", whose books Bishop Michael burned after his death. The list has him among the bishops. For a priest. |
| Moses, 420s | † მოსე – დაახ. V ს-ის 20-იანი წლებიდაახ. V ს-ის 20-იანი წლები | The list prints his years twice over, run together. The second list's article on him says that no old source names him, and that he stands in the Church's calendars since 1947. |
| Ilia I, 390s-c. 400 | † ელია – დაახ. IV ს-ის 90-იანი წლებიდან V ს-ის დასაწყისამდე | The list prints his name, "Elia", with no number. The Church's page on Ilia II calls him Ilia I, and gives 390 to 400. |
| John I, 320s-360s | † იოანე I – ქართლის პირველი ეპისკოპოსი. დაახ. IV ს-ის 20-60-იანი წლები | The Church's calendar heads his day "about 340-360", and the life under it has him from 324 or 325 through the 340s. |

**Where the second list differs**

| The line | The second list |
|---|---|
| Ilia II, 1977-2026 | Elijah II (Gudushauri-Shiolashvili), from 1977 |
| Kirion II (Sadzaglishvili), 1917-1918 | Kirion III (Sadzaglishvili), hieromartyr, 1917-1918 |
| Domenti III, 1660-1675 | Domenti III (Mukhranbatoni), 1660-1676 |
| Nicholas VI, c. 1542-1547 | Nicholas VI, 1540s |
| Evagrius, c. 1488-1492, 1500-1503 | Evagrius, 1488-1492, 1500/03 |
| Elioz, late 1390s-1419 | Elioz (Gobirakhisdze), 1390s |
| Euthymius III, 1310s-late 1330s | Euthymius III, 1310s |
| Basil IV, c. 1204 | Basil IV, the beginning of the 13th century |
| Simeon IV, c. 1125-1150 | Simeon IV (Gulaberisdze), the beginning of the 12th century |
| John VI, c. 1100-1125 | John VI, the beginning of the 12th century |
| Eustathius, no years | Eustathius, 1050s |
| Samuel V, late 630s-early 640s | Samuel V, 630s |
| Chimaga I, late 510s-520s | Chirmag I, 510s |
| Samuel I, c. 500 | Samuel I, 470s-490s |
| Michael I, 450s-late 460s | Michael I, 450s |
| Ilia I, 390s-c. 400 | Elijah I, 390s |

**Not in the second list:** Shio III, 2026-.
<!-- georgia: end -->

## Bulgaria

<!-- bulgaria: written by check.mjs -->
**33 bishops, 2 saints.** From Joseph, from 870, to Daniil, 2024-.

- **The line follows:** [The Bulgarian Patriarchate, "Преславски патриарси; Охридски първойерарси; Търновски патриарси"](https://bg-patriarshia.bg/preslav-patriarchs) ([2](https://bg-patriarshia.bg/ohrid-patriarchs), [3](https://bg-patriarshia.bg/tarnovo-patriarchs), [4](https://bg-patriarshia.bg/newspaper/2003-09.pdf)), read 2026-12-27. For: the archbishops and patriarchs of the Middle Ages, Joseph to Euthymius. The Church's three pages on them, one man after another: six of Preslav, four of Ohrid, sixteen of Tarnovo. Its newspaper, "Църковен вестник", printed the same list in one piece in May 2003 (No. 9, page 6; the fourth address), by Alexandra Karamihaleva, with the same men in the same order. The print says of Joachim I that he died in 1237, and then that by his life he died on January 18, 1246; the page has only the second
- **And then:** [The Bulgarian Patriarchate, "Български екзарси"](https://bg-patriarshia.bg/bulg-exarches) ([2](https://bg-patriarshia.bg/exarch-antim-1), [3](https://bg-patriarshia.bg/exarch-yosif), [4](https://bg-patriarshia.bg/exarch-stefan)), read 2026-12-27. For: the exarchs, Antim I to Stefan I. A page for each of the three. It says that they led the Church from 1872 to 1948, with some breaks. The headings call the second and the third Joseph and Stefan alone; other pages of the Church have the number, "Йосиф I" and "Стефан I"
- **And then:** [The Bulgarian Patriarchate, "Български патриарх"](https://bg-patriarshia.bg/patriarch) ([2](https://bg-patriarshia.bg/recognition-patriarchate), [3](https://bg-patriarshia.bg/bulgarian-patriarch-maxim), [4](https://bg-patriarshia.bg/church-newspaper/zhiveem-li-ili-umirame-gospodni-sme-biografia-na-balgarskia), [5](https://bg-patriarshia.bg/news/sv-sinod-na-bpts-bp-opredeli-datite-za-poklonenieto-opeloto)), read 2026-12-27. For: the patriarchs, Cyril to Daniil. The first page is on Patriarch Daniil, who serves today: he was elected and enthroned on June 30, 2024. The others are its pages on Cyril and on Maxim, its life of Neophyte (April 16, 2024), and the notice of the Holy Synod after his death (March 14, 2024)
- **Checked against:** [Orthodox Encyclopedia (Moscow), "Болгарская Православная Церковь: Предстоятели Болгарской Православной Церкви"](https://www.pravenc.ru/text/149675.html), read 2026-12-27. It has 31 of the 33. It names Nicholas only in its text, and it ends with Neophyte. It gives the four of Preslav one stretch of years together. It is not wholly apart from the first: Hristo Temelski, who wrote the Church's own history, is one of its three writers, and its articles on David and on Dorotheus name the list of 2003 among their books. So two old lists were read too (below), and they bear out the order of all whom they have
- **Also read:** [M. G. Popruzhenko (Sofia, 1928), "Синодик царя Борила"](https://archive.org/download/M.i.PopruzhenkoSinodikTzarjaBorila/M_popruzhenko_sinodikTzarjaBorila.pdf), read 2026-12-27. The Synodikon of Tsar Boril: the medieval Church's own book of commemoration, begun in 1211 and filled in until the time of St. Euthymius. Page 91 names, without years, four patriarchs of Preslav (Leontius, Demetrius, Sergius, Gregory) and fourteen of Tarnovo, from Joachim I to Euthymius. They are the men of the line, in its order. It has neither Basil I nor Bessarion there
- **Also read:** [Charles Du Cange (Paris, 1680), "Historia Byzantina duplici commentario illustrata"](https://archive.org/details/historiabyzantin00duca) ([2](https://archive.org/download/historiabyzantin00duca/page/leaf192_w1600.jpg), [3](https://archive.org/download/historiabyzantin00duca/page/leaf193_w1600.jpg)), read 2026-12-27. A Greek list of the 12th century, "The Archbishops of Bulgaria", without years, on pages 174 and 175 of its part on the families of Byzantium. It has three men of the line, in the line's order and each with his city: Damian in Dorostolon, Germanus or Gabriel in Vodena and Prespa, Philip in Ohrid. After Philip it has a John, and not Nicholas or David. It has none of the four whom the Synodikon has in Preslav, and nobody of 870
- **Also read:** [The Bulgarian Patriarchate, "Православието в България"](https://bg-patriarshia.bg/history) ([2](https://bg-patriarshia.bg/bul-patriarch), [3](https://bg-patriarshia.bg/sofia-diocese-history), [4](https://bg-patriarshia.bg/turnovo-diocese-history), [5](https://bg-patriarshia.bg/sv-patriarh-evtimii)), read 2026-12-27. The Church's own history, by Hristo Temelski, and its pages on the Patriarchate, on the dioceses of Sofia and of Tarnovo, and on St. Euthymius. For the years with nobody, for the cities, and for those who are not in the line
- **Also read:** [Orthodox Encyclopedia (Moscow), "Its articles on single men: Димитрий, Дамиан, Герман, Давид, Василий I, Иоаким I, Виссарион, Василий II, Иоаким III, Дорофей, Иоанникий II, Евфимий, Анфим I, Иосиф I, Стефан, Кирилл, Максим, Неофит; and Георгий and Иоанн I, who are not in the line"](https://www.pravenc.ru/text/178133.html) ([2](https://www.pravenc.ru/text/168770.html), [3](https://www.pravenc.ru/text/164747.html), [4](https://www.pravenc.ru/text/168492.html), [5](https://www.pravenc.ru/text/150773.html), [6](https://www.pravenc.ru/text/468925.html), [7](https://www.pravenc.ru/text/158770.html), [8](https://www.pravenc.ru/text/150775.html), [9](https://www.pravenc.ru/text/468927.html), [10](https://www.pravenc.ru/text/180267.html), [11](https://www.pravenc.ru/text/578004.html), [12](https://www.pravenc.ru/text/187641.html), [13](https://www.pravenc.ru/text/114146.html), [14](https://www.pravenc.ru/text/673639.html), [15](https://www.pravenc.ru/text/2897190.html), [16](https://www.pravenc.ru/text/1840309.html), [17](https://www.pravenc.ru/text/2561598.html), [18](https://www.pravenc.ru/text/2564976.html), [19](https://www.pravenc.ru/text/164241.html), [20](https://www.pravenc.ru/text/469668.html)), read 2026-12-27. In three places an article says otherwise than the list: Antim I until 1877, as the Church has, and not 1876; Bessarion after Joachim I, and not before him; Joannicius II from the first years of the 1360s, and not only in the 1370s. By the tables of contents on its site it has no article on the others of the Middle Ages. Those of the newest volumes, where Philip and the two called Theodosius would stand, are still empty there
- **Also read:** [The Bulgarian Patriarchate, "Patriarchal and Synodical Epistle on the occasion of the 1000th anniversary of the establishment of the Bulgarian Archbishopric of Ohrid"](https://bg-patriarshia.bg/news/patriarchal-and-synodical-epistle-on-the-occasion-of-the-100) ([2](https://bg-patriarshia.bg/bpc)), read 2026-12-27. The Holy Synod's words of June 10, 2018, and the Church's page on itself. In both the Church says that it is the successor of the Archbishopric of Pliska, the see of Preslav, the Archbishopric of Ohrid, the see of Tarnovo and the Exarchate. Neither names an archbishop of Ohrid
- **Also read:** [The Bulgarian Patriarchate, "Bulgaria has a new Patriarch"](https://bg-patriarshia.bg/en/news/bulgaria-has-a-new-patriarch) ([2](https://bg-patriarshia.bg/en/news/official-celebrations-of-the-feast-of-saint-euthymius-patria), [3](https://bg-patriarshia.bg/en/news/bulgarian-patriarch-neophyte-celebrates-his-seventh-year-as), [4](https://bg-patriarshia.bg/en/history), [5](https://bulgariandiocese.org/stefan1.html), [6](https://bulgariandiocese.org/electionofmetropolitandaniilofvidin)), read 2026-12-27. The Church's English news, its older English history, and two pages of its diocese in America. For the English form of the names. The English pages for the lists themselves are empty
- **Whose mark, "bulgaria"** (2): [The Bulgarian Patriarchate, "Църковен календар"](https://bg-patriarshia.bg/calendar/2026) ([2](https://bg-patriarshia.bg/calendar/2009), [3](https://bg-patriarshia.bg/biographies?date=1-18), [4](https://bg-patriarshia.bg/biographies?date=1-20)), read 2026-12-27. The calendar that the Church prints on its site. Those of every year from 2009 to 2026 were searched for each man of the line. All of them have Joachim I on January 18 and Euthymius on January 20. The Church's list too calls these two holy, and no other. The days are its own, by the new calendar, which the Church has kept since 1968, as the encyclopedia's article on Patriarch Cyril says. The titles of the decisions of its Holy Synod (2009 to March 2025) and of its most important news (April 2025 to December 24, 2026) were read too, and none tells that another of the line was numbered among the saints
- **Whose mark, "greek"** (2): [saint.gr, a Greek synaxarion, "Ορθόδοξος Συναξαριστής"](https://www.saint.gr/1131/saint.aspx) ([2](https://www.saint.gr/3330/saint.aspx), [3](https://www.synaxarion.gr/gr/sid/1791/sxsaintinfo.aspx), [4](https://www.synaxarion.gr/gr/sid/1820/sxsaintinfo.aspx)), read 2026-12-27. On the same days. Its whole index was searched. It puts an asterisk on a saint whom it could not confirm, and neither has one. The Great Synaxaristes, on synaxarion.gr, has the two on the same days
- **Whose mark, "english"** (2): [Sretensky Monastery, Moscow, "Orthodox Calendar"](https://orthochristian.com/calendar/20260118.html), read 2026-12-27. The Russian calendar in its English edition, by the church's own date. The whole year was read; the page of a day is https://orthochristian.com/calendar/2026MMDD.html. After the calendar's own names it prints, nearly every day, a paragraph apart with more saints, some of them Western. Its Russian edition has no such paragraph. It has both of these in that paragraph alone. Its Russian edition (https://days.pravoslavie.ru/) was read for the whole year too, and has no man of the line
- **Whose mark, "encyclopedia"** (2): [Orthodox Encyclopedia (Moscow), "The same list"](https://www.pravenc.ru/text/149675.html) ([2](https://www.pravenc.ru/text/468925.html), [3](https://www.pravenc.ru/text/187641.html)), read 2026-12-27. It marks three in the list: these two, and Macarius, whom it calls a hieromartyr (see "notMarked"). Its own articles on the two give the same days
- **Of the years 870-917:** The Church's history takes the first archbishop's name, Joseph, from an old tale, "The Miracle with the Bulgarian". The encyclopedia has him as Stephen, from a tale of the miracles of St. George, of the beginning of the 10th century, and says that one copy of it calls him Joseph.
- **Of the years 870-1018:** They did not live in one city. The Church speaks of an Archbishopric of Pliska first, and then of a Patriarchate of Preslav. By its history the seat moved to Dorostol, today Silistra, when Svyatoslav of Kiev came into the land (968 to 969); to Sredets, today Sofia, after the Byzantine Emperor came in 971; then with the capital to the southwest; and at the end of the 10th century to Ohrid.
- **Of the years 870-1394:** The Church's newspaper says, over the same list, that to draw up a list of the Bulgarian patriarchs is a very hard task: the names of many are lost to history, probably for ever, and what is known of others is scant and often contradictory.
- **Of the years 917-1018:** The Church's own history says that nine patriarchs of these years are known by name, and that their order is still not clear. It names Damian first of the nine, and Nicholas before Philip. The line keeps the order of the list. No old source has all nine: the Synodikon of Tsar Boril has the four from Leontius to Gregory, the Greek list has Damian, Germanus and Philip, Nicholas is known from the Life of St. John Vladimir, and David from a Byzantine chronicle.
- **Of the years 1186-1394:** They lived in Tarnovo, today Veliko Tarnovo. From Joachim I on, the men and their order are those of the Synodikon of Tsar Boril, which gives no years. Only Bessarion is not in it.
- **Of the years 1877-1913:** Exarch Joseph I stayed in Constantinople, and led the Church from there. He settled in Sofia on November 24, 1913.
- **Of the years 1953-:** The Patriarch is the Metropolitan of Sofia as well, and his seat is in Sofia.

**The saints:** Joachim I (January 18; September 9 also, in the same calendar each year since 2022) [bulgaria, greek, encyclopedia, english]; Euthymius (January 20; October 22 also, the glorification of his relics, in the same calendar since 2024) [bulgaria, greek, encyclopedia, english].

**Marks not taken**

| Who | Whose mark | Why he is not a saint in the line |
|---|---|---|
| Joannicius II | The Greek calendar, January 14 | See Joannicius I. It does not say which of the two it means, if it means either. The Church's own calendar has a St. Joannicius II on September 3, and calls him Patriarch of Serbia: another man. For a priest. |
| Theodosius II | The Church's calendar, November 27 | That is another man: St. Theodosius of Tarnovo, a monk, the teacher of St. Euthymius. The list says that this Patriarch is named in his Life. |
| Joannicius I | The Greek calendar, January 14 | It has a St. Joannicius, Archbishop of Tarnovo, of the 13th century (https://www.saint.gr/1284/saint.aspx), and so has the Great Synaxaristes (https://www.synaxarion.gr/gr/sid/1747/sxsaintinfo.aspx). The line has two of this name, and both are of the 14th century. The Church's own calendar has neither. For a priest. |
| Roman | The Church's calendar, February 17 | That is another man: St. Roman of Tarnovo, a monk and a disciple of St. Theodosius (https://bg-patriarshia.bg/biographies?date=2-17). |
| Joachim III | St. Paisius of Hilandar, in his History, as the list tells | He calls him a true saint, unjustly accused and killed as a martyr. No calendar we read has him, and the encyclopedia's article on him (https://www.pravenc.ru/text/468927.html) does not call him a saint. For a priest. |
| Macarius | The Synodikon of Tsar Boril and the Orthodox Encyclopedia's list | Both call him a hieromartyr. No calendar we read has him: not the Church's own, for eighteen years, nor the Russian, in either edition, nor the Greek. The encyclopedia has no article on him. For a priest. |
| David | The Church's calendar, June 26 | That is another man: St. David of Bulgaria was a brother of Tsar Samuel, by the encyclopedia (https://www.pravenc.ru/text/168544.html). |
| Gregory | The Church's calendar, January 8 | It has a St. Gregory, Bishop of Bulgaria, and does not say that he was this Patriarch. The Greek calendar has him as Bishop of Moesia, who died in 1012 (https://www.saint.gr/130/saint.aspx), long after this Gregory, and so has the English edition of the Russian one, as Gregory of Ochrid. The encyclopedia (https://www.pravenc.ru/text/166615.html) thinks that there was no such man. For a priest. |

**Years with nobody**

| Years | Why |
|---|---|
| 870-917 | Joseph stands here from 870. The list does not give his last year, and has nobody between him and Leontius. The second list has a George, about 878. |
| 917-927 | Leontius and Demetrius stand here. The list has one date for each: the one was made Patriarch after the battle of 917, and the other was Patriarch at the peace of 927. |
| 927-971 | Demetrius, Sergius, Gregory and Damian stand here, in this order. The list has the first at the peace of 927 and the last at the fall of Preslav in 971. It gives no years to the two between them. |
| 971-990 | Damian and Germanus stand here. The list says that Damian is thought to have withdrawn to Sredets, today Sofia, and gives Germanus no years. The Church's history of the diocese of Sofia says that Germanus was Patriarch when the relics of St. John of Rila were brought to Sredets, about 989 to 992. |
| 990-1018 | Philip, Nicholas and David stand here. The list has Philip about 990, and gives no years to the other two. The second list begins David in 1016. |
| 1018-1186 | In 1018 Emperor Basil II took Ohrid and removed the last Bulgarian Patriarch, David. In his place he set an autocephalous Archbishop of Ohrid. That see lasted until 1767. The Church's page names the best known of its archbishops, and does not count them in the line, which goes on in Tarnovo with Basil I, after the Bulgarian state was set up again in 1186. For a priest. |
| 1231-1235 | Basil I and Joachim I stand here. The list has Basil still in 1231. He then withdrew to Mount Athos, and Joachim was elected Archbishop of Tarnovo; it does not say in what year. The second list has Basil until 1233 or 1234. |
| 1246-1272 | Basil II and Joachim II stand here. The list gives them no years. The second list begins the one in 1246, and has the other about 1265. Its articles have Bessarion between Joachim I and Basil II: he died on September 20, 1246, and Basil was elected after him. The line keeps Bessarion where the Church's list has him. |
| 1273-1283 | Macarius stands here, without years. The list ends Ignatius in 1273, though it tells of a note of 1276 or 1277 that calls him a pillar of Orthodoxy, and it has Joachim III first in 1283. The second list has Ignatius until after 1277. |
| 1300-1337 | Bessarion, Dorotheus, Roman and Theodosius I stand here. The list says that the first served in the 13th century. Both lists have the last in 1337, and give no years to the two between them. |
| 1337-1346 | Theodosius I and Joannicius I stand here. Both lists have the one in 1337 and give no years to the other. Simeon was Patriarch in 1346. |
| 1346-1350 | Simeon and Theodosius II stand here. The list has the one in 1346, and the other first at the council of 1350. The second list begins Theodosius about 1348. |
| 1359-1375 | Theodosius II and Joannicius II stand here. The list has the one last at the council of 1359 or 1360, and gives no years to the other. The Church's page on St. Euthymius says that he was elected in 1375, after the death of Patriarch Joannicius. The encyclopedia's article on Joannicius has him elected in the first years of the 1360s, and dead about 1375. |
| 1394-1872 | There was no Bulgarian Patriarch or Exarch. In August 1394 the Patriarch of Constantinople gave Jeremiah, Metropolitan of Mavrovlachia, leave to serve as a bishop in Tarnovo. He was there in 1395, and still in August 1401. By about 1416, as the Church's history tells, Tarnovo was wholly under Constantinople; other dioceses were under Ohrid until 1767 and under Peć until 1766. The Sultan's decree of February 27, 1870 set up the Bulgarian Exarchate, and its first Exarch was elected in February 1872. For a priest. |
| 1915-1945 | No Exarch was elected for thirty years. The Church's history says that the Holy Synod governed, under a president whom it elected: Parthenius of Sofia (1915-1916), Basil of Dorostol and Cherven (1919-1920), Maxim of Plovdiv (1920-1927), Clement of Vratsa (1927-1930), Neophyte of Vidin (1930-1944) and Stefan of Sofia (1944-1945). It does not say who it was from 1916 to 1919. For a priest. |
| 1948-1953 | Exarch Stefan was forced to resign in September 1948, as the Church's page says, and the Holy Synod governed. The encyclopedia names Paisius, Metropolitan of Vratsa, as its president in 1949. From January 3, 1951 it was Cyril, Metropolitan of Plovdiv. On May 10, 1953 the Patriarchate was restored, and he was elected Patriarch. For a priest. |

**Named in a list, and not in the line**

| Who | Years | In | Why he is not in the line |
|---|---|---|---|
| Pimen | 1996-1998 | the Church's own history, https://bg-patriarshia.bg/history | Metropolitan of Nevrokop. Those who had separated from the Holy Synod in 1992 elected him Patriarch on July 4, 1996, while Maxim was Patriarch. The history says that he gave up his claim at the council held in Sofia on September 30 and October 1, 1998, that the council lifted the sentences on him and gave him the title of former Metropolitan of Nevrokop, and that he died on April 10, 1999. The Church does not count him, and neither does the second list. For a priest. |
| The presidents of the Holy Synod | 1915-1945, 1948-1953 | the Church's own history, https://bg-patriarshia.bg/history | They led the Synod while there was no Exarch. The history says of the thirty years from 1915 that the Church was without its head, the Exarch. They are named in "gaps". Neophyte of Vidin and Maxim of Plovdiv are not the Patriarchs of those names. Stefan became Exarch and Cyril Patriarch, and both stand in the line. For a priest. |
| Hilarion of Lovech | 1872 | the Church's own history, https://bg-patriarshia.bg/history | He was elected Exarch on February 12, 1872, and resigned within days, pressed by the Turkish government. On February 16 Antim I was elected, and the Church calls him the first Exarch. |
| Jeremiah of Mavrovlachia | 1394-after 1401 | the Church's own history, https://bg-patriarshia.bg/history | A Metropolitan of another see. The Patriarch of Constantinople gave him leave in August 1394 to do in Tarnovo all that belongs to a bishop. The list does not have him. |
| Gregory of Tarnovo | no years | the Church's page on the diocese of Tarnovo, https://bg-patriarshia.bg/turnovo-diocese-history | It has him between Joachim I and Basil II. The Church's list, the second list and the Synodikon of Tsar Boril do not have him. For a priest. |
| The archbishops of Ohrid | 1019-1767 | the Church's own page, https://bg-patriarshia.bg/ohrid-patriarchs, and the Orthodox Encyclopedia, https://www.pravenc.ru/text/2581773.html | The page says that after 1018 an autocephalous Archbishop of Ohrid was set in the place of the last Bulgarian Patriarch. It names three of them as the best known, Theophylact (1094-1107), Demetrius Chomatenos (1216-1234) and Constantine Cabasilas (about 1250), and does not count them in the line. We found no list of the others on its site. It says that it is the successor of that see as well (https://bg-patriarshia.bg/bpc). For a priest. |
| John | 1018 | the Orthodox Encyclopedia, and the Greek list in Du Cange's book | The second list has him after David, as the last Patriarch, and from 1019 as Archbishop of Ohrid. It says that it is disputed which of the two was the last. Its own article on John (https://www.pravenc.ru/text/469668.html) says that he became Archbishop of Ohrid after the conquest of 1018, and calls it unlikely that he was Patriarch before it. The Church's list says that the last was David. For a priest. |
| George | c. 878 | the Orthodox Encyclopedia | Only the second list has him, second after the first archbishop. Its article on him (https://www.pravenc.ru/text/164241.html) knows him from a letter of Pope John VIII to Prince Boris, of April 16, 878, and from lead seals. For a priest. |
| Stephen | from 870 | the Orthodox Encyclopedia | The second list begins with this name, and not with Joseph. It is the same man: by the encyclopedia one copy of the old tale that names him has Joseph. The line has the name that the Church's list prints. For a priest. |
| Protogenes, Methodius, Gorazd and Clement | no years | the Greek list in Du Cange's book | It begins the archbishops of Bulgaria with these four: Protogenes of Sardica, a bishop of the 4th century, then St. Methodius and two of his disciples. The Church's list and the second list begin in 870, and have none of them. The Church's calendar calls St. Clement Archbishop of Ohrid (July 27 and November 25). |
| Peter, Bishop of Bulgaria | no years | the Church's calendar, January 22 | A hieromartyr, kept together with the martyr Sionius. A page of the Church's diocese in America (https://www.bulgariandiocese.org/bulgarianchurchhx) counts the two among the early martyrs of Bulgaria, with the year 814. The encyclopedia (https://www.pravenc.ru/text/2561912.html) says that his see is not named. That was before Bulgaria was baptized, and before the line begins. |

**Where the line does not keep the first list's own words**

| In the line | The list prints | Why |
|---|---|---|
| Euthymius, 1375-1394 | Св. ЕВТИМИЙ ТЪРНОВСКИ … През 1394 г., след падането на столицата Търново, патриарх Евтимий е изпратен на заточение. | The list gives him one year alone, 1394, when he was sent into exile. The year of his election, 1375, is from the Church's history (https://bg-patriarshia.bg/history) and from its page on him (https://bg-patriarshia.bg/sv-patriarh-evtimii). By that history the Turks took Tarnovo on July 17, 1393 and drove him from the Patriarchate, and he was exiled later. He died in exile. |
| Bessarion | ВИСАРИОН Патриарх Висарион не фигурира в Бориловия синодик, нито има известие кога точно през ХIII в. е свещенодействал. Открит е само печат с неговото име, но без дата. | The list says only that he served in the 13th century, and that nothing tells exactly when: he is known from a seal alone. His years are left empty, so that he keeps the place which the list gives him. The encyclopedia puts him elsewhere. In its list he is an archbishop after Basil I. In its own article (https://www.pravenc.ru/text/158770.html) he is the Patriarch elected after Joachim I, and he died on September 20, 1246, by an inscription on a column of the church of Sts. Peter and Paul in Veliko Tarnovo. |
| Joachim I, before 1235-1246 | На овдовялата Търновска катедра е въздигнат св. Йоаким I. … съборът на българските епископи избира Йоаким за Търновски архиепископ. … през 1235 г. … в Лампсак … е свикан църковен събор, който провъзгласява Йоаким за Търновски патриарх. … Според житието му патриарх Йоаким светителства 19 години и издъхва на 18 януари 1246 г. | In 1235 the council at Lampsacus proclaimed him Patriarch. He was Archbishop of Tarnovo before that, by the list, which does not say from what year. It adds that by his life he served for 19 years. |
| David, ?-1018 | Последният Охридски патриарх е ДАВИД | The list calls him the last, and gives no year. The year is from the Church's page on the Patriarchate (https://bg-patriarshia.bg/bul-patriarch): in 1018 Emperor Basil II took Ohrid, and found and removed there the last Bulgarian Patriarch, David. |

**Where the second list differs**

| The line | The second list |
|---|---|
| Neophyte, 2013-2024 | Neophyte (Dimitrov), from 24 Feb. 2013 |
| Antim I, 1872-1877 | Anthim I, 1872-1876 |
| Euthymius, 1375-1394 | Euthymius, 1375-1393 |
| Joannicius II, no years | Joannicius II, 1370s |
| Theodosius II, before 1350-after 1359 | Theodosius II, c. 1348 - c. 1360 |
| Bessarion, no years | Bessarion, Archbishop of Tarnovo after Basil I, no years |
| Joachim III, before 1283-c. 1300 | Joachim III, 1280s-1300 |
| Ignatius, 1272-1273 | Ignatius, before 1273 - after 1277 |
| Joachim II, no years | Joachim II, c. 1265 |
| Basil II, no years | Basil II, 1246-? |
| Basil I, 1186-after 1231 | Basil I, 1186-1233/34 |
| David, ?-1018 | David, 1016-1018 |
| Philip, c. 990 | Philip, end of the 10th - beginning of the 11th century |
| Germanus, no years | Germanus, end of the 10th century |
| Damian, c. 971 | Damian, 2nd quarter of the 10th century - after 971 |
| Gregory, no years | Gregory, end of the 9th - 1st quarter of the 10th century |
| Sergius, no years | Sergius, end of the 9th - 1st quarter of the 10th century |
| Demetrius, c. 927 | Demetrius, end of the 9th - 1st quarter of the 10th century |
| Leontius, after 917 | Leontius, end of the 9th - 1st quarter of the 10th century |
| Joseph, from 870 | Stephen, from 870 |

**Not in the second list:** Daniil, 2024-; Nicholas.
<!-- bulgaria: end -->

## Russia

<!-- russia: written by check.mjs -->
**65 bishops, 23 saints.** From Michael, 988-992, to Kirill, 2009-.

- **The line follows:** [Sretensky Monastery, Moscow, "Митрополиты Древней Руси (X-XVI века)"](https://pravoslavie.ru/97818.html), read 2026-12-27. For: the metropolitans, Michael to Dionysius II. The contents of a book by Archimandrite Makary (Veretennikov), Moscow, 2016, on every head of the Russian Church from 988 to 1586, by the publisher's own words. 49 of them
- **And then:** [The Moscow Patriarchate, 1988, "Русская Православная Церковь, 988-1988. Очерки истории I-XIX вв.: Московское Патриаршество 1589-1700"](https://www.sedmitza.ru/lib/text/436360/), read 2026-12-27. For: the patriarchs, Job to Adrian. Ten of them, with the years each served
- **And then:** [Orthodox Encyclopedia (Moscow), "Патриарх"](https://www.pravenc.ru/text/2579748.html) ([2](https://www.pravenc.ru/text/64694.html), [3](https://www.pravenc.ru/text/2580616.html), [4](https://www.pravenc.ru/text/64696.html), [5](https://www.pravenc.ru/text/1840307.html)), read 2026-12-27. For: the patriarchs, Tikhon to Kirill. Six of them. It calls Kirill the sixteenth Patriarch, and so are they counted here. The years are its own articles' on each man
- **Checked against:** [Church center "Orthodox Encyclopedia" (Moscow), "Архиереи Русской Православной Церкви (кон. X - сер. XIII в.)"](https://www.sedmitza.ru/lib/text/443844/), read 2026-12-27. For: Michael to Cyril II. By A. V. Nazarenko, after A. V. Poppe, 1995. It has only those who are surely enough attested, it says, and puts names from late sources in brackets
- **Checked against:** [P. M. Stroev, St. Petersburg, 1877, "Списки иерархов и настоятелей монастырей Российския церкви"](https://archive.org/details/Stroyev_Spiski-iyerarhov-i-nastoyateley-monastyrey-Rossiyskoy-tserkvi_1877), read 2026-12-27. For: Cyril II to Adrian. Of its list of metropolitans the numbers 20 to 32 were read for this line, and of its list of metropolitans and patriarchs of Moscow 1 to 27. In the public domain
- **Checked against:** [The Orthodox Church in America, "Protopresbyter Thomas Hopko, The Orthodox Faith, Volume III: The Orthodox Church in Russia"](https://www.oca.org/orthodoxy/the-orthodox-faith/church-history/twentieth-century/the-orthodox-church-in-russia), read 2026-12-27. For: Tikhon to Kirill
- **Also read:** [The Moscow Patriarchate, 1988, "Русская Православная Церковь, 988-1988. Очерки истории I-XIX вв.: Русская Православная Церковь под управлением митрополитов 988-1589"](https://www.sedmitza.ru/lib/text/436357/), read 2026-12-27. Its list for 988 to 1240 has 27 men, four of whom the first list does not have
- **Also read:** [Y. N. Shchapov, Moscow, 1989, "Государство и Церковь Древней Руси X-XIII вв.: Приложение I. Митрополиты киевские и всея Руси (988-1305 гг.)"](https://a-nevsky.ru/library/gosudarstvo-i-cerkov-drevney-rusi-x-xiii-vv24.html), read 2026-12-27. By A. V. Poppe: 24 men, from Theophylact to St. Maximus. The second list is made from it
- **Whose mark, "synod"** (22): [The Holy Synod of the Russian Orthodox Church, "October 22, 2026, journal No. 67"](https://pravoslavie.ru/181043.html), read 2026-12-27. October 5 is the Synaxis of the First Hierarchs of the Russian Church, with the names of all its heads who are glorified among the saints: 19 metropolitans, 3 patriarchs, and the locum tenens St. Peter (Polyansky). It gives no numbers: John is taken here as John II, Constantine as Constantine I, and Cyril as Cyril II, whom the first list calls holy
- **Whose mark, "list"** (20): [Sretensky Monastery, Moscow, "Митрополиты Древней Руси (X-XVI века)"](https://pravoslavie.ru/97818.html), read 2026-12-27. The first list itself, where it calls a metropolitan holy (Святой) or a wonderworker (Чудотворец)
- **Whose mark, "russian"** (17): [Sretensky Monastery, Moscow, "Православный Церковный календарь"](https://days.pravoslavie.ru/) ([2](https://orthochristian.com/calendar/20261206.html)), read 2026-12-27. The Russian calendar, by the church's own date. It was read for the whole year, and so was its English edition (the second address is its December 6; the page of a day is https://orthochristian.com/calendar/2026MMDD.html). St. Maximus stands only in the English one. Simon, Theodosius and Cyril II have no day of their own in either
- **Of the years 988-1035:** The Orthodox Encyclopedia says of St. Michael that he is honored as the first Metropolitan, and that his life as it is told has the nature of a legend. The second list has John I only as named in the 1020s.
- **Of the years 988-1281:** The second list has only those who are surely enough attested, it says, and some of its years are hypothetical.

**The saints:** Michael (June 15; September 30 and October 5 also) [russian, synod, list]; Hilarion (October 5; September 28, with the fathers of the Near Caves, in the encyclopedia; October 21 in the English edition of the Russian calendar) [synod, list]; John II (October 5; August 31 in the English edition of the Russian calendar) [synod, list]; Constantine I (June 5; October 5 also) [russian, synod, list]; Cyril II (October 5) [synod, list]; Maximus (December 6; October 5 also) [russian, synod, list]; Peter (December 21; August 24 (the translation of his relics) and October 5 also) [russian, synod, list]; Theognostus (March 14; October 5 also) [russian, synod, list]; Alexis (February 12; May 20 (the finding of his relics) and October 5 also) [russian, synod, list]; Cyprian (September 16; May 27 (the translation of his relics) and October 5 also) [russian, synod, list]; Dionysius I (June 26; October 15 in the English edition of the Russian calendar) [russian, list]; Photius (July 2; May 27 (the translation of his relics) and October 5 also) [russian, synod, list]; Jonah (March 31; May 27 (the translation of his relics), June 15 and October 5 also) [russian, synod, list]; Theodosius (October 5) [synod, list]; Philip I (October 5; April 3 in the English edition of the Russian calendar) [synod, list]; Gerontius (May 28; October 5 also) [russian, synod, list]; Simon (October 5) [synod, list]; Joasaph (July 27; October 5 also) [russian, synod, list]; Macarius (December 30; October 5 also) [russian, synod, list]; Philip II (January 9; July 3 (the translation of his relics) and October 5 also; May 31 (their first translation) in the English edition of the Russian calendar) [russian, synod, list]; Job (June 19; April 5 (the translation of his relics) and October 5 also) [russian, synod]; Hermogenes (February 17; May 12 (his glorification) and October 5 also) [russian, synod]; Tikhon (March 25; February 9 (the finding of his relics), September 26 (his glorification), October 5 and November 5 also) [russian, synod].

**Marks not taken**

| Who | Whose mark | Why he is not a saint in the line |
|---|---|---|
| Nicholas | The first list and the second | Both call him holy, and the Orthodox Encyclopedia says that the service to All Saints of Russia names him (https://www.pravenc.ru/text/2565942.html). The Synod's list of all the heads of the Church who are glorified does not have him. For a priest. |
| Nicephorus I | The Orthodox Encyclopedia, in its article on Nicholas | In passing. Its own heading for him has no such mark, and the Synod's list does not have him. |

**Years with nobody**

| Years | Why |
|---|---|
| 1008-1018 | The list ends Leontius in 1008, and has John I from before 1018. The second list names John in the 1020s. |
| 1047-1051 | The list ends Theopemptus in 1047 and begins St. Hilarion in 1051. The second list has a Cyril between them, in brackets, from late sources. |
| 1091-1093 | The list ends John III in 1091 and begins Nicholas in 1093. The second list names Nicholas only from 1097. |
| 1126-1130 | The list ends Nicetas in 1126 and begins Michael II in 1130, and the second list has the same years. |
| 1145-1147 | The list ends Michael II in 1145 and begins Clement in 1147. The second list has Michael until 1145 or 1146, and Clement from July 27, 1147. |
| 1159-1161 | The list ends St. Constantine I in 1159 and begins Theodore in 1161. The second list has Theodore from August 1160. |
| 1202-1209 | The list ends Nicephorus II in 1202 and begins Matthew in 1209. The second list has Matthew from before July 1201. |
| 1220-1225 | The list ends Matthew in 1220 and begins Cyril I in 1225. The second list has Cyril consecrated in 1224, and enthroned on January 6, 1225. |
| 1233-1236 | The list ends Cyril I in 1233 and begins Joseph in 1236, and the second list has the same years. |
| 1240-1242 | The list ends Joseph in 1240, and names St. Cyril II from 1242. The second list does not say when Joseph ended, and has St. Cyril named to the see before 1242 or 1243. |
| 1281-1283 | The list ends St. Cyril II in 1281 and begins St. Maximus in 1283, and P. M. Stroev has the same years. |
| 1305-1308 | St. Maximus died in 1305 and St. Peter began in 1308, by both lists. |
| 1326-1328 | St. Peter died in 1326 and St. Theognostus began in 1328, by both lists. |
| 1406-1408 | The list ends St. Cyprian in 1406 and begins St. Photius in 1408. The second list says too that in 1408 there was no metropolitan. |
| 1431-1433 | St. Photius died in 1431 and Gerasimus began in 1433, by both lists. |
| 1441-1448 | Isidore had signed the union of Florence, and the Church in Russia did not receive it. He was deposed in Moscow, and fled in 1441. The Russian bishops made St. Jonah Metropolitan on December 15, 1448. |
| 1612-1619 | Seven years between Patriarchs, as both lists say. Philaret was a prisoner in Poland, and was made Patriarch in June 1619, when he came back. |
| 1640-1642 | By the second list Joasaph I died on November 28, 1640, and Joseph was made Patriarch on March 27, 1642. |
| 1658-1667 | The list ends Nikon in 1658, when he was driven to leave his service and the city. The second list has him until December 12, 1666, when he was deposed, and begins Joasaph II on February 10, 1667. |
| 1700-1917 | After Patriarch Adrian died no Patriarch was chosen, by the will of Tsar Peter. Metropolitan Stephen (Yavorsky) of Ryazan kept the see as its locum tenens until 1721, and from 1721 the Most Holy Synod governed the Church. The Council of 1917 chose a Patriarch again. |
| 1925-1943 | After St. Tikhon died the Church was led by the locum tenens of the see, St. Peter (Polyansky), and by deputies. He was arrested in December 1925, and shot on October 10, 1937. His deputies were Metropolitan Sergius and, for a time, Metropolitan Joseph (Petrovykh) and Archbishop Seraphim (Samoilovich). In September 1943 a Council of bishops chose Sergius as Patriarch. |

**Two at once**

| Who | Why |
|---|---|
| Cyprian, Alexis | By the Orthodox Encyclopedia, Patriarch Philotheus of Constantinople consecrated Cyprian on December 2, 1375, while St. Alexis lived, so that the whole metropolis would be his when Alexis died (1378). |
| Cyprian, Pimen, Dionysius I | The list prints these years, and they cross. Constantinople made Pimen Metropolitan in 1380 and Dionysius in 1384, while Cyprian lived. Pimen died in 1389, and Cyprian came to Moscow on March 6, 1390. |

**Two men of one name**

| Name | Who they are |
|---|---|
| Pimen | Two men: the Metropolitan of 1380 and the Patriarch of 1971. The lists give them no number. |
| Joseph | Two men: the Metropolitan of 1236 and the Patriarch of 1642. The lists give them no number. |

**Named in a list, and not in the line**

| Who | Years | In | Why he is not in the line |
|---|---|---|---|
| Peter (Polyansky), hieromartyr | 1925-1936 | the Holy Synod's list of October 22, 2026 | He was the locum tenens of the see after St. Tikhon, and not its Patriarch. The Synod names him with the saints who led the Church, and his own day is September 27. For a priest. |
| Stephen (Yavorsky) | 1700-1721 | the second list (P. M. Stroev) | He kept the see as its locum tenens after Adrian, and was not its Patriarch. |
| Ignatius | 1605-1606 | the second list (P. M. Stroev), and a note in the outline of 1988 | The outline does not count him among the Patriarchs: he was set up by the False Dmitry, it says, and deprived of the rank. The Church counts them without him, since Kirill is its sixteenth. For a priest. |
| Gregory Tsamblak | 1415-1419 | the second list (P. M. Stroev) | Only the second list has him, beside St. Photius. |
| Michael (Mityai) | 1378-1379 | the first list | The list has him as a candidate for the see. By the Orthodox Encyclopedia he was named to it, and died in 1379 on the way to Constantinople, before he was consecrated. |
| Roman | 1354-1362 | the second list (P. M. Stroev) | Only the second list has him, beside St. Alexis. |
| Dionysius, before 1224 | no years | the outline of 1988 | Only the outline has him, between Matthew and Cyril I. |
| Gabriel | no years | the outline of 1988 | Only the outline has him, between Nicephorus II and Matthew. |
| Cyril, of 1043 | 1043-1046 | the outline of 1988 | The outline has him as the first of the name. The second list has him in brackets, from late sources, and the first list does not have him. |
| Theophylact | from 990 | the outline of 1988, and A. V. Poppe's list | The outline says that he was probably the second, moved from Sebaste in 990. A. V. Poppe has him as the first, from 988 to before 1018, and has neither Michael nor Leontius. The first list does not have him. |

**Where the line does not keep the first list's own words**

| In the line | The list prints | Why |
|---|---|---|
| Job, 1587-1605 | Последним (перед учреждением Патриаршества на Руси) Митрополитом Московским был святитель Иов (с 1587 г.) … Иов (1589—1605) | The outline has him as Metropolitan from 1587, and as the first Patriarch from 1589. One row holds both. |
| Photius, 1408-1431 | Святой Митрополит Фотий (1408–1410–1431) | The list prints three years, 1408, 1410 and 1431. The first and the last are kept. |
| Cyprian, 1375-1406 | Cвятой Митрополит Киприан (1375–1390–1406) | The list prints three years, 1375, 1390 and 1406. The first and the last are kept: the encyclopedia has him consecrated on December 2, 1375, and come to Moscow on March 6, 1390. |
| Cyril II, 1242-1281 | Святой Митрополит Кирилл II (уп. 1242–1281) | The list says that he is named from 1242. |
| Nicephorus II, c. 1175-1202 | Митрополит Никифор II (1175/76–1202) | The list says 1175/76. |

**Where the second list differs**

| The line | The second list |
|---|---|
| Kirill, 2009- | Kirill (Gundyayev), elected a month after December 2008 |
| Alexy II, 1990-2008 | Alexei II, after Pimen - Dec. 2008 |
| Pimen, 1971-1990 | Pimen (Izvekov), 1971-1989 |
| Nikon, 1652-1658 | Nikon, 25 July 1652 - 12 Dec. 1666, when he was deposed |
| Hermogenes, 1606-1612 | Hermogenes, 3 June 1606 - 17 Feb. 1612, from 1 May 1611 a prisoner |
| Job, 1587-1605 | Job, Metropolitan from 11 Dec. 1586, Patriarch from 1589 - June 1605 |
| Philip II, 1566-1568 | Philip (Kolychev), a saint, 25 July 1566 - 4 Nov. 1568, killed 23 Dec. 1569 |
| Simon, 1495-1511 | Simon, 22 Sept. 1495 - 30 Apr. 1511, died 28 Jan. 1512 |
| Jonah, 1448-1461 | Jonah, a saint, chosen 1433, 15 Dec. 1448 - 31 Mar. 1461 |
| Isidore, 1436-1441 | Isidore, Apr. 1437 - 1441, when he fled; died 1463 in Rome |
| Photius, 1408-1431 | Photius, a saint, came 1409-1410 - 8 July 1431 |
| Cyprian, 1375-1406 | Cyprian, a saint, 1376, in Moscow from 1380 - 16 Sept. 1409, or 1406 by another chronicle |
| Theognostus, 1328-1353 | Theognostus, a saint, 1328 - Mar. 1352 or 1353 |
| Cyril II, 1242-1281 | Cyril II (III?), a saint, named to the see before 1242/43, consecrated c. 1246/47, in Rus from 1250 - 1287; by the next list named from 1243, died 7 Dec. 1281 |
| Joseph, 1236-1240 | Joseph, 1236-? |
| Cyril I, 1225-1233 | Cyril I (II?), consecrated 1224, 6 Jan. 1225 - 1233 |
| Matthew, 1209-1220 | Matthew, before July 1201 (probably 1200) - Aug. 1220 |
| Nicephorus II, c. 1175-1202 | Nicephorus II, named 1183 - after Jan. 1198 |
| Michael III, 1171-1174 | Michael II, consecrated before 24 Mar. 1171, in Rus before July 1171 (?) |
| Constantine II, 1167-1170 | Constantine II, named 1167-1169 |
| John IV, 1164-1166 | John IV, 1163-1166 |
| Theodore, 1161-1163 | Theodore, Aug. 1160 - 1161/62 |
| Constantine I, 1156-1159 | Constantine I, a saint, consecrated end of 1155, in Kiev from summer 1156 - Mar. 1159 |
| Clement Smolyatich, 1147-1155 | Clement Smolyatich, 27 July 1147 - Mar. 1159, driven from Kiev from 1155 to Dec. 1158 |
| Nicholas, 1093-1104 | Nicholas, a saint, named 1097-1101 |
| John II, 1076-1089 | John II, a saint, before 1077/78 - 1089 |
| George, 1062-1076 | George, came to Kiev 1062, named 1072-1073 |
| Hilarion, 1051-1054 | Hilarion, a saint, 1051 - before 1055 |
| Theopemptus, 1035-1047 | Theopemptus, named 1039 |
| John I, before 1018-1035 | John I, named in the 1020s |
<!-- russia: end -->

## Serbia

<!-- serbia: written by check.mjs -->
**57 bishops, 17 saints.** From Sava I, 1219-1233, to Porfirije, 2021-.

- **The line follows:** [Protopresbyter Radomir Popović, Theological Faculty of the Serbian Orthodox Church, Belgrade, 2000, "Кратак преглед Српске цркве кроз историју: Српски архиепископи и патријарси"](https://www.atlantaserbs.com/learnmore/history/Srpska_Crkva_u_Istoriji2.pdf) ([2](https://www.atlantaserbs.com/learnmore/history/serbian-church.htm)), read 2026-12-27. For: Sava I to Pavle. It numbers them twice, as Patriarchs and as heads of the Church: 11 Archbishops, and 44 Patriarchs up to Pavle, the 55th head. The second address is its English edition, "Serbian Archbishops and Patriarchs (Hierarchical Succession of the Patriarchal See of Serbia)". By a search engine's copy the Church's own site prints the same list in English; that site is closed to automated reading, and was not opened. Of men of one name to whom it gives no number, the number or the byname here is that of the lives in the same book
- **And then:** [The Serbian Orthodox Church in North, Central and South America, "In Memoriam: Patriarch Irinej"](https://www.serborth.org/news/814/in-memoriam-patriarch-irinej/), read 2026-12-27. For: Irinej
- **And then:** [The Serbian Orthodox Church in North, Central and South America, "His Holiness Patriarch Porfirije Enthroned"](https://serborth.org/news/859/his-holiness-patriarch-porfirije-enthroned/) ([2](https://eparhija-timocka.org/ustolicenje-njegove-svetosti-patrijarha-srpskog-g-porfirija-video/)), read 2026-12-27. For: Porfirije. It calls him the 46th head. In his own words that day, at the second address, he is the 46th Patriarch and the 57th head of the Church. So are they counted here
- **Checked against:** [Bishop Sava of Šumadija, Belgrade, Podgorica and Kragujevac, 1996, "Српски јерарси од деветог до двадесетог века"](https://digital.bms.rs/ebiblioteka/pageFlip/reader/index.php?type=publications&id=5623&m=2), read 2026-12-27. For: Sava I to German. A book of every Serbian hierarch by his name, in the digital library of Matica Srpska; the entries of all 54, and of the men left out, were read from the pictures of its pages. It has no list. It says that the years under a title belong to the title, and so for many they run on to his death. It has only those who had died by 1996. The first names it among its books, and neither copies the other: most of its years after 1390 are other ones
- **Checked against:** [Orthodox Encyclopedia (Moscow), "Сербская Православная Церковь: Предстоятели СПЦ"](https://www.pravenc.ru/text/2662564.html), read 2026-12-27. For: Pavle, Irinej and Porfirije. Its whole list was read beside the other two. It has 57 as well, and not the same: Danilo IV, Theophanes and Nikanor, as the Bishop's book, and not Jovan, Marko and Pavle of Smederevo. One of its two authors is the first list's
- **Also read:** [Đoko Slijepčević, Belgrade, 2002, "Историја Српске православне цркве, book I"](https://archive.org/details/istorija-spc-i), read 2026-12-27. It has no list. What it tells of each man out of the old notes was read for the years 1391 to 1592 and 1690 to 1766. It takes Jovan and Marko for Metropolitans of Herzegovina, and has no Danilo IV, Theophanes or Nikanor
- **Whose mark, "book"** (16): [Protopresbyter Radomir Popović, Theological Faculty of the Serbian Orthodox Church, Belgrade, 2000, "Кратак преглед Српске цркве кроз историју: Срби светитељи"](https://www.atlantaserbs.com/learnmore/history/Srpska_Crkva_u_Istoriji2.pdf), read 2026-12-27. The same book's list of the Serbian saints, seventy of them, with the day of each by the church's own date
- **Whose mark, "hierarchs"** (10): [Bishop Sava of Šumadija, 1996, "Српски јерарси од деветог до двадесетог века"](https://digital.bms.rs/ebiblioteka/pageFlip/reader/index.php?type=publications&id=5623&m=2), read 2026-12-27. Where it calls a man Saint (Свети) above his entry. It does so for ten, and where it does not it denies nothing: of Jakov, whom the Church keeps, it only tells the life
- **Whose mark, "calendar"** (14): ["Slovo ljubve", the radio of the Archdiocese of Belgrade and Karlovci, "Православни календар"](https://www.slovoljubve.com/cir/PravoslavniKalendar.asp) ([2](https://hramsvetogsave.rs/crkveni-kalendar/)), read 2026-12-27. The second address is the calendar of the Temple of St. Sava in Belgrade, which has the same saints but Nikodim. Neither has Jefrem, Spiridon or Pajsije
- **Whose mark, "prologue"** (7): [The Serbian Orthodox Diocese of Western America, "The Prologue of Ohrid, by St. Nikolaj Velimirović"](https://westsrbdio.org/january-27-january-14/), read 2026-12-27. His page for each saint's day; the address is that of St. Sava's
- **Whose mark, "russian"** (12): [Sretensky Monastery, Moscow, "Православный Церковный календарь"](https://days.pravoslavie.ru/), read 2026-12-27. The Russian calendar, by the church's own date. On August 30 it has the Synaxis of the Serbian Hierarchs, with twelve of these seventeen
- **Whose mark, "english"** (17): [Sretensky Monastery, Moscow, "Orthodox Calendar"](https://orthochristian.com/calendar/20260112.html), read 2026-12-27. The Russian calendar in its English edition, by the church's own date. The whole year was read; the page of a day is https://orthochristian.com/calendar/2026MMDD.html. After the calendar's own names it prints, nearly every day, a paragraph apart with more saints, some of them Western. Its Russian edition has no such paragraph. In that paragraph alone it has Jevstatije II, Sava III and Pajsije. On August 30 it has the Synaxis of the Serbian Hierarchs, with fourteen of these seventeen
- **Whose mark, "assembly"** (1): [The Holy Assembly of Bishops of the Serbian Orthodox Church, May 2017, "Саопштење за јавност Светог Архијерејског Сабора"](https://www.easterndiocese.org/news_170531_2), read 2026-12-27. It numbered Patriarch Pajsije among the saints, with his day on October 2 by the church's date
- **Of the years 1346:** Joanikije II was Archbishop from 1338. On Palm Sunday, April 9, 1346, the Archbishopric was made a Patriarchate, and he was its first Patriarch.
- **Of the years 1391-1463:** Little is known of these Patriarchs beyond their names in old notes. The Bishop's book puts a question mark to the years of Sava V and of Kirilo I, and has two more Patriarchs here, Danilo IV in 1406 and Theophanes in 1446.
- **Of the years 1752-1765:** The list's book says: "In the short period of time between 1752 and 1765 eight patriarchs sat on the throne of Pec." The Bishop's book has Vikentije Stefanović in 1758, dead in Constantinople in the same year, then Pajsije II, who died after a year, then Gavrilo IV, named in 1758 alone.

**The saints:** Sava I (January 14; January 12 in the Russian calendar, and August 30 (the Synaxis of the Serbian Hierarchs); April 27 (the burning of his relics) and May 6 (their translation) also in the Serbian) [book, hierarchs, calendar, prologue, russian, english]; Arsenije I (October 28; August 30 also in the Russian calendar (the Synaxis of the Serbian Hierarchs)) [book, hierarchs, calendar, russian, english]; Sava II (February 8; August 30 also in the Russian calendar (the Synaxis of the Serbian Hierarchs)) [book, hierarchs, calendar, prologue, russian, english]; Jevstatije I (January 4; August 30 also in the Russian calendar (the Synaxis of the Serbian Hierarchs)) [book, hierarchs, calendar, russian, english]; Jakov (February 3; August 30 in the Russian calendar (the Synaxis of the Serbian Hierarchs)) [book, calendar, russian, english]; Jevstatije II (August 16) [book, calendar, prologue, english]; Sava III (July 26) [book, calendar, prologue, english]; Nikodim (May 11; May 12 in the calendar of the Archdiocese's radio; August 30 also in the Russian calendar (the Synaxis of the Serbian Hierarchs)) [book, hierarchs, calendar, russian, english]; Danilo II (December 20; August 30 also in the Russian calendar (the Synaxis of the Serbian Hierarchs)) [book, hierarchs, calendar, prologue, russian, english]; Joanikije II (September 3; August 30 also in the Russian calendar (the Synaxis of the Serbian Hierarchs)) [book, hierarchs, calendar, prologue, russian, english]; Jefrem (June 15; August 30 also in the Russian calendar (the Synaxis of the Serbian Hierarchs)) [book, hierarchs, russian, english]; Spiridon (June 15; August 30 in the Russian calendar (the Synaxis of the Serbian Hierarchs)) [book, hierarchs, russian, english]; Kirilo I (August 30) [book, calendar, english]; Nikon (August 30) [book, calendar, english]; Makarije (August 30; July 13 also, by the encyclopedia) [book, calendar, russian, english]; Pajsije (October 2; October 3 in the English edition of the Russian calendar) [assembly, english]; Gavrilo I (December 13; August 30 in the Russian calendar (the Synaxis of the Serbian Hierarchs)) [book, hierarchs, calendar, prologue, russian, english].

**Marks not taken**

| Who | Whose mark | Why he is not a saint in the line |
|---|---|---|
| Joanikije I | The Orthodox Encyclopedia's list, and the English edition of the Russian calendar, May 23 | The calendar has him only in its paragraph apart. The encyclopedia's own article on him (https://www.pravenc.ru/text/578000.html) says that neither his Life nor any later source calls him a saint, and that he is in no list of Serbian saints. Neither the book's list of saints nor the Bishop's book marks him. For a priest. |

**Years with nobody**

| Years | Why |
|---|---|
| 1276-1279 | Joanikije I left the throne in 1276 together with King Uroš I, whom his son had put down, and died on May 28, 1279. By the Bishop's book his successor was chosen about a month after his death. |
| 1435-1445 | Nikon is last named in 1435, and how he ended is not known. The Bishop's book has Theophanes after him, in 1446. |
| 1463-1557 | The land was under Ottoman rule. The book says that Arsenije II is the last Patriarch who is named, that no Council could meet to choose another, and that the Archbishopric of Ohrid took over the dioceses of Peć one after another. In these years the list counts three men who are named as holding the throne: Archbishop Jovan, Metropolitan Marko, and Pavle, Metropolitan of Smederevo, who tried to renew the Patriarchate and was condemned by Councils at Ohrid in 1532 and 1541. It was renewed in 1557. |
| 1587-1589 | The list has Savatije in the one year 1587, and Jerotej from 1589. The Bishop's book has Savatije dead in 1586, and Jerotej from 1586 or 1587. |
| 1737-1739 | In the war of 1737 Arsenije IV had to leave Peć, and crossed into the Austrian lands with many of his people. He headed the Serbs there until he died in 1748. His successor at Peć was named in 1739. |
| 1752-1758 | The list has Gavrilo II in 1752, Gavrilo III in 1755 and Gavrilo IV until 1758, and gives no years for the two between, Vikentije Stefanović and Pajsije II. By the Bishop's book Gavrilo II was Patriarch for about fifty days in 1752, and gave his right over to Gavrilo III five days before he died. |
| 1766-1920 | The Patriarchate was abolished in September 1766, and its dioceses passed to the Patriarchate of Constantinople. The Serbian Church then lived in several parts, each with its own head: in Serbia, in Montenegro, and at Karlovci in the Austrian lands. The book lists those heads apart, and does not count them in this line. The Patriarchate was restored at Sremski Karlovci on September 12, 1920. For a priest. |

**Named in a list, and not in the line**

| Who | Years | In | Why he is not in the line |
|---|---|---|---|
| Danilo IV | 1406 | the Bishop's book, and the encyclopedia | The Church's printed list does not have him. The Bishop's book has him after Sava V, and says that almost nothing is known of him. For a priest. |
| Theophanes | 1446 | the Bishop's book, and the encyclopedia | The Church's printed list does not have him. The Bishop's book takes him from a list published for the enthronement of Patriarch Dimitrije at Peć, and says that another historian of these Patriarchs does not name him. For a priest. |
| Nikanor | 1550-1557 | the Bishop's book, and the encyclopedia | The Church's printed list does not have him. The Bishop's book says that very little is known of him: an old account of Peć has him right before Makarije, with these years. The encyclopedia has him after Savatije, without years. For a priest. |
| Simeon, Metropolitan of Peć | 1529-1538 | the Bishop's book | A metropolitan at Peć in the years when it stood under Ohrid. He sat in the Council which Archbishop Prohor of Ohrid called in 1528 or 1529. No list counts him among the heads of the Church. |
| The Metropolitans of Belgrade | 1801-1920 | the same book, in a list of its own | The heads of the Church in Serbia, from Leontije to Dimitrije, who in 1920 became Patriarch. The book does not count them in this line. |
| Six Patriarchs at Karlovci | 1848-1913 | the Bishop's book | It gives each of them the title of Serbian Patriarch: Josif (Rajačić) 1848-1861, Samuilo (Maširević) 1864-1870, Prokopije (Ivačković) 1874-1879, German (Anđelić) 1882-1888, Georgije (Branković) 1890-1907 and Lukijan (Bogdanović) 1908-1913. They headed the Serbian Church in the Austrian lands. The Church's printed list does not count them in this line. |

**Where the line does not keep the first list's own words**

| In the line | The list prints | Why |
|---|---|---|
| Pavle, 1990-2009 | 44-55. Павле (1990- ) | The book was printed in 2000, while he served. His last year is the encyclopedia's. |
| Nikon, 1418-after 1435 | 8-19 Никои, 1418. - после 1435. | The Serbian list misprints his name "Никои". Its English edition and its list of saints have Nikon. |

**Where the second list differs**

| The line | The second list |
|---|---|
| German, 1958-1990 | German (Đorić), 1958-1990, 1991 |
| Vasilije, 1763-1765 | Vasilije (Brkić Jovanović), 1763-1772 |
| Kirilo II, 1758-1763 | Kiril II, 1759-1763 |
| Pajsije II, no years | Pajsije II, after 1752 |
| Vikentije Stefanović, no years | Vikentije (Stefanović), 1758 |
| Gavrilo III, 1755 | Gavrilo III (Nikolin), 1752 |
| Atanasije II, 1746-1752 | Atanasije II (Gavrilović), 1747-1752 |
| Arsenije IV, 1726-1737 | Arsenije IV (Jovanović-Šakabenta), 1725-1748 |
| Mojsije, 1712-1726 | Mojsije (Rajović), 1712-1725 |
| Kalinik I, 1691-1710 | Kalinik I, 1693-1710 |
| Arsenije III, 1674-1690 | Arsenije III (Crnojević), 1672-1706 |
| Maksim, 1655-1674 | Maksim (Skopljanac), 1655-1680 |
| Gavrilo I, 1648-1655 | Gavrilo I (Rajić), a saint, 1648-1655; 1659 |
| Pajsije, 1614-1648 | Pajsije I (Janjevac), 1614-1647 |
| Jovan Kantul, 1592-1613 | Jovan, 1592-1614 |
| Jerotej, 1589-1590 | Jerotej, 1586 (or 1587) - 1591 |
| Savatije, 1587 | Savatije (Sokolović), 1585-1586 |
| Gerasim, 1575-1586 | Gerasim (Sokolović), 1574-1580 |
| Antonije, 1571-1575 | Antonije (Sokolović), 1572-1575 |
| Pavle of Smederevo, 1527-1535? | Pavle, Metropolitan of Smederevo, before 1530 - 1541 |
| Marko, 1524 | Marko, Metropolitan of Herzegovina, 1531-1534 |
| Jovan, 1508 | Jovan, Archbishop of Serbia, 1506-1508/09 |
| Nikodim II, 1445-1455? | Nikodim, 1445-1453 |
| Nikon, 1418-after 1435 | Nikon, 1420-1435 |
| Kirilo I, 1409-1418 | Kiril I, 1409(?)-1418 |
| Sava V, 1396-1409 | Sava V, 1399(?)-1409(?) |
| Danilo III, 1391-1396 | Danilo III, 1390-1396 |
| Spiridon, 1380-1389 | Spiridon, a saint, 1379-1389 |
| Joanikije II, 1338-1354 | Joanikije, first Patriarch, a saint, 1338-1346 and 1346-1354 |
| Nikodim, 1317-1324 | Nikodim, a saint, 1317-1326 |
| Sava I, 1219-1233 | Sava I, a saint, 1219-1235 |
<!-- serbia: end -->

## Romania

<!-- romania: written by check.mjs -->
**60 bishops, 7 saints.** From Iachint, 1359-1372, to Daniel, 2007-.

- **The line follows:** [The Bible and Mission Institute of the Romanian Orthodox Church, Bucharest, 1981, "Preot prof. dr. Mircea Păcurariu, Istoria Bisericii Ortodoxe Române, vol. 3: Listele cronologice ale ierarhilor"](https://archive.org/details/mircea-pacurariu-istoria-bisericii-ortodoxe-romane-vol-3-scan) ([2](https://archive.org/details/ibor-2)), read 2026-12-27. For: Iachint to Iustin Moisescu. "Chronological lists of the hierarchs", in a history printed with the blessing of Patriarch Iustin. This line is on pages 516 to 518, under the heading "Metropolis of Ungro-Wallachia": 58 men, read on the pictures of the pages themselves. Between them it names those who only kept the see while it was empty. Tomis, Vicina, Severin and Moldavia have lists of their own in it, before and after this one
- **And then:** [The Romanian Patriarchate, "Patriarhii României (1925-2007)"](https://patriarhia.ro/istoria-bisericii-ortodoxe-romane/patriarhii-romaniei/), read 2026-12-27. For: the last year of Iustin Moisescu, and Teoctist Arăpașu
- **And then:** [The Archdiocese of Bucharest, "Preafericitul Părinte Daniel, Patriarhul României"](https://arhiepiscopiabucurestilor.ro/patriarhul-romaniei/biografie) ([2](https://patriarhia.ro/), [3](https://arhiva.patriarhia.ro/v-c-realizari-si-perspective-dupa-1989-1195.html)), read 2026-12-27. For: Daniel. Elected on September 12, 2007 and enthroned on September 30. He serves today: the Patriarchate's first page has his message for the Nativity of 2026, and calls him its sixth Patriarch
- **Checked against:** [Nicolae Iorga, Bucharest, 1930, "Istoria bisericii românești și a vieții religioase a românilor, ediția a II-a, vol. II: Mitropolia Ungrovlahiei"](https://dspace.bcu-iasi.ro/handle/123456789/793) ([2](https://dspace.bcu-iasi.ro/bitstream/handle/123456789/793/BCUIASI_FG_%20II_4814_v.2.pdf?sequence=5&isAllowed=y)), read 2026-12-27. For: Iachint to Conon Arămescu-Donici. The historian's own list of the Metropolitans, on pages 319 to 321, in the public domain (he died in 1940). It has 51 of the 54 up to 1919, and not Ilarion I, Teodor of 1521 and Ilarion II. For the older men it gives mostly the years in which a paper names them. It was printed fifty years before the first list, and most of its years before 1700 are other ones, so the first does not copy it
- **Checked against:** [Orthodox Encyclopedia (Moscow), "Румынская Православная Церковь: Предстоятели РумПЦ"](https://www.pravenc.ru/text/2661910.html), read 2026-12-27. For: Miron Cristea to Daniel. Its list has the twelve since 1865. Its articles on the older men are by the first list's author, or name him among their books, so before 1865 it is no witness of its own
- **Also read:** [The Romanian Patriarchate, "Istoria Bisericii Ortodoxe Române"](https://arhiva.patriarhia.ro/iii-a-biserica-din-Tara-romaneasca-si-moldova-in-evul-mediu-mijlocul-secolului-al-xiv-lea-1821--149.html) ([2](https://arhiva.patriarhia.ro/iv-biserica-ortodoxa-romana-intre-anii-1821-1919-perioada-moderna--152.html), [3](https://arhiva.patriarhia.ro/v-a-perioada-dintre-1918-si-1944-975.html), [4](https://arhiva.patriarhia.ro/v-b-biserica-ortodoxa-romana-in-perioada-dintre-1944-si-1989-151.html), [5](https://arhiva.patriarhia.ro/i-beginning-of-the-christian-life-on-the-territory-of-our-country-dacian-roman-christianity--5698-en.html), [6](https://arhiva.patriarhia.ro/iii-the-church-of-wallachia-and-moldova-in-the-middle-ages-middle-of-the-14th-century-1821--5696-en.html), [7](https://arhiva.patriarhia.ro/v-the-romanian-orthodox-church-from-1821-1919-the-modern-period--5694-en.html), [8](https://arhiva.patriarhia.ro/vi-the-romanian-orthodox-church-after-1918-the-contemporary-period--5693-en.html)), read 2026-12-27. The Church's history on its own site, in Romanian and in English. It prints no list. It too begins this Metropolis in 1359 with Iachint. It gives the years of twenty-four of these men, and they are the list's own but for two: it ends Iosif Gheorghian in 1908, and Conon in 1918 (it counts Miron Cristea from 1925, as Patriarch). The names here are written as on its English pages
- **Also read:** [The Bible and Mission Institute of the Romanian Orthodox Church, Bucharest, "Preot prof. dr. Mircea Păcurariu, Istoria Bisericii Ortodoxe Române, vol. 1 and 2"](https://archive.org/details/MirceaPacurariuIstoriaBisericiiOrtodoxeRomaneVol1) ([2](https://archive.org/details/MirceaPacurariuIstoriaBisericiiOrtodoxeRomaneVol2Doc)), read 2026-12-27. The first two volumes of the same history, printed anew (the first has a foreword of Easter 1991, the second is of 1994). They tell how each of the years is known: the reasons in "gaps" and "overlaps" are from them and from volume 3
- **Also read:** [Orthodox Encyclopedia (Moscow), "Its articles on Grigorie II, Dositei, Gavriil, Dionisie Lupu, Grigorie IV, Ghenadie, Macarie II, Maxim, Eftimie I, Iachint and Nifon"](https://www.pravenc.ru/text/166786.html) ([2](https://www.pravenc.ru/text/180323.html), [3](https://www.pravenc.ru/text/161283.html), [4](https://www.pravenc.ru/text/178387.html), [5](https://www.pravenc.ru/text/166788.html), [6](https://www.pravenc.ru/text/162096.html), [7](https://www.pravenc.ru/text/2561376.html), [8](https://www.pravenc.ru/text/2561550.html), [9](https://www.pravenc.ru/text/187747.html), [10](https://www.pravenc.ru/text/200131.html), [11](https://www.pravenc.ru/text/2577735.html)), read 2026-12-27
- **Also read:** [Nicolae Iorga, Vălenii de Munte, 1908, "Istoria bisericii românești și a vieții religioase a românilor, vol. I"](https://archive.org/details/IstoriaBisericiiRomanestiSiAVietiiReligioaseARomanilorVol.1-2), read 2026-12-27. The first edition of the second list, for one thing: it has the name of Teodor from the Metropolis's old book of names
- **Also read:** [Pr. Ioan Marin Mălinaș, Cluj, 2014, "Pentarhia, vol. II/5"](https://remusmirceabirtz2.wordpress.com/wp-content/uploads/2021/08/ioan-marin-malinas-pentarhia-ii-5.pdf), read 2026-12-27. A later count of the same Metropolitans, for the 15th century: it has an Eftimie in 1412 (see "left")
- **Also read:** [The Romanian Orthodox Metropolia of the Americas, "Metropolitan Nicolae's meditation on the Sunday of Romanian and American saints"](https://www.mitropolia.us/index.php/en/hierarchs/metropolitan/metropolitan-s-meditation/997-metropolitan-nicolae-s-meditation-on-the-sunday-of-romanian-and-american-saints), read 2026-12-27. For the saints' names in the Church's own English: Iachint, Antim the Iberian, Grigorie Dascalul
- **Whose mark, "patriarchate"** (5): [The Romanian Patriarchate, "Sfinți români și străromâni"](https://patriarhia.ro/istoria-bisericii-ortodoxe-romane/sfinti-romani-si-straromani/), read 2026-12-27. The Church's own list of the saints of its land, with the day of each, by the new calendar. It has five of these seven, and not Maxim and Gavriil. By the Orthodox Encyclopedia (https://www.pravenc.ru/text/2661910.html) the Holy Synod glorified Antim in June 1992, and put Nifon into the calendar in the same session; it glorified Grigorie in 2005, and Iachint in July 2008. It glorified Neofit on October 28, 2022 (https://orthochristian.com/149012.html)
- **Whose mark, "calendar"** (5): [Doxologia, the Archdiocese of Iași, "Calendar ortodox"](https://doxologia.ro/calendar-ortodox) ([2](https://doxologia.ro/calendar-ortodox/202610), [3](https://doxologia.ro/calendar-ortodox/202608), [4](https://doxologia.ro/calendar-ortodox/202609), [5](https://doxologia.ro/calendar-ortodox/202606), [6](https://doxologia.ro/calendar-ortodox/202601), [7](https://www.mitropolia.us/pdf/2025.05.15-almanah.pdf)), read 2026-12-27. The Church of Romania's calendar for 2026. It has the same five on the same days, and no Maxim on January 18. So has the calendar for 2025 in the almanac of the Romanian Orthodox Metropolia of the Americas, the last address
- **Whose mark, "list"** (2): [The Bible and Mission Institute of the Romanian Orthodox Church, Bucharest, 1981, "The first list"](https://archive.org/details/mircea-pacurariu-istoria-bisericii-ortodoxe-romane-vol-3-scan), read 2026-12-27. Where it says of a man "Prăznuit ca sfînt", kept as a saint: of Nifon and of Maxim. It gives no day. It was printed before the Synod glorified the others. Volume 1 of the same history says that the Serbian Church numbered Maxim among the saints, and keeps him on the day he died, January 18
- **Whose mark, "serbian"** (1): ["Slovo ljubve", the radio of the Archdiocese of Belgrade and Karlovci, "Православни календар"](https://www.slovoljubve.com/cir/PravoslavniKalendar.asp) ([2](https://hramsvetogsave.rs/crkveni-kalendar/), [3](https://crkvenikalendar.rs/srpski-sveci/)), read 2026-12-27. The Serbian Church's calendar, by the church's own date. It calls Maxim "Serbian Archbishop": he was the son of a Serbian despot, went back to his people after 1508, and lies at Krušedol. The history on the site of the Patriarchate of Romania says that the Serbian Church numbered him among the saints. The calendar of the Temple of St. Sava in Belgrade, the second address, has him too
- **Whose mark, "greece"** (1): [The Church of Greece, "Συναξαριστής"](https://www.ecclesiagreece.gr/ecclesiajoomla/index.php/el/alla/synaxaristes/augoustos), read 2026-12-27. Its own calendar of saints, on its own site. The whole year was read, and it has one of the seven, Nifon, on August 11, as Patriarch of Constantinople
- **Whose mark, "diakonia"** (3): [Apostoliki Diakonia of the Church of Greece, "Εορτολόγιο Αγίων"](https://apostoliki-diakonia.gr/eortologio-agion/) ([2](https://apostoliki-diakonia.gr/eortologio-agion?month=june), [3](https://apostoliki-diakonia.gr/en/eortologio/january-en/18-january-en/)), read 2026-12-27. The calendar of the Church's own publishing house. It has Maxim on January 18, Antim on June 13 and Grigorie on June 22. From August to October it names only one or two saints a day, and so says nothing of the others. Of Maxim it prints that he died in 1546, a slip for 1516, and so does saint.gr
- **Whose mark, "greek"** (3): [saint.gr, a Greek synaxarion, "Ορθόδοξος Συναξαριστής"](https://www.saint.gr/searchalphabet.aspx) ([2](https://www.saint.gr/4322/saint.aspx), [3](https://www.saint.gr/1122/saint.aspx), [4](https://www.saint.gr/780/saint.aspx)), read 2026-12-27. Its index was read whole. It has three of the seven: Grigorie, as "the Teacher, of Vatopedi", Maxim and Nifon. It puts an asterisk on a saint whom it could not confirm, and none of the three has one
- **Whose mark, "english"** (6): [Sretensky Monastery, Moscow, "Orthodox Calendar"](https://orthochristian.com/calendar/20261028.html), read 2026-12-27. The Russian calendar in its English edition, by the church's own date. The whole year was read; the page of a day is https://orthochristian.com/calendar/2026MMDD.html. After the calendar's own names it prints, nearly every day, a paragraph apart with more saints, some of them Western. Its Russian edition has no such paragraph. In that paragraph alone it has Iachint, Nifon, Maxim Brancovici and Gavriil Bănulescu-Bodoni. It does not have Neofit. Its Russian edition (https://days.pravoslavie.ru/) was read for the whole year too, and has two of the seven, Antim and Grigorie, on the same days
- **Whose mark, "georgian"** (1): [The Patriarchate of Georgia, "კალენდარი"](https://patriarchate.ge/calendar/day/2026-06-26), read 2026-12-27. The Church of Georgia's calendar has the hieromartyr Antim the Iberian, who was born in its land, on June 13 by the church's own date
- **Whose mark, "moldova"** (1): [The Metropolis of Chișinău and All Moldova, "Holy Monastery of Capriana hosted the service of canonization of Metropolitan Gavriil Banulescu Bodoni"](https://orthochristian.com/97721.html) ([2](https://ortodox.md/acatistul-sfantului-ierarh-gavriil-mitropolitul-chisinaului-si-hotinului/), [3](https://ortodox.md/zece-ani-de-la-canonizarea-sfantului-ierarh-gavriil-banulescu-bodoni/)), read 2026-12-27. Its own notice of October 10, 2016: the Holy Synod of the Russian Orthodox Church decided on July 15, 2016 that he be kept as a saint in the Orthodox Church of Moldova, and he was glorified at Căpriana on September 3, with his day on March 30, the day he died. The other two are of a portal in Moldova: his akathist, with both his days, and his feast of September 3, 2026
- **Of the years 1359-1668:** The Metropolitans lived first at Argeș. The list says that the see was moved to Târgoviște on August 17, 1517, and to Bucharest on June 8, 1668, where it is today.
- **Of the years 1464-1502:** The papers of the land name only three Metropolitans in the second half of the 15th century: Iosif in 1464, Macarie in 1482, and Ilarion in 1493 and 1494. The other years are what the list's author holds to be likely, and he says so in volume 1.
- **Of the years 1521-1602:** The list says "about" for many of these years, and the second list gives for most of these men only the years in which a paper names them.

**The saints:** Iachint (October 28) [patriarchate, calendar, english]; Nifon (August 11; the second Sunday after Pentecost also, with the saints of Mount Athos) [patriarchate, calendar, list, greece, greek, english]; Maxim Brancovici (January 18) [serbian, diakonia, greek, list, english]; Antim the Iberian (September 27; June 13 in the calendars of the Churches of Georgia and of Greece) [patriarchate, calendar, georgian, diakonia, english]; Neofit the Cretan (June 16) [patriarchate, calendar]; Gavriil Bănulescu-Bodoni (March 30; August 21 also (the day he was glorified)) [moldova, english]; Grigorie IV Dascălul (June 22) [patriarchate, calendar, diakonia, greek, english].

**Years with nobody**

| Years | Why |
|---|---|
| 1401-1464 | The list ends Antim Critopol about 1401, and names Iosif first on October 28, 1464. Between them it has one name, Teodor, with a question mark and no years. Its author says that no century of this Church has fewer sources than the 15th: the papers of the land seldom name a bishop, the acts of Constantinople stop in 1402, and so not even the names of the Metropolitans of its first half are known. |
| 1508-1512 | St. Maxim was sent to Buda in 1508, and did not come back. The list's author says that the see then stood empty for about four years: the times were troubled, his return was awaited, and none of the three church books printed in the land in those years names a Metropolitan. |
| 1821-1823 | In the spring of 1821 Dionisie Lupu left Bucharest for Brașov, from the rising of Tudor Vladimirescu, and he did not take the see again. In January 1823 St. Grigorie was chosen in his place. Between them the list names those who kept the see: the protosyngellos Dionisie, Archbishop Benedict Troadas, and Bishop Gherasim of Buzău. |
| 1829-1833 | The land was held by Russian troops. In January 1829 St. Grigorie was removed by the Tsar's order and exiled to Chișinău, and Bishop Neofit of Râmnic kept the see. On August 22, 1833 St. Grigorie took it again. |
| 1834-1840 | St. Grigorie died on June 22, 1834, and for six years no Metropolitan was chosen. Three bishops governed together: Neofit of Râmnic, Chesarie of Buzău and Ilarion of Argeș. Neofit was elected on June 29, 1840. |

**Two at once**

| Who | Why |
|---|---|
| Dositei Filitti, Gavriil Bănulescu-Bodoni | In the war of 1806 to 1812 the land was held by Russian troops. On March 27, 1808 the Tsar made Gavriil exarch over the Churches of Wallachia and Moldavia. Dositei stayed Metropolitan of Ungro-Wallachia under him, until the Tsar removed him in January 1810. |
| Gavriil Bănulescu-Bodoni, Ignatie Babalos | Gavriil was exarch over both Churches until after the peace of May 1812, and himself led the Metropolis of Moldavia. Under him Ignatie was Metropolitan of Ungro-Wallachia, from 1810 to August 1812. |

**Two men of one name**

| Name | Who they are |
|---|---|
| Nifon | Two men: the saint of about 1503 to 1505, who had been Patriarch of Constantinople, and the Metropolitan of 1850 to 1875, the first to be called Primate. The list gives them no number. |
| Ștefan | Two men: the Metropolitan of 1648 to 1668, who served twice, and the one of 1732 to 1738. The list gives them no number. |
| Daniil | Two men: the Metropolitan of about 1566 to 1568, and the one of 1719 to 1731. The list gives them no number. |
| Mitrofan | Two men: the Metropolitan of about 1526 to about 1534, and the one of 1716 to 1719, once of Nissa. The list gives them no number. |
| Varlaam | Two men: the Metropolitan of about 1534 to 1544, and the one of 1672 to 1679. The list gives them no number. |
| Teodor | Two men: one of the first half of the 15th century, with a question mark and no years in the list, and the Metropolitan of about 1521 to 1523. The list gives them no number. |

**Named in a list, and not in the line**

| Who | Years | In | Why he is not in the line |
|---|---|---|---|
| The Metropolitans of Moldavia | before 1386 to today | the first list, under a heading of their own (pages 523 to 526) | Moldavia had a Metropolis of its own, which Constantinople recognized on July 26, 1401. The two lands had one prince from 1859, and on January 11, 1865 the Metropolitan of Ungro-Wallachia was given the title of Primate. The list prints the line of Moldavia apart, down to our own days. Five of its Metropolitans are saints in the Patriarchate's list: Varlaam (August 30), Dosoftei (December 13), Teodosie of Brazi (September 22), Iacob Putneanul (May 15) and Iosif the Merciful (January 26). For a priest. |
| Athanasie, of Severin | 1389 to about 1403 | the first list, under the heading of Severin (page 518) | A second Metropolis stood at Severin from 1370 to about 1403, for the land beyond the river Olt. The list has two Metropolitans there: Antim Critopol, who then came to Ungro-Wallachia and stands in this line, and Athanasie. It prints them apart. For a priest. |
| The bishops of Tomis, and the Metropolitans of Vicina | before 1359 | the first list, under headings of their own (pages 514 and 515) | They served in Dobrogea, between the Danube and the Black Sea, before this Metropolis began: the bishops of Tomis to the 6th century, and at Vicina, from the 13th, six whose last was Iachint, the first of this line. Three bishops of Tomis are saints in the Patriarchate's list: Efrem (March 7), Bretanion (January 25) and Teotim (April 20). For a priest. |
| Eftimie, of 1412 | 1412 | Ioan Marin Mălinaș, Pentarhia, vol. II/5 (2014) | Of what we read, only this book has him, from May to October 1412. It takes him from an article of 1947, and says that a decisive proof is still missing. The Orthodox Encyclopedia's articles on the Metropolitans of 1568 and of 1594 are by the first list's author, and call them the second and the third of the name (https://www.pravenc.ru/text/187747.html), so he too may have come to count this one. We have not seen a later list of his. |
| Macarie, of 1442 | 1442 | the second list | Only the second list has him, with a question mark. |
| Simion, Mihail and Ieremia, of about 1540 | c. 1540 | the second list | Only the second list has them. The first has Varlaam in those years. |
| Simion, of 1558 | 1558 | the second list | Only the second list has him, and it asks whether he is the one of about 1540. |
| Nichifor Parhasios and Dionisie Rali, exarchs | 1592-1601 | the second list | The second list sets them beside the Metropolitans of those years: Nichifor as exarch for both lands, named in 1592 and there in 1595, and Dionisie, Metropolitan of Târnovo, 1593 to 1601, as exarch with a question mark. The first list does not have them. |
| Those who kept the see while it was empty | 1812 to 1919 | the first list, between its rows | The list does not count them: Iosif of Argeș (1812); Dionisie, Benedict Troadas and Gherasim of Buzău (1821 to 1823); Neofit of Râmnic (1829 to 1833), and with him Chesarie of Buzău and Ilarion of Argeș (to 1840); Nifon Sevastias (1849 to 1850); Inochentie Moisiu (1886); Gherasim Timuș (1893); Iosif Naniescu of Moldavia, Gherasim Timuș and Partenie Clinceni (1896); Teodosie Atanasiu (1911 to 1912); Platon Ciosu (1919). Neofit and Nifon were Metropolitans themselves after it. Iosif Naniescu is St. Iosif the Merciful (January 26). |

**Where the line does not keep the first list's own words**

| In the line | The list prints | Why |
|---|---|---|
| Teoctist Arăpașu, 1986-2007 | Patriarhul Teoctist Arăpașu 1986-2007 | The Church's page gives his years without a break, and they are kept. By the Orthodox Encyclopedia (https://www.pravenc.ru/text/2661910.html) he gave up the see on January 10, 1990, and in April of that year the Holy Synod asked him to come back. |
| Ignatie Babalos, 1810-1812 | IGNATIE (Babalos), din Lesbos, fost de Arta, numit de țarul Rusiei la 22 noiembrie 1809, venit la București în februarie 1810, părăsește scaunul în august 1812, † 31 august 1828, la Pisa, mormîntul la Livorno, azi în Mytilene (ins. Lesbos). | The list has him named by the Tsar on November 22, 1809, and come to Bucharest in February 1810. He is counted from 1810, since it has Dositei as Metropolitan until January 15 of that year. |
| Gavriil Bănulescu-Bodoni, 1808-1812 | GAVRIIL BĂNULESCU, exarh al Bisericilor din Țara Românească și Moldova, numit de țarul Rusiei la 27 martie 1808, retras după pacea de la București din 16 mai 1812, apoi mitropolit al Basarabiei, † 30 martie 1821, mormîntul la mînăstirea Căpriana. | The list has him as the exarch of the Churches of Wallachia and Moldavia, named by the Tsar, and not as Metropolitan of Ungro-Wallachia. He stands here because the list has him in this line. His second surname is as the same book prints it in its list of Moldavia (page 525). For a priest. |
| Dositei Filitti, 1793-1810 | DOSITEI FILITTI, fost la Buzău, 25 septembrie 1793, aprobarea patriarhală la 5 octombrie, înscăunat la 11 octombrie 1793—15 ianuarie 1810, înlăturat de țarul Rusiei, retras la 16 decembrie 1812, † 14 decembrie 1826, mormîntul în curtea bisericii grecești din Brașov. | The list gives two ends: January 15, 1810, when the Tsar of Russia removed him, and December 16, 1812, when he gave up the see himself. The first stands here, since Ignatie was Metropolitan after it. |
| Grigorie III Socoteanu, 1770-1771 | Înlocuit cu GRIGORIE (III) SOCOTEANU, fost la Rîmnic, 26 iunie 1770—octombrie 1771, † 28 decembrie 1777, mormîntul la Episcopia din Rîmnic. | The list names him inside the entry of Grigorie II, as the one who replaced him from June 26, 1770 to October 1771, and has Grigorie II from 1760 to 1787 without a break. Volume 2 of the same history tells it: in the war between Russia and Turkey Grigorie II had gone to Petersburg with an embassy, and the prince whom the Turks set up put this Grigorie in the see, until the Russians took Bucharest again. It has July 26, as the second list has. |
| Teodor | TEODOR (?) | The list prints his name with a question mark, and no years. Its author says in volume 1 that only the old books of names of the Metropolis and of other churches have him, right after Antim and Athanasie. |

**Where the second list differs**

| The line | The second list |
|---|---|
| Miron Cristea, 1919-1939 | Miron (Cristea), primate 1919-1925, Patriarch 1 Nov. 1925 - 6 March 1939 |
| Conon Arămescu-Donici, 1912-1919 | Conon Arămescu-Donici, 14 Feb. 1912 - 31 Dec. 1918 |
| Ghenadie Petrescu, 1893-1896 | Ghenadie Petrescu, 1896 (so printed) - 20 May 1896, removed; restored 4 Dec., withdrew 5 Dec. |
| Dionisie Lupu, 1819-1821 | Dionisie Lupu, titular of Sivas, 1 May 1819, fled in 1821, replaced in Jan. 1823 |
| Gavriil Bănulescu-Bodoni, 1808-1812 | Gavriil, exarch of the Russian Synod, July 1808 - May 1810 |
| Dositei Filitti, 1793-1810 | Dosoftei Filitis, 11 Oct. 1793 - 15 Jan. 1810, removed; withdrew in 1812 |
| Filaret I Mihalitzis, 1753-1760 | Filaret Michalitzi, 1754 - July 1760 |
| Neofit the Cretan, 1738-1753 | Neofit the Cretan, once of Myra, 1738-54 |
| Daniil, 1719-1731 | Daniil of Aninoasa, 1720-1732 |
| Mitrofan, 1716-1719 | Mitrofan, once of Nisa, Aug. 1716 - 1720 |
| Ignatie the Serb, 1653-1655 | Ignatie the Serb, 1653, withdrew in 1655, named in 1659 too |
| Ștefan, 1648-1653, 1655-1668 | Ștefan, 1648 - c. Nov. 1653; again 1659 - 25 April 1668 |
| Teofil, 1636-1648 | Teofil, once of Râmnic, 1637-48 |
| Grigorie I, 1629-1636 | Grigorie, 1629-1937 (so printed) |
| Luca of Cyprus, 1602-1629 | Luca, once of Buzău, 1605-1629 |
| Eftimie II, 1594-1602 | Eftimie, 1593 - May-June 1595; again 159... - 1605 |
| Mihail II, 1592-1594 | Mihail II, after 1590-3; again from May-June 1595 |
| Nichifor, 1589-c. 1592 | Nichifor, named in 1590 |
| Mihail I, 1585-1589 | Mihail I, 1586 |
| Serafim, 1576-1585 | Serafim, appears in 1576-8, died c. 1590 |
| Eftimie I, c. 1568-1576 | Eftimie, named in 1568-9 - 74 |
| Daniil, c. 1566-1568 | Daniil, named in 1566 |
| Efrem, c. 1558-c. 1566 | Efrem, named in 1560 |
| Anania, 1544-1558 | Anania, named in 1545-7, 1556, died 3 Feb. 1558 |
| Varlaam, c. 1534-1544 | Varlaam, named in 1538, c. 1541, 1544 |
| Mitrofan, c. 1526-c. 1534 | Mitrofan, c. 1530, named in 1533 |
| Macarie II, c. 1512-c. 1521 | Macarie the printer, between 1508 and 1514 - c. 1530 |
| Maxim Brancovici, 1505-1508 | Maxim (Maximian) Brancovici, c. 1507-... |
| Nifon, c. 1503-1505 | Nifon, the deposed Patriarch of Constantinople, 1500-1508 |
| Macarie I, c. 1477-c. 1487 | Macarie, named 23 March 1482-3 |
| Iosif, before 1464-c. 1477 | Iosif, c. 1460 |
| Teodor, no years | Teodor, before c. 1510 |
| Antim Critopol, c. 1380-c. 1401 | Antim, once Daniil Kritopulos, first at Severin, Oct. 1370-1381; alone in Ungro-Wallachia, 1381-8; back in the see from 1389 |
| Hariton, 1372-c. 1380 | Hariton, protos of Athos, 1379-81 |
| Iachint, 1359-1372 | Iachint (Hyakinthos), of Vicina, May 1359 - c. 1379 |

**Not in the second list:** Ilarion II, 1523-c. 1526; Teodor, c. 1521-1523; Ilarion I, 1487-c. 1502.
<!-- romania: end -->
