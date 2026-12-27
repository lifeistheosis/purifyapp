# Every patriarchate's line, back to its apostle (build 108)

His word, 2026-12-05 about 22:10 UTC: "yes this next build include everything and also include the lineage of the patriarchs all the way down to the according apostles (but add all of the saints thats in their lineage)". Asked which patriarchs, he answered "add all" (the three other ancient sees, Rome to 1054, and the younger patriarchates); asked how to handle about 150 new saint pages, "Lines now, pages after": build 107 carries the lines with every saint marked, and the saints' own pages follow in batches.

## Now: his word of December 27, 2026

"we're going to do all the canonical ones ... Just do the major canonical ones, put their lineage" (00:17 UTC, in the Overseer's chat, once he had seen Constantinople's line drawn anew; note 76). **These twelve have his yes:** "Use these twelve", 00:21 UTC. They stand over all that is written below:

| The line | Back to | Begins |
|---|---|---|
| Jerusalem | St. James, the Brother of the Lord | 1st century |
| Antioch | St. Peter | 1st century |
| Alexandria | St. Mark | 1st century |
| Rome, until 1054 | St. Peter | 1st century |
| Constantinople | St. Andrew | 1st century, by the Church's tradition |
| Cyprus | St. Barnabas | 1st century |
| Greece (Athens) | St. Dionysius, whom St. Paul converted (Acts 17:34) | 1st century |
| Georgia | Its first bishop, in the time of St. Nino | 4th century |
| Bulgaria | Constantinople | 870 |
| Russia | Constantinople | 988 |
| Serbia | Constantinople, by St. Sava | 1219 |
| Romania | Constantinople | 1359 |

- **Cyprus and Greece are new** in this list: Greece by his word, Cyprus on the Overseer's advice, and both in his yes. The smaller Churches were offered with it, and he took the twelve.
- **By age, never by rank.** The Churches do not all keep one order among themselves, and the app takes no side: no page of the lines says who is in communion with whom. That is told in one place, History's own page on 2018.
- **The design** is drawn anew (`../v2.1/suggestions/notes/72-orthodox-history/`): one page over the lines, "From Christ to today", and each Church's line under it. It takes the place of "The design" below.
- **Who gathers the lists:** Theology, since December 27, 00:39 UTC, at his "yes open all five and keep going" (00:36 UTC): session_01VuYTwazuZ9vCxwhT68ULc4, a Church at a time, in `docs/plans/theology/lines/` until 2.1's build is named. Each comes from the Church's own list where there is one, and from two named sources where there is none. The names are the same whatever the design, so they do not wait for it.

## What was decided on December 5

Constantinople's line exists (`apostolic-succession.md`). It comes into the apps with build 107, at his word, though it was held for 2.1 (`SCOPE.md`).

**Then, the same evening** (about 22:30 UTC), told that only Constantinople publishes its own full list and that the other nine need careful calls (Alexandria and Antioch had rival patriarchs from 451 to 536, and only the Orthodox line belongs on the page), and offered build 107 now with Constantinople's line in the apps or a long wait for all ten, he chose "107 now, 9 lines in 108". So build 107 carries Constantinople's line into the apps; the nine below come in build 108, checked line by line, with one still for his yes first.

## The ten lines

| See | Back to | Where the line ends |
| --- | --- | --- |
| Constantinople | St Andrew | Christ's call of Andrew (as today) |
| Alexandria (Orthodox) | St Mark | St Mark, sent by St Peter (Eusebius) |
| Antioch (Orthodox) | St Peter | St Peter, the Lord's call of Peter |
| Jerusalem | St James, the Brother of the Lord | St James |
| Rome, to 1054 | St Peter | Stops at Leo IX (1049 to 1054): after the Great Schism Rome's line goes on outside the Orthodox Church, and the page says so in one line |
| Moscow | through Constantinople | Its first metropolitan of Kiev (988), sent from Constantinople; a door to Constantinople's line |
| Serbia | through Constantinople | St Sava, consecrated in Nicaea in 1219 by the Patriarch of Constantinople; a door to Constantinople's line |
| Romania | through Constantinople | Its first metropolitan of Ungro-Wallachia (1359), from Constantinople; a door to Constantinople's line |
| Bulgaria | through Constantinople | Its first archbishop (870), from Constantinople; a door to Constantinople's line |
| Georgia | through Antioch and Constantinople | Its first bishop in the time of St Nino; the line as the Georgian Church keeps it |

