# The lines of bishops of twelve Churches

Every bishop of each Church, from the one who serves today back to the first. Gathered from December 27, 2026, for the design in `../../v2.1/suggestions/notes/72-orthodox-history/`. The twelve are Edgar's choice (`../../v2.0/patriarchs-lineages.md`, "Now"). They stand by age, never by rank, and nothing here says who is in communion with whom.

**Nothing goes into `data/` before 2.1's final build is named on December 29.** Constantinople's line is done and stays where it is: `data/history/succession/constantinople.json`.

| File | What it is |
|---|---|
| `<church>.json` | One Church's line |
| `for-a-priest.md` | Who belongs in a line, where a priest should say: one short question each, with our recommendation |
| `check.mjs` | Checks every line, and writes the tables below: `node docs/plans/theology/lines/check.mjs --write` |

## How a line is made

1. **The Church's own list** where it publishes one, in any language, kept as it prints it. Where it publishes none, or only a part, two named lists that do not copy each other. Eusebius for the first centuries. Wikipedia and Wikidata may lead to a source, and never stand as one.
2. **Checked against a second list,** row by row: what the second list prints stands beside each man.
3. **Where the two disagree, the line keeps the first list's words,** and the table below shows both. Where it does not keep them (a misprint, a man who is not in the line), the reason stands beside it.
4. **A saint has his mark:** the Church's own list or calendar first, else a named calendar of another Orthodox Church. No mark, no "St."
5. **An empty field is right, and a guess never is.**

## The shape

As Constantinople's file, newest first, with these differences: one row for each man, all his terms in it, and the rows already in order, so nothing needs sorting.

| Field | What it holds |
|---|---|
| `see`, `church`, `backTo` | The file's name; the Church's own name in English; whom its line goes back to |
| `source`, `second` | The list the line follows, and the list or lists it was checked against: publisher, title, address, the day it was read |
| `then`, `also` | Only where they are needed: the list followed for the rows the first does not have, and which rows; a list read for the names alone |
| `marks` | Whose marks the saints carry: a short key, and its source |
| `rows[].saint`, `name`, `served`, `feast` | As in Constantinople's file. `name` is the Church's own English form where it has one, without "St." `served`: "559-570, 593-598"; "2004-" for today; "c. 62" where the source says about; "748-?" where it knows one end; "" where it gives no years. `feast` ("June 29") only where a source gives it: the first day the first mark names |
| `rows[].mark` | For a saint: the keys of those who mark him, the first being the one his day comes from |
| `rows[].elsewhere` | A saint's day in another calendar, where it is not the same |
| `rows[].page` | A saint's page in the app, where he has one already |
| `rows[].own` | What the first list prints for him, letter for letter |
| `rows[].second` | What the second list prints for him, his name in English letters, its months and its "about" in English; "" where it does not have him |
| `rows[].why` | Only where the line does not keep the first list's words: the reason |
| `gaps` | The years when nobody is named, and why |
| `overlaps` | Two men at once, and why |
| `outOfOrder` | A man who stands out of the order of his years, and why |
| `left` | Men a list names who are not in the line, and why |
| `notMarked` | A man whom somebody marks as a saint and the line does not: whose mark, and why it was not taken |
| `sure` | How sure a stretch of the line is, where a source says so itself |
| `ends` | Only where a line stops before today: the year, and why |

`own`, `second`, `why`, `overlaps`, `outOfOrder`, `left` and `notMarked` are the record. The page needs none of them.

## The twelve

<!-- the twelve: written by check.mjs -->
| The Church | Its line goes back to | Bishops | Saints | With a page | With an icon |
|---|---|---|---|---|---|
| The Greek Orthodox Patriarchate of Antioch and All the East | St. Peter | 165 | 16 | 5 | 5 |
| The Greek Orthodox Patriarchate of Alexandria and All Africa | St. Mark | 124 | 19 | 7 | 7 |
| Constantinople | St. Andrew | 268 | 62 | 62 | 24 |
<!-- the twelve: end -->

## Jerusalem

<!-- jerusalem: written by check.mjs -->
<!-- jerusalem: end -->

## Antioch

<!-- antioch: written by check.mjs -->
**165 bishops, 16 saints.** From Peter the Apostle, to John X, 2012-.

