# Saints of the lineage: a profile for each (a second chat)

His word, 2026-12-06 about 00:50 UTC, on a screenshot of the apostolic succession page in test build 107: "can you add their profiles too in a different chat (all the saints in the lineage". So this is the one named job of a second chat, at his yes (CLAUDE.md, the new system: a second chat only at his yes, for one named job).

## The job

1. **First, Constantinople's line:** the 50 saints below. The Ecumenical Patriarchate's list marks 62 of its 268 bishops as saints (`data/history/succession/constantinople.json`); 12 already have a profile in the app. Each of the others gets a profile in the Saints library, and its row in the lineage opens it.
2. **Then, only at the arbiter's word:** the saints of the other nine lines (Alexandria, Antioch, Jerusalem, Rome to 1054, Moscow, Serbia, Romania, Bulgaria, Georgia), as build 108 settles those lines (`patriarchs-lineages.md`).

## A profile, to the house's standard

- **Kept as every saint is kept.** `lib/saints/saints.ts` (the entry), `lib/saints/lifeSources.ts` (where each life comes from), `lib/saints/iconRights.ts` (a rights record for every icon file), `lib/saints/iconDebt.ts` (the named list of icons awaited), and `data/saints/<slug>/` where a saint has works or translations. Read two profiles of the same kind first (`nectarius-of-constantinople`, `tarasius-of-constantinople`) and the tests in `lib/saints/__tests__/` that hold them.
- **The life** is written from public-domain sources only, each named: Socrates, Sozomen and Theodoret (NPNF, second series), Smith and Wace's Dictionary of Christian Biography (1877 to 1887), the Catholic Encyclopedia (1907 to 1914) and the like. Brief and plain where the sources say little; never padded. Nothing invented: no saying, prayer or quotation that a public-domain source does not print (`docs/editorial-standards.md`). Doctrinal framing goes to the clergy and editorial queue as the house marks it, never straight to ship.
- **The feast day** is the Patriarchate's list's own (in the table). The profile's name follows how the app names saints (for example St. Germanus of Constantinople); the lineage's row keeps the list's spelling.
- **A picture:** a real icon in the public domain (the Menologion of Basil II and other old icons on Wikimedia Commons), with its rights record. Where none can be found, the saint goes on the named list of icons awaited (`iconDebt`), as the pre-build gate allows. Never a drawn or generated face.
- **Words a reader sees:** no em dashes; the house voice (`docs/brand/voice.md`).
- **The lineage's door:** add each new profile to `PAGES` in `lib/history/succession.ts`, appending lines only (the arbiter is reshaping that file's other parts for build 108), so the row opens the saint.

## How the chat works

- On the branch `ccr-07896cf2-bo0afd` (CLAUDE.md, "One branch"). Pull before each batch; when a push is refused because the branch moved, `git fetch origin ccr-07896cf2-bo0afd && git merge --no-edit FETCH_HEAD` and push again. Never a force-push, never main.
- **In batches of ten saints, oldest first.** After each batch: `npm run typecheck`, `npx vitest run lib/saints lib/history`, a commit, a push (the push guard runs its checks), and a short report to the arbiter.
- **Stop after these 50** and report; the other lines wait for the arbiter's word.
- Touch nothing else: no design, no other screens, no migrations.

## The 50 (Constantinople's line, oldest first)

| # | Name in the list | Served | Feast | Note |
| --- | --- | --- | --- | --- |
| 1 | Stachys the Apostle | 38–54 | October 31 | the tradition (before Metrophanes I) |
| 2 | Onesimos | 54–68 | February 15 | the tradition (before Metrophanes I) |
| 3 | Castinos | 230–237 | January 25 | the tradition (before Metrophanes I) |
| 4 | Metrophanes I | 306–314 | June 4 |  |
| 5 | Arsacius | 404–405 | October 11 |  |
| 6 | Atticus | 406–425 | January 8 |  |
| 7 | Sisinius I | 426–427 | October 11 |  |
| 8 | Maximian | 431–434 | April 21 |  |
| 9 | Flavian | 446–449 | February 16 |  |
| 10 | Gennadios I | 458–471 | November 17 |  |
| 11 | Macedonius II | 495–511 | April 25 |  |
| 12 | John II | 518–520 | August 25 |  |
| 13 | Epiphanius | 520–535 | August 25 |  |
| 14 | Menas | 536–552 | August 25 |  |
| 15 | John III Scholastikos | 565–577 | February 21 |  |
| 16 | Cyriacus (Cyril) | 595–606 | October 27 |  |
| 17 | Thomas I | 607–610 | March 21 |  |
| 18 | Thomas II | 667–669 | November 15 |  |
| 19 | John V | 669–675 | August 18 |  |
| 20 | Constantine I | 675–677 | August 9 |  |
| 21 | Theodore I | 677–679, 686–687 | December 27 |  |
| 22 | George I | 679–686 | August 18 |  |
| 23 | Paul III | 687–693 | September 2 |  |
| 24 | Callinicus I | 693–705 | August 23 |  |
| 25 | Cyrus | 706–711 | January 8 |  |
| 26 | Germanos I | 715–730 | May 12 |  |
| 27 | Nikiforos I | 806–815 | June 2 |  |
| 28 | Methodius I | 842–846 | June 14 |  |
| 29 | Ignatius I | 846–858, 867–877 | October 23 |  |
| 30 | Stephanos I | 886–893 | May 18 |  |
| 31 | Antonios II Kauleas | 893–901 | February 12 |  |
| 32 | Nicholas I Mysticos | 901–907, 912–925 | May 16 |  |
| 33 | Euthymios | 907–912 | August 5 |  |
| 34 | Stephanos II | 925–928 | July 18 |  |
| 35 | Tryphon | 928–931 | April 19 |  |
| 36 | Polyeuktos | 956–970 | February 5 |  |
| 37 | Nicholas II Chrysovergis | 984–996 | December 16 |  |
| 38 | Sergius II | 999–1019 | April 12 |  |
| 39 | Efstathius | 1020–1025 | May 31 |  |
| 40 | Constantine III Leichoudis | 1059–1063 | July 29 |  |
| 41 | John VIII Xifilinos | 1063–1075 | August 30 |  |
| 42 | Kosmas I of Jerusalem | 1075–1081 | January 2 |  |
| 43 | Leo Styppis | 1134–1143 | November 12 |  |
| 44 | Arsenios Autoreianos | 1255–1260, 1261–1267 | October 28 |  |
| 45 | Joseph I | 1267–1275, 1282–1283 | October 30 |  |
| 46 | Athanasius I | 1289–1293, 1304–1310 | October 28 |  |
| 47 | Kallistos I | 1350–1354, 1355–1363 | June 20 |  |
| 48 | Philotheos Kokkinos | 1354–1355, 1364–1376 | October 11 |  |
| 49 | Dionysios I | 1467–1471, 1488–1490 | November 23 |  |
| 50 | Nifon II | 1486–1488, 1497–1498, 1502 | August 11 |  |