Before 451 Alexandria and Antioch share their bishops with the Coptic and Syriac lines; after the split each page follows the Orthodox (Chalcedonian) line.

## Sources

The Ecumenical Patriarchate publishes its whole list; most Churches do not (Antioch's own site lists its last nine patriarchs, Alexandria's none in full). So each line names where it comes from, on the page and here:

- the Church's own list wherever it publishes one (Rome: the Holy See's list of the Popes; Moscow, Romania, Bulgaria, Georgia and Serbia: each Church's list of its primates, as found);
- otherwise a compiled list, named, read on the day, and checked against a second (the first centuries against Eusebius's Church History, which names the early bishops of Rome, Alexandria, Antioch and Jerusalem);
- every disagreement between the two written down here, never silently settled.

Each file in `data/history/succession/` keeps its source's rows word for word, as Constantinople's does.

## Saints

A saint is "St." before his name, as his source marks him, with his feast day where the source gives one. Rome's marks are the Holy See's; the Orthodox Church keeps many of the first millennium's bishops of Rome among its saints, and the page says whose marks they are. Every saint who already has a page in the app opens it.

The saints without a page (about 150) follow in batches after build 107: a life from public-domain sources and a real icon each, the best known first (St Mark, St James the Brother of the Lord).

## The design (one still for his yes before it ships)

- History's door opens a short list of the ten sees: the apostle's or the see's icon, the see's name, "Back to St Mark" and the number of bishops, in rows (a list of places to go gets rows, not pills). The ancient sees first, then the younger.
- Each see opens its line in Constantinople's approved design: today's patriarch first, History's eras pinned, plain rows, saints with a page as doors, the tradition note once, and the end as a moment of its own.

## Order

1. The ten lists, sourced and checked (`data/history/succession/*.json`), with tests that hold them row for row.
2. The list of sees and the line pages, Constantinople's page made general; the page into the apps' export.
3. One still for his yes; the words in all 21 languages.
4. The gate's walks on the changed screens, then build 107.
5. The saints' pages, in batches.

## Risks

- **Lists disagree** on names, spellings and years, more as they go back. Each page names its source and the tradition note says where the line is the Church's memory rather than documents of the time.
- **Rome after 1054** is not shown; the line stops honestly at the schism.
- **Feast days** are missing where a source gives none; none is guessed.

## Where the gathering stands (2026-12-05)

- The compiled lists are read: Alexandria (133 rows, Mark to Theodore II), Antioch (Peter to the split, then the Orthodox line), Jerusalem (145 rows, James to Theophilos III), Moscow (108 rows, Michael I of Kiev in 988 to Kirill), Serbia (62 rows, Sava to Porfirije), Romania (from 1508; the metropolitans from 1359 to 1508 are few and little known), Bulgaria (from 870) and Georgia (172 rows, John I in the 4th century to Shio III). Rome comes from Wikidata's list of the Popes, Peter to Leo IX.
- The compiled lists rarely mark saints. Wikidata does (its "canonization status"), and it is public domain (CC0), so the saint marks come from there by each row's article.
- Still to decide, row by row: at Alexandria and Antioch from 451 to 536 only the Orthodox (Chalcedonian) patriarchs stand; the Arian intruders of the 300s stand without "St.", as the Ecumenical Patriarchate's own list keeps its intruders; vacancies are left out.
- **Rome** read from Wikidata's list of the Popes (CC0): 152 bishops from St Peter to Leo IX (1049 to 1054), each with his number in the line; the legendary "Pope Joan" and the pope-elect Stephen of 752, who are not numbered, are left out. 69 carry a saint's mark there. One rule for Rome, to be put to the clergy check with the rest: "St." only for a bishop the Church honoured before the Schism; Leo IX was raised to the altars by Rome in the 1080s, after it, so he is not marked.