- **The line follows:** [Asad Rustum, historian of the See of Antioch, "كنيسة مدينة الله أنطاكية العظمى"](https://www.safahat.org/books/25308516/0.2/) ([2](https://www.safahat.org/books/70353805/0/), [3](https://www.safahat.org/books/17413716/0/)), read 2026-12-27. "The Church of the City of God, Great Antioch", three parts, printed in 1958; the text is in the public domain, as the edition of the Hindawi Foundation (2021) says itself. Each part ends with a list: 34 to 634, 634 to 1511, 1453 to 1928
- **And then:** [The Greek Orthodox Patriarchate of Antioch and All the East, "Predecessor Patriarchs"](https://antiochpatriarchate.org/en/patriarchs/), read 2026-12-27. For: Alexander III, Theodosius VI, Elias IV and Ignatius IV
- **And then:** [The Greek Orthodox Patriarchate of Antioch and All the East, "Election as Patriarch and Enthronement"](https://antiochpatriarchate.org/category/election-and-enthronement-of-patriarch-john-x/), read 2026-12-27. For: John X
- **Checked against:** [Orthodox Encyclopedia (Moscow), "Антиохийская Православная Церковь: Хронологический список Антиохийских Патриархов"](https://www.pravenc.ru/text/115764.html), read 2026-12-27. It rests on the lists of C. Karalevsky and V. Grumel, checked against the sources and the years of Archimandrite Porphyrius (Uspensky)
- **Also read:** [Bishop Demetri (Khoury) of the Antiochian Orthodox Archdiocese of North America, "Primates of the Apostolic See of Antioch (Orthodox Succession)"](https://almoutran.com/2021/05/5755/), read 2026-12-27. For the English form of the names. From 742 on it has the first list's own count, so it is no second witness
- **Whose mark, "antioch"** (7): [The Greek Orthodox Patriarchate of Antioch and All the East, "Guide of the See of Antioch for 2026 (الدليل الأنطاكي)"](https://antiochpatriarchate.org/wp-content/uploads/2025/12/dalil-2026-full2025-11-23-07-04-09.pdf), read 2026-12-27. Its calendar, and its page of the feasts of the saints of Antioch. On April 20 it has "Anastasius the Confessor", taken here as the first of the two
- **Whose mark, "encyclopedia"** (15): [Orthodox Encyclopedia (Moscow), "The same list"](https://www.pravenc.ru/text/115764.html), read 2026-12-27. It says that it marks the Patriarchs who are honored in the Orthodox Church of Antioch, and gives a day only for those in the Russian calendar. Its mark alone is followed only where its own article on the man agrees; those on Theophilus and Flavian are not printed yet
- **Whose mark, "greek"** (5): [saint.gr, a Greek synaxarion, "Ορθόδοξος Συναξαριστής"](https://www.saint.gr/searchalphabet.aspx), read 2026-12-27
- **Whose mark, "russian"** (4): [Pravoslavie.ru, "Православный Церковный календарь"](https://days.pravoslavie.ru/Days/20260420.html) ([2](https://days.pravoslavie.ru/Days/20260608.html), [3](https://days.pravoslavie.ru/Days/20261220.html)), read 2026-12-27
- **Whose mark, "greek-books"** (1): [Orthodox Encyclopedia (Moscow), "Анастасий II Синаит"](https://www.pravenc.ru/text/114862.html), read 2026-12-27. It says that the service books of the Greek Churches keep him today, on April 20, and the Russian calendar does not
- **How sure, 34-300:** The first list gives the bishops before 190 one year at most, with a "perhaps". The second gives years for all, and says itself that in the first three centuries they are mostly a guess of scholars.
- **How sure, 742-1543:** The book keeps here the old count of Patriarch Constantius of Constantinople, from that Patriarchate's papers, and says so (part 2, chapters 7, 10, 13, 14 and 16). It says too that where writers of the time differ, as Yahya of Antioch does, they are to be preferred, and that the count is kept "until one arises from the sons of our Church who will check this matter and establish the truth". The second list follows those writers: other years, and some other men. The line keeps the first list's count because the Church does: by it alone the Patriarch of today is the tenth John. George IV Lascaris may be one man with Theodore III: the book itself says that Theodore was called George Lascaris before he was Patriarch.

**The saints:** Peter the Apostle (June 29) [antioch, encyclopedia]; Euodius (September 7) [greek, encyclopedia]; Ignatius the God-bearer (December 20) [antioch, encyclopedia]; Theophilus [encyclopedia]; Serapion (October 30) [antioch, encyclopedia]; Babylas (September 4) [antioch, encyclopedia]; Demetrian (November 10) [greek, encyclopedia]; Philogonius (December 20) [greek, russian, encyclopedia]; Eustathius (February 21) [antioch, encyclopedia]; Meletius (February 12) [antioch, encyclopedia]; Flavian [encyclopedia]; Ephraim (June 8; March 7 in the Greek calendar) [russian, encyclopedia, greek]; Anastasius the Sinaite (April 20) [antioch, russian, encyclopedia]; Gregory (April 20) [russian, encyclopedia]; Anastasius II (April 20) [greek-books, encyclopedia]; Christopher I (May 21) [greek].

**Saints with no day in a source we read:** Flavian, Theophilus.

**Marks not taken**

| Who | Whose mark | Why he is not a saint in the line |
|---|---|---|
| Domnus | The Orthodox Encyclopedia's list | Its own article on him (https://www.pravenc.ru/text/178862.html) does not call him a saint. For a priest. |
| Asclepiades | The Orthodox Encyclopedia's list | Its own article on him (https://www.pravenc.ru/text/76628.html) does not call him a saint. For a priest. |
| Heros | The Orthodox Encyclopedia's article on him (https://www.pravenc.ru/text/164849.html) | It calls him a hieromartyr whom the Greeks keep on October 17. Two Greek calendars of today, saint.gr and synaxarion.gr, do not have him on that day. For a priest. |
| Stephen II | The Orthodox Encyclopedia's heading for him | A Western calendar only, April 25. |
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
| Symeon | no years | the Greek calendar | The Greek calendar names an Archbishop of Antioch of this name on December 16, and does not say when he lived. The line has two of the name. |
| Eulogius | no years | the Greek calendar | The Greek calendar names a Patriarch of Antioch of this name on June 13, and says itself that no list of Antioch has him. |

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
**124 bishops, 19 saints.** From Mark the Apostle and Evangelist, 40-63, to Theodoros II, 2004-.

- **The line follows:** [The Greek Orthodox Patriarchate of Alexandria and All Africa, "Προηγούμενοι Πατριάρχες"](https://www.patriarchateofalexandria.com/patriarch_category/progoumenoi-patriarches/) ([2](https://www.patriarchateofalexandria.com/patriarch_category/previous-patriarchs/?lang=en)), read 2026-12-27. "Previous Patriarchs", 123 of them, in Greek and in English, with a few lines on each
- **And then:** [The Greek Orthodox Patriarchate of Alexandria and All Africa, "Βιογραφικό"](https://www.patriarchateofalexandria.com/o-patriarchis/viografiko/) ([2](https://www.patriarchateofalexandria.com/o-patriarchis/viografiko/?lang=en)), read 2026-12-27. For: Theodoros II
- **Checked against:** [Orthodox Encyclopedia (Moscow), "Александрийская Православная Церковь: Хронологический список Александрийских Патриархов"](https://www.pravenc.ru/text/82070.html), read 2026-12-27. It rests on the lists of V. Grumel, J. M. Neale, H.-G. Beck and I. I. Sokolov, and on the Patriarchate's own printed books, so it is not wholly apart from the first
- **Whose mark, "greek"** (16): [saint.gr, a Greek synaxarion, "Ορθόδοξος Συναξαριστής"](https://www.saint.gr/searchalphabet.aspx), read 2026-12-27
- **Whose mark, "alexandria"** (13): [The Greek Orthodox Patriarchate of Alexandria and All Africa, "The same list"](https://www.patriarchateofalexandria.com/patriarch_category/progoumenoi-patriarches/), read 2026-12-27. It says of twelve that each "is honored as a saint of the Church", and calls the first St. Mark. It gives no days. It does not say it of John the Merciful, so where it is silent it denies nothing
- **Whose mark, "encyclopedia"** (16): [Orthodox Encyclopedia (Moscow), "The same list"](https://www.pravenc.ru/text/82070.html), read 2026-12-27. It says that it marks the Patriarchs who are honored in the Orthodox Church of Alexandria. Its mark alone is followed only where its own article on the man agrees
- **How sure, 652-727:** The list says that the see was then kept by its locum tenentes under Arab rule, and that almost nothing is known of its Patriarchs. It names two, without years.
- **How sure, 1062-1486:** The second list says that from the late eleventh century to the fifteenth neither the years nor even the names can be fixed for certain. It prints two sets of years for most men of that time.

**The saints:** Mark the Apostle and Evangelist (April 25) [greek, alexandria, encyclopedia]; Anianos (April 25) [greek, encyclopedia]; Abilios (February 22 among the Greeks, by the encyclopedia alone: two Greek calendars of today do not have him) [encyclopedia]; Dionysios (October 3; October 5 in the Russian calendar) [greek, alexandria, encyclopedia]; Theonas [alexandria, encyclopedia]; Petros I (November 24; November 25 in the Russian calendar) [greek, alexandria, encyclopedia]; Achillas (June 3) [greek]; Alexander I (May 29) [greek, alexandria, encyclopedia]; Athanasios I the Great (January 18; May 2 also) [greek, alexandria, encyclopedia]; Cyril I (June 9; January 18 also) [greek, alexandria, encyclopedia]; Proterius (February 28) [greek, alexandria, encyclopedia]; Apollinarius [encyclopedia]; Eulogius (February 13) [greek, alexandria, encyclopedia]; Theodoros I (December 3) [greek, alexandria]; John V the Merciful (November 12) [greek, encyclopedia]; Arsenios (July 11) [greek, encyclopedia]; Joachim I Pany (September 17) [greek, alexandria, encyclopedia]; Meletios Pigas (September 13; October 13 by the encyclopedia) [greek, alexandria]; Gerasimos II Palladas (January 15) [greek, alexandria, encyclopedia].

**Saints with no day in a source we read:** Apollinarius, Theonas, Abilios.

**Marks not taken**

| Who | Whose mark | Why he is not a saint in the line |
|---|---|---|
| Elias I | The Orthodox Encyclopedia's list | Its own article on him (https://www.pravenc.ru/text/389369.html) does not call him a saint. For a priest. |
| Timotheos I the Destitute | The Orthodox Encyclopedia's list | Its own article on him (https://www.pravenc.ru/text/2904178.html) says that only the Coptic Church came to honor him. For a priest. |
| Maximus | The Orthodox Encyclopedia's list | Its own article on him (https://www.pravenc.ru/text/2561594.html) gives him a Western day and a Coptic one, and says that the Byzantine books do not have him. For a priest. |
| Timotheos IV | The Orthodox Encyclopedia's heading for him | The Coptic calendar only. |
| John III of Nicaea | The Orthodox Encyclopedia's heading for him | The Coptic calendar only. |
| John II the Monk | The Orthodox Encyclopedia's heading for him | The Coptic calendar only. |
| Heraklas | The Orthodox Encyclopedia's heading for him | A Western calendar, July 14, and the Coptic one only. |
| Dimitrios | The Orthodox Encyclopedia's heading for him | The Coptic calendar only. |
| Agrippinos | The Orthodox Encyclopedia's heading for him | The Coptic calendar only. |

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
| Gregory the Confessor | 9th century | the Greek calendar | The Greek calendar names him as Pope of Alexandria on November 5, and the encyclopedia has him under the same day. No list of Alexandria has him. |
| Theodore, hieromartyr | no years | the Greek calendar | The Greek calendar names a hieromartyr Theodore, Bishop of Alexandria, on September 12, beside the Theodore of December 3 who is in the line. It does not say when he lived. |
| Aristion, hieromartyr | no years | the Greek calendar | The Greek calendar names him as Bishop of Alexandria on September 3. No list of Alexandria has him. |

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
<!-- rome: end -->

## Constantinople

Done, and not gathered again: `data/history/succession/constantinople.json`, `lib/history/succession.ts` and `../../v2.0/apostolic-succession.md`.

## Cyprus

<!-- cyprus: written by check.mjs -->
<!-- cyprus: end -->

## Greece (Athens)

<!-- greece: written by check.mjs -->
<!-- greece: end -->

## Georgia

<!-- georgia: written by check.mjs -->
<!-- georgia: end -->

## Bulgaria

<!-- bulgaria: written by check.mjs -->
<!-- bulgaria: end -->

## Russia

<!-- russia: written by check.mjs -->
<!-- russia: end -->

## Serbia

<!-- serbia: written by check.mjs -->
<!-- serbia: end -->

## Romania

<!-- romania: written by check.mjs -->
<!-- romania: end -->
